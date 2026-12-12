/**
 * Typed API layer. Every function returns a Promise so swapping the mock
 * implementation for real fetch() calls requires no changes in components.
 */
import type { Case, CaseFilters } from "@/types";
import { mockCases } from "@/mocks/cases";

const LATENCY_MS = 450;
const delay = <T,>(value: T): Promise<T> => new Promise((r) => setTimeout(() => r(value), LATENCY_MS));

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
    this.name = "ApiError";
  }
}

export async function listCases(filters: CaseFilters = {}): Promise<Case[]> {
  const q = filters.search?.trim().toLowerCase();
  const result = mockCases.filter((c) => {
    const matchesSearch = !q || c.clientName.toLowerCase().includes(q) || c.caseType.toLowerCase().includes(q);
    const matchesStatus = !filters.status || filters.status === "all" || c.status === filters.status;
    return matchesSearch && matchesStatus;
  });
  return delay(result);
}

export async function getCase(id: string): Promise<Case> {
  const found = mockCases.find((c) => c.id === id);
  if (!found) throw new ApiError(`Case ${id} not found`, 404);
  return delay(found);
}

export async function submitPilotRequest(input: import("@/lib/validation/schemas").PilotInput): Promise<{ ok: true }> {
  void input; // POST /pilot-requests once the backend exists
  return delay({ ok: true as const });
}

export async function createCase(input: import("@/types").CreateCaseInput): Promise<Case> {
  const { CASE_TYPE_INFO } = await import("@/types");
  const deadline = new Date(Date.now() + 60 * 86_400_000).toISOString().slice(0, 10);
  const created: Case = {
    id: `c_${1000 + mockCases.length + 1}`,
    clientName: input.beneficiary.fullName,
    petitioner: input.petitioner,
    beneficiary: input.beneficiary,
    caseType: input.caseType,
    status: input.documentCount > 0 ? "Documents" : "Intake",
    deadline,
    progress: input.documentCount > 0 ? 25 : 10,
    forms: CASE_TYPE_INFO[input.caseType].forms,
    assignedTo: "Elena Martinez",
    createdAt: new Date().toISOString().slice(0, 10),
  };
  mockCases.unshift(created); // in-memory only; replaced by POST /cases
  return delay(created);
}

import type { CaseDetail, CaseDocument, FormId } from "@/types";
import { buildCaseDetail, buildCoverLetter } from "@/mocks/case-details";

const detailStore = new Map<string, CaseDetail>();

function loadDetail(id: string): CaseDetail {
  const existing = detailStore.get(id);
  if (existing) return existing;
  const c = mockCases.find((x) => x.id === id);
  if (!c) throw new ApiError(`Case ${id} not found`, 404);
  const built = buildCaseDetail(c);
  detailStore.set(id, built);
  return built;
}

export async function getCaseDetail(id: string): Promise<CaseDetail> {
  return delay(structuredClone(loadDetail(id)));
}

export async function updateFormField(input: { caseId: string; formId: FormId; fieldId: string; value: string }): Promise<void> {
  const d = loadDetail(input.caseId);
  const field = d.forms.find((f) => f.formId === input.formId)?.fields.find((f) => f.id === input.fieldId);
  if (!field) throw new ApiError("Field not found", 404);
  field.value = input.value; field.confidence = 100; field.edited = true;
  logActivity(d, `Edited ${input.formId}: ${field.label}`);
  return delay(undefined);
}

export async function addDocuments(caseId: string, names: string[]): Promise<void> {
  const d = loadDetail(caseId);
  const today = new Date().toISOString().slice(0, 10);
  names.forEach((name, i) => {
    const doc: CaseDocument = { id: `${caseId}_u${Date.now()}${i}`, name, type: "Passport", uploadedAt: today, status: "Processing", extracted: [] };
    d.documents.push(doc);
  });
  logActivity(d, `Uploaded ${names.length} document${names.length === 1 ? "" : "s"}`);
  return delay(undefined);
}

function logActivity(d: CaseDetail, action: string, actor = CURRENT_USER): void {
  d.activity.push({ id: `${d.case.id}_a${Date.now()}${d.activity.length}`, at: new Date().toISOString(), actor, action });
}
const CURRENT_USER = "Elena Martinez";

export async function saveCoverLetter(caseId: string, text: string): Promise<void> {
  const d = loadDetail(caseId);
  d.coverLetter = text; logActivity(d, "Saved cover letter edits");
  return delay(undefined);
}

export async function regenerateCoverLetter(caseId: string): Promise<string> {
  const d = loadDetail(caseId);
  d.coverLetter = buildCoverLetter(d.case); logActivity(d, "Regenerated cover letter draft", "Green Cases AI");
  return delay(d.coverLetter);
}

export async function setReviewCheck(caseId: string, checkId: string, checked: boolean): Promise<void> {
  const d = loadDetail(caseId);
  const check = d.reviewChecks.find((c) => c.id === checkId);
  if (!check) throw new ApiError("Check not found", 404);
  if (d.approvedAt) throw new ApiError("Case is already approved", 409);
  check.checked = checked;
  return delay(undefined);
}

export async function approveCase(caseId: string): Promise<void> {
  const d = loadDetail(caseId);
  if (d.reviewChecks.some((c) => c.required && !c.checked)) throw new ApiError("Required checks are incomplete", 422);
  d.approvedBy = CURRENT_USER; d.approvedAt = new Date().toISOString();
  d.case.status = "Ready to File"; d.case.progress = 100; // d.case is the same object as in mockCases
  logActivity(d, "Approved the case and exported the filing packet");
  return delay(undefined);
}

import type { FirmProfile, TeamMember } from "@/types";
import { mockFirm, mockTeam } from "@/mocks/settings";

let firm: FirmProfile = { ...mockFirm };
const team: TeamMember[] = mockTeam.map((m) => ({ ...m }));

export async function getFirmProfile(): Promise<FirmProfile> { return delay({ ...firm }); }

export async function updateFirmProfile(input: FirmProfile): Promise<FirmProfile> {
  firm = { ...input };
  return delay({ ...firm });
}

export async function listTeam(): Promise<TeamMember[]> { return delay(team.map((m) => ({ ...m }))); }

export async function inviteMember(input: Pick<TeamMember, "name" | "email" | "role">): Promise<TeamMember> {
  if (team.some((m) => m.email.toLowerCase() === input.email.toLowerCase())) throw new ApiError("That email is already on your team", 409);
  const member: TeamMember = { id: `u_${Date.now()}`, ...input, status: "Invited" };
  team.push(member);
  return delay({ ...member });
}

export async function removeMember(id: string): Promise<void> {
  const i = team.findIndex((m) => m.id === id);
  if (i === -1) throw new ApiError("Member not found", 404);
  team.splice(i, 1);
  return delay(undefined);
}

export async function uploadEvidence(input: { caseId: string; evidenceId: string; fileName: string }): Promise<void> {
  const d = loadDetail(input.caseId);
  const item = d.evidence.find((e) => e.id === input.evidenceId);
  if (!item) throw new ApiError("Evidence item not found", 404);
  item.uploaded = true;
  logActivity(d, `Uploaded evidence: ${item.label} (${input.fileName})`);
  return delay(undefined);
}
