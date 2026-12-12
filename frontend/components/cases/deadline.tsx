import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

const DAY = 86_400_000;

export function Deadline({ iso, done }: { iso: string; done: boolean }) {
  const days = Math.ceil((new Date(iso).getTime() - Date.now()) / DAY);
  const note = done ? null : days < 0 ? "Overdue" : days <= 14 ? `${days} day${days === 1 ? "" : "s"} left` : null;
  return (
    <span className="whitespace-nowrap">
      {formatDate(iso)}
      {note && <span className={cn("ml-2 text-xs font-medium", days < 0 ? "text-destructive" : "text-amber-800")}>{note}</span>}
    </span>
  );
}
