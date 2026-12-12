import { z } from "zod";

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().default(4000),
  HOST: z.string().default("0.0.0.0"),
  ALLOWED_ORIGINS: z.string().default("http://localhost:3000"),
  SEED_DEMO_DATA: z.enum(["true", "false"]).optional(),
  AUTH_RATE_LIMIT_MAX: z.coerce.number().int().positive().default(10),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "silent"]).default("info"),
});

export interface Env {
  nodeEnv: "development" | "test" | "production";
  port: number;
  host: string;
  allowedOrigins: string[];
  seedDemo: boolean;
  cookieSecure: boolean;
  authRateLimitMax: number;
  logLevel: string;
}

/** Validates configuration once at startup and fails fast with a clear message. */
export function loadEnv(source: Record<string, string | undefined> = process.env): Env {
  const parsed = schema.safeParse(source);
  if (!parsed.success) throw new Error(`Invalid environment: ${JSON.stringify(parsed.error.flatten().fieldErrors)}`);
  const e = parsed.data;
  const production = e.NODE_ENV === "production";
  const seedDemo = e.SEED_DEMO_DATA ? e.SEED_DEMO_DATA === "true" : !production;
  if (production && seedDemo) throw new Error("SEED_DEMO_DATA must not be enabled in production");
  return {
    nodeEnv: e.NODE_ENV, port: e.PORT, host: e.HOST, seedDemo, cookieSecure: production,
    allowedOrigins: e.ALLOWED_ORIGINS.split(",").map((o) => o.trim()).filter(Boolean),
    authRateLimitMax: e.AUTH_RATE_LIMIT_MAX, logLevel: e.LOG_LEVEL,
  };
}
