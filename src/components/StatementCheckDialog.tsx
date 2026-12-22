import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { STATEMENT_CHECK_VALID_HOURS, statementCheckSchema, type StatementCheckInput } from "@/lib/bank-payment-retry";
import { listBankPaymentVerifications, verifyBankPaymentStatement, type BankPaymentExportRow } from "@/lib/ncba.functions";

const OUTCOME: Record<string, { label: string; cls: string }> = {
  matched: { label: "Matched", cls: "bg-success/15 text-success" },
  reference_mismatch: { label: "Reference mismatch", cls: "bg-destructive/10 text-destructive" },
  amount_mismatch: { label: "Amount mismatch", cls: "bg-destructive/10 text-destructive" },
  supplier_unconfirmed: { label: "Supplier not confirmed", cls: "bg-destructive/10 text-destructive" },
};
const input = "mt-1 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm";
const when = (v: string) => new Date(v).toLocaleString();

/** Administrator checks an NCBA payment against the bank statement; a match allows one retry. */
export function StatementCheckDialog({ payment, onClose }: { payment: BankPaymentExportRow; onClose: () => void }) {
  const qc = useQueryClient();
  const verify = useServerFn(verifyBankPaymentStatement);
  const list = useServerFn(listBankPaymentVerifications);
  const [reference, setReference] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [notes, setNotes] = useState("");
  const uncertain = payment.status === "needs_review";

  const history = useQuery({ queryKey: ["bank-payment-checks", payment.id], queryFn: () => list({ data: { id: payment.id } }) });

  const save = useMutation({
    mutationFn: (data: StatementCheckInput) => verify({ data }),
    onSuccess: (r) => {
      void qc.invalidateQueries({ queryKey: ["bank-payments"] });
      void qc.invalidateQueries({ queryKey: ["bank-payment-checks", payment.id] });
      if (r.outcome === "matched") {
        toast.success(r.existing_token ? "Statement matches. A token already exists for this payment, so Retry will reuse it." : r.message);
        onClose();
      } else toast.error(r.message);
    },
    onError: (e: Error) => toast.error(e.message || "Could not record the statement check"),
  });

  const submit = () => {
    const parsed = statementCheckSchema.safeParse({
      id: payment.id, statement_reference: reference, statement_amount: amount.trim() === "" ? NaN : Number(amount),
      statement_date: date, no_token_confirmed: confirmed, ...(notes.trim() ? { notes } : {}),
    });
    if (!parsed.success) { toast.error(parsed.error.issues[0]?.message ?? "Check the statement details"); return; }
    save.mutate(parsed.data);
  };

  return (
    <Dialog open onOpenChange={(open) => { if (!open && !save.isPending) onClose(); }}>
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
        <DialogTitle className="flex items-center gap-2"><ShieldCheck className="size-5" /> Verify against NCBA statement</DialogTitle>
        <DialogDescription>
          Payment {payment.trans_id} · meter {payment.meter_number || "—"}. Enter what the NCBA statement shows for this payment.
          A match allows one retry within {STATEMENT_CHECK_VALID_HOURS} hours; every check is kept on record.
        </DialogDescription>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm font-medium sm:col-span-2">Statement reference (TransID or FT reference)
            <input autoFocus className={input} value={reference} maxLength={64} disabled={save.isPending} onChange={(e) => setReference(e.target.value)} />
          </label>
          <label className="block text-sm font-medium">Statement amount (KES)
            <input className={input} inputMode="decimal" value={amount} disabled={save.isPending} onChange={(e) => setAmount(e.target.value)} />
          </label>
          <label className="block text-sm font-medium">Statement date
            <input className={input} type="date" value={date} disabled={save.isPending} onChange={(e) => setDate(e.target.value)} />
          </label>
          {uncertain && (
            <label className="flex items-start gap-2 rounded-lg border border-border p-3 text-sm sm:col-span-2">
              <input type="checkbox" className="mt-0.5 size-4" checked={confirmed} disabled={save.isPending} onChange={(e) => setConfirmed(e.target.checked)} />
              <span>The last attempt got no answer from the meter supplier. I have confirmed with the supplier that <strong>no token was issued</strong> for this payment.</span>
            </label>
          )}
          <label className="block text-sm font-medium sm:col-span-2">Notes (optional)
            <textarea className="mt-1 min-h-16 w-full rounded-md border border-border bg-background px-3 py-2 text-sm" value={notes} maxLength={500} disabled={save.isPending} onChange={(e) => setNotes(e.target.value)} />
          </label>
        </div>

        <div>
          <h3 className="text-sm font-semibold">Previous checks</h3>
          {history.isLoading ? <Loader2 className="mt-2 size-4 animate-spin" />
            : history.isError ? <p className="mt-1 text-sm text-destructive">Could not load previous checks.</p>
            : !history.data?.length ? <p className="mt-1 text-sm text-muted-foreground">No checks recorded yet.</p>
            : (
              <ul className="mt-2 space-y-2">
                {history.data.map((c) => {
                  const o = OUTCOME[c.outcome] ?? { label: c.outcome, cls: "bg-secondary" };
                  return (
                    <li key={c.id} className="rounded-lg border border-border p-3 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className={`rounded-full px-2 py-0.5 font-semibold ${o.cls}`}>{o.label}</span>
                        <span className="text-muted-foreground">{when(c.created_at)} · {c.verified_by_name ?? "Administrator"}</span>
                      </div>
                      <p className="mt-1.5">Statement: {c.statement_reference} · KES {c.statement_amount.toLocaleString(undefined, { minimumFractionDigits: 2 })} · {c.statement_date}</p>
                      {c.no_token_confirmed && <p className="text-muted-foreground">Supplier confirmed no token was issued.</p>}
                      {c.existing_token && <p className="text-muted-foreground">A token already existed for this payment.</p>}
                      {c.notes && <p className="text-muted-foreground">Note: {c.notes}</p>}
                      {c.outcome === "matched" && (
                        <p className="text-muted-foreground">
                          {c.consumed_at ? `Used for a retry on ${when(c.consumed_at)}${c.consumed_by_name ? ` by ${c.consumed_by_name}` : ""}.`
                            : c.expires_at && new Date(c.expires_at).getTime() > Date.now() ? `Unused · valid until ${when(c.expires_at)}.` : "Expired unused."}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose} disabled={save.isPending}>Cancel</Button>
          <Button type="button" onClick={submit} disabled={save.isPending}>
            {save.isPending && <Loader2 className="size-4 animate-spin" />} Record check
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
