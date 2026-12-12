export function CaseListSkeleton() {
  return (
    <div role="status" aria-label="Loading cases" className="space-y-3">
      {Array.from({ length: 5 }, (_, i) => <div key={i} className="h-16 animate-pulse rounded-lg bg-secondary" />)}
      <span className="sr-only">Loading cases…</span>
    </div>
  );
}
