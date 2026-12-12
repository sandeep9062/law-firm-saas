import cookie from "@fastify/cookie";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import rateLimit from "@fastify/rate-limit";
import Fastify, { type FastifyInstance } from "fastify";
import { ZodError } from "zod";
import type { Env } from "./env";
import { HttpError } from "./errors";
import { authRoutes } from "./routes/auth";
import { caseRoutes } from "./routes/cases";
import { teamRoutes } from "./routes/team";
import { seedDemo } from "./seed";
import { Store } from "./store";

export async function buildApp(env: Env): Promise<{ app: FastifyInstance; store: Store }> {
  const store = new Store();
  if (env.seedDemo) seedDemo(store);

  const app = Fastify({
    bodyLimit: 1_000_000,
    logger: env.nodeEnv === "test" ? false : {
      level: env.logLevel,
      redact: ["req.headers.cookie", "req.headers.authorization", "res.headers['set-cookie']"],
      // Log method, path (no query string, which can contain client names) and status only. Never bodies.
      serializers: {
        req: (r: { method?: string; url?: string; id?: string }) => ({ method: r.method, path: r.url?.split("?")[0], id: r.id }),
        res: (r: { statusCode?: number }) => ({ statusCode: r.statusCode }),
      },
    },
  });

  await app.register(helmet);
  await app.register(cookie);
  await app.register(cors, { origin: env.allowedOrigins, credentials: true });
  await app.register(rateLimit, { max: 300, timeWindow: "1 minute" });

  // CSRF defence in depth (SameSite=Lax is the first layer): reject mutating requests from unknown origins.
  app.addHook("onRequest", async (req) => {
    if (["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) {
      const origin = req.headers.origin;
      if (origin && !env.allowedOrigins.includes(origin)) throw new HttpError(403, "bad_origin", "Origin not allowed");
    }
  });

  app.setErrorHandler((err: unknown, req, reply) => {
    if (err instanceof HttpError) return reply.status(err.status).send({ error: { code: err.code, message: err.message } });
    if (err instanceof ZodError) {
      return reply.status(422).send({ error: { code: "validation_failed", message: "Please check the submitted details", fieldErrors: err.flatten().fieldErrors } });
    }
    const status = err instanceof Error && "statusCode" in err && typeof err.statusCode === "number" ? err.statusCode : 500;
    if (status >= 500) {
      req.log.error({ reqId: req.id, errorType: err instanceof Error ? err.name : "unknown" }, "unhandled error"); // no message or stack: may contain client data
      return reply.status(500).send({ error: { code: "internal_error", message: "Something went wrong" } });
    }
    return reply.status(status).send({ error: { code: status === 429 ? "rate_limited" : "bad_request", message: status === 429 ? "Too many requests. Try again shortly." : "Invalid request" } });
  });
  app.setNotFoundHandler((_req, reply) => reply.status(404).send({ error: { code: "not_found", message: "Not found" } }));

  app.get("/health", async () => ({ status: "ok" }));
  app.get("/ready", async () => ({ status: "ok" })); // TODO: check database and object storage once they exist

  await app.register(async (api) => {
    await authRoutes(api, store, env);
    await caseRoutes(api, store);
    await teamRoutes(api, store, env);
  }, { prefix: "/api/v1" });

  return { app, store };
}
