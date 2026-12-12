import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { authenticate, requireRole } from "../auth";
import type { Env } from "../env";
import { HttpError } from "../errors";
import { firmProfileSchema, inviteSchema, pilotSchema } from "../schemas";
import type { Store } from "../store";

const pilotBody = pilotSchema.extend({ company_website: z.string().optional() }); // honeypot field

export async function teamRoutes(app: FastifyInstance, store: Store, env: Env): Promise<void> {
  const auth = authenticate(store);
  const manage = [auth, requireRole("Admin", "Attorney")];

  app.get("/firm", { preHandler: auth }, async (req) => req.auth!.firm.profile);
  app.put("/firm", { preHandler: manage }, async (req) => {
    req.auth!.firm.profile = firmProfileSchema.parse(req.body);
    return req.auth!.firm.profile;
  });

  app.get("/team", { preHandler: auth }, async (req) =>
    store.firmUsers(req.auth!.firm.id).map((u) => ({ id: u.id, name: u.name, email: u.email, role: u.role, status: u.status })));

  app.post("/team/invite", { preHandler: manage }, async (req, reply) => {
    const v = inviteSchema.parse(req.body);
    if (store.findUserByEmail(v.email)) throw new HttpError(409, "already_exists", "That email is already registered");
    // TODO: send an invite email with a single-use token; invited users cannot sign in until they accept.
    const u = store.createUser({ firmId: req.auth!.firm.id, name: v.name, email: v.email.toLowerCase(), role: v.role, status: "Invited", passwordHash: "" });
    return reply.status(201).send({ id: u.id, name: u.name, email: u.email, role: u.role, status: u.status });
  });

  app.delete<{ Params: { id: string } }>("/team/:id", { preHandler: manage }, async (req) => {
    const target = store.users.get(req.params.id);
    if (!target || target.firmId !== req.auth!.firm.id) throw new HttpError(404, "not_found", "Member not found");
    if (target.id === req.auth!.user.id) throw new HttpError(409, "cannot_remove_self", "You can’t remove yourself");
    const attorneys = store.firmUsers(target.firmId).filter((u) => u.role === "Attorney" && u.status === "Active");
    if (target.role === "Attorney" && attorneys.length <= 1) throw new HttpError(409, "last_attorney", "Your firm needs at least one attorney");
    store.users.delete(target.id);
    for (const [k, s] of store.sessions) if (s.userId === target.id) store.sessions.delete(k);
    return { ok: true };
  });

  app.post("/pilot-requests", { config: { rateLimit: { max: Math.min(env.authRateLimitMax, 5), timeWindow: "1 minute" } } }, async (req, reply) => {
    const { company_website, ...v } = pilotBody.parse(req.body);
    if (!company_website) store.pilots.push({ ...v, receivedAt: new Date().toISOString() });
    return reply.status(202).send({ ok: true }); // identical response for bots, nothing echoed back
  });
}
