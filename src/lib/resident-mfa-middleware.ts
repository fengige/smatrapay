import { createMiddleware } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";

/** Covers every signed-in RPC, including Google/password sessions and shared job reads. */
export const enforceResidentMfa = createMiddleware({ type: "function" }).server(async ({ next, serverFnMeta }) => {
  const bearer = getRequestHeader("authorization");
  if (!bearer) return next();
  const { assertResidentAssurance } = await import("./resident-assurance.server");
  await assertResidentAssurance(bearer, serverFnMeta.name === "residentMfa" || serverFnMeta.name === "verifyResidentGoogle");
  return next();
});