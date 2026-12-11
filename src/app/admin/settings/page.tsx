import { requireAuth } from "@/modules/auth/session";
import { isResendConfigured, isSupabaseStorageConfigured } from "@/lib/env";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { getAdminNavItems } from "../layout-data";
import { Badge, Card } from "@/components/ui/primitives";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  await requireAuth(["ADMIN"]);
  const [navItems, outboxCount] = await Promise.all([
    getAdminNavItems(),
    prisma.emailOutbox.count(),
  ]);

  const supabaseReady = isSupabaseStorageConfigured();
  const resendReady = isResendConfigured();

  return (
    <DashboardShell
      title="Platform Configuration & Integrations"
      subtitle="Live infrastructure readiness for private storage, transactional email, database, and compliance workflows."
      roleLabel="Administrator"
      navItems={navItems}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">PostgreSQL & Prisma ORM</h2>
            <Badge variant="verified">Connected</Badge>
          </div>
          <p className="mt-2 text-xs text-[var(--muted-foreground)]">
            Normalized schema with UUID keys, decimal financial precision, and transactional
            integrity.
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Private Document Storage</h2>
            <Badge variant={supabaseReady ? "verified" : "pending"}>
              {supabaseReady ? "Supabase Private Bucket" : "Local AES-256-GCM Encrypted"}
            </Badge>
          </div>
          <p className="mt-2 text-xs text-[var(--muted-foreground)]">
            {supabaseReady
              ? "Connected to Supabase Storage private bucket with signed URL authorization."
              : "Using local AES-256-GCM encrypted private storage (.charterly-storage/). Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in production to switch to Supabase."}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Transactional Email (Resend)</h2>
            <Badge variant={resendReady ? "verified" : "pending"}>
              {resendReady ? "Resend Active" : `Local Outbox (${outboxCount} queued)`}
            </Badge>
          </div>
          <p className="mt-2 text-xs text-[var(--muted-foreground)]">
            {resendReady
              ? "Transactional notifications dispatched live via Resend API."
              : "Set RESEND_API_KEY in environment configuration to deliver live transactional emails."}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">External Identity / Registry Adapters</h2>
            <Badge variant="neutral">Integration Ready (Not Active)</Badge>
          </div>
          <p className="mt-2 text-xs text-[var(--muted-foreground)]">
            Architecture supports future corporate registry, KYB, and e-signature API adapters;
            verifications are currently executed by Charterly administrators.
          </p>
        </Card>
      </div>
    </DashboardShell>
  );
}
