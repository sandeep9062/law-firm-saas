import type { CaseFilters } from "@/types";
export const queryKeys = {
  cases: (filters?: CaseFilters) => ["cases", filters ?? {}] as const,
  case: (id: string) => ["case", id] as const,
};

export const detailKey = (id: string) => ["case-detail", id] as const;

export const settingsKeys = { firm: ["firm"] as const, team: ["team"] as const };
