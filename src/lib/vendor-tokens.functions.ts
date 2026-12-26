import { tokenHistoryPageSchema, type TokenHistoryPage } from "@/lib/token-history-pagination";
import { commissionFromRow, type CommissionInfo } from "@/lib/commission";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { normalizeMeterSearch } from "./meter-search";

export type VendorTokenAction =
  | "credit"
  | "set_max_overdraft"
  | "clear_tamper"
  | "clear_credit";

export type VendorTokenMeterMatch = {
  id: string;
  meter_number: string;
  serial_number: string;
  type: string;
  status: string;
  price_per_unit: number;
  commission_percentage: number;
  vat_on_commission_percentage: number;
  commission_is_default: boolean;
  sgc: number | null;
  krn: number | null;
  ti: number | null;
  ea: number | null;
  ken: number | null;
  unit_label: string | null;
  property_name: string | null;
  zone_name: string | null;
  vending_software_name: string | null;
  customer_id: string | null;
  customer_name: string | null;
  customer_phone: string | null;
};

export type VendorIssuedToken = {
  id: string;
  meter_id: string;
  meter_number: string;
  action: VendorTokenAction;
  token: string;
  units: number;
  amount: number;
  /** Commission/VAT deducted from the payment before vending. */
  commission: CommissionInfo | null;
  reference: string | null;
  customer_phone: string | null;
  sms_requested: boolean;
  status: "issued" | "revoked" | "expired";
  expires_at: string;
  revoked_at: string | null;
  revoke_reason: string | null;
  issued_by_name: string | null;
  created_at: string;
};

const tokenAction = z.enum(["credit", "set_max_overdraft", "clear_tamper", "clear_credit"]);

/** 20-digit STS-style token, formatted in groups of four. */
function generateTokenValue() {
  let out = "";
  for (let i = 0; i < 20; i += 1) out += Math.floor(Math.random() * 10);
  return out.replace(/(\d{4})(?=\d)/g, "$1-");
}

function effectiveStatus(row: any): "issued" | "revoked" | "expired" {
  if (row.status === "issued" && new Date(row.expires_at).getTime() < Date.now()) return "expired";
  return row.status;
}

async function vendorMeterIds(supabase: any, vendorId: string): Promise<string[]> {
  const { data } = await supabase.from("meters").select("id").eq("vendor_id", vendorId);
  return (data ?? []).map((m: any) => m.id as string);
}

async function serialize(supabase: any, rows: any[]): Promise<VendorIssuedToken[]> {
  if (!rows.length) return [];
  const meterIds = [...new Set(rows.map((r) => r.meter_id))];
  const { data: meters } = await supabase
    .from("meters")
    .select("id, meter_number")
    .in("id", meterIds);
  const meterById = new Map<string, string>(
    (meters ?? []).map((m: any) => [m.id as string, m.meter_number as string]),
  );

  const actorIds = [...new Set(rows.map((r) => r.issued_by).filter(Boolean))] as string[];
  const actorById = new Map<string, string>();
  if (actorIds.length) {
    const { data: users } = await supabase.from("users").select("id, name, email").in("id", actorIds);
    for (const u of (users ?? []) as any[]) actorById.set(u.id, u.name ?? u.email ?? u.id);
  }

  return rows.map((r) => ({
    id: r.id,
    meter_id: r.meter_id,
    meter_number: meterById.get(r.meter_id) ?? "—",
    action: r.action as VendorTokenAction,
    token: r.token,
    units: Number(r.units ?? 0),
    amount: Number(r.amount ?? 0),
    commission: commissionFromRow(r),
    reference: r.reference ?? null,
    customer_phone: r.customer_phone ?? null,
    sms_requested: !!r.sms_requested,
    status: effectiveStatus(r),
    expires_at: r.expires_at,
    revoked_at: r.revoked_at ?? null,
    revoke_reason: r.revoke_reason ?? null,
    issued_by_name: r.issued_by ? (actorById.get(r.issued_by) ?? null) : null,
    created_at: r.created_at,
  }));
}

/** Search only the signed-in vendor's own meters. */
export const searchVendorTokenMeters = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({ q: z.string().trim().min(2, "Enter at least 2 characters") }).parse(d),
  )
  .handler(async ({ data, context }): Promise<VendorTokenMeterMatch[]> => {
    const { assertVendor, loadVendorScope } = await import("@/lib/vendor.server");
    const vendorId = await assertVendor(context as never);
    const scope = await loadVendorScope(context.supabase as never, vendorId);
    const q = normalizeMeterSearch(data.q);
    const residentById = new Map(scope.residents.map((r) => [r.id, r]));
    const { data: pricingDefaults } = await (context.supabase as any)
      .from("pricing_settings")
      .select("commission_percentage, vat_on_commission_percentage")
      .maybeSingle();
    const defComm = Number(pricingDefaults?.commission_percentage ?? 0);
    const defVat = Number(pricingDefaults?.vat_on_commission_percentage ?? 0);

    return scope.meters
      .filter((m) => {
        const resident = m.resident_id ? residentById.get(m.resident_id) : null;
        return [m.meter_number, m.serial_number, resident?.name, resident?.phone, resident?.email]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(q));
      })
      .slice(0, 25)
      .map((m) => {
        const resident = m.resident_id ? residentById.get(m.resident_id) : null;
        return {
          id: m.id,
          meter_number: m.meter_number,
          serial_number: m.serial_number,
          type: m.type,
          status: m.status,
          price_per_unit: Number(m.price_per_unit ?? 0),
          commission_percentage: m.commission_percentage == null ? defComm : Number(m.commission_percentage),
          vat_on_commission_percentage: m.vat_on_commission_percentage == null ? defVat : Number(m.vat_on_commission_percentage),
          commission_is_default: m.commission_percentage == null && m.vat_on_commission_percentage == null,
          sgc: m.sgc,
          krn: m.krn,
          ti: m.ti,
          ea: m.ea,
          ken: m.ken,
          unit_label: m.unit_label,
          property_name: m.property_name,
          zone_name: m.zone_name,
          vending_software_name: m.vending_software_name ?? null,
          customer_id: resident?.id ?? null,
          customer_name: resident?.name ?? null,
          customer_phone: resident?.phone ?? null,
        } satisfies VendorTokenMeterMatch;
      });
  });

/** Issue a token against one of the vendor's own meters. */
export const issueVendorMeterToken = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        meter_id: z.string().uuid(),
        action: tokenAction,
        units: z.number().nonnegative().default(0),
        amount: z.number().nonnegative().default(0),
        reference: z.string().trim().max(120).optional().nullable(),
        customer_phone: z.string().trim().max(30).optional().nullable(),
        sms_requested: z.boolean().default(false),
        expires_in_days: z.number().int().min(1).max(365).default(30),
        vend_by_unit: z.boolean().optional().default(false),
        request_id: z.string().trim().max(100).optional().nullable(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }): Promise<VendorIssuedToken> => {
    const { assertVendor, logVendorAction } = await import("@/lib/vendor.server");
    const vendorId = await assertVendor(context as never);
    const supabase = context.supabase as any;

    const { data: meter, error: meterErr } = await supabase
      .from("meters")
      .select("id, status, vendor_id")
      .eq("id", data.meter_id)
      .maybeSingle();
    if (meterErr) throw new Error(meterErr.message);
    if (!meter || (meter as any).vendor_id !== vendorId) throw new Error("Meter not found");
    if ((meter as any).status !== "active")
      throw new Error("This meter is not active — activate it before issuing tokens");
    if (data.action === "credit" && data.amount <= 0)
      throw new Error("Enter an amount greater than zero");
    if (data.action === "set_max_overdraft" && data.units <= 0)
      throw new Error("Enter a max overdraft limit greater than zero");
    if (data.sms_requested && (data.customer_phone ?? "").trim().length < 7)
      throw new Error("Enter a valid phone number for SMS delivery");

    const { vendMeterToken } = await import("@/lib/vending/vend.server");
    const { row } = await vendMeterToken(supabase, {
      meterId: data.meter_id,
      action: data.action,
      units: data.units,
      amount: data.amount,
      vendByUnit: data.vend_by_unit,
      reference: data.reference ?? null,
      customerPhone: data.customer_phone ?? null,
      smsRequested: data.sms_requested,
      expiresInDays: data.expires_in_days,
      actorId: context.userId,
      requestId: data.request_id ?? null,
    });


    await logVendorAction(
      supabase,
      vendorId,
      "VENDOR_TOKEN_REQUESTED",
      { type: "meter_token", id: (row as any).id },
      { meter_id: data.meter_id, action: data.action, amount: data.amount },
    );

    const [serialized] = await serialize(supabase, [row]);
    return serialized!;
  });

/** Recent tokens on the vendor's meters, optionally scoped to one meter. */
export const listVendorMeterTokens = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => tokenHistoryPageSchema.extend({
    meter_id: z.string().uuid().optional().nullable(),
    source: z.enum(["all", "admin", "vendor"]).optional(),
  }).parse(d ?? {}))
  .handler(async ({ data, context }): Promise<TokenHistoryPage<VendorIssuedToken>> => {
    const { assertVendor } = await import("@/lib/vendor.server");
    const vendorId = await assertVendor(context as never);
    const { readTokenHistoryPage } = await import("@/lib/token-history.server");
    // Vendors cannot read other users' roles; the source filter needs them.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const result = await readTokenHistoryPage(context.supabase, data, vendorId, supabaseAdmin);
    return { ...result, rows: await serialize(context.supabase, result.rows) };
  });
