import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

interface StatePanelProps { icon: LucideIcon; title: string; description: string; action?: ReactNode; tone?: "neutral" | "error" }

export function StatePanel({ icon: Icon, title, description, action, tone = "neutral" }: StatePanelProps) {
  return (
    <div role={tone === "error" ? "alert" : "status"} className="flex flex-col items-center rounded-lg border border-dashed bg-card px-6 py-16 text-center">
      <Icon className={tone === "error" ? "h-10 w-10 text-destructive" : "h-10 w-10 text-muted-foreground"} aria-hidden="true" />
      <h2 className="mt-4 text-xl font-semibold">{title}</h2>
      <p className="mt-2 max-w-md text-muted-foreground">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
