"use client";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, RefreshCw, Sparkles } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Button } from "@/components/ui/button";
import { regenerateCoverLetter, saveCoverLetter } from "@/lib/api/client";
import { detailKey } from "@/lib/api/keys";

export function CoverLetterTab({ caseId, initial, locked }: { caseId: string; initial: string; locked: boolean }) {
  const qc = useQueryClient();
  const [text, setText] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [confirming, setConfirming] = useState(false);
  const done = () => qc.invalidateQueries({ queryKey: detailKey(caseId) });
  const save = useMutation({ mutationFn: () => saveCoverLetter(caseId, text), onSuccess: () => { setSaved(text); done(); } });
  const regen = useMutation({ mutationFn: () => regenerateCoverLetter(caseId), onSuccess: (t) => { setText(t); setSaved(t); done(); } });
  const dirty = text !== saved;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <div className="space-y-4">
      <ConfirmDialog open={confirming} title="Replace your edits?" description="Regenerating creates a new AI draft and discards your unsaved changes." confirmLabel="Regenerate"
        onCancel={() => setConfirming(false)} onConfirm={() => { setConfirming(false); regen.mutate(); }} />
      <p className="flex items-start gap-2 rounded-md bg-secondary p-3 text-sm">
        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
        AI-drafted from the case file. Complete the bracketed sections and edit freely. This is a draft for attorney review.
      </p>
      <div>
        <label htmlFor="cover-letter" className="mb-1.5 block text-sm font-medium">Cover letter</label>
        <textarea id="cover-letter" value={text} onChange={(e) => setText(e.target.value)} readOnly={locked} rows={18}
          className="w-full rounded-md border border-input bg-background p-4 font-serif text-base leading-relaxed read-only:bg-secondary" />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={() => save.mutate()} disabled={!dirty || save.isPending || locked}>
          {save.isPending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}Save changes
        </Button>
        <Button variant="outline" onClick={() => (dirty ? setConfirming(true) : regen.mutate())} disabled={regen.isPending || locked}>
          <RefreshCw className={regen.isPending ? "h-4 w-4 animate-spin" : "h-4 w-4"} aria-hidden="true" />Regenerate draft
        </Button>
        <p className="ml-auto text-sm text-muted-foreground" role="status">{words} words · {dirty ? "Unsaved changes" : "All changes saved"}</p>
      </div>
      {(save.isError || regen.isError) && <p role="alert" className="text-sm text-destructive">That didn’t work. Your text is still here, so try again.</p>}
    </div>
  );
}
