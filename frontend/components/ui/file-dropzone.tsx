"use client";
import { useId, useRef, useState } from "react";
import { FileText, UploadCloud, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const ACCEPT = ["application/pdf", "image/jpeg", "image/png"];
const MAX_BYTES = 10 * 1024 * 1024;

interface FileDropzoneProps { files: File[]; onChange: (files: File[]) => void }

const size = (b: number) => (b > 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

export function FileDropzone({ files, onChange }: FileDropzoneProps) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const add = (incoming: FileList | null) => {
    if (!incoming) return;
    const ok: File[] = []; const bad: string[] = [];
    Array.from(incoming).forEach((f) => {
      if (!ACCEPT.includes(f.type)) bad.push(`${f.name}: only PDF, JPG, or PNG files are accepted.`);
      else if (f.size > MAX_BYTES) bad.push(`${f.name}: files must be 10 MB or smaller.`);
      else ok.push(f);
    });
    setErrors(bad);
    if (ok.length) onChange([...files, ...ok]);
  };

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); add(e.dataTransfer.files); }}
        className={cn("flex flex-col items-center rounded-xl border-2 border-dashed p-8 text-center transition-all duration-200", dragging ? "border-accent bg-accent/5" : "border-input bg-card")}
      >
        <UploadCloud className="h-9 w-9 text-accent" aria-hidden="true" />
        <p className="mt-3 font-medium">{dragging ? "Drop to upload" : "Drag and drop documents here"}</p>
        <p className="mt-1 text-sm text-muted-foreground">PDF, JPG, or PNG, up to 10 MB each</p>
        <input ref={input} id={id} type="file" multiple accept=".pdf,.jpg,.jpeg,.png" className="sr-only" onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
        <Button type="button" variant="outline" className="mt-4" onClick={() => input.current?.click()}>Choose files</Button>
      </div>

      {errors.length > 0 && <ul role="alert" className="space-y-1 text-sm text-destructive">{errors.map((e) => <li key={e}>{e}</li>)}</ul>}

      {files.length > 0 && (
        <ul aria-label="Selected files" className="divide-y rounded-lg border bg-card">
          {files.map((f, i) => (
            <li key={`${f.name}-${i}`} className="flex items-center gap-3 px-4 py-3 text-sm">
              <FileText className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate">{f.name}</span>
              <span className="text-muted-foreground">{size(f.size)}</span>
              <Button type="button" variant="ghost" size="icon" className="h-8 w-8" aria-label={`Remove ${f.name}`} onClick={() => onChange(files.filter((_, j) => j !== i))}>
                <X className="h-4 w-4" aria-hidden="true" />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
