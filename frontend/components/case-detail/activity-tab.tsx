import { History } from "lucide-react";
import { StatePanel } from "@/components/ui/state-panel";
import type { ActivityEntry } from "@/types";

export function ActivityTab({ entries }: { entries: ActivityEntry[] }) {
  if (entries.length === 0) return <StatePanel icon={History} title="No activity yet" description="Uploads, edits, and approvals will be recorded here." />;
  const sorted = [...entries].sort((a, b) => b.at.localeCompare(a.at));
  return (
    <ol className="max-w-3xl space-y-0 border-l pl-6">
      {sorted.map((e) => (
        <li key={e.id} className="relative pb-6">
          <span className="absolute -left-[31px] top-1.5 h-2.5 w-2.5 rounded-full bg-accent" aria-hidden="true" />
          <p className="font-medium">{e.action}</p>
          <p className="text-sm text-muted-foreground">
            {e.actor} · <time dateTime={e.at}>{new Date(e.at).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}</time>
          </p>
        </li>
      ))}
    </ol>
  );
}
