import Link from "next/link";
import { ArrowRight, CheckCircle2, FileSearch, Lock, Scale, ShieldCheck } from "lucide-react";
import { Button, Card } from "@/components/ui/primitives";

export default function HowItWorksPage() {
  const stages = [
    {
      num: "01",
      icon: FileSearch,
      title: "Discovery & shortlisting",
      detail:
        "Filter live African financial institutions by central bank regulator, licence scope, profitability, and data room readiness. Shortlist candidates and benchmark up to three opportunities side by side.",
    },
    {
      num: "02",
      icon: Lock,
      title: "Buyer qualification & NDA execution",
      detail:
        "Submit your acquiring entity credentials, funding readiness, and strategic rationale. Once approved by the seller, execute the Mutual NDA electronically to unlock confidential licence references and legal names.",
    },
    {
      num: "03",
      icon: ShieldCheck,
      title: "Private data room diligence",
      detail:
        "Inspect audited financial statements, regulatory correspondence, AML/KYC manuals, tax clearances, and merchant cohorts via short-lived signed URLs with full access audit logging.",
    },
    {
      num: "04",
      icon: Scale,
      title: "Indicative offer & regulatory change-of-control",
      detail:
        "Submit a non-binding indicative offer, negotiate deal structure and stake percentages, and proceed to definitive documentation and statutory central bank change-of-control approval.",
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--primary)]">
          Acquisition Workflow
        </span>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--foreground)]">
          How Charterly facilitates licensed financial M&A
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--muted-foreground)]">
          Every stage is engineered around confidentiality, regulatory integrity, and verifiable
          documentation.
        </p>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {stages.map((s) => (
          <Card key={s.num} className="p-6">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-[var(--primary)]">
                STAGE {s.num}
              </span>
              <s.icon className="h-5 w-5 text-[var(--primary)]" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-[var(--foreground)]">{s.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]">{s.detail}</p>
          </Card>
        ))}
      </div>

      <Card className="mt-10 border-[var(--primary)]/30 bg-[var(--muted-sage)] p-6">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--primary)]" />
          <div>
            <h3 className="text-sm font-semibold text-[var(--foreground)]">
              Important regulatory principle
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[var(--muted-foreground)]">
              Charterly is an acquisition marketplace, not a licensing authority. Verification badges
              confirm what documents were reviewed and never guarantee automatic licence
              transferability. Change-of-control approvals remain subject to each jurisdiction&apos;s
              central bank or statutory regulator.
            </p>
          </div>
        </div>
      </Card>

      <div className="mt-8 flex gap-3">
        <Link href="/businesses">
          <Button className="rounded-full">
            Explore businesses
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
        <Link href="/dashboard/seller/listings/new">
          <Button variant="outline" className="rounded-full">
            List your business
          </Button>
        </Link>
      </div>
    </div>
  );
}
