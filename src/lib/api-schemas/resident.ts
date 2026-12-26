// Contract of the resident phone app's operations. Installed app builds depend on these shapes: add fields, never rename.
import { z } from "zod/v4";

const when = z.iso.datetime({ offset: true });

export const SignInInput = z.object({
  username: z.string().trim().min(1).max(254),
  password: z.string().min(1).max(256),
  // Six-digit authenticator code, sent only after the first answer asked for it.
  code: z.string().trim().regex(/^\d{6}$/).optional(),
});
export const SignInOutput = z.object({
  codeRequired: z.boolean(),
  accessToken: z.string().nullable(),
  refreshToken: z.string().nullable(),
  expiresAt: z.number().nullable(),
});

export const Meter = z.object({
  id: z.uuid(), meterNumber: z.string(), type: z.string(), status: z.string().nullable(),
  unitNumber: z.string(), propertyName: z.string(), pricePerUnit: z.number(), lastPurchaseAt: when.nullable(),
});
export const Purchase = z.object({
  id: z.uuid(), meterNumber: z.string(), meterType: z.string(), amount: z.number(), status: z.string(),
  createdAt: when, receipt: z.string().nullable(), error: z.string().nullable(),
});
export const PurchaseDetail = Purchase.extend({
  phone: z.string().nullable(),
  token: z.object({ token: z.string(), units: z.number().nullable(), netAmount: z.number().nullable() }).nullable(),
});
export const HomeOutput = z.object({
  name: z.string(), paidThisMonth: z.number(), activeRequests: z.number(), unreadNotifications: z.number(),
  meters: z.array(Meter), recentPurchases: z.array(Purchase),
});

export const QuoteInput = z.object({ meterId: z.uuid(), amount: z.number().positive().max(150000) });
export const QuoteOutput = z.object({
  totalToPay: z.number(), netAmount: z.number(), commissionAmount: z.number(), vatAmount: z.number(),
  estimatedUnits: z.number().nullable(), pricePerUnit: z.number(),
});
export const StartPurchaseInput = z.object({
  meterId: z.uuid(), amount: z.number().positive().max(150000), phone: z.string().trim().min(9).max(15),
  // Made once per attempt on the phone, so a repeated tap never charges twice.
  requestId: z.string().trim().min(8).max(80),
});
export const StartPurchaseOutput = z.object({ id: z.uuid(), status: z.string(), message: z.string().nullable() });
export const RetryOutput = z.object({ status: z.string(), message: z.string().nullable() });

export const ServiceRequest = z.object({
  id: z.uuid(), requestNumber: z.string(), issueType: z.string(), status: z.string(), priority: z.string().nullable(),
  description: z.string().nullable(), createdAt: when,
});
export const CreateRequestInput = z.object({
  meterId: z.uuid(), issueType: z.string().trim().min(2).max(60), priority: z.enum(["low", "medium", "high"]),
  description: z.string().trim().min(5).max(2000),
});

export const Notice = z.object({ id: z.uuid(), title: z.string(), message: z.string().nullable(), readAt: when.nullable(), createdAt: when });

export const Profile = z.object({
  name: z.string().nullable(), email: z.string().nullable(), phone: z.string().nullable(),
  address: z.string().nullable(), username: z.string().nullable(),
});
export const UpdateProfileInput = z.object({
  name: z.string().trim().min(2).max(120), phone: z.string().trim().max(20).optional(), address: z.string().trim().max(250).optional(),
});

/** Token Checker: an exact meter number, checked first, then its three most recent tokens. */
export const TokenCheckerInput = z.object({
  meterNumber: z.string().trim().min(2, "Enter your full meter number.").max(64)
    .regex(/^[a-zA-Z0-9-]+$/, "Use only letters, numbers and hyphens."),
});
export const CheckedMeterOutput = z.object({
  meter: z.object({ meterNumber: z.string(), type: z.string() }).nullable(),
  support: z.object({ email: z.string().nullable(), phone: z.string().nullable() }),
});
export const CheckedTokensOutput = z.object({
  tokens: z.array(z.object({
    date: when, property: z.string().nullable(), unit: z.string().nullable(), meterNumber: z.string(),
    token: z.string().nullable(), units: z.number(), amount: z.number(), reference: z.string().nullable(), status: z.string(),
  })),
});
type CheckedTokenLike = { date: string; property: string | null; unit: string | null; meter: string; token: string | null; units: number; amount: number; reference: string | null; status: string };
/** At most three, and only the fields the checker shows. */
export const toCheckedTokens = (rows: CheckedTokenLike[]) => ({
  tokens: rows.slice(0, 3).map((r) => ({
    date: new Date(r.date).toISOString(), property: r.property ?? null, unit: r.unit ?? null, meterNumber: r.meter,
    token: r.token ?? null, units: Number(r.units ?? 0), amount: Number(r.amount ?? 0), reference: r.reference ?? null, status: String(r.status ?? ""),
  })),
});

/** Database timestamps as the ISO form the contract promises. */
export const iso = (value: string) => new Date(value).toISOString();
export const isoOrNull = (value: string | null | undefined) => (value ? iso(value) : null);

type PurchaseRowLike = { id: string; status: string; created_at: string; amount: number; meter_number: string; meter_type?: string | null; mpesa_receipt_number?: string | null; error_message?: string | null };
export const toPurchase = (row: PurchaseRowLike) => ({
  id: row.id, meterNumber: row.meter_number, meterType: row.meter_type ?? "—", amount: Number(row.amount), status: row.status,
  createdAt: iso(row.created_at), receipt: row.mpesa_receipt_number ?? null, error: row.error_message ?? null,
});
