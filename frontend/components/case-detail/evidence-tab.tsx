"use client";
import { useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Circle, Loader2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { uploadEvidence } from "@/lib/api/client";
import { detailKey } from "@/lib/api/keys";
import type { EvidenceItem } from "@/types";

export function EvidenceTab({ caseId, items }: { caseId: string; items: EvidenceItem[] }) {
  const qc = useQueryClient();
  const input = useRef<HTMLInputElement>(null);
  const [targetId, setTargetId] = useState<string | null>(null);
  const upload = useMutation({
    mutationFn: uploadEvidence,
    onSuccess: () => qc.invalidateQueries({ queryKey: detailKey(caseId) }),
    onSettled: () => setTargetId(null),
  });

  const required = items.filter((i) => i.required);
  const have = required.filter((i) => i.uploaded).length;
  const groups = [{ title: "Required", list: required }, { title: "Recommended", list: items.filter((i) => !i.required) }].filter((g) => g.list.length > 0);

  const pick = (id: string) => { setTargetId(id); input.current?.click(); };

  return (
    <div className="space-y-8">
      <input ref={input} type="file" accept=".pdf,.jpg,.jpeg,.png" className="sr-only" tabIndex={-1} aria-hidden="true"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file && targetId) upload.mutate({ caseId, evidenceId: targetId, fileName: file.name });
          else setTargetId(null);
          e.target.value = "";
        }} />
      <div className="max-w-md">
        <p className="mb-2 font-medium">{have} of {required.length} required items uploaded</p>
        <Progress value={required.length ? (have / required.length) * 100 : 0} label="Required evidence uploaded" />
      </div>
      {upload.isError && <p role="alert" className="text-sm text-destructive">Upload failed. Try again.</p>}
      {groups.map((g) => (
        <section key={g.title} aria-labelledby={`ev-${g.title}`}>
          <h2 id={`ev-${g.title}`} className="mb-3 font-serif text-xl font-semibold">{g.title}</h2>
          <ul className="divide-y rounded-lg border bg-card">
            {g.list.map((i) => (
              <li key={i.id} className="flex flex-wrap items-center gap-3 p-4">
                {i.uploaded ? <CheckCircle2 className="h-5 w-5 text-emerald-700" aria-hidden="true" /> : <Circle className="h-5 w-5 text-muted-foreground" aria-hidden="true" />}
                <span className="min-w-0 flex-1">{i.label}</span>
                {i.uploaded ? (
                  <span className="text-sm font-medium text-emerald-800">Uploaded</span>
                ) : (
                  <>
                    <span className="text-sm font-medium text-amber-800">Missing</span>
                    <Button size="sm" variant="outline" aria-label={`Upload ${i.label}`} disabled={upload.isPending} onClick={() => pick(i.id)}>
                      {upload.isPending && targetId === i.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <Upload className="h-3.5 w-3.5" aria-hidden="true" />}Upload
                    </Button>
                  </>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
