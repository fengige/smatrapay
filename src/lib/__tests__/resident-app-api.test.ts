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
