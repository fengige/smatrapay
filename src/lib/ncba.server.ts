import { z } from "zod";

/**
 * NCBA Pay Bill notification processing.
 *
 * validate -> idempotency (TransID) -> meter from Narrative -> shared
 * vendMeterToken (commission/VAT deduction, units, vending software) ->
 * owner SMS receipt -> acknowledge.
 */

export const SUPPORTED_TRANS_TYPES = ["Pay Bill", "PayBill", "Paybill"];

export const ncbaPayload = z.object({
  TransType: z.string().trim().min(1),
  TransID: z.string().trim().min(1).max(64),
  FTRef: z.string().trim().max(64).optional().nullable(),
  TransTime: z.string().trim().min(1).max(40),
  TransAmount: z.union([z.string(), z.number()]).transform((v) => String(v).trim()),
  BusinessShortCode: z.union([z.string(), z.number()]).transform((v) => String(v).trim()),
  BillRefNumber: z.string().trim().max(120).optional().nullable(),
  Narrative: z.string().trim().min(1, "Narrative (meter number) is required").max(64),
  Mobile: z.string().trim().max(20).optional().nullable(),
  name: z.string().max(120).optional().nullable(),
  Username: z.string().max(200).optional().nullable(),
  Password: z.string().max(200).optional().nullable(),
  Hash: z.string().max(500).optional().nullable(),
});
export type NcbaPayload = z.infer<typeof ncbaPayload>;

/** Decimal-safe money parse: "5000.00" -> 5000 (max 2 dp), or null if invalid. */
export function parseNcbaAmount(raw: string): number | null {
  if (!/^\d{1,12}(\.\d{1,2})?$/.test(raw)) return null;
  const [whole, frac = ""] = raw.split(".");
  const cents = Number(whole) * 100 + Number((frac + "00").slice(0, 2));
  return cents > 0 ? cents / 100 : null;
}

/** Constant-time string comparison. */
export function safeEqual(a: string, b: string) {
  const ea = new TextEncoder().encode(a);
  const eb = new TextEncoder().encode(b);
  let diff = ea.length ^ eb.length;
  for (let i = 0; i < Math.max(ea.length, eb.length); i += 1) diff |= (ea[i] ?? 0) ^ (eb[i] ?? 0);
  return diff === 0;
}

export type NcbaAuthConfig = { username: string; password: string; hash: string; shortcode: string };

export function checkNcbaAuth(p: NcbaPayload, cfg: NcbaAuthConfig): string | null {
  if (!safeEqual(p.Username ?? "", cfg.username) || !safeEqual(p.Password ?? "", cfg.password))
    return "AUTH_FAILED";
  // A hash is optional per account: when none is saved, username, password and shortcode decide.
  if (cfg.hash && !safeEqual(p.Hash ?? "", cfg.hash)) return "HASH_INVALID";
  if (p.BusinessShortCode !== cfg.shortcode) return "SHORTCODE_INVALID";
  if (!SUPPORTED_TRANS_TYPES.includes(p.TransType)) return "TRANS_TYPE_UNSUPPORTED";
  return null;
}

/** The credential set the notification authenticated with, or why none did. Checks every candidate (no early exit). */
export function matchNcbaAuth(p: NcbaPayload, configs: NcbaAuthConfig[]): { cfg: NcbaAuthConfig } | { error: string } {
  let hit: NcbaAuthConfig | null = null;
  let error = "AUTH_FAILED";
  for (const c of configs) {
    const e = checkNcbaAuth(p, c);
    if (!e && !hit) hit = c;
    else if (e === "TRANS_TYPE_UNSUPPORTED") error = e;
  }
  return hit ? { cfg: hit } : { error };
}

export type NcbaResolution =
  | { kind: "candidates"; configs: NcbaAuthConfig[]; source: "owner" | "shortcode" | "global" }
  | { kind: "disabled" }
  | { kind: "none" };

/**
 * Finds which NCBA credentials may sign this notification: the meter owner's
 * own NCBA Bank configuration (landlord -> agent -> vendor), else accounts using
 * the notified shortcode, else the platform-wide secrets.
 */
export async function resolveNcbaConfig(meterNumber: string, shortcode: string): Promise<NcbaResolution> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const db = supabaseAdmin as any;
  const load = async (filter: (q: any) => any) => {
    const { data, error } = await filter(
      db.from("payment_account_ncba_settings").select("owner_id, username, password, hash, business_shortcode, payment_method_accounts!inner(is_active, is_default)"),
    );
    if (error) throw new Error("NCBA settings unavailable");
    return (data ?? []) as any[];
  };
  const toCfg = (r: any): NcbaAuthConfig => ({ username: r.username, password: r.password, hash: r.hash ?? "", shortcode: r.business_shortcode });

  const { data: meter } = await db.from("meters").select("landlord_id, agent_id, vendor_id").eq("meter_number", meterNumber).maybeSingle();
  const owners = [meter?.landlord_id, meter?.agent_id, meter?.vendor_id].filter(Boolean).map(String);
  if (owners.length) {
    const rows = await load((q) => q.in("owner_id", owners));
    for (const owner of owners) {
      const mine = rows.filter((r) => r.owner_id === owner);
      if (!mine.length) continue;
      const active = mine.filter((r) => r.payment_method_accounts?.is_active);
      if (!active.length) return { kind: "disabled" };
      active.sort((a, b) => Number(!!b.payment_method_accounts?.is_default) - Number(!!a.payment_method_accounts?.is_default));
      return { kind: "candidates", source: "owner", configs: active.map(toCfg) };
    }
  }

  const byCode = (await load((q) => q.eq("business_shortcode", shortcode))).filter((r) => r.payment_method_accounts?.is_active);
  if (byCode.length) return { kind: "candidates", source: "shortcode", configs: byCode.map(toCfg) };

  const g = { username: process.env["NCBA_USERNAME"] ?? "", password: process.env["NCBA_PASSWORD"] ?? "", hash: process.env["NCBA_HASH"] ?? "", shortcode: process.env["NCBA_SHORTCODE"] ?? "" };
  if (g.username && g.password && g.hash && g.shortcode) return { kind: "candidates", source: "global", configs: [g] };
  return { kind: "none" };
}

export const ack = (code: string, desc: string, status = 200) =>
  Response.json({ ResultCode: code, ResultDesc: desc }, { status });

/** A "processing" payment untouched for this long was interrupted, not in progress. */
export const STALE_PROCESSING_MS = 10 * 60_000;
export function isStaleProcessing(updatedAt: string | null | undefined, now = Date.now()) {
  const at = updatedAt ? Date.parse(updatedAt) : NaN;
  return Number.isFinite(at) && now - at > STALE_PROCESSING_MS;
}

/**
 * The whole NCBA callback: payload -> credentials -> amount -> record and vend.
 * Replies only with ResultCode/ResultDesc; credentials and internals never leave.
 */
export async function handleNcbaNotification(request: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return ack("1", "Invalid JSON", 400);
  }
  const parsed = ncbaPayload.safeParse(body);
  if (!parsed.success) return ack("1", "Invalid request", 400);

  // The meter owner's own NCBA configuration signs the notification; platform settings are the fallback.
  let resolved: NcbaResolution;
  try {
    resolved = await resolveNcbaConfig(parsed.data.Narrative, parsed.data.BusinessShortCode);
  } catch {
    return ack("1", "Temporary error — retry later", 500);
  }
  if (resolved.kind === "none") return ack("1", "Service not configured", 503);
  if (resolved.kind === "disabled") return ack("1", "NCBA Bank payments are disabled for this account", 403);

  const matched = matchNcbaAuth(parsed.data, resolved.configs);
  if ("error" in matched) {
    const unsupported = matched.error === "TRANS_TYPE_UNSUPPORTED";
    return ack("1", unsupported ? "Unsupported transaction type" : "Unauthorized", unsupported ? 400 : 401);
  }

  const amount = parseNcbaAmount(parsed.data.TransAmount);
  if (amount === null) return ack("1", "Invalid amount", 400);

  try {
    return await processNcbaNotification(parsed.data, amount);
  } catch {
    return ack("1", "Temporary error — retry later", 500);
  }
}

export async function processNcbaNotification(p: NcbaPayload, amount: number) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const db = supabaseAdmin as any;

  // 1. Idempotency on TransID (unique column).
  const { data: existing } = await db.from("bank_notifications").select("*").eq("bank", "NCBA").eq("trans_id", p.TransID).maybeSingle();
  if (existing?.status === "completed") return ack("0", "Duplicate notification — already processed");
  if (existing?.status === "processing") {
    // A run that died mid-way would otherwise block this payment for good. The vend's own
    // one-time key (bank:TransID) still decides, so resuming can never issue a second token.
    if (!isStaleProcessing(existing.updated_at)) return ack("1", "Notification is being processed — retry later", 409);
    await vendNcbaNotification(existing.id, { initial: true });
    return ack("0", "Payment already recorded");
  }
  if (existing) {
    await vendNcbaNotification(existing.id);
    return ack("0", "Payment already recorded");
  }

  const record = {
    bank: "NCBA",
    trans_id: p.TransID,
    trans_type: p.TransType,
    ft_ref: p.FTRef || null,
    trans_time: p.TransTime,
    trans_amount: amount,
    business_short_code: p.BusinessShortCode,
    bill_ref_number: p.BillRefNumber || null,
    narrative: p.Narrative,
    mobile: p.Mobile || null,
    payer_name: p.name?.trim() || null,
    meter_number: p.Narrative,
    status: "processing",
    attempts: 1,
  };
  const saved = await db.from("bank_notifications").insert(record).select("id").single();
  if (saved.error) {
    if (/duplicate|unique/i.test(saved.error.message)) return ack("1", "Notification is being processed — retry later", 409);
    return ack("1", "Could not record the notification — retry later", 500);
  }
  const rowId = saved.data.id as string;

  const result = await vendNcbaNotification(rowId, { initial: true });
  // Drain a few due queue items on each notification (bounded, no extra traffic needed).
  try { await processDueNcbaRetries(3); } catch { /* queue work never affects this payment */ }
  // A recorded payment is always acknowledged; failures stay queued for retry.
  if (result.status === "completed") return ack("0", "Success");
  return ack("0", "Payment recorded — token generation pending");
}

/** Back-off between automatic retries; after the last one an admin must retry. */
export const RETRY_DELAYS_MIN = [1, 5, 15, 60, 240];

/** Only clear rejections are auto-retried; a timeout may have vended, so it needs review. */
export function nextQueueState(vendState: string | undefined, autoRetries: number, now = Date.now()) {
  if (vendState === "review") return { status: "needs_review", next_retry_at: null };
  const delay = RETRY_DELAYS_MIN[autoRetries];
  if (delay === undefined) return { status: "failed", next_retry_at: null };
  return { status: "retry_pending", next_retry_at: new Date(now + delay * 60_000).toISOString() };
}

/**
 * Vend the token for a stored notification. Safe to call repeatedly:
 * the TransID-based idempotency key means a completed vend is never repeated.
 */
export async function vendNcbaNotification(
  rowId: string,
  opts: { manual?: boolean; actorId?: string | null; initial?: boolean; claimedNotification?: any } = {},
): Promise<{ status: string; message: string | null }> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const db = supabaseAdmin as any;
  const n = opts.claimedNotification ?? (await db.from("bank_notifications").select("*").eq("id", rowId).maybeSingle()).data;
  if (!n) return { status: "missing", message: "Notification not found" };
  if (n.status === "completed") return { status: "completed", message: null };
  if (n.bank === "SIDIAN" && n.payment_status !== "0") return { status: n.status, message: "Bank payment is not confirmed." };
  if (!opts.claimedNotification) {
    if (n.status === "processing" && !opts.initial) return { status: "processing", message: "This payment is already being processed." };
    if (n.status === "needs_review" && !opts.manual) return { status: n.status, message: "Provider reconciliation is required." };
    const { data: claimed, error } = await db
    .from("bank_notifications")
    .update({ status: "processing", next_retry_at: null, ...(opts.manual ? { last_retry_by: opts.actorId ?? null, attempts: (n.attempts ?? 0) + 1 } : {}) })
    .eq("id", rowId).eq("updated_at", n.updated_at).eq("status", n.status).select("id").maybeSingle();
    if (error || !claimed) return { status: "processing", message: "Payment changed or another retry has started. Refresh before retrying." };
  }
  const fail = async (status: string, code: string, message: string, extra: Record<string, unknown> = {}) => {
    await db.from("bank_notifications").update({ status, error_code: code, error_message: message, ...extra }).eq("id", rowId);
    return { status, message };
  };

  const { data: meter } = await db
    .from("meters")
    .select("id, meter_number, status")
    .eq("meter_number", n.meter_number ?? n.narrative)
    .maybeSingle();
  if (!meter) return fail("failed", "METER_NOT_FOUND", `Meter ${n.meter_number ?? n.narrative} was not found.`, { next_retry_at: null });

  const { vendMeterToken } = await import("@/lib/vending/vend.server");
  let tokenRow: any;
  try {
    const { row } = await vendMeterToken(db, {
      meterId: meter.id,
      action: "credit",
      units: 0,
      amount: Number(n.trans_amount),
      vendByUnit: false,
      reference: n.trans_id,
      customerPhone: n.mobile || null,
      smsRequested: !!n.mobile,
      expiresInDays: 30,
      actorId: opts.actorId ?? null,
      // Bank-scoped one-time key: a retried or duplicate payment never vends twice.
      requestId: `${n.bank === "NCBA" || !n.bank ? "ncba" : String(n.bank).toLowerCase()}:${n.trans_id}`,
    });
    tokenRow = row;
  } catch (e) {
    const err = e as Error & { vendState?: string; vendCode?: string };
    const message = err.message || "Token generation failed";
    // Configuration problems (inactive meter, no software, no settings) aren't vending-API failures.
    const isApiFailure = !!err.vendState;
    const autoRetries = (n.auto_retry_count ?? 0) + (opts.manual ? 0 : n.status === "retry_pending" ? 1 : 0);
    const q = isApiFailure ? nextQueueState(err.vendState, autoRetries) : { status: "failed", next_retry_at: null };
    return fail(q.status, err.vendCode ?? "TOKEN_GENERATION_FAILED", message, {
      meter_id: meter.id,
      next_retry_at: q.next_retry_at,
      auto_retry_count: autoRetries,
    });
  }

  // Completed before SMS so an SMS problem can never undo the sale.
  await db
    .from("bank_notifications")
    .update({
      status: "completed", meter_id: meter.id, token_id: tokenRow.id, processed_at: new Date().toISOString(),
      error_code: null, error_message: null, next_retry_at: null,
    })
    .eq("id", rowId);

  let smsStatus = "Skipped - No Mobile Number";
  if (n.mobile) {
    const { sendTokenReceiptSms } = await import("@/lib/sms-receipt.server");
    try {
      const sms = await sendTokenReceiptSms(db, { tokenId: tokenRow.id, phone: n.mobile, actorId: opts.actorId ?? null });
      smsStatus =
        sms.status === "sent"
          ? "Submitted"
          : /not (set up|configured|enabled)|no sms|turned on|no owner/i.test(sms.message)
            ? "Skipped - SMS not configured"
            : `Failed - ${sms.message.slice(0, 200)}`;
    } catch (e) {
      smsStatus = `Failed - ${((e as Error).message || "SMS error").slice(0, 200)}`;
    }
  }
  await db.from("bank_notifications").update({ sms_status: smsStatus }).eq("id", rowId);
  return { status: "completed", message: null };
}

/** Process queued retries that are due. Bounded so one call never runs long. */
export async function processDueNcbaRetries(limit = 5) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: due } = await (supabaseAdmin as any)
    .from("bank_notifications")
    .select("id")
    .eq("status", "retry_pending")
    .lte("next_retry_at", new Date().toISOString())
    .order("next_retry_at")
    .limit(limit);
  const results: { id: string; status: string }[] = [];
  for (const r of due ?? []) results.push({ id: r.id, ...(await vendNcbaNotification(r.id)) });
  return results;
}
