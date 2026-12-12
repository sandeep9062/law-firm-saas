import type { CaseStatus } from "@/types";
import { cn } from "@/lib/utils";

export const STATUSES: CaseStatus[] = ["Intake", "Documents", "AI Draft", "Attorney Review", "Ready to File"];

const styles: Record<CaseStatus, string> = {
  "Intake": "bg-slate-100 text-slate-900",
  "Documents": "bg-sky-100 text-sky-900",
  "AI Draft": "bg-violet-100 text-violet-900",
  "Attorney Review": "bg-amber-100 text-amber-900",
  "Ready to File": "bg-emerald-100 text-emerald-900",
};

export function StatusBadge({ status }: { status: CaseStatus }) {
  return <span className={cn("inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium", styles[status])}>{status}</span>;
}
