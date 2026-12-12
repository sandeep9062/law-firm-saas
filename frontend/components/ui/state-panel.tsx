import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatePanelProps { icon: LucideIcon; title: string; description: string; action?: ReactNode; tone?: "neutral" | "error" | "success"; className?: string }

export function StatePanel({ icon: Icon, title, description, action, tone = "neutral", className }: StatePanelProps) {
  const toneStyles = {
    neutral: { icon: "text-muted-foreground", border: "border-dashed border-input", bg: "bg-card" },
    error: { icon: "text-destructive", border: "border-dashed border-destructive/40", bg: "bg-card" },
    success: { icon: "text-emerald-700", border: "border-dashed border-emerald-200", bg: "bg-emerald-50" },
  } as const;
  const s = toneStyles[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cn("flex flex-col items-center rounded-lg border p-10 text-center", s.border, s.bg, className)}>
      <Icon className={cn("h-10 w-10 shrink-0", s.icon)} aria-hidden="true" />
      <h2 className="mt-4 text-xl font-semibold">{title}</h2>
      <p className="mt-2 max-w-md text-muted-foreground">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
