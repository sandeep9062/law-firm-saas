import type { FastifyInstance } from "fastify";
import { SESSION_COOKIE, SESSION_MAX_AGE_S, authenticate, createSession, destroySession, hashPassword, publicUser, verifyPassword } from "../auth";
import type { Env } from "../env";
import { HttpError } from "../errors";
import { loginSchema, signUpSchema } from "../schemas";
import type { Store } from "../store";

const DUMMY_HASH = hashPassword("not-a-real-password"); // keeps timing similar when the email is unknown
const MAX_FAILS = 5;
const LOCK_MS = 15 * 60 * 1000;

export async function authRoutes(app: FastifyInstance, store: Store, env: Env): Promise<void> {
  const fails = new Map<string, { count: number; until: number }>();
  const limit = { config: { rateLimit: { max: env.authRateLimitMax, timeWindow: "1 minute" } } };
  const setCookie = (reply: import("fastify").FastifyReply, token: string) =>
    reply.setCookie(SESSION_COOKIE, token, { httpOnly: true, secure: env.cookieSecure, sameSite: "lax", path: "/", maxAge: SESSION_MAX_AGE_S });

  app.post("/auth/signup", limit, async (req, reply) => {
    const v = signUpSchema.parse(req.body);
    if (store.findUserByEmail(v.email)) throw new HttpError(409, "signup_failed", "We couldn’t create that account");
    const firm = store.createFirm({ name: v.firmName, address: "", phone: "", website: "" });
    const user = store.createUser({ firmId: firm.id, name: v.name, email: v.email.toLowerCase(), role: "Attorney", status: "Active", passwordHash: hashPassword(v.password) });
    setCookie(reply, createSession(store, user));
    return reply.status(201).send({ user: publicUser({ user, firm }) });
  });

  app.post("/auth/login", limit, async (req, reply) => {
    const v = loginSchema.parse(req.body);
    const key = v.email.toLowerCase();
    const lock = fails.get(key);
    if (lock && lock.count >= MAX_FAILS && Date.now() < lock.until) throw new HttpError(429, "too_many_attempts", "Too many attempts. Try again later.");
    const user = store.findUserByEmail(v.email);
    const ok = verifyPassword(v.password, user?.passwordHash || DUMMY_HASH) && user?.status === "Active" && Boolean(user.passwordHash);
    const firm = user ? store.firms.get(user.firmId) : undefined;
    if (!ok || !user || !firm) {
      fails.set(key, { count: (lock && Date.now() < lock.until ? lock.count : 0) + 1, until: Date.now() + LOCK_MS });
      throw new HttpError(401, "invalid_credentials", "Invalid email or password");
    }
    fails.delete(key);
    setCookie(reply, createSession(store, user));
    return { user: publicUser({ user, firm }) };
  });

  app.post("/auth/logout", async (req, reply) => {
    destroySession(store, req.cookies[SESSION_COOKIE]);
    reply.clearCookie(SESSION_COOKIE, { path: "/" });
    return { ok: true };
  });

  app.get("/auth/session", { preHandler: authenticate(store) }, async (req) => ({ user: publicUser(req.auth!) }));
}
