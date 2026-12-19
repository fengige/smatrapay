// Shared resident logic for the web portal's server functions and the phone app's API operations.
import { unitsFromAmount } from "@/lib/token-units";
import { canRetryVend, tokenVisible, validatePurchaseAmount } from "./resident-portal";
import { ownsResidentPhoto } from "./resident-photos";
import { residentScope, residentOwnerNames as names } from "./resident-portal.functions";
import type { PurchaseRow } from "./resident-portal.functions";

export async function residentHome(context: any) {
    const s = await residentScope(context as any);
    const { db } = s;
    const meterIds = s.meters.map((m) => m.id);
    const [suppliers, software, lastTokens, purchases, jobs, notes, profile] = await Promise.all([
      s.meters.length ? db.from("meter_suppliers").select("id, name").in("id", s.meters.map((m) => m.supplier_id).filter(Boolean)) : { data: [] },
      s.meters.length ? db.from("vending_software").select("vending_software_id, name").in("vending_software_id", s.meters.map((m) => m.vending_software_id).filter(Boolean)) : { data: [] },
      meterIds.length ? db.from("meter_tokens").select("meter_id, created_at").in("meter_id", meterIds).eq("action", "credit").order("created_at", { ascending: false }).limit(200) : { data: [] },
      db.from("resident_token_purchases").select("id, meter_id, amount, status, created_at, mpesa_receipt_number").eq("resident_id", context.userId).order("created_at", { ascending: false }).limit(200),
      db.from("service_requests").select("id, request_number, issue_type, status, created_at").eq("resident_id", context.userId).order("created_at", { ascending: false }).limit(50),
      db.from("notifications").select("id, title, message, read_at, created_at").eq("user_id", context.userId).order("created_at", { ascending: false }).limit(5),
      db.from("users").select("name, email, phone").eq("id", context.userId).maybeSingle(),
    ]);
    const owners = await names(db, s.meters.flatMap((m) => [m.landlord_id, m.agent_id, m.vendor_id]).concat(s.properties.map((p: any) => p.landlord_id)));
    const supMap = new Map((suppliers.data ?? []).map((r: any) => [r.id, r.name]));
    const swMap = new Map((software.data ?? []).map((r: any) => [r.vending_software_id, r.name]));
    const lastByMeter = new Map<string, string>();
    for (const t of lastTokens.data ?? []) if (!lastByMeter.has(t.meter_id)) lastByMeter.set(t.meter_id, t.created_at);
    const unitMap = new Map(s.units.map((u: any) => [u.id, u]));
    const propMap = new Map(s.properties.map((p: any) => [p.id, p]));
    const asgByUnit = new Map(s.assignments.map((a: any) => [a.unit_id, a]));

    const meters = s.meters.map((m) => {
      const u: any = unitMap.get(m.unit_id); const p: any = u ? propMap.get(u.property_id) : null;
      const ownerId = m.landlord_id ?? m.agent_id ?? m.vendor_id;
      return {
        id: m.id, meter_number: m.meter_number, type: m.type ?? "Electricity", status: m.status,
        supplier: String(supMap.get(m.supplier_id) ?? "—"), vending_software: String(swMap.get(m.vending_software_id) ?? "—"),
        unit_number: u?.unit_number ?? "—", property_name: p?.name ?? "—",
        owner: ownerId ? owners.get(ownerId) ?? "—" : "—",
        owner_type: m.landlord_id ? "Landlord" : m.agent_id ? "Agent" : m.vendor_id ? "Vendor" : null,
        last_purchase_at: lastByMeter.get(m.id) ?? null,
        price_per_unit: Number(m.price_per_unit ?? 0),
      };
    });
    const homes = s.units.map((u: any) => {
      const p: any = propMap.get(u.property_id); const a: any = asgByUnit.get(u.id);
      return {
        unit_id: u.id, unit_number: u.unit_number, building: u.building, unit_type: u.unit_type,
        property_name: p?.name ?? "—",
        address: [p?.address_line1, p?.estate, p?.city].filter(Boolean).join(", ") || "—",
        landlord: p?.landlord_id ? owners.get(p.landlord_id) ?? "—" : "—",
        lease_start: a?.start_date ?? null, lease_end: a?.end_date ?? null,
        meters: meters.filter((m) => s.meters.find((x) => x.id === m.id)?.unit_id === u.id).map((m) => `${m.type} · ${m.meter_number}`),
      };
    });
    const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0);
    const pRows = purchases.data ?? [];
    const meterNo = new Map(s.meters.map((m) => [m.id, m.meter_number]));
    return {
      name: profile.data?.name ?? profile.data?.email ?? "Resident",
      homes, meters,
      paidThisMonth: pRows.filter((p: any) => ["vended", "vend_failed", "paid", "vending"].includes(p.status) && p.created_at >= monthStart.toISOString())
        .reduce((a: number, p: any) => a + Number(p.amount), 0),
      activeJobs: (jobs.data ?? []).filter((j: any) => !["resolved", "closed", "cancelled"].includes(j.status)).length,
      recentJobs: (jobs.data ?? []).slice(0, 5),
      recentPurchases: (pRows as any[]).slice(0, 5).map((p: any) => ({ id: p.id as string, status: p.status as string, created_at: p.created_at as string, amount: Number(p.amount), meter_number: (meterNo.get(p.meter_id) ?? "—") as string })),
      notifications: notes.data ?? [],
    };
}

export async function quoteResidentPurchase(context: any, data: { meter_id: string; amount: number }) {
    const s = await residentScope(context as any);
    const m = s.meters.find((x) => x.id === data.meter_id);
    if (!m) throw new Error("Meter not found");
    const err = validatePurchaseAmount(data.amount);
    if (err) throw new Error(err);
    const { currentCommissionTerms } = await import("./vending/commission-terms.server");
    const b = await currentCommissionTerms(s.db, m, data.amount);
    const price = Number(m.price_per_unit ?? 0);
    return { ...b, estimated_units: price > 0 ? unitsFromAmount(b.net_amount, price) : null, total_to_pay: data.amount };
}

export async function startResidentPurchase(context: any, data: { meter_id: string; amount: number; phone: string; request_id: string }, base: string) {
    const s = await residentScope(context as any);
    const { db } = s;
    const m = s.meters.find((x) => x.id === data.meter_id);
    if (!m) throw new Error("Meter not found");
    if (m.status !== "active") throw new Error("This meter is not active. Contact your property manager.");
    if (!m.vending_software_id) throw new Error("This meter cannot sell tokens online yet. Contact your property manager.");
    const err = validatePurchaseAmount(data.amount);
    if (err) throw new Error(err);

    // Idempotent: repeated clicks with the same request id return the same purchase.
    const { data: existing } = await db.from("resident_token_purchases").select("id, status").eq("request_id", `${context.userId}:${data.request_id}`).maybeSingle();
    if (existing) return { id: existing.id as string, status: existing.status as string, message: "Purchase already started." };

    const ownerId = m.landlord_id ?? m.agent_id ?? (/^[0-9a-f-]{36}$/i.test(m.vendor_id ?? "") ? m.vendor_id : null);
    const { mpesaConfigFor } = await import("./mpesa.server");
    const cfg = await mpesaConfigFor(db, ownerId);
    if (!cfg) throw new Error("M-Pesa payments are not set up for this meter yet. Please contact your property manager.");

    const { normalizeMsisdn, getDarajaToken, darajaPost, darajaTimestamp, stkPassword } = await import("./mpesa.server");
    const msisdn = normalizeMsisdn(data.phone);
    const purchaseId = crypto.randomUUID();
    const { prepareCommissionTerms } = await import("./vending/commission-terms.server");
    await prepareCommissionTerms(db, m, `${m.id}:credit:resident:${purchaseId}`, data.amount);
    const { data: purchase, error } = await db.from("resident_token_purchases").insert({
      id: purchaseId,
      resident_id: context.userId, meter_id: m.id, amount: data.amount, phone: msisdn,
      request_id: `${context.userId}:${data.request_id}`, status: "initiated",
    }).select("id").single();
    if (error) throw new Error("Could not start the purchase. Please try again.");

    const fail = async (msg: string) => {
      await db.from("resident_token_purchases").update({ status: "payment_failed", error_message: msg }).eq("id", purchase.id);
      return { id: purchase.id as string, status: "payment_failed", message: msg };
    };
    let token: string;
    try { token = await getDarajaToken(cfg.environment, cfg.consumer_key, cfg.consumer_secret); }
    catch { return fail("M-Pesa is unavailable right now. You have not been charged."); }
    const ts = darajaTimestamp();
    const res = await darajaPost(cfg.environment, "/mpesa/stkpush/v1/processrequest", token, {
      BusinessShortCode: cfg.business_short_code,
      Password: stkPassword(cfg.business_short_code, cfg.passkey, ts),
      Timestamp: ts,
      TransactionType: cfg.transaction_type || "CustomerPayBillOnline",
      Amount: Math.round(data.amount),
      PartyA: msisdn, PartyB: cfg.business_short_code, PhoneNumber: msisdn,
      CallBackURL: `${base}/api/public/mpesa/stk-callback`,
      AccountReference: String(m.meter_number).slice(0, 12),
      TransactionDesc: "Prepaid token",
    });
    const body: any = res.body ?? {};
    if (!(res.ok && String(body.ResponseCode ?? "") === "0")) {
      return fail(body.errorMessage ?? body.ResponseDescription ?? "M-Pesa did not accept the request. You have not been charged.");
    }
    const { data: tx } = await db.from("mpesa_transactions").insert({
      payment_method_id: cfg.payment_method_id, user_id: context.userId, environment: cfg.environment, flow: "stk",
      merchant_request_id: body.MerchantRequestID ?? null, checkout_request_id: body.CheckoutRequestID,
      phone_number: msisdn, amount: data.amount, account_reference: m.meter_number, status: "pending",
      result_desc: body.CustomerMessage ?? "Request accepted",
    }).select("id").single();
    await db.from("resident_token_purchases").update({
      status: "pending_payment", checkout_request_id: body.CheckoutRequestID, mpesa_transaction_id: tx?.id ?? null,
    }).eq("id", purchase.id);
    return { id: purchase.id as string, status: "pending_payment", message: "Check your phone and enter your M-Pesa PIN." };
}

export async function readResidentPurchase(context: any, data: { id: string }) {
    const s = await residentScope(context as any);
    const { data: p } = await s.db.from("resident_token_purchases").select("*").eq("id", data.id).eq("resident_id", context.userId).maybeSingle();
    if (!p) throw new Error("Purchase not found");
    let token: any = null;
    if (tokenVisible(p.status) && p.token_id) {
      const { data: t } = await s.db.from("meter_tokens").select("token, units, net_amount, commission_amount, vat_on_commission_amount, amount, commission_payer").eq("id", p.token_id).maybeSingle();
      token = t;
    }
    const meter = s.meters.find((m) => m.id === p.meter_id);
    return {
      id: p.id, status: p.status as string, amount: Number(p.amount), phone: p.phone, created_at: p.created_at,
      receipt: p.mpesa_receipt_number, error: p.error_message, meter_number: meter?.meter_number ?? "—",
      meter_type: meter?.type ?? "—", token,
    };
}

export async function retryResidentPurchase(context: any, data: { id: string }) {
    const s = await residentScope(context as any);
    const { data: p } = await s.db.from("resident_token_purchases").select("status").eq("id", data.id).eq("resident_id", context.userId).maybeSingle();
    if (!p) throw new Error("Purchase not found");
    if (!canRetryVend(p.status)) throw new Error("This purchase cannot be retried.");
    const { vendResidentPurchase } = await import("./resident-purchase.server");
    return vendResidentPurchase(data.id);
}

export async function listResidentPurchases(context: any, data: { status?: string | undefined; meter_id?: string | undefined; from?: string | undefined; to?: string | undefined; q?: string | undefined }) {
    const s = await residentScope(context as any);
    let q = s.db.from("resident_token_purchases").select("id, meter_id, amount, status, created_at, mpesa_receipt_number, error_message")
      .eq("resident_id", context.userId).order("created_at", { ascending: false }).limit(500);
    if (data.status) q = q.eq("status", data.status);
    if (data.meter_id) q = q.eq("meter_id", data.meter_id);
    if (data.from) q = q.gte("created_at", `${data.from}T00:00:00+03:00`);
    if (data.to) q = q.lte("created_at", `${data.to}T23:59:59.999+03:00`);
    const { data: rows, error } = await q;
    if (error) throw new Error(error.message);
    // Meters the resident no longer holds still show their own past purchases.
    const ids = [...new Set((rows ?? []).map((r: any) => r.meter_id))];
    const { data: ms } = ids.length ? await s.db.from("meters").select("id, meter_number, type").in("id", ids) : { data: [] };
    const M = new Map((ms ?? []).map((m: any) => [m.id, m]));
    let out: PurchaseRow[] = ((rows ?? []) as any[]).map((r: any) => ({
      id: r.id, meter_id: r.meter_id, status: r.status, created_at: r.created_at,
      mpesa_receipt_number: r.mpesa_receipt_number ?? null, error_message: r.error_message ?? null, amount: Number(r.amount),
      meter_number: (M.get(r.meter_id) as any)?.meter_number ?? "—", meter_type: (M.get(r.meter_id) as any)?.type ?? "—",
    }));
    const term = data.q?.trim().toLowerCase();
    if (term) out = out.filter((r) => [r.meter_number, r.mpesa_receipt_number].some((v) => String(v ?? "").toLowerCase().includes(term)));
    return out;
}

export async function createResidentRequest(context: any, data: { meter_id: string; issue_type: string; priority: "low" | "medium" | "high"; description: string; preferred_date?: string | undefined; photo_paths: string[] }) {
    const s = await residentScope(context as any);
    const m = s.meters.find((x) => x.id === data.meter_id);
    if (!m) throw new Error("Meter not found");
    const vendorId = /^[0-9a-f-]{36}$/i.test(m.vendor_id ?? "") ? m.vendor_id : null;
    if (!vendorId) throw new Error("This meter has no managing vendor yet. Please contact your property manager.");
    if (data.photo_paths.some((path) => !ownsResidentPhoto(path, context.userId))) throw new Error("Invalid photo attachment");
    const { data: created, error } = await s.db.rpc("create_resident_service_request", {
      p_resident: context.userId, p_meter: m.id, p_vendor: vendorId, p_issue: data.issue_type,
      p_priority: data.priority, p_description: data.description, p_preferred: data.preferred_date || null,
      p_photos: [...new Set(data.photo_paths)],
    });
    if (error) throw new Error("Could not submit the request. Please try again.");
    return { request_number: created.request_number as string };
}

export async function updateResidentProfile(context: any, data: { name: string; phone?: string | undefined; address?: string | undefined }) {
    await residentScope(context as any);
    // Only contact fields; status, roles and email stay with the existing account workflow.
    const { error } = await context.supabase.from("users")
      .update({ name: data.name, phone: data.phone || null, address: data.address || null, updated_by: context.userId })
      .eq("id", context.userId);
    if (error) throw new Error(error.message);
    return { ok: true };
}

/** The resident's own service requests, newest first. */
export async function listResidentRequests(context: any) {
  const s = await residentScope(context as any);
  const { data, error } = await s.db.from("service_requests")
    .select("id, request_number, issue_type, status, priority, description, created_at")
    .eq("resident_id", context.userId).order("created_at", { ascending: false }).limit(100);
  if (error) throw new Error("Could not load your requests. Please try again.");
  return (data ?? []) as any[];
}
