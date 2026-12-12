"use client";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ConfidenceBadge, confidenceLevel } from "@/components/cases/confidence-badge";
import { updateFormField } from "@/lib/api/client";
import { detailKey } from "@/lib/api/keys";
import { cn } from "@/lib/utils";
import type { CaseForm, FormId } from "@/types";

export function FormsTab({ caseId, forms }: { caseId: string; forms: CaseForm[] }) {
  const qc = useQueryClient();
  const [formId, setFormId] = useState<FormId>(forms[0].formId);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const save = useMutation({
    mutationFn: (fieldId: string) => updateFormField({ caseId, formId, fieldId, value: draft.trim() }),
    onSuccess: () => { setEditing(null); qc.invalidateQueries({ queryKey: detailKey(caseId) }); },
  });
  const form = forms.find((f) => f.formId === formId) ?? forms[0];
  const review = form.fields.filter((f) => !f.edited && ["low", "none"].includes(confidenceLevel(f.confidence))).length;

  return (
    <div className="space-y-6">
      <div role="group" aria-label="Select a form" className="flex flex-wrap gap-2">
        {forms.map((f) => (
          <Button key={f.formId} type="button" size="sm" variant={f.formId === formId ? "default" : "outline"} aria-pressed={f.formId === formId}
            onClick={() => { setFormId(f.formId); setEditing(null); }}>{f.formId}</Button>
        ))}
      </div>

      <p className="text-sm text-muted-foreground" aria-live="polite">
        {review === 0 ? "All fields look reliable. Please still verify each one." : `${review} field${review === 1 ? "" : "s"} need${review === 1 ? "s" : ""} your attention.`} Pre-filled values are drafts for attorney review.
      </p>

      <ul className="divide-y rounded-lg border bg-card">
        {form.fields.map((f) => {
          const isEditing = editing === f.id;
          return (
            <li key={f.id} className={cn("flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between", !f.edited && confidenceLevel(f.confidence) !== "high" && "bg-amber-50/50")}>
              <div className="min-w-0 flex-1">
                <label htmlFor={`f-${f.id}`} className="text-sm text-muted-foreground">{f.label}</label>
                {isEditing ? (
                  <Input id={`f-${f.id}`} value={draft} onChange={(e) => setDraft(e.target.value)} autoFocus className="mt-1 max-w-sm"
                    onKeyDown={(e) => { if (e.key === "Enter" && draft.trim()) save.mutate(f.id); if (e.key === "Escape") setEditing(null); }} />
                ) : (
                  <p id={`f-${f.id}`} className="font-medium">{f.value || <span className="font-normal text-muted-foreground">Not found. Enter manually.</span>}</p>
                )}
                <p className="text-xs text-muted-foreground">Source: {f.source}</p>
              </div>
              <div className="flex items-center gap-3">
                <ConfidenceBadge value={f.confidence} verified={f.edited} />
                {isEditing ? (
                  <>
                    <Button size="sm" disabled={!draft.trim() || save.isPending} onClick={() => save.mutate(f.id)}>Save</Button>
                    <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
                  </>
                ) : (
                  <Button size="sm" variant="outline" aria-label={`Edit ${f.label}`} onClick={() => { setEditing(f.id); setDraft(f.value); }}>
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />Edit
                  </Button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      {save.isError && <p role="alert" className="text-sm text-destructive">We couldn’t save that change. Try again.</p>}
    </div>
  );
}
