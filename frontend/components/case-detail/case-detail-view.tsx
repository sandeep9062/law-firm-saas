"use client";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, ArrowLeft, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { StatePanel } from "@/components/ui/state-panel";
import { Tabs, type TabItem } from "@/components/ui/tabs";
import { Deadline } from "@/components/cases/deadline";
import { StatusBadge } from "@/components/cases/status-badge";
import { ApiError, getCaseDetail } from "@/lib/api/client";
import { detailKey } from "@/lib/api/keys";
import { ActivityTab } from "./activity-tab";
import { CoverLetterTab } from "./cover-letter-tab";
import { ReviewTab } from "./review-tab";
import { DocumentsTab } from "./documents-tab";
import { EvidenceTab } from "./evidence-tab";
import { FormsTab } from "./forms-tab";

export function CaseDetailView({ id }: { id: string }) {
  const { data, isPending, error, refetch } = useQuery({
    queryKey: detailKey(id),
    queryFn: () => getCaseDetail(id),
    retry: (count, err) => !(err instanceof ApiError && err.status === 404) && count < 1,
  });

  const back = <Button asChild variant="ghost" size="sm" className="-ml-3"><Link href="/app"><ArrowLeft className="h-4 w-4" aria-hidden="true" />All cases</Link></Button>;

  if (isPending) return <div role="status" aria-label="Loading case" className="mx-auto max-w-6xl space-y-4"><div className="h-10 w-64 animate-pulse rounded bg-secondary" /><div className="h-64 animate-pulse rounded-lg bg-secondary" /><span className="sr-only">Loading case…</span></div>;

  if (error) {
    const notFound = error instanceof ApiError && error.status === 404;
    return (
      <div className="mx-auto max-w-6xl space-y-4">{back}
        <StatePanel tone={notFound ? "neutral" : "error"} icon={notFound ? SearchX : AlertTriangle}
          title={notFound ? "Case not found" : "We couldn’t load this case"}
          description={notFound ? "It may have been removed, or the link is wrong." : "Check your connection and try again."}
          action={notFound ? undefined : <Button onClick={() => refetch()}>Try again</Button>} />
      </div>
    );
  }

  const c = data.case;
  const initials = c.clientName.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
  const tabs: TabItem[] = [
    { id: "documents", label: "Documents", panel: <DocumentsTab caseId={c.id} documents={data.documents} /> },
    { id: "forms", label: "Forms", panel: <FormsTab caseId={c.id} forms={data.forms} /> },
    { id: "evidence", label: "Evidence checklist", panel: <EvidenceTab caseId={c.id} items={data.evidence} /> },
    { id: "letter", label: "Cover letter", panel: <CoverLetterTab caseId={c.id} initial={data.coverLetter} locked={Boolean(data.approvedAt)} /> },
    { id: "review", label: "Review", panel: <ReviewTab detail={data} /> },
    { id: "activity", label: "Activity log", panel: <ActivityTab entries={data.activity} /> },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {back}
      <header className="flex flex-wrap items-start justify-between gap-4 rounded-xl border bg-card p-5 md:p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-semibold">{initials}</div>
            <div>
              <div className="flex items-center gap-2"><h1 className="text-2xl font-serif font-semibold text-primary">{c.clientName}</h1><StatusBadge status={c.status} /></div>
              <p className="mt-1 text-sm text-muted-foreground">{c.caseType} · Assigned to {c.assignedTo}</p>
            </div>
          </div>
          <dl className="grid min-w-56 gap-3 text-sm">
            <div className="flex flex-col">
              <dt className="text-xs text-muted-foreground uppercase tracking-wider">Deadline</dt>
              <dd className="font-medium"><Deadline iso={c.deadline} done={c.status === "Ready to File"} /></dd>
            </div>
            <div className="flex flex-col">
              <dt className="sr-only">Progress</dt>
              <dd className="flex items-center gap-2"><Progress value={c.progress} label="Case progress" className="w-32" /><span className="text-sm font-medium">{c.progress}%</span></dd>
            </div>
          </dl>
        </div>
      </header>
      <Tabs tabs={tabs} label="Case sections" />
    </div>
  );
}
