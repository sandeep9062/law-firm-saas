"use client";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FileText } from "lucide-react";
import { ConfidenceBadge } from "@/components/cases/confidence-badge";
import { FileDropzone } from "@/components/ui/file-dropzone";
import { StatePanel } from "@/components/ui/state-panel";
import { addDocuments } from "@/lib/api/client";
import { detailKey } from "@/lib/api/keys";
import { cn, formatDate } from "@/lib/utils";
import type { CaseDocument } from "@/types";

export function DocumentsTab({ caseId, documents }: { caseId: string; documents: CaseDocument[] }) {
  const qc = useQueryClient();
  const [selectedId, setSelectedId] = useState<string | null>(documents[0]?.id ?? null);
  const [pending, setPending] = useState<File[]>([]);
  const upload = useMutation({
    mutationFn: (files: File[]) => addDocuments(caseId, files.map((f) => f.name)),
    onSuccess: () => { setPending([]); qc.invalidateQueries({ queryKey: detailKey(caseId) }); },
  });
  const selected = documents.find((d) => d.id === selectedId) ?? documents[0];

  return (
    <div className="space-y-8">
      <FileDropzone files={pending} onChange={(f) => { setPending(f); upload.mutate(f.slice(pending.length)); }} />
      {upload.isError && <p role="alert" className="text-sm text-destructive">Upload failed. Try again.</p>}

      {documents.length === 0 ? (
        <StatePanel icon={FileText} title="No documents yet" description="Upload a passport, birth certificate, marriage certificate, or tax return and Green Cases will extract the details for you." />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <ul aria-label="Uploaded documents" className="space-y-2">
            {documents.map((d) => (
              <li key={d.id}>
                <button type="button" aria-pressed={d.id === selected?.id} onClick={() => setSelectedId(d.id)}
                  className={cn("flex w-full items-center gap-3 rounded-lg border bg-card p-4 text-left", d.id === selected?.id && "border-accent ring-1 ring-accent")}>
                  <FileText className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{d.name}</span>
                    <span className="block text-sm text-muted-foreground">{d.type} · {formatDate(d.uploadedAt)}</span>
                  </span>
                  <span className={cn("whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium", d.status === "Extracted" ? "bg-emerald-100 text-emerald-900" : d.status === "Needs review" ? "bg-amber-100 text-amber-900" : "bg-slate-100 text-slate-900")}>{d.status}</span>
                </button>
              </li>
            ))}
          </ul>

          {selected && (
            <section aria-labelledby="extracted-heading" className="rounded-lg border bg-card p-5">
              <h2 id="extracted-heading" className="font-serif text-xl font-semibold">Extracted from {selected.type.toLowerCase()}</h2>
              {selected.extracted.length === 0 ? (
                <p className="mt-3 text-muted-foreground">Extraction is in progress. Details will appear here shortly.</p>
              ) : (
                <dl className="mt-4 divide-y">
                  {selected.extracted.map((x) => (
                    <div key={x.label} className="flex flex-wrap items-center justify-between gap-2 py-3">
                      <div><dt className="text-sm text-muted-foreground">{x.label}</dt><dd className="font-medium">{x.value}</dd></div>
                      <ConfidenceBadge value={x.confidence} />
                    </div>
                  ))}
                </dl>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
