import { randomUUID } from "node:crypto";
import type { Case, CaseDetail, FirmProfile, User } from "./types";
import type { PilotInput } from "./schemas";

export type Role = User["role"];
export interface UserRec { id: string; firmId: string; name: string; email: string; role: Role; status: "Active" | "Invited"; passwordHash: string }
export interface FirmRec { id: string; profile: FirmProfile }
export interface SessionRec { userId: string; createdAt: number; lastSeen: number }

/**
 * In-memory persistence. Everything the routes need goes through these methods,
 * so replacing this class with a Postgres-backed one (see db/schema.sql) does not touch the routes.
 * Every case lookup requires a firmId, which is what enforces tenant isolation.
 */
export class Store {
  readonly firms = new Map<string, FirmRec>();
  readonly users = new Map<string, UserRec>();
  readonly sessions = new Map<string, SessionRec>(); // key = sha256(token)
  readonly pilots: (PilotInput & { receivedAt: string })[] = [];
  private readonly cases = new Map<string, { firmId: string; detail: CaseDetail }>();

  createFirm(profile: FirmProfile): FirmRec {
    const firm = { id: randomUUID(), profile };
    this.firms.set(firm.id, firm);
    return firm;
  }
  createUser(input: Omit<UserRec, "id">): UserRec {
    const user = { id: randomUUID(), ...input };
    this.users.set(user.id, user);
    return user;
  }
  findUserByEmail(email: string): UserRec | undefined {
    const e = email.trim().toLowerCase();
    return [...this.users.values()].find((u) => u.email.toLowerCase() === e);
  }
  firmUsers(firmId: string): UserRec[] {
    return [...this.users.values()].filter((u) => u.firmId === firmId);
  }
  addCase(firmId: string, detail: CaseDetail): void {
    this.cases.set(detail.case.id, { firmId, detail });
  }
  /** Returns undefined for cases that belong to another firm, indistinguishable from "does not exist". */
  getCase(firmId: string, id: string): CaseDetail | undefined {
    const rec = this.cases.get(id);
    return rec && rec.firmId === firmId ? rec.detail : undefined;
  }
  listCases(firmId: string): Case[] {
    return [...this.cases.values()].filter((r) => r.firmId === firmId).map((r) => r.detail.case);
  }
}
