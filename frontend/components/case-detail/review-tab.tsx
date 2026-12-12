"use client";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, CheckCircle2, Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { confidenceLevel } from "@/components/cases/confidence-badge";
import { approveCase, setReviewCheck } from "@/lib/api/client";
import { detailKey } from "@/lib/api/keys";
import { formatDate } from "@/lib/utils";
import type { CaseDetail } from "@/types";

function packetText(d: CaseDetail): string {
  const lines = [`Green Cases filing packet: ${d.case.clientName}`, d.case.caseType, ""];
  d.forms.forEach((f) => { lines.push(`== ${f.formId} ==`); f.fields.forEach((x) => lines.push(`${x.label}: ${x.value || "(blank)"}`)); lines.push(""); });
  lines.push("== Cover letter ==", d.coverLetter);
  return lines.join("\n");
}

export function ReviewTab({ detail }: { detail: CaseDetail }) {
  const qc = useQueryClient();
  const caseId = detail.case.id;
  const approved = Boolean(detail.approvedAt);
  const [checks, setChecks] = useState(detail.reviewChecks);

  const toggle = useMutation({
    mutationFn: (v: { id: string; checked: boolean }) => setReviewCheck(caseId, v.id, v.checked),
    onError: (_e, v) => setChecks((cs) => cs.map((c) => (c.id === v.id ? { ...c, checked: !v.checked } : c))),
  });
  const approve = useMutation({
    mutationFn: () => approveCase(caseId),
    onSuccess: () => { qc.invalidateQueries({ queryKey: detailKey(caseId) }); qc.invalidateQueries({ queryKey: ["cases"] }); },
  });

  const remaining = checks.filter((c) => c.required && !c.checked).length;
  const missingEvidence = detail.evidence.filter((e) => e.required && !e.uploaded).length;
  const lowFields = detail.forms.flatMap((f) => f.fields).filter((f) => !f.edited && ["low", "none"].includes(confidenceLevel(f.confidence))).length;

  const download = () => {
    const url = URL.createObjectURL(new Blob([packetText(detail)], { type: "text/plain" }));
    const a = document.createElement("a"); a.href = url; a.download = `${detail.case.clientName.replace(/\s+/g, "-")}-packet.txt`; a.click(); URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-3xl space-y-6">
      {approved && (
        <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-300 bg-emerald-50 p-4">
          <p className="flex items-center gap-2 font-medium text-emerald-900"><CheckCircle2 className="h-5 w-5" aria-hidden="true" />Approved by {detail.approvedBy} on {formatDate(detail.approvedAt ?? "")}</p>
          <Button variant="outline" size="sm" onClick={download}><Download className="h-4 w-4" aria-hidden="true" />Download packet</Button>
        </div>
      )}

      {!approved && (missingEvidence > 0 || lowFields > 0) && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-950">
          <p className="flex items-center gap-2 font-medium"><AlertTriangle className="h-5 w-5" aria-hidden="true" />Open items to consider before approving</p>
          <ul className="mt-2 list-disc pl-9 text-sm">
            {missingEvidence > 0 && <li>{missingEvidence} required evidence item{missingEvidence === 1 ? "" : "s"} missing</li>}
            {lowFields > 0 && <li>{lowFields} form field{lowFields === 1 ? "" : "s"} with low or no confidence</li>}
          </ul>
        </div>
      )}

      <fieldset disabled={approved} className="rounded-lg border bg-card p-6">
        <legend className="px-2 font-serif text-xl font-semibold">Attorney review checklist</legend>
        <ul className="space-y-4">
          {checks.map((c) => (
            <li key={c.id}>
              <label className="flex cursor-pointer items-start gap-3">
                <input type="checkbox" checked={c.checked} className="mt-1 h-4 w-4 accent-[hsl(var(--accent))]"
                  onChange={(e) => { setChecks((cs) => cs.map((x) => (x.id === c.id ? { ...x, checked: e.target.checked } : x))); toggle.mutate({ id: c.id, checked: e.target.checked }); }} />
                <span>{c.label} <span className="text-sm text-muted-foreground">{c.required ? "(required)" : "(optional)"}</span></span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>

      <div className="space-y-2">
        <Button variant="accent" size="lg" disabled={remaining > 0 || approved || approve.isPending} aria-describedby="approve-hint" onClick={() => approve.mutate()}>
          {approve.isPending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}Approve and export
        </Button>
        <p id="approve-hint" className="text-sm text-muted-foreground">
          {approved ? "This case has been approved." : remaining > 0 ? `Tick the ${remaining} remaining required check${remaining === 1 ? "" : "s"} to enable export.` : "All required checks are complete. Approving confirms you have reviewed this filing."}
        </p>
        {(approve.isError || toggle.isError) && <p role="alert" className="text-sm text-destructive">That didn’t go through. Please try again.</p>}
      </div>
    </div>
  );
}
