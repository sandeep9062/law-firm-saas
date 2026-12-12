import { randomUUID } from "node:crypto";
import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { authenticate, requireRole } from "../auth";
import { HttpError } from "../errors";
import { buildCaseDetail, buildCoverLetter } from "../mocks/case-details";
import type { Store } from "../store";
import { CASE_TYPES, CASE_TYPE_INFO, type Case, type CaseDetail } from "../types";

const STATUSES = ["Intake", "Documents", "AI Draft", "Attorney Review", "Ready to File"] as const;
const FORM_IDS = ["I-130", "I-485", "I-765", "I-864"] as const;

const party = z.object({
  fullName: z.string().trim().min(2).max(200),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  countryOfBirth: z.string().trim().min(2).max(100),
  email: z.string().email().optional(),
});
const createCaseSchema = z.object({ caseType: z.enum(CASE_TYPES), petitioner: party, beneficiary: party, documentCount: z.number().int().min(0).max(100) });
const listQuery = z.object({ search: z.string().max(100).optional(), status: z.enum([...STATUSES, "all"]).optional() });
const fieldBody = z.object({ value: z.string().trim().min(1).max(500) });
const namesBody = z.object({ names: z.array(z.string().trim().min(1).max(255)).min(1).max(20) });
const evidenceBody = z.object({ fileName: z.string().trim().min(1).max(255) });
const letterBody = z.object({ text: z.string().max(20_000) });
const checkBody = z.object({ checked: z.boolean() });

const log = (d: CaseDetail, actor: string, action: string) => d.activity.push({ id: randomUUID(), at: new Date().toISOString(), actor, action });
const assertOpen = (d: CaseDetail) => { if (d.approvedAt) throw new HttpError(409, "case_approved", "Case is already approved"); };

export async function caseRoutes(app: FastifyInstance, store: Store): Promise<void> {
  const auth = authenticate(store);
  const open = (req: import("fastify").FastifyRequest, id: string): CaseDetail => {
    const d = store.getCase(req.auth!.firm.id, id);
    if (!d) throw new HttpError(404, "not_found", "Case not found");
    return d;
  };
  type IdParams = { Params: { id: string } };

  app.get("/cases", { preHandler: auth }, async (req) => {
    const q = listQuery.parse(req.query);
    const term = q.search?.trim().toLowerCase();
    return store.listCases(req.auth!.firm.id).filter((c) =>
      (!term || c.clientName.toLowerCase().includes(term) || c.caseType.toLowerCase().includes(term)) &&
      (!q.status || q.status === "all" || c.status === q.status));
  });

  app.post("/cases", { preHandler: auth }, async (req, reply) => {
    const v = createCaseSchema.parse(req.body);
    const created: Case = {
      id: `c_${randomUUID().slice(0, 8)}`, clientName: v.beneficiary.fullName, petitioner: v.petitioner, beneficiary: v.beneficiary,
      caseType: v.caseType, status: v.documentCount > 0 ? "Documents" : "Intake", progress: v.documentCount > 0 ? 25 : 10,
      deadline: new Date(Date.now() + 60 * 86_400_000).toISOString().slice(0, 10), forms: CASE_TYPE_INFO[v.caseType].forms,
      assignedTo: req.auth!.user.name, createdAt: new Date().toISOString().slice(0, 10),
    };
    const detail = buildCaseDetail(created);
    detail.activity = [{ id: randomUUID(), at: new Date().toISOString(), actor: req.auth!.user.name, action: "Created the case" }];
    store.addCase(req.auth!.firm.id, detail);
    return reply.status(201).send(created);
  });

  app.get<IdParams>("/cases/:id", { preHandler: auth }, async (req) => open(req, req.params.id));

  app.post<IdParams>("/cases/:id/documents", { preHandler: auth }, async (req, reply) => {
    const d = open(req, req.params.id); assertOpen(d);
    const { names } = namesBody.parse(req.body);
    const today = new Date().toISOString().slice(0, 10);
    names.forEach((name) => d.documents.push({ id: randomUUID(), name, type: "Passport", uploadedAt: today, status: "Processing", extracted: [] }));
    log(d, req.auth!.user.name, `Uploaded ${names.length} document${names.length === 1 ? "" : "s"}`);
    return reply.status(201).send({ ok: true });
  });

  app.patch<{ Params: { id: string; formId: string; fieldId: string } }>("/cases/:id/forms/:formId/fields/:fieldId", { preHandler: auth }, async (req) => {
    const d = open(req, req.params.id); assertOpen(d);
    const formId = z.enum(FORM_IDS).parse(req.params.formId);
    const field = d.forms.find((f) => f.formId === formId)?.fields.find((f) => f.id === req.params.fieldId);
    if (!field) throw new HttpError(404, "not_found", "Field not found");
    field.value = fieldBody.parse(req.body).value; field.confidence = 100; field.edited = true;
    log(d, req.auth!.user.name, `Edited ${formId}: ${field.label}`); // label only, never the value
    return { ok: true };
  });

  app.post<{ Params: { id: string; evidenceId: string } }>("/cases/:id/evidence/:evidenceId/upload", { preHandler: auth }, async (req) => {
    const d = open(req, req.params.id); assertOpen(d);
    const item = d.evidence.find((e) => e.id === req.params.evidenceId);
    if (!item) throw new HttpError(404, "not_found", "Evidence item not found");
    const { fileName } = evidenceBody.parse(req.body);
    item.uploaded = true;
    log(d, req.auth!.user.name, `Uploaded evidence: ${item.label} (${fileName})`);
    return { ok: true };
  });

  app.put<IdParams>("/cases/:id/cover-letter", { preHandler: auth }, async (req) => {
    const d = open(req, req.params.id); assertOpen(d);
    d.coverLetter = letterBody.parse(req.body).text;
    log(d, req.auth!.user.name, "Saved cover letter edits");
    return { ok: true };
  });

  app.post<IdParams>("/cases/:id/cover-letter/regenerate", { preHandler: auth }, async (req) => {
    const d = open(req, req.params.id); assertOpen(d);
    d.coverLetter = buildCoverLetter(d.case); // TODO: call the real drafting provider
    log(d, "CaseFlow AI", "Regenerated cover letter draft");
    return { coverLetter: d.coverLetter };
  });

  app.put<{ Params: { id: string; checkId: string } }>("/cases/:id/review-checks/:checkId", { preHandler: auth }, async (req) => {
    const d = open(req, req.params.id); assertOpen(d);
    const check = d.reviewChecks.find((c) => c.id === req.params.checkId);
    if (!check) throw new HttpError(404, "not_found", "Check not found");
    check.checked = checkBody.parse(req.body).checked;
    return { ok: true };
  });

  // Approval is enforced here, not in the UI: attorney-only, all required checks ticked, only once.
  app.post<IdParams>("/cases/:id/approve", { preHandler: [auth, requireRole("Attorney")] }, async (req) => {
    const d = open(req, req.params.id); assertOpen(d);
    if (d.reviewChecks.some((c) => c.required && !c.checked)) throw new HttpError(422, "checks_incomplete", "All required review checks must be ticked");
    d.approvedBy = req.auth!.user.name; d.approvedAt = new Date().toISOString();
    d.case.status = "Ready to File"; d.case.progress = 100;
    log(d, req.auth!.user.name, "Approved the case and exported the filing packet");
    return { ok: true };
  });
}
