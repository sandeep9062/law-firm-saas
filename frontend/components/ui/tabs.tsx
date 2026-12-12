"use client";
import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface TabItem { id: string; label: string; panel: ReactNode }

export function Tabs({ tabs, label }: { tabs: TabItem[]; label: string }) {
  const [active, setActive] = useState(tabs[0].id);
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  const onKeyDown = (e: KeyboardEvent, i: number) => {
    const last = tabs.length - 1;
    const target = e.key === "ArrowRight" ? (i === last ? 0 : i + 1) : e.key === "ArrowLeft" ? (i === 0 ? last : i - 1) : e.key === "Home" ? 0 : e.key === "End" ? last : null;
    if (target === null) return;
    e.preventDefault();
    setActive(tabs[target].id);
    refs.current[tabs[target].id]?.focus();
  };

  const current = tabs.find((t) => t.id === active) ?? tabs[0];
  return (
    <div className="w-full">
      <div role="tablist" aria-label={label} className="flex gap-1 [&>[role=tab]]:shrink-0 border-b border-border">
        {tabs.map((t, i) => (
          <button key={t.id} ref={(el) => { refs.current[t.id] = el; }} role="tab" id={`tab-${t.id}`} type="button"
            aria-selected={t.id === active} aria-controls={`panel-${t.id}`} tabIndex={t.id === active ? 0 : -1}
            onClick={() => setActive(t.id)} onKeyDown={(e) => onKeyDown(e, i)}
            className={cn("-mb-px whitespace-nowrap rounded-t-lg border-b-2 px-4 py-3.5 text-sm font-medium transition-colors",
              t.id === active ? "border-accent bg-accent/5 text-primary" : "border-transparent text-muted-foreground hover:bg-secondary hover:text-foreground",
              "data-[state=active]:border-accent data-[state=active]:text-primary")} data-state={t.id === active ? "active" : "inactive"}>
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${current.id}`} aria-labelledby={`tab-${current.id}`} tabIndex={0} className="pt-6">{current.panel}</div>
    </div>
  );
}
