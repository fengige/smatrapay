import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { meterCorrectionSchema, requiresStatementCheck, retryNeedsStatementCheck, statementCheckCovers, statementCheckSchema } from "@/lib/bank-payment-retry";
import { landlordScope } from "@/lib/landlord-scope.server";

async function assertAdmin(context: { supabase: any; userId: string }) {
  const { data } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (!data) throw new Error("Admin access required");
}

/** Admins see everything; vendors are limited to payments for their own meters (also enforced by RLS). */
type BankScope = { vendorId: string | null; column?: "vendor_id" | "landlord_id" };
async function resolveScope(context: { supabase: any; userId: string }): Promise<BankScope> {
  const { data: isAdmin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (isAdmin) return { vendorId: null };
  const { data: isVendor } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "vendor" });
  if (isVendor) return { vendorId: context.userId, column: "vendor_id" };
  const { data: isLandlord } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "landlord" });
  if (isLandlord) return { vendorId: context.userId, column: "landlord_id" };
  throw new Error("Access denied");
}

async function vendorMeterNumbers(supabase: any, vendorId: string, column: "vendor_id" | "landlord_id" = "vendor_id"): Promise<string[]> {
  const out: string[] = [];
  for (let start = 0; start < 20000; start += 1000) {
    const { data, error } = await supabase.from("meters").select("meter_number").eq(column, vendorId).range(start, start + 999);
    if (error) throw new Error(error.message);
    for (const m of data ?? []) if (m.meter_number) out.push(m.meter_number);
    if (!data || data.length < 1000) break;
  }
  return out;
}

export type NcbaPaymentRow = {
  id: string;
  trans_id: string;
  bank: string | null;
  meter_number: string | null;
  trans_time: string | null;
  trans_amount: number;
  narrative: string | null;
  bill_ref_number: string | null;
  mobile: string | null;
  status: string;
  error_code: string | null;
  error_message: string | null;
  sms_status: string | null;
  attempts: number;
  auto_retry_count: number;
  next_retry_at: string | null;
  token: string | null;
  created_at: string;
  updated_at: string;
};

export const listNcbaPayments = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ status: z.enum(["problems", "all", "completed"]).default("problems") }).parse(d ?? {}))
  .handler(async ({ data, context }): Promise<NcbaPaymentRow[]> => {
    await assertAdmin(context as never);
    const supabase = context.supabase as any;
    let q = supabase.from("bank_notifications").select("*").order("created_at", { ascending: false }).limit(200);
    if (data.status === "problems") q = q.in("status", ["failed", "retry_pending", "needs_review", "processing"]);
    if (data.status === "completed") q = q.eq("status", "completed");
    const { data: rows, error } = await q;
    if (error) throw new Error(error.message);
    const tokenIds = (rows ?? []).map((r: any) => r.token_id).filter(Boolean);
    const tokens = new Map<string, string>();
    if (tokenIds.length) {
      const { data: t } = await supabase.from("meter_tokens").select("id, token").in("id", tokenIds);
      for (const x of t ?? []) tokens.set(x.id, x.token);
    }
    return (rows ?? []).map((r: any) => ({
      id: r.id, bank: r.bank ?? null, trans_id: r.trans_id, meter_number: r.meter_number ?? null,
      trans_time: r.trans_time, trans_amount: Number(r.trans_amount ?? 0),
      narrative: r.narrative, bill_ref_number: r.bill_ref_number, mobile: r.mobile, status: r.status,
      error_code: r.error_code, error_message: r.error_message, sms_status: r.sms_status,
      attempts: r.attempts ?? 0, auto_retry_count: r.auto_retry_count ?? 0, next_retry_at: r.next_retry_at,
      token: r.token_id ? (tokens.get(r.token_id) ?? null) : null, created_at: r.created_at, updated_at: r.updated_at,
    }));
  });

const bankSearchSchema = z.object({
  status: z.enum(["problems", "all", "completed"]).default("problems"),
  q: z.string().max(100).default(""),
  bank: z.string().max(50).default(""),
  transId: z.string().max(100).default(""),
  meter: z.string().max(100).default(""),
  mobile: z.string().max(50).default(""),
  name: z.string().max(100).default(""),
  rowStatus: z.string().max(50).default(""),
  minAmount: z.number().nullable().default(null),
  maxAmount: z.number().nullable().default(null),
  from: z.string().max(10).default(""), // YYYY-MM-DD, inclusive
  to: z.string().max(10).default(""),
  sortDir: z.enum(["asc", "desc"]).default("desc"),
  ownerName: z.string().max(100).default(""),
  ownerType: z.enum(["all", "vendor", "landlord", "agent"]).default("all"),
  property: z.string().uuid().or(z.literal("")).default(""),
});
export type BankSearch = z.input<typeof bankSearchSchema>;

/** Strip PostgREST filter syntax characters from free text before using it in ilike/or(). */
const clean = (s: string) => s.replace(/[%,()*\\]/g, " ").trim();

/** Statuses listed under "Needs attention": money may have arrived without a token, or the payment failed. */
export const PROBLEM_STATUSES = ["failed", "rejected", "retry_pending", "needs_review", "processing"];

function applyBankFilters(q: any, f: z.output<typeof bankSearchSchema>) {
  if (f.status === "problems") q = q.in("status", PROBLEM_STATUSES);
  if (f.status === "completed") q = q.eq("status", "completed");
  if (f.rowStatus) q = q.eq("status", f.rowStatus);
  if (f.bank) q = q.eq("bank", f.bank);
  if (clean(f.transId)) q = q.ilike("trans_id", `%${clean(f.transId)}%`);
  if (clean(f.meter)) q = q.ilike("meter_number", `%${clean(f.meter)}%`);
  if (clean(f.mobile)) q = q.ilike("mobile", `%${clean(f.mobile)}%`);
  if (clean(f.name)) q = q.ilike("payer_name", `%${clean(f.name)}%`);
  if (f.minAmount != null) q = q.gte("trans_amount", f.minAmount);
  if (f.maxAmount != null) q = q.lte("trans_amount", f.maxAmount);
  // Date range on the received time shown on the page (Nairobi, UTC+3), inclusive of both days.
  if (/^\d{4}-\d{2}-\d{2}$/.test(f.from)) q = q.gte("created_at", `${f.from}T00:00:00+03:00`);
  if (/^\d{4}-\d{2}-\d{2}$/.test(f.to)) q = q.lte("created_at", `${f.to}T23:59:59.999+03:00`);
  const g = clean(f.q);
  if (g) {
    const p = `%${g}%`;
    q = q.or(`trans_id.ilike.${p},meter_number.ilike.${p},mobile.ilike.${p},payer_name.ilike.${p},bank.ilike.${p},narrative.ilike.${p},business_short_code.ilike.${p}`);
  }
  return q;
}

type OwnerType = "vendor" | "landlord" | "agent";
/** Same precedence as resolveMeterOwner: landlord → agent → vendor. */
function ownerOfMeter(m: any): { id: string; type: OwnerType } | null {
  if (m.landlord_id) return { id: m.landlord_id, type: "landlord" };
  if (m.agent_id) return { id: m.agent_id, type: "agent" };
  if (m.vendor_id && /^[0-9a-f-]{36}$/i.test(m.vendor_id)) return { id: m.vendor_id, type: "vendor" };
  return null;
}

/** Meter numbers whose owner matches the owner filters, or null when no owner filter is set. */
async function ownerMeterNumbers(supabase: any, f: z.output<typeof bankSearchSchema>): Promise<string[] | null> {
  const name = clean(f.ownerName);
  if (!name && f.ownerType === "all") return null;
  let ids: string[] | null = null;
  if (name) {
    const { data: us } = await supabase.from("users").select("id").ilike("name", `%${name}%`).limit(1000);
    ids = (us ?? []).map((u: any) => u.id);
    if (!ids!.length) return [];
  }
  let mq = supabase.from("meters").select("meter_number, landlord_id, agent_id, vendor_id");
  if (f.ownerType === "landlord") mq = mq.not("landlord_id", "is", null);
  else if (f.ownerType === "agent") mq = mq.is("landlord_id", null).not("agent_id", "is", null);
  else if (f.ownerType === "vendor") mq = mq.is("landlord_id", null).is("agent_id", null).not("vendor_id", "is", null);
  if (ids) mq = mq.or(`landlord_id.in.(${ids.join(",")}),agent_id.in.(${ids.join(",")}),vendor_id.in.(${ids.join(",")})`);
  const out: string[] = [];
  for (let start = 0; start < 20000; start += 1000) {
    const { data: ms, error } = await mq.range(start, start + 999);
    if (error) throw new Error(error.message);
    for (const m of ms ?? []) {
      const o = ownerOfMeter(m);
      if (!o || (f.ownerType !== "all" && o.type !== f.ownerType) || (ids && !ids.includes(o.id))) continue;
      if (m.meter_number) out.push(m.meter_number);
    }
    if (!ms || ms.length < 1000) break;
  }
  return out;
}

async function filtered(supabase: any, select: string, f: z.output<typeof bankSearchSchema>, opts?: any, vendorId: string | null = null, column: "vendor_id" | "landlord_id" = "vendor_id") {
  let nums = await ownerMeterNumbers(supabase, f);
  if (vendorId) {
    let own: string[];
    if (column === "landlord_id") {
      const scope = await landlordScope({ supabase, userId: vendorId });
      if (f.property && !scope.properties.some(p => p.id === f.property)) throw new Error("Property not available");
      own = scope.meters.filter(m => !f.property || m.property_id === f.property).map(m => m.meter_number);
    } else own = await vendorMeterNumbers(supabase, vendorId, column);
    nums = nums ? nums.filter((n) => own.includes(n)) : own;
  }
  // Admins and vendors read bank notices together with M-Pesa transactions (RLS-bound view); landlords keep bank notices only.
  const landlord = !!vendorId && column === "landlord_id";
  let q = supabase.from(landlord ? "bank_notifications" : "bank_payment_records").select(landlord ? select : `source, ${select}`, opts);
  q = applyBankFilters(q, f);
  if (nums) q = q.in("meter_number", nums.length ? nums : ["__none__"]);
  // Wrapped: returning the builder from an async fn would execute it (it is thenable).
  return { q };
}

export type BankPaymentExportRow = NcbaPaymentRow & {
  /** "mpesa" rows are M-Pesa transactions: shown for reference, never retried from this page. */
  source: "bank" | "mpesa";
  commission_payer: "owner" | "resident" | null;
  payer_name: string | null;
  business_short_code: string | null;
  trans_type: string | null;
  bank_reference: string | null;
  payment_status: string | null;
  processed_at: string | null;
  commission_percentage: number | null;
  commission_amount: number | null;
  vat_on_commission_percentage: number | null;
  vat_on_commission_amount: number | null;
  net_amount: number | null;
  owner_name: string | null;
  owner_type: "Vendor" | "Landlord" | "Agent" | null;
  /** NCBA payments that are not completed: whether a statement check currently allows one retry. */
  statement_check?: "required" | "verified";
  statement_check_expires_at?: string;
};

async function mapRows(supabase: any, rows: any[], isAdmin: boolean): Promise<BankPaymentExportRow[]> {
  const tokenIds = rows.map((r) => r.token_id).filter(Boolean);
  const tokens = new Map<string, any>();
  for (let i = 0; i < tokenIds.length; i += 200) {
    const { data: t } = await supabase.from("meter_tokens")
      .select("id, token, commission_percentage, commission_amount, vat_on_commission_percentage, vat_on_commission_amount, net_amount, commission_payer, commission_owner_name, commission_owner_type")
      .in("id", tokenIds.slice(i, i + 200));
    for (const x of t ?? []) tokens.set(x.id, x);
  }
  // Batched owner lookup: meter_number → meter → owner (landlord → agent → vendor) → user name.
  const nums = [...new Set(rows.map((r) => r.meter_number).filter(Boolean))] as string[];
  const ownerByNum = new Map<string, { id: string; type: OwnerType }>();
  for (let i = 0; i < nums.length; i += 200) {
    const { data: ms } = await supabase.from("meters").select("meter_number, landlord_id, agent_id, vendor_id").in("meter_number", nums.slice(i, i + 200));
    for (const m of ms ?? []) { const o = ownerOfMeter(m); if (o) ownerByNum.set(m.meter_number, o); }
  }
  const uids = [...new Set([...ownerByNum.values()].map((o) => o.id))];
  const nameById = new Map<string, string>();
  for (let i = 0; i < uids.length; i += 200) {
    const { data: us } = await supabase.from("users").select("id, name").in("id", uids.slice(i, i + 200));
    for (const u of us ?? []) nameById.set(u.id, u.name);
  }
  // Statement checks still usable for a retry; they gate administrators only.
  const checkIds = rows.filter((r) => r.source !== "mpesa" && r.status !== "completed" && retryNeedsStatementCheck(r, isAdmin)).map((r) => r.id as string);
  const statusById = new Map<string, string>(rows.map((r) => [r.id, r.status]));
  const verifiedUntil = new Map<string, string>();
  for (let i = 0; i < checkIds.length; i += 200) {
    const { data: cs } = await supabase.from("bank_payment_verifications")
      .select("notification_id, outcome, consumed_at, expires_at, no_token_confirmed, existing_token")
      .in("notification_id", checkIds.slice(i, i + 200)).eq("outcome", "matched").is("consumed_at", null);
    for (const c of cs ?? []) if (statementCheckCovers(c, statusById.get(c.notification_id) ?? "")) verifiedUntil.set(c.notification_id, c.expires_at);
  }
  const needsCheck = new Set(checkIds);
  const typeLabel = { vendor: "Vendor", landlord: "Landlord", agent: "Agent" } as const;
  const n = (v: any) => (v == null ? null : Number(v));
  return rows.map((r) => {
    const t = r.token_id ? tokens.get(r.token_id) : null;
    return {
      source: r.source === "mpesa" ? "mpesa" as const : "bank" as const,
      id: r.id, bank: r.bank ?? null, trans_id: r.trans_id, meter_number: r.meter_number ?? null,
      trans_time: r.trans_time, trans_amount: Number(r.trans_amount ?? 0),
      narrative: r.narrative, bill_ref_number: r.bill_ref_number, mobile: r.mobile, status: r.status,
      error_code: r.error_code, error_message: r.error_message, sms_status: r.sms_status,
      attempts: r.attempts ?? 0, auto_retry_count: r.auto_retry_count ?? 0, next_retry_at: r.next_retry_at,
      token: t?.token ?? null, created_at: r.created_at, updated_at: r.updated_at,
      payer_name: r.payer_name ?? null, business_short_code: r.business_short_code ?? null,
      trans_type: r.trans_type ?? null, bank_reference: r.bank_reference ?? null,
      payment_status: r.payment_status ?? null, processed_at: r.processed_at ?? null,
      commission_percentage: n(t?.commission_percentage), commission_amount: n(t?.commission_amount),
      vat_on_commission_percentage: n(t?.vat_on_commission_percentage), vat_on_commission_amount: n(t?.vat_on_commission_amount),
      net_amount: n(t?.net_amount),
      commission_payer: t?.commission_payer ?? null,
      owner_name: t?.commission_owner_name ?? (() => { const o = r.meter_number ? ownerByNum.get(r.meter_number) : null; return o ? (nameById.get(o.id) ?? null) : null; })(),
      ...(needsCheck.has(r.id) ? (verifiedUntil.has(r.id)
        ? { statement_check: "verified" as const, statement_check_expires_at: verifiedUntil.get(r.id)! }
        : { statement_check: "required" as const }) : {}),
      owner_type: t?.commission_owner_type ? typeLabel[t.commission_owner_type as OwnerType] : (() => { const o = r.meter_number ? ownerByNum.get(r.meter_number) : null; return o ? typeLabel[o.type] : null; })(),
    };
  });
}

const COLS = "id, bank, trans_id, meter_number, trans_time, trans_amount, narrative, bill_ref_number, mobile, status, error_code, error_message, sms_status, attempts, auto_retry_count, next_retry_at, token_id, created_at, updated_at, payer_name, business_short_code, trans_type, bank_reference, payment_status, processed_at";

/** One page of bank payments with all filters applied in the database. Admin only. */
export const searchBankPayments = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    bankSearchSchema.extend({ page: z.number().int().min(1).max(100000).default(1), pageSize: z.number().int().min(10).max(200).default(50) }).parse(d ?? {}))
  .handler(async ({ data, context }) => {
    const { vendorId, column } = await resolveScope(context as never);
    const supabase = context.supabase as any;
    const start = (data.page - 1) * data.pageSize;
    let { q } = await filtered(supabase, COLS, data, { count: "exact" }, vendorId, column);
    q = q.order("created_at", { ascending: data.sortDir === "asc" }).order("id").range(start, start + data.pageSize - 1);
    const { data: rows, error, count } = await q;
    if (error) throw new Error(error.message);
    const banks = column === "landlord_id" ? [{ bank: "NCBA" }, { bank: "SIDIAN" }] : [{ bank: "M-PESA" }, { bank: "NCBA" }, { bank: "SIDIAN" }];
    const bankOptions = [...new Set<string>((banks ?? []).map((b: any) => b.bank).filter(Boolean))].sort();
    return { rows: await mapRows(supabase, rows ?? [], vendorId === null), total: count ?? 0, bankOptions };
  });

/** Every row matching the filters (paged through in the database) for export. Admin only. */
export const exportBankPayments = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => bankSearchSchema.parse(d ?? {}))
  .handler(async ({ data, context }) => {
    const { vendorId, column } = await resolveScope(context as never);
    const supabase = context.supabase as any;
    const all: any[] = [];
    for (let start = 0; column === "landlord_id" || start < 50000; start += 1000) {
      let { q } = await filtered(supabase, COLS, data, undefined, vendorId, column);
      q = q.order("created_at", { ascending: data.sortDir === "asc" }).order("id").range(start, start + 999);
      const { data: rows, error } = await q;
      if (error) throw new Error(error.message);
      all.push(...(rows ?? []));
      if (!rows || rows.length < 1000) break;
    }
    return mapRows(supabase, all, vendorId === null);
  });


/** Scoped retry, optionally correcting and claiming the payment atomically. */
export const retryNcbaPayment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid(), correction: meterCorrectionSchema.optional() }).parse(d))
  .handler(async ({ data, context }) => {
    // Vendors only see (via RLS) and can retry payments for their own meters.
    const scope = await resolveScope(context as never);
    const { data: row } = await (context.supabase as any).from("bank_notifications").select("status, bank").eq("id", data.id).maybeSingle();
    if (!row) throw new Error("Payment not found");
    if (row.status === "completed") return { status: "completed", message: "Already completed — no new token generated." };
    if (row.status === "processing") throw new Error("This payment is being processed right now. Try again in a minute.");
    const { vendNcbaNotification } = await import("@/lib/ncba.server");
    // An administrator's NCBA retry needs a matched statement check, used once. Vendors and landlords retry freely.
    let checkId: string | null = null;
    if (retryNeedsStatementCheck(row, scope.vendorId === null)) {
      const { claimStatementCheck } = await import("@/lib/bank-payment-verification.server");
      checkId = await claimStatementCheck(data.id, row.status, context.userId);
      if (!checkId) throw new Error("Verify this payment against the NCBA statement before retrying it.");
    }
    const release = async () => {
      if (!checkId) return;
      const { releaseStatementCheck } = await import("@/lib/bank-payment-verification.server");
      await releaseStatementCheck(checkId);
    };
    if (data.correction) {
      const { data: claimed, error } = await (context.supabase as any).rpc("correct_bank_payment_meter_for_retry", {
        p_id: data.id, p_meter: data.correction.meter_number,
        p_updated_at: data.correction.expected_updated_at, p_reason: data.correction.correction_reason,
      });
      // Nothing was sent to the meter supplier, so the check stays usable.
      if (error || !claimed) { await release(); throw new Error(error?.message ?? "Payment changed. Refresh and try again."); }
      return vendNcbaNotification(data.id, { manual: true, actorId: context.userId, claimedNotification: claimed });
    }
    const result = await vendNcbaNotification(data.id, { manual: true, actorId: context.userId });
    if (result.status === "processing" || result.status === "missing") await release();
    return result;
  });

/** Administrator records what the bank statement shows for a payment; a match allows one retry. */
export const verifyBankPaymentStatement = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => statementCheckSchema.parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context as never);
    const { data: payment } = await (context.supabase as any).from("bank_notifications")
      .select("id, bank, trans_id, ft_ref, trans_amount, status, meter_number, token_id").eq("id", data.id).maybeSingle();
    if (!payment) throw new Error("Payment not found");
    if (!requiresStatementCheck(payment)) throw new Error("Statement checks apply to NCBA payments only.");
    if (payment.status === "completed") throw new Error("This payment is already completed.");
    if (payment.status === "processing") throw new Error("This payment is being processed right now. Try again in a minute.");
    if (data.statement_date > new Date(Date.now() + 86_400_000).toISOString().slice(0, 10)) throw new Error("The statement date cannot be in the future.");
    const { recordStatementCheck } = await import("@/lib/bank-payment-verification.server");
    return recordStatementCheck(payment, data, context.userId);
  });

export type StatementCheckRecord = {
  id: string; created_at: string; outcome: string; statement_reference: string; statement_amount: number;
  statement_date: string; no_token_confirmed: boolean; existing_token: boolean; notes: string | null;
  verified_by_name: string | null; expires_at: string | null; consumed_at: string | null; consumed_by_name: string | null;
};

/** Statement-check history for one payment, newest first (administrators only). */
export const listBankPaymentVerifications = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }): Promise<StatementCheckRecord[]> => {
    await assertAdmin(context as never);
    const { data: rows, error } = await (context.supabase as any).from("bank_payment_verifications")
      .select("id, created_at, outcome, statement_reference, statement_amount, statement_date, no_token_confirmed, existing_token, notes, verified_by, expires_at, consumed_at, consumed_by")
      .eq("notification_id", data.id).order("created_at", { ascending: false }).order("id").limit(50);
    if (error) throw new Error("Could not load the statement checks.");
    const ids = [...new Set((rows ?? []).flatMap((r: any) => [r.verified_by, r.consumed_by]).filter(Boolean))] as string[];
    const names = new Map<string, string>();
    if (ids.length) {
      const { data: us } = await (context.supabase as any).from("users").select("id, name, email").in("id", ids);
      for (const u of us ?? []) names.set(u.id, u.name ?? u.email);
    }
    return (rows ?? []).map((r: any) => ({
      id: r.id, created_at: r.created_at, outcome: r.outcome, statement_reference: r.statement_reference,
      statement_amount: Number(r.statement_amount), statement_date: r.statement_date,
      no_token_confirmed: r.no_token_confirmed, existing_token: r.existing_token, notes: r.notes,
      verified_by_name: names.get(r.verified_by) ?? null, expires_at: r.expires_at, consumed_at: r.consumed_at,
      consumed_by_name: r.consumed_by ? (names.get(r.consumed_by) ?? null) : null,
    }));
  });

/** Run queued automatic retries that are due now. */
export const runDueNcbaRetries = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context as never);
    const { processDueNcbaRetries } = await import("@/lib/ncba.server");
    const r = await processDueNcbaRetries(10);
    return { processed: r.length, completed: r.filter((x) => x.status === "completed").length };
  });
