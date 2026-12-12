const items = [
  { q: "Does Green Cases give legal advice or decide eligibility?", a: "No. Green Cases extracts data and pre-fills forms. Your attorney decides what is accurate, what to file, and when." },
  { q: "Can I edit anything the AI fills in?", a: "Yes. Every field shows a confidence level and can be edited. Low-confidence fields are flagged for review." },
  { q: "Which forms are supported?", a: "Family-based filings: I-130, I-485, I-765, and I-864, with an evidence checklist and a drafted cover letter." },
  { q: "Is client data used to train AI models?", a: "No. Client documents and extracted data are never used to train models." },
  { q: "How does the free pilot work?", a: "We set up your firm, you run real cases, and you only pay per case after the pilot. No commitment." },
];

export function Faq() {
  return (
    <div className="divide-y rounded-lg border bg-card">
      {items.map((i) => (
        <details key={i.q} className="group p-5">
          <summary className="cursor-pointer list-none rounded-sm text-lg font-medium marker:hidden">{i.q}</summary>
          <p className="mt-3 max-w-prose text-muted-foreground">{i.a}</p>
        </details>
      ))}
    </div>
  );
}
