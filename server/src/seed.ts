import { hashPassword } from "./auth";
import { mockCases } from "./mocks/cases";
import { buildCaseDetail } from "./mocks/case-details";
import { mockFirm } from "./mocks/settings";
import type { Store } from "./store";

/** Fake development data only. Never enabled in production (see env.ts). */
export const DEMO_PASSWORD = "demo-password-1";

export function seedDemo(store: Store): void {
  const firm = store.createFirm({ ...mockFirm });
  const passwordHash = hashPassword(DEMO_PASSWORD);
  store.createUser({ firmId: firm.id, name: "Elena Martinez", email: "elena@martinezlaw.example", role: "Attorney", status: "Active", passwordHash });
  store.createUser({ firmId: firm.id, name: "James Whitfield", email: "james@martinezlaw.example", role: "Paralegal", status: "Active", passwordHash });
  store.createUser({ firmId: firm.id, name: "Dana Cho", email: "dana@martinezlaw.example", role: "Admin", status: "Active", passwordHash });
  for (const c of mockCases) store.addCase(firm.id, buildCaseDetail(structuredClone(c)));
}
