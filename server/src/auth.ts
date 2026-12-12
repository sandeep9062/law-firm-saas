import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import type { FastifyRequest } from "fastify";
import { HttpError } from "./errors";
import type { FirmRec, Role, Store, UserRec } from "./store";

export const SESSION_COOKIE = "cf_session";
export const SESSION_MAX_AGE_S = 8 * 60 * 60;
const IDLE_MS = 2 * 60 * 60 * 1000;

export interface AuthContext { user: UserRec; firm: FirmRec }
declare module "fastify" { interface FastifyRequest { auth?: AuthContext } }

export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${scryptSync(password, salt, 64).toString("hex")}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [saltHex, hashHex] = stored.split(":");
  if (!saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const actual = scryptSync(password, Buffer.from(saltHex, "hex"), 64);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

const sha = (t: string) => createHash("sha256").update(t).digest("hex");

/** Tokens are random and stored only as a hash, so a leaked store cannot be replayed. */
export function createSession(store: Store, user: UserRec): string {
  const token = randomBytes(32).toString("base64url");
  const now = Date.now();
  store.sessions.set(sha(token), { userId: user.id, createdAt: now, lastSeen: now });
  return token;
}

export function destroySession(store: Store, token: string | undefined): void {
  if (token) store.sessions.delete(sha(token));
}

export function authenticate(store: Store) {
  return async (req: FastifyRequest): Promise<void> => {
    const token = req.cookies[SESSION_COOKIE];
    const key = token ? sha(token) : undefined;
    const session = key ? store.sessions.get(key) : undefined;
    const now = Date.now();
    if (!key || !session || now - session.createdAt > SESSION_MAX_AGE_S * 1000 || now - session.lastSeen > IDLE_MS) {
      if (key) store.sessions.delete(key);
      throw new HttpError(401, "unauthenticated", "Please sign in");
    }
    const user = store.users.get(session.userId);
    const firm = user ? store.firms.get(user.firmId) : undefined;
    if (!user || !firm || user.status !== "Active") throw new HttpError(401, "unauthenticated", "Please sign in");
    session.lastSeen = now;
    req.auth = { user, firm };
  };
}

export function requireRole(...roles: Role[]) {
  return async (req: FastifyRequest): Promise<void> => {
    if (!req.auth || !roles.includes(req.auth.user.role)) throw new HttpError(403, "forbidden", "You don’t have permission to do that");
  };
}

export const publicUser = ({ user, firm }: AuthContext) => ({ id: user.id, name: user.name, email: user.email, firmName: firm.profile.name, role: user.role });
