import { ShieldCheck } from "lucide-react";

type Level = "High" | "Review";
const rows: { field: string; value: string; level: Level }[] = [
  { field: "Family name", value: "Okafor", level: "High" },
  { field: "Date of birth", value: "07/22/1990", level: "High" },
  { field: "A-Number", value: "Not found in documents", level: "Review" },
  { field: "Date of marriage", value: "05/14/2025", level: "High" },
];

/** Static illustration of the product: extracted values with confidence, pending attorney approval. */
export function HeroPreview() {
  return (
    <figure aria-label="Example of a pre-filled Form I-485 awaiting attorney review" className="rounded-lg border bg-card shadow-lg">
      <figcaption className="flex items-center justify-between border-b px-5 py-3 text-sm font-medium">
        <span>Form I-485 · Okafor</span>
        <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs">Draft</span>
      </figcaption>
      <ul className="divide-y">
        {rows.map((r) => (
          <li key={r.field} className="flex items-center justify-between gap-4 px-5 py-3 text-sm">
            <div><p className="text-muted-foreground">{r.field}</p><p className="font-medium">{r.value}</p></div>
            <span className={r.level === "High" ? "rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-900" : "rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-900"}>
              {r.level === "High" ? "High confidence" : "Needs review"}
            </span>
          </li>
        ))}
      </ul>
      <div className="flex items-center gap-2 border-t bg-secondary px-5 py-3 text-sm">
        <ShieldCheck className="h-4 w-4 text-accent" aria-hidden="true" />Nothing is filed until an attorney approves it.
      </div>
    </figure>
  );
}
