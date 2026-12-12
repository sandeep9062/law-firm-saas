import type { FastifyInstance } from "fastify";
import { beforeEach, describe, expect, it } from "vitest";
import { buildApp } from "../src/app";
import { loadEnv } from "../src/env";
import { DEMO_PASSWORD } from "../src/seed";

const ORIGIN = "http://localhost:3000";
const P = "/api/v1";
let app: FastifyInstance;

beforeEach(async () => {
  ({ app } = await buildApp(loadEnv({ NODE_ENV: "test", ALLOWED_ORIGINS: ORIGIN, AUTH_RATE_LIMIT_MAX: "1000" })));
});

async function login(email: string, password = DEMO_PASSWORD): Promise<string> {
  const res = await app.inject({ method: "POST", url: `${P}/auth/login`, headers: { origin: ORIGIN }, payload: { email, password } });
  expect(res.statusCode).toBe(200);
  return `${res.cookies[0].name}=${res.cookies[0].value}`;
}
const req = (cookie: string, method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE", url: string, payload?: object) =>
  app.inject({ method, url: `${P}${url}`, headers: { cookie, origin: ORIGIN }, payload });

describe("authentication", () => {
  it("rejects unauthenticated requests", async () => {
    expect((await app.inject({ method: "GET", url: `${P}/cases` })).statusCode).toBe(401);
  });
  it("gives the same generic error for unknown email and wrong password", async () => {
    const a = await app.inject({ method: "POST", url: `${P}/auth/login`, payload: { email: "nobody@x.com", password: "whatever1" } });
    const b = await app.inject({ method: "POST", url: `${P}/auth/login`, payload: { email: "elena@martinezlaw.example", password: "wrong-password" } });
    expect(a.statusCode).toBe(401);
    expect(a.json()).toEqual(b.json());
  });
  it("locks an account after repeated failures", async () => {
    for (let i = 0; i < 5; i++) await app.inject({ method: "POST", url: `${P}/auth/login`, payload: { email: "elena@martinezlaw.example", password: "wrong-password" } });
    const res = await app.inject({ method: "POST", url: `${P}/auth/login`, payload: { email: "elena@martinezlaw.example", password: DEMO_PASSWORD } });
    expect(res.statusCode).toBe(429);
  });
  it("sets an httpOnly session cookie and ends the session on logout", async () => {
    const res = await app.inject({ method: "POST", url: `${P}/auth/login`, payload: { email: "elena@martinezlaw.example", password: DEMO_PASSWORD } });
    expect(res.cookies[0].httpOnly).toBe(true);
    const cookie = `${res.cookies[0].name}=${res.cookies[0].value}`;
    await req(cookie, "POST", "/auth/logout");
    expect((await req(cookie, "GET", "/auth/session")).statusCode).toBe(401);
  });
  it("rejects mutating requests from unknown origins", async () => {
    const res = await app.inject({ method: "POST", url: `${P}/auth/login`, headers: { origin: "https://evil.example" }, payload: { email: "a@b.co", password: "xxxxxxxx" } });
    expect(res.statusCode).toBe(403);
  });
});

describe("tenant isolation", () => {
  it("never exposes one firm's cases to another firm", async () => {
    const other = await app.inject({ method: "POST", url: `${P}/auth/signup`, headers: { origin: ORIGIN },
      payload: { name: "Other Lawyer", firmName: "Other Firm LLP", email: "other@otherfirm.example", password: "long-enough-pw" } });
    const cookie = `${other.cookies[0].name}=${other.cookies[0].value}`;
    expect((await req(cookie, "GET", "/cases")).json()).toEqual([]);
    for (const [method, url] of [["GET", "/cases/c_1001"], ["POST", "/cases/c_1001/approve"], ["PUT", "/cases/c_1001/cover-letter"]] as const) {
      expect((await req(cookie, method, url, method === "PUT" ? { text: "x" } : undefined)).statusCode).toBe(404);
    }
    const mine = await login("elena@martinezlaw.example");
    expect((await req(mine, "GET", "/cases")).json()).toHaveLength(5);
  });
  it("cannot remove another firm's team member", async () => {
    const other = await app.inject({ method: "POST", url: `${P}/auth/signup`, headers: { origin: ORIGIN },
      payload: { name: "Other Lawyer", firmName: "Other Firm LLP", email: "other@otherfirm.example", password: "long-enough-pw" } });
    const cookie = `${other.cookies[0].name}=${other.cookies[0].value}`;
    const team = (await req(await login("elena@martinezlaw.example"), "GET", "/team")).json() as { id: string }[];
    expect((await req(cookie, "DELETE", `/team/${team[0].id}`)).statusCode).toBe(404);
  });
});

describe("approval is enforced on the server", () => {
  const tickAll = async (cookie: string) => {
    const detail = (await req(cookie, "GET", "/cases/c_1001")).json() as { reviewChecks: { id: string; required: boolean }[] };
    for (const c of detail.reviewChecks.filter((x) => x.required)) expect((await req(cookie, "PUT", `/cases/c_1001/review-checks/${c.id}`, { checked: true })).statusCode).toBe(200);
  };
  it("blocks approval until required checks are ticked", async () => {
    const attorney = await login("elena@martinezlaw.example");
    expect((await req(attorney, "POST", "/cases/c_1001/approve")).statusCode).toBe(422);
  });
  it("lets only an attorney approve", async () => {
    const paralegal = await login("james@martinezlaw.example");
    await tickAll(paralegal);
    expect((await req(paralegal, "POST", "/cases/c_1001/approve")).statusCode).toBe(403);
  });
  it("approves once, locks the case, and logs it", async () => {
    const attorney = await login("elena@martinezlaw.example");
    await tickAll(attorney);
    expect((await req(attorney, "POST", "/cases/c_1001/approve")).statusCode).toBe(200);
    expect((await req(attorney, "POST", "/cases/c_1001/approve")).statusCode).toBe(409);
    expect((await req(attorney, "PUT", "/cases/c_1001/cover-letter", { text: "edit" })).statusCode).toBe(409);
    const d = (await req(attorney, "GET", "/cases/c_1001")).json() as { case: { status: string }; activity: { action: string }[] };
    expect(d.case.status).toBe("Ready to File");
    expect(d.activity.some((a) => a.action.startsWith("Approved"))).toBe(true);
  });
});

describe("cases and team", () => {
  it("creates a case, validates input, and records edits without values in the log", async () => {
    const cookie = await login("james@martinezlaw.example");
    expect((await req(cookie, "POST", "/cases", { caseType: "nope" })).statusCode).toBe(422);
    const party = (n: string) => ({ fullName: n, dateOfBirth: "1990-01-01", countryOfBirth: "Brazil" });
    const created = await req(cookie, "POST", "/cases", { caseType: "I-130 (Spouse of USC)", petitioner: party("Ann Smith"), beneficiary: party("Bruno Lima"), documentCount: 2 });
    expect(created.statusCode).toBe(201);
    const id = (created.json() as { id: string }).id;
    const detail = (await req(cookie, "GET", `/cases/${id}`)).json() as { forms: { formId: string; fields: { id: string }[] }[] };
    const f = detail.forms[0];
    await req(cookie, "PATCH", `/cases/${id}/forms/${f.formId}/fields/${f.fields[0].id}`, { value: "SECRET-VALUE-123" });
    const after = (await req(cookie, "GET", `/cases/${id}`)).json() as { activity: { action: string }[] };
    expect(JSON.stringify(after.activity)).not.toContain("SECRET-VALUE-123");
  });
  it("restricts team management to admins and attorneys, and protects the last attorney", async () => {
    const paralegal = await login("james@martinezlaw.example");
    expect((await req(paralegal, "POST", "/team/invite", { name: "New Person", email: "new@martinezlaw.example", role: "Paralegal" })).statusCode).toBe(403);
    const admin = await login("dana@martinezlaw.example");
    const team = (await req(admin, "GET", "/team")).json() as { id: string; role: string }[];
    const attorney = team.find((m) => m.role === "Attorney")!;
    expect((await req(admin, "DELETE", `/team/${attorney.id}`)).statusCode).toBe(409);
  });
  it("accepts pilot requests publicly without echoing data and ignores honeypot spam", async () => {
    const body = { name: "Pat Lee", firmName: "Lee Law", email: "pat@lee.example", casesPerMonth: "6–15" };
    const ok = await app.inject({ method: "POST", url: `${P}/pilot-requests`, payload: body });
    expect(ok.statusCode).toBe(202);
    expect(ok.body).not.toContain("Pat");
    expect((await app.inject({ method: "POST", url: `${P}/pilot-requests`, payload: { ...body, company_website: "spam" } })).statusCode).toBe(202);
  });
});

describe("configuration", () => {
  it("refuses to run demo data in production", () => {
    expect(() => loadEnv({ NODE_ENV: "production", SEED_DEMO_DATA: "true" })).toThrow();
    expect(loadEnv({ NODE_ENV: "production" }).seedDemo).toBe(false);
  });
});
