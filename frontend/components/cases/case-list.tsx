import Link from "next/link";
import type { Case } from "@/types";
import { Progress } from "@/components/ui/progress";
import { Deadline } from "./deadline";
import { StatusBadge } from "./status-badge";

export function CaseList({ cases }: { cases: Case[] }) {
  return (
    <>
      {/* Desktop table */}
      <div className="hidden overflow-x-auto rounded-lg border bg-card md:block">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Cases</caption>
          <thead className="border-b bg-secondary text-muted-foreground">
            <tr>
              {["Client", "Case type", "Status", "Deadline", "Progress"].map((h) => <th key={h} scope="col" className="px-4 py-3 font-medium">{h}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y">
            {cases.map((c) => (
              <tr key={c.id} className="hover:bg-secondary/50 transition-colors">
                <th scope="row" className="px-4 py-4 font-medium">
                  <Link href={`/app/cases/${c.id}`} className="rounded-sm text-primary underline-offset-4 hover:underline">{c.clientName}</Link>
                </th>
                <td className="px-4 py-4 text-sm text-muted-foreground">{c.caseType}</td>
                <td className="px-4 py-4"><StatusBadge status={c.status} /></td>
                <td className="px-4 py-4"><Deadline iso={c.deadline} done={c.status === "Ready to File"} /></td>
                <td className="min-w-[140px] px-4 py-4"><Progress value={c.progress} label={`${c.clientName} progress`} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <ul className="space-y-3 md:hidden">
        {cases.map((c) => (
          <li key={c.id} className="space-y-3 rounded-lg border bg-card p-4">
            <div className="flex items-start justify-between gap-3">
              <Link href={`/app/cases/${c.id}`} className="font-serif text-lg font-semibold text-primary">{c.clientName}</Link>
              <StatusBadge status={c.status} />
            </div>
            <p className="text-sm text-muted-foreground">{c.caseType}</p>
            <p className="text-sm">Deadline: <Deadline iso={c.deadline} done={c.status === "Ready to File"} /></p>
            <Progress value={c.progress} label={`${c.clientName} progress`} />
          </li>
        ))}
      </ul>
    </>
  );
}
