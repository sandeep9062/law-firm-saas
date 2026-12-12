import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function Stepper({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol aria-label="Progress" className="flex items-center gap-2 sm:gap-4">
      {steps.map((s, i) => (
        <li key={s} aria-current={i === current ? "step" : undefined} className="flex flex-1 items-center gap-2 text-sm">
          <span className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
            i < current && "border-accent bg-accent text-accent-foreground", i === current && "border-primary bg-primary text-primary-foreground")}>
            {i < current ? <Check className="h-4 w-4" aria-label="Completed" /> : i + 1}
          </span>
          <span className={cn("hidden sm:inline", i === current ? "font-medium" : "text-muted-foreground")}>{s}</span>
          {i < steps.length - 1 && <span className="h-px flex-1 bg-border" aria-hidden="true" />}
        </li>
      ))}
    </ol>
  );
}
