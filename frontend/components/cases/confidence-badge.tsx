import { cn } from "@/lib/utils";

export function confidenceLevel(n: number): "none" | "high" | "medium" | "low" {
  return n === 0 ? "none" : n >= 90 ? "high" : n >= 75 ? "medium" : "low";
}

const styles = { high: "bg-emerald-100 text-emerald-900", medium: "bg-amber-100 text-amber-900", low: "bg-red-100 text-red-900", none: "bg-slate-100 text-slate-900" };
const text = { high: "High", medium: "Medium", low: "Low", none: "Not found" };

export function ConfidenceBadge({ value, verified }: { value: number; verified?: boolean }) {
  if (verified) return <span className="inline-flex whitespace-nowrap rounded-full bg-primary px-2.5 py-0.5 text-xs font-medium text-primary-foreground">Attorney edited</span>;
  const lvl = confidenceLevel(value);
  return (
    <span className={cn("inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium", styles[lvl])}>
      {lvl === "none" ? text.none : `${text[lvl]} · ${value}%`}
    </span>
  );
}
