import { formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

const DAY = 86_400_000;

export function Deadline({ iso, done }: { iso: string; done: boolean }) {
  const [days, setDays] = useState(0);
  useEffect(() => {
    const update = () => {
      setDays(Math.ceil((new Date(iso).getTime() - Date.now()) / DAY));
    };
    update();
    const id = setInterval(update, 60_000);
    return () => clearInterval(id);
  }, [iso]);
  const note = done ? null : days < 0 ? "Overdue" : days <= 14 ? `${days} day${days === 1 ? "" : "s"} left` : null;
  return (
    <span className="whitespace-nowrap">
      {formatDate(iso)}
      {note && <span className={cn("ml-2 text-xs font-medium", days < 0 ? "text-destructive" : "text-amber-800")}>{note}</span>}
    </span>
  );
}
