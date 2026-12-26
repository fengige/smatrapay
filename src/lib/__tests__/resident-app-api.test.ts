import { describe, expect, it, vi } from "vitest";

const assurance = vi.fn(async (_bearer: string, _skip: boolean) => undefined);
vi.mock("../resident-assurance.server", () => ({ assertResidentAssurance: (bearer: string, skip: boolean) => assurance(bearer, skip) }));

import { ApiRouteError } from "../api-route";
import { asResident } from "../resident-api.server";

const request = (token = "Bearer abc") => new Request("https://example.test/api/public/resident/home", { headers: { Authorization: token } });
const status = async (run: Promise<unknown>) => run.then(() => 200, (e) => (e instanceof ApiRouteError ? e.status : -1));

describe("resident phone app operations", () => {
  it("apply the portal's resident security check, including the second factor, to the caller's token", async () => {
    assurance.mockClear();
    await asResident(request("Bearer token-1"), async () => "ok");
    expect(assurance).toHaveBeenCalledWith("Bearer token-1", false);
  });

  it("refuse a session that fails the security check without running the operation", async () => {
    assurance.mockRejectedValueOnce(new Error("Verify your authenticator to continue."));
    const run = vi.fn(async () => "data");
    expect(await status(asResident(request(), run))).toBe(401);
    expect(run).not.toHaveBeenCalled();
  });

  it("answer a non-resident account as forbidden and a rejected action as a readable refusal", async () => {
    expect(await status(asResident(request(), async () => { throw new Error("Resident access required"); }))).toBe(403);
    expect(await status(asResident(request(), async () => { throw new Error("Meter not found"); }))).toBe(400);
  });
});

describe("phone Token Checker", () => {
  it("returns at most the last three transactions and only the fields the checker shows", async () => {
    const { CheckedTokensOutput, toCheckedTokens } = await import("../api-schemas/resident");
    const rows = Array.from({ length: 5 }, (_, i) => ({ date: `2026-11-${17 - i}T10:00:00+03:00`, property: "Test Property", unit: "A1", meter: "Ab1234",
      token: `1234567890123456789${i}`, units: 7, amount: 200 + i, reference: `REF-${i}`, status: "issued", customer_phone: "private", resident_id: "private" }));
    const out = CheckedTokensOutput.parse(toCheckedTokens(rows));
    expect(out.tokens.map((t) => t.amount)).toEqual([200, 201, 202]);
    expect(Object.keys(out.tokens[0] ?? {}).sort()).toEqual(["amount", "date", "meterNumber", "property", "reference", "status", "token", "unit", "units"]);
    expect(out.tokens[0]?.date).toBe("2026-11-17T07:00:00.000Z");
  });

  it("accepts only an exact meter number, never a wildcard search", async () => {
    const { TokenCheckerInput } = await import("../api-schemas/resident");
    expect(TokenCheckerInput.parse({ meterNumber: " AB1234 " }).meterNumber).toBe("AB1234");
    for (const meterNumber of ["%123", "ab_123", "a", "a".repeat(65)]) expect(TokenCheckerInput.safeParse({ meterNumber }).success).toBe(false);
  });
});
