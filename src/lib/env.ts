import { z } from "zod";

const serverEnvSchema = z.object({
  DATABASE_URL: z.string().min(1),
  SESSION_SECRET: z.string().min(16).default("charterly-dev-session-secret-change-in-production-2026-x9k2m"),
  FILE_SIGNING_SECRET: z.string().min(16).default("charterly-dev-file-signing-secret-change-in-production-2026-p4q7"),
  DOCUMENT_ENCRYPTION_KEY: z.string().length(64).default("6a4f91e28c7b30d542f19a8c7e6d5b4a3f2e1d0c9b8a7f6e5d4c3b2a19081726"),
  APP_URL: z.string().url().default("http://localhost:3000"),
  NEXT_PUBLIC_SUPABASE_URL: z.string().optional().default(""),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().optional().default(""),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional().default(""),
  SUPABASE_STORAGE_BUCKET: z.string().default("charterly-private-docs"),
  RESEND_API_KEY: z.string().optional().default(""),
  EMAIL_FROM: z.string().default("Charterly <notifications@charterly.africa>"),
  SENTRY_DSN: z.string().optional().default(""),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cachedEnv: ServerEnv | null = null;

export function getServerEnv(): ServerEnv {
  if (cachedEnv) return cachedEnv;
  const parsed = serverEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    console.error("Invalid server environment variables:", parsed.error.flatten().fieldErrors);
    throw new Error("Invalid server environment configuration");
  }
  cachedEnv = parsed.data;
  return cachedEnv;
}

export function isSupabaseStorageConfigured(): boolean {
  const env = getServerEnv();
  return Boolean(env.NEXT_PUBLIC_SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY);
}

export function isResendConfigured(): boolean {
  const env = getServerEnv();
  return Boolean(env.RESEND_API_KEY);
}
