/** Kenyan shillings as people write them: KES 1,250. */
export const kes = (amount: number) => `KES ${amount.toLocaleString("en-KE", { maximumFractionDigits: 2 })}`;

/** Digits in the groups of four printed on a token slip. */
export const grouped = (digits: string) => digits.replace(/\s+/g, "").replace(/(.{4})(?=.)/g, "$1 ");

export function ago(iso: string | null): string | null {
  if (!iso) return null;
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days} days ago`;
  return new Date(iso).toLocaleDateString("en-KE", { day: "numeric", month: "short", year: "numeric" });
}

export const dateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-KE", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

const STATUS: Record<string, string> = {
  initiated: "Starting",
  pending_payment: "Waiting for M-Pesa",
  payment_failed: "Payment failed",
  paid: "Paid, getting token",
  vending: "Getting token",
  vended: "Token ready",
  vend_failed: "Paid, token delayed",
};
export const purchaseStatus = (status: string) => STATUS[status] ?? "In progress";
export const purchaseSettled = (status: string) => ["vended", "vend_failed", "payment_failed"].includes(status);

export const words = (value: string) => value.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());

/** A message's time as a chat shows it: the hour today, the day before that. */
export function shortWhen(iso: string): string {
  const at = new Date(iso);
  const sameDay = at.toDateString() === new Date().toDateString();
  return sameDay
    ? at.toLocaleTimeString("en-KE", { hour: "2-digit", minute: "2-digit" })
    : at.toLocaleDateString("en-KE", { day: "numeric", month: "short" });
}
