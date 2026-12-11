import { ShieldCheck, Lock, Globe2, FileCheck2 } from "lucide-react";
import { Card } from "@/components/ui/primitives";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const countries = await prisma.country.findMany({
    where: { isSupported: true },
    include: { regulators: true },
    orderBy: { name: "asc" },
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-semibold tracking-tight text-[var(--foreground)]">
        Institutional infrastructure for African financial acquisitions
      </h1>
      <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[var(--muted-foreground)]">
        Charterly exists to bridge the liquidity and discovery gap in African regulated financial
        services. Instead of opaque broker chains or two-year licensing backlogs, qualified
        acquirers and existing licence holders meet inside a confidential, compliance-first
        platform.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <ShieldCheck className="h-5 w-5 text-[var(--primary)]" />
          <h2 className="mt-3 text-sm font-semibold">Tiered Verification</h2>
          <p className="mt-1 text-xs leading-relaxed text-[var(--muted-foreground)]">
            Strict separation between seller-submitted claims, Charterly compliance reviews, and
            independently cross-checked regulatory filings.
          </p>
        </Card>
        <Card className="p-5">
          <Lock className="h-5 w-5 text-[var(--primary)]" />
          <h2 className="mt-3 text-sm font-semibold">Private Data Rooms</h2>
          <p className="mt-1 text-xs leading-relaxed text-[var(--muted-foreground)]">
            AES-256-GCM encrypted document storage, NDA-gated signed URLs, and revocable buyer
            permissions with full download logging.
          </p>
        </Card>
        <Card className="p-5">
          <FileCheck2 className="h-5 w-5 text-[var(--primary)]" />
          <h2 className="mt-3 text-sm font-semibold">Audit-Ready Governance</h2>
          <p className="mt-1 text-xs leading-relaxed text-[var(--muted-foreground)]">
            Tamper-evident hash-chained audit logs covering every listing review, NDA approval,
            signature, and indicative offer.
          </p>
        </Card>
      </div>

      <h2 className="mt-12 text-xl font-semibold text-[var(--foreground)]">
        Supported regulatory jurisdictions & change-of-control frameworks
      </h2>
      <div className="mt-4 space-y-3">
        {countries.map((c) => (
          <Card key={c.id} className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Globe2 className="h-4 w-4 text-[var(--primary)]" />
                <span className="font-semibold">{c.name}</span>
                <span className="text-xs text-[var(--muted-foreground)]">({c.currencyCode})</span>
              </div>
              <span className="text-xs font-medium text-[var(--primary)]">
                Typical approval window: {c.typicalApprovalWindowMonths}
              </span>
            </div>
            <p className="mt-2 text-xs font-medium text-[var(--foreground)]">
              Framework: {c.changeOfControlFramework}
            </p>
            {c.regulators[0] ? (
              <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                Primary Regulator: {c.regulators[0].name} — {c.regulators[0].changeOfControlRules}
              </p>
            ) : null}
          </Card>
        ))}
      </div>
    </div>
  );
}
