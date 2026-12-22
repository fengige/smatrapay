import { beforeEach, describe, expect, it, vi } from "vitest";

/** In-memory stand-in for the tables the NCBA callback touches. */
const state = vi.hoisted(() => ({
  notifications: [] as any[],
  meters: [] as any[],
  settings: [] as any[],
  vend: null as any,
  sms: null as any,
}));

vi.mock("@/integrations/supabase/client.server", () => {
  const rowsOf = (table: string) =>
    table === "bank_notifications" ? state.notifications : table === "meters" ? state.meters : table === "payment_account_ncba_settings" ? state.settings : [];
  const from = (table: string) => {
    const filters: ((r: any) => boolean)[] = [];
    let patch: any = null;
    let inserted: any = null;
    const match = () => rowsOf(table).filter((r) => filters.every((f) => f(r)));
    const run = () => {
      if (inserted) return { data: inserted, error: null };
      const hit = match();
      if (patch) for (const r of hit) Object.assign(r, patch, { updated_at: new Date().toISOString() });
      return { data: hit, error: null };
    };
    const q: any = {
      select: () => q,
      order: () => q,
      limit: () => q,
      eq: (k: string, v: any) => (filters.push((r) => r[k] === v), q),
      in: (k: string, v: any[]) => (filters.push((r) => v.includes(r[k])), q),
      lte: (k: string, v: any) => (filters.push((r) => r[k] != null && r[k] <= v), q),
      update: (v: any) => ((patch = v), q),
      insert: (v: any) => {
        if (table === "bank_notifications" && state.notifications.some((r) => r.bank === v.bank && r.trans_id === v.trans_id))
          return { select: () => ({ single: async () => ({ data: null, error: { message: "duplicate key value violates unique constraint" } }) }) };
        inserted = { id: `row-${rowsOf(table).length + 1}`, auto_retry_count: 0, updated_at: new Date().toISOString(), ...v };
        rowsOf(table).push(inserted);
        return q;
      },
      maybeSingle: async () => {
        const { data } = run();
        return { data: Array.isArray(data) ? (data[0] ?? null) : data, error: null };
      },
      single: async () => ({ data: inserted ?? match()[0] ?? null, error: null }),
      then: (ok: any, bad: any) => Promise.resolve(run()).then(ok, bad),
    };
    return q;
  };
  return { supabaseAdmin: { from } };
});
vi.mock("@/lib/vending/vend.server", () => ({ vendMeterToken: (...a: any[]) => state.vend(...a) }));
vi.mock("@/lib/sms-receipt.server", () => ({ sendTokenReceiptSms: (...a: any[]) => state.sms(...a) }));

import { handleNcbaNotification, isStaleProcessing } from "../ncba.server";

const payload = {
  TransType: "Pay Bill", TransID: "TX900", FTRef: "FT26001ABC", TransTime: "2026-12-22 14:00:00", TransAmount: "500.00",
  BusinessShortCode: "880100", BillRefNumber: "5123456#Unit A1", Narrative: "14503381270", Mobile: "0712345678", name: "Jane Payer",
  Username: "ncba-user", Password: "ncba-pass", Hash: "ncba-hash",
};
const post = (body: unknown) =>
  handleNcbaNotification(new Request("https://x/api/public/ncba/notification", { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body) }));
const reply = async (r: Response) => ({ status: r.status, ...(await r.json()) });

describe("NCBA notification callback", () => {
  beforeEach(() => {
    state.notifications = [];
    state.meters = [{ id: "meter-1", meter_number: "14503381270", status: "active", landlord_id: null, agent_id: null, vendor_id: "vendor-1" }];
    state.settings = [{ owner_id: "vendor-1", username: "ncba-user", password: "ncba-pass", hash: "ncba-hash", business_shortcode: "880100", payment_method_accounts: { is_active: true, is_default: true } }];
    state.vend = vi.fn(async () => ({ row: { id: "token-1" } }));
    state.sms = vi.fn(async () => ({ status: "sent", message: "" }));
  });

  it("vends for the Narrative meter, TransAmount and TransID, and texts the token to Mobile", async () => {
    expect(await reply(await post(payload))).toEqual({ status: 200, ResultCode: "0", ResultDesc: "Success" });
    expect(state.vend).toHaveBeenCalledTimes(1);
    expect(state.vend.mock.calls[0][1]).toMatchObject({ meterId: "meter-1", amount: 500, reference: "TX900", requestId: "ncba:TX900", customerPhone: "0712345678", smsRequested: true, vendByUnit: false });
    expect(state.sms.mock.calls[0][1]).toMatchObject({ tokenId: "token-1", phone: "0712345678" });
    expect(state.notifications[0]).toMatchObject({
      bank: "NCBA", trans_id: "TX900", ft_ref: "FT26001ABC", trans_amount: 500, business_short_code: "880100", bill_ref_number: "5123456#Unit A1",
      meter_number: "14503381270", mobile: "0712345678", status: "completed", token_id: "token-1", sms_status: "Submitted",
    });
  });

  it("a duplicate TransID never vends or texts again", async () => {
    await post(payload);
    expect(await reply(await post(payload))).toMatchObject({ status: 200, ResultCode: "0" });
    expect(state.vend).toHaveBeenCalledTimes(1);
    expect(state.sms).toHaveBeenCalledTimes(1);
    expect(state.notifications).toHaveLength(1);
  });

  it("BillRefNumber is never used as the meter", async () => {
    state.meters.push({ id: "meter-2", meter_number: "5123456", status: "active", vendor_id: "vendor-1" });
    await post({ ...payload, BillRefNumber: "5123456" });
    expect(state.vend.mock.calls[0][1].meterId).toBe("meter-1");
  });

  it("an unknown meter is recorded as failed and nothing is vended", async () => {
    expect(await reply(await post({ ...payload, Narrative: "99999999999" }))).toMatchObject({ status: 200, ResultCode: "0" });
    expect(state.vend).not.toHaveBeenCalled();
    expect(state.notifications[0]).toMatchObject({ status: "failed", error_code: "METER_NOT_FOUND", meter_number: "99999999999" });
  });

  it.each(["0", "-5", "abc", "5,000", ""])("amount %j is refused without recording", async (TransAmount) => {
    expect(await reply(await post({ ...payload, TransAmount }))).toMatchObject({ status: 400, ResultCode: "1" });
    expect(state.notifications).toHaveLength(0);
    expect(state.vend).not.toHaveBeenCalled();
  });

  it.each([{ Password: "wrong" }, { Username: "other" }, { Hash: "wrong" }, { BusinessShortCode: "111111" }])("wrong credentials %j are refused without detail", async (bad) => {
    const r = await reply(await post({ ...payload, ...bad }));
    expect(r).toEqual({ status: 401, ResultCode: "1", ResultDesc: "Unauthorized" });
    expect(JSON.stringify(r)).not.toMatch(/ncba-(user|pass|hash)/);
    expect(state.notifications).toHaveLength(0);
  });

  it("only Pay Bill is accepted", async () => {
    expect(await reply(await post({ ...payload, TransType: "Reversal" }))).toMatchObject({ status: 400, ResultCode: "1" });
    expect(state.vend).not.toHaveBeenCalled();
  });

  it("malformed JSON and a missing TransID are refused", async () => {
    expect((await post("{not json")).status).toBe(400);
    expect((await post({ ...payload, TransID: "" })).status).toBe(400);
  });

  it("a vending rejection keeps the payment queued, and the bank's retry vends once", async () => {
    state.vend = vi.fn(async () => { throw Object.assign(new Error("Supplier rejected"), { vendState: "failed", vendCode: "SUPPLIER_ERROR" }); });
    expect(await reply(await post(payload))).toEqual({ status: 200, ResultCode: "0", ResultDesc: "Payment recorded — token generation pending" });
    expect(state.notifications[0]).toMatchObject({ status: "retry_pending", error_code: "SUPPLIER_ERROR" });
    expect(state.sms).not.toHaveBeenCalled();

    state.vend = vi.fn(async () => ({ row: { id: "token-1" } }));
    await post(payload);
    await post(payload);
    expect(state.vend).toHaveBeenCalledTimes(1);
    expect(state.vend.mock.calls[0][1].requestId).toBe("ncba:TX900");
    expect(state.notifications).toHaveLength(1);
    expect(state.notifications[0].status).toBe("completed");
  });

  it("an unconfirmed vending response waits for review and is not retried automatically", async () => {
    state.vend = vi.fn(async () => { throw Object.assign(new Error("Not confirmed"), { vendState: "review" }); });
    await post(payload);
    expect(state.notifications[0].status).toBe("needs_review");
    await post(payload);
    expect(state.vend).toHaveBeenCalledTimes(1);
  });

  it("an SMS failure never undoes the sale", async () => {
    state.sms = vi.fn(async () => { throw new Error("Provider down"); });
    expect(await reply(await post(payload))).toMatchObject({ status: 200, ResultCode: "0", ResultDesc: "Success" });
    expect(state.notifications[0]).toMatchObject({ status: "completed", token_id: "token-1", sms_status: "Failed - Provider down" });
  });

  it("without Mobile the token is issued and no text is sent", async () => {
    await post({ ...payload, Mobile: "" });
    expect(state.vend.mock.calls[0][1]).toMatchObject({ customerPhone: null, smsRequested: false });
    expect(state.sms).not.toHaveBeenCalled();
    expect(state.notifications[0].sms_status).toBe("Skipped - No Mobile Number");
  });

  it("a payment still being processed asks the bank to retry; an interrupted one resumes", async () => {
    state.notifications.push({ id: "row-1", bank: "NCBA", trans_id: "TX900", status: "processing", trans_amount: 500, meter_number: "14503381270", mobile: null, updated_at: new Date().toISOString(), auto_retry_count: 0 });
    expect(await reply(await post(payload))).toMatchObject({ status: 409, ResultCode: "1" });
    expect(state.vend).not.toHaveBeenCalled();

    state.notifications[0].updated_at = new Date(Date.now() - 11 * 60_000).toISOString();
    expect(await reply(await post(payload))).toMatchObject({ status: 200, ResultCode: "0" });
    expect(state.vend).toHaveBeenCalledTimes(1);
    expect(state.notifications[0].status).toBe("completed");
  });

  it("processing is stale only after ten minutes", () => {
    const now = Date.parse("2026-12-22T11:00:00Z");
    expect(isStaleProcessing("2026-12-22T10:55:00Z", now)).toBe(false);
    expect(isStaleProcessing("2026-12-22T10:49:00Z", now)).toBe(true);
    expect(isStaleProcessing(null, now)).toBe(false);
  });

  it("a deactivated NCBA account stops its meters' notifications", async () => {
    state.settings[0].payment_method_accounts.is_active = false;
    expect((await post(payload)).status).toBe(403);
    expect(state.vend).not.toHaveBeenCalled();
  });
});
