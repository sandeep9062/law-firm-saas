"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, ArrowRight, CheckCircle2, Clock, FolderOpen, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { StatePanel } from "@/components/ui/state-panel";
import { listCases } from "@/lib/api/client";
import { queryKeys } from "@/lib/api/keys";
import type { CaseFilters, CaseStatus } from "@/types";
import { CaseList } from "./case-list";
import { CaseListSkeleton } from "./case-list-skeleton";
import { STATUSES } from "./status-badge";
import { cn, formatDate } from "@/lib/utils";

function useDebounced<T>(value: T, ms: number): T {
  const [v, setV] = useState(value);
  useEffect(() => { const t = setTimeout(() => setV(value), ms); return () => clearTimeout(t); }, [value, ms]);
  return v;
}

export function CaseDashboard() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<CaseStatus | "all">("all");
  const debounced = useDebounced(search, 250);
  const filters: CaseFilters = { search: debounced, status };

  const { data, isPending, isError, refetch, isFetching } = useQuery({
    queryKey: queryKeys.cases(filters),
    queryFn: () => listCases(filters),
  });

  const total = data?.length ?? 0;
  const ready = data?.filter((c) => c.status === "Ready to File").length ?? 0;
  const reviewing = data?.filter((c) => c.status === "Attorney Review" || c.status === "AI Draft").length ?? 0;

  const hasFilters = debounced.trim() !== "" || status !== "all";
  const clear = () => { setSearch(""); setStatus("all"); };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-semibold text-primary">Cases</h1>
          <p className="mt-1 text-muted-foreground">Family-based green card cases in progress.</p>
        </div>
        <Button asChild variant="accent"><Link href="/app/cases/new"><Plus className="h-4 w-4" aria-hidden="true" />New case</Link></Button>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-4 sm:p-6">
          <div className="grid gap-4 sm:gap-6 md:grid-cols-4">
            <StatCard title="Total cases" value={total} icon={FolderOpen} description="All matters in your workspace" />
            <StatCard title="In review" value={reviewing} icon={Clock} description="AI draft or attorney review" variant="accent" />
            <StatCard title="Ready to file" value={ready} icon={CheckCircle2} description="Approved and ready to export" variant="success" />
            <StatCard title="Avg. progress" value={total ? Math.round(data!.reduce((acc, c) => acc + c.progress, 0) / total) : 0} icon={ArrowRight} description="Across all open cases" suffix="%" />
          </div>
        </CardContent>
      </Card>

      <form role="search" onSubmit={(e) => e.preventDefault()} className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <label htmlFor="case-search" className="sr-only">Search cases by client or case type</label>
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <Input id="case-search" type="search" placeholder="Search by client or case type" className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="sm:w-56">
          <label htmlFor="case-status" className="sr-only">Filter by status</label>
          <Select id="case-status" value={status} onChange={(e) => setStatus(e.target.value as CaseStatus | "all")}>
            <option value="all">All statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
        </div>
      </form>

      <div aria-live="polite" aria-busy={isFetching}>
        {isPending ? (
          <CaseListSkeleton />
        ) : isError ? (
          <StatePanel tone="error" icon={AlertTriangle} title="We couldn’t load your cases" description="Check your connection and try again. Your data hasn’t been changed."
            action={<Button onClick={() => refetch()}>Try again</Button>} />
        ) : data.length === 0 ? (
          hasFilters ? (
            <StatePanel icon={Search} title="No cases match your filters" description="Try a different name or status." action={<Button variant="outline" onClick={clear}>Clear filters</Button>} />
          ) : (
            <StatePanel icon={FolderOpen} title="No cases yet" description="Create your first case to upload documents and start pre-filling forms."
              action={<Button asChild variant="accent"><Link href="/app/cases/new">New case</Link></Button>} />
          )
        ) : (
          <CaseList cases={data} />
        )}
      </div>
    </div>
  );
}

interface StatCardProps { title: string; value: number | string; icon: React.ElementType; description: string; variant?: "default" | "accent" | "success"; suffix?: string }
function StatCard({ title, value, icon: Icon, description, variant = "default", suffix }: StatCardProps) {
  const tint = variant === "accent" ? "bg-accent/10 text-accent" : variant === "success" ? "bg-emerald-100 text-emerald-700" : "bg-secondary text-primary-foreground";
  return (
    <Card>
      <CardContent className="pb-3">
        <div className="flex items-center justify-between space-y-0 pt-2">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <div className="flex items-baseline gap-1">
              <span className="font-serif text-2xl font-semibold text-primary">{value}{suffix}</span>
            </div>
          </div>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg {tint}">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">{description}</p>
      </CardContent>
      <CardFooter className="pt-0 pb-3 border-t border-border/50"><div className="h-1 w-full bg-secondary/50" /></CardFooter>
    </Card>
  );
}
