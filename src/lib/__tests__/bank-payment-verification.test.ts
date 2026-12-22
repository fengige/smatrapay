import { beforeEach, describe, expect, it, vi } from "vitest";

type Check = { id: string; notification_id: string; outcome: string; consumed_at: string | null; consumed_by: string | null; expires_at: string | null; no_token_confirmed: boolean; existing_token: boolean; created_at: string };
const state = vi.hoisted(() => ({ checks: [] as any[], tokens: [] as any[], inserted: [] as any[] }));

function table(name: string) {
  const filters: ((r: any) => boolean)[] = [];
  let patch: Record<string, unknown> | null = null;
  let insertRow: any = null;
  const rows = () => (name === "meter_tokens" ? state.tokens : state.checks).filter((r: any) => filters.every((f) => f(r)));
  const run = () => {
    if (insertRow) { const row = { id: `new-${state.inserted.length}`, ...insertRow }; state.inserted.push(row); return { data: row, error: null }; }
    const found = rows();
    if (patch) for (const r of found) Object.assign(r, patch);
    return { data: found, error: null };
  };
  const q: any = {
    select: () => q, order: () => q, limit: () => q,
    insert: (r: any) => { insertRow = r; return q; },
    update: (p: Record<string, unknown>) => { patch = p; return q; },
    eq: (k: string, v: unknown) => { filters.push((r) => r[k] === v); return q; },
    is: (k: string, v: unknown) => { filters.push((r) => (r[k] ?? null) === v); return q; },
    like: (k: string, v: string) => { filters.push((r) => String(r[k]).endsWith(v.replace(/^%/, "").replace(/\\(.)/g, "$1"))); return q; },
    maybeSingle: async () => { const r = run(); return { data: Array.isArray(r.data) ? (r.data[0] ?? null) : r.data, error: null }; },
    single: async () => run(),
    then: (ok: (v: unknown) => unknown) => Promise.resolve(run()).then(ok),
  };
  return q;
}
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { from: (n: string) => table(n) } }));
import { claimStatementCheck, recordStatementCheck, releaseStatementCheck } from "../bank-payment-verification.server";

const soon = () => new Date(Date.now() + 3_600_000).toISOString();
const check = (over: Partial<Check> = {}): Check => ({ id: "c1", notification_id: "p1", outcome: "matched", consumed_at: null, consumed_by: null, expires_at: soon(), no_token_confirmed: false, existing_token: false, created_at: "2026-12-22T10:00:00Z", ...over });
const payment = { id: "p1", bank: "NCBA", trans_id: "TX123", ft_ref: null, trans_amount: "500.00", status: "failed", meter_number: "000053", token_id: null };
const entry = { id: "p1", statement_reference: "TX123", statement_amount: 500, statement_date: "2026-12-22", no_token_confirmed: false };

beforeEach(() => { state.checks = []; state.tokens = []; state.inserted = []; });

describe("statement check gate for NCBA retries", () => {
  it("refuses a retry when no check exists", async () => {
    expect(await claimStatementCheck("p1", "failed", "admin")).toBeNull();
  });
  it("a matched check allows exactly one retry", async () => {
    state.checks = [check()];
    expect(await claimStatementCheck("p1", "failed", "admin")).toBe("c1");
    expect(state.checks[0].consumed_by).toBe("admin");
    expect(await claimStatementCheck("p1", "failed", "admin")).toBeNull();
  });
  it("ignores mismatched, expired and other payments' checks", async () => {
    state.checks = [check({ outcome: "amount_mismatch" }), check({ id: "c2", expires_at: "2020-01-01T00:00:00Z" }), check({ id: "c3", notification_id: "p2" })];
    expect(await claimStatementCheck("p1", "failed", "admin")).toBeNull();
  });
  it("an unanswered attempt needs a check that carries the supplier's confirmation", async () => {
    state.checks = [check()];
    expect(await claimStatementCheck("p1", "needs_review", "admin")).toBeNull();
    state.checks = [check({ no_token_confirmed: true })];
    expect(await claimStatementCheck("p1", "needs_review", "admin")).toBe("c1");
  });
  it("a retry that never started gives the check back", async () => {
    state.checks = [check()];
    const id = await claimStatementCheck("p1", "failed", "admin");
    await releaseStatementCheck(id!);
    expect(await claimStatementCheck("p1", "failed", "admin")).toBe("c1");
  });
  it("records a mismatch without allowing a retry", async () => {
    const r = await recordStatementCheck(payment, { ...entry, statement_amount: 450 }, "admin");
    expect(r.outcome).toBe("amount_mismatch");
    expect(state.inserted[0]).toMatchObject({ outcome: "amount_mismatch", expires_at: null, verified_by: "admin", statement_amount: 450, payment_amount: "500.00" });
  });
  it("records a match and notes when the payment's token already exists", async () => {
    state.tokens = [{ id: "t1", idempotency_key: "meter-1:credit:ncba:TX123" }];
    const r = await recordStatementCheck({ ...payment, status: "needs_review" }, entry, "admin");
    expect(r).toMatchObject({ outcome: "matched", existing_token: true });
    expect(state.inserted[0].expires_at).toBeTruthy();
  });
});
