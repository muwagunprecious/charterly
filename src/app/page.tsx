import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Briefcase,
  ChevronRight,
  Scale,
} from "lucide-react";
import {
  DEMO_BUSINESSES,
  DEMO_CATEGORIES,
  DEMO_COUNTRIES,
  DEMO_JOBS,
} from "@/lib/demo-data";
import { formatUsdCompact } from "@/lib/utils";
import { AfricaMapVisual } from "@/components/marketplace/africa-map-visual";
import { ListingCard } from "@/components/marketplace/listing-card";
import { Badge, Button, Card } from "@/components/ui/primitives";

export default function HomePage() {
  const activeBusinesses = DEMO_BUSINESSES.filter((b) => b.listingStatus === "ACTIVE");
  const featured = activeBusinesses.filter((b) => b.featured).slice(0, 4);
  const recent = [...activeBusinesses]
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, 4);

  const countriesCount = new Set(activeBusinesses.map((b) => b.countryCode)).size;
  const combinedAskingMidpointUsd = activeBusinesses.reduce(
    (sum, b) => sum + (b.askingPriceMinUsd + b.askingPriceMaxUsd) / 2,
    0
  );

  const countryCounts: Record<string, number> = {};
  for (const b of activeBusinesses) {
    countryCounts[b.countryCode] = (countryCounts[b.countryCode] ?? 0) + 1;
  }

  const categoryCounts: Record<string, number> = {};
  for (const b of activeBusinesses) {
    categoryCounts[b.categorySlug] = (categoryCounts[b.categorySlug] ?? 0) + 1;
  }

  const faqs = [
    {
      q: "Does buying a business on Charterly automatically transfer its financial licence?",
      a: "No. Charterly is an acquisition marketplace, not a licensing authority. Acquisition of a licensed institution is strictly subject to change-of-control approval from the relevant central bank or financial regulator under local law.",
    },
    {
      q: "What does a Charterly verification badge confirm?",
      a: "Badges distinguish between seller-submitted records, Charterly compliance document reviews, and independently cross-checked filings. Badges never imply regulatory endorsement or automatic transferability.",
    },
    {
      q: "How are confidential licence references and financial statements protected?",
      a: "Licence reference numbers, legal entity filings, and downloadable data room documents remain locked until a qualified buyer applies for an NDA, receives seller approval, and executes the confidentiality agreement.",
    },
    {
      q: "Are indicative offers submitted on Charterly legally binding?",
      a: "No. Indicative offers initiate structured negotiations and valuation alignment. Binding terms require definitive transaction agreements and statutory regulatory clearance.",
    },
  ];

  return (
    <div className="bg-[var(--background)]">
      {/* DARK OBSIDIAN EDITORIAL HERO */}
      <section className="relative overflow-hidden bg-[#0b0c0e] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-85"
          style={{
            background:
              "radial-gradient(ellipse 80% 55% at 60% 25%, rgba(120, 88, 52, 0.28), transparent 65%), radial-gradient(ellipse 60% 50% at 25% 15%, rgba(75, 68, 58, 0.25), transparent 60%)",
          }}
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 420"
          className="pointer-events-none absolute inset-x-0 top-0 h-full w-full opacity-25"
          preserveAspectRatio="none"
        >
          <path
            d="M0,120 C360,20 720,210 1440,80"
            fill="none"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="1.2"
          />
          <path
            d="M0,210 C420,110 920,280 1440,160"
            fill="none"
            stroke="rgba(212,175,112,0.18)"
            strokeWidth="1.5"
          />
        </svg>

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid items-start gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h1 className="text-4xl font-normal tracking-[-0.03em] text-white sm:text-6xl sm:leading-[1.06]">
                Buy a licensed financial business in Africa. Skip the licence queue.
              </h1>

              <p className="mt-6 max-w-md text-sm leading-relaxed text-white/75 sm:text-base">
                Empower your market entry, acquire existing regulatory charters, and close faster
                with a verified pan-African M&amp;A partner.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/businesses"
                  className="inline-flex items-center gap-2 rounded-full border border-white/45 px-7 py-3 text-sm font-medium text-white transition-colors hover:bg-white hover:text-[#0b0c0e]"
                >
                  Browse listings
                </Link>
                <Link
                  href="/dashboard/seller/listings/new"
                  className="inline-flex items-center gap-2 rounded-full bg-[#0b5cff] px-7 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0046d5]"
                >
                  List your business
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 lg:pt-2">
              <div className="border-t border-white/45 pt-5 text-sm leading-relaxed text-white/80">
                <p>
                  Charterly connects sellers of licensed fintechs, microfinance banks, commercial
                  banks, remittance providers, and payment gateways with qualified buyers across
                  Africa.
                </p>
                <p className="mt-4 text-white/70">
                  Whether acquiring an operational payment institution, evaluating audited
                  financials inside an NDA-gated data room, or preparing a regulated exit,
                  Charterly provides the structured diligence infrastructure end to end.
                </p>
              </div>

              <div className="mt-8 grid grid-cols-3 gap-4 border-t border-white/15 pt-6">
                <div>
                  <p className="tabular-nums text-2xl font-semibold text-white sm:text-3xl">
                    {activeBusinesses.length}
                  </p>
                  <p className="mt-0.5 text-xs text-white/60">live listings</p>
                </div>
                <div>
                  <p className="tabular-nums text-2xl font-semibold text-white sm:text-3xl">
                    {countriesCount}
                  </p>
                  <p className="mt-0.5 text-xs text-white/60">countries</p>
                </div>
                <div>
                  <p className="tabular-nums text-2xl font-semibold text-white sm:text-3xl">
                    {formatUsdCompact(combinedAskingMidpointUsd)}
                  </p>
                  <p className="mt-0.5 text-xs text-white/60">asking value</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED OPPORTUNITIES */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-3xl font-normal tracking-[-0.02em] text-[var(--foreground)] sm:text-4xl">
              Featured opportunities
            </h2>
            <p className="mt-2 text-sm text-[var(--muted-foreground)]">
              Ready-to-acquire licensed financial institutions across Africa. Sample records are
              labelled as demonstration data.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/compare"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#cbd5e1] bg-[#f8fafc] px-4 py-2 text-xs font-semibold text-[#0f172a] transition-colors hover:border-[#0b5cff] hover:text-[#0b5cff] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <Scale className="h-3.5 w-3.5 text-[#0b5cff]" />
              Compare up to 3
            </Link>
            <Link
              href="/businesses"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1660ff] hover:underline dark:text-[#608aff]"
            >
              View all {activeBusinesses.length} listings
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] px-4 py-2.5 text-xs text-[#475569] dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300">
          <span className="inline-flex items-center gap-2">
            <Scale className="h-3.5 w-3.5 text-[#0b5cff]" />
            <span>
              Click <strong className="font-semibold text-[var(--foreground)]">+ Compare</strong> on
              any listing card below (up to 3) to benchmark revenue, multiples, and data room readiness.
            </span>
          </span>
          <Link
            href="/compare"
            className="font-semibold text-[#0b5cff] hover:underline dark:text-[#608aff]"
          >
            Open comparison table →
          </Link>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {featured.map((listing) => (
            <ListingCard key={listing.listingId} listing={listing} />
          ))}
        </div>

        <div className="mt-8">
          <Link
            href="/businesses"
            className="inline-flex items-center gap-2 rounded-full bg-[#0b5cff] px-8 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#0046d5]"
          >
            More businesses
          </Link>
        </div>
      </section>

      {/* HOW AN ACQUISITION WORKS */}
      <section className="border-y border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-[var(--border)] pb-8 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0b5cff] dark:text-[#608aff]">
                Acquisition Process
              </p>
              <h2 className="mt-2 text-3xl font-normal tracking-[-0.02em] text-[var(--foreground)] sm:text-4xl">
                How an acquisition works
              </h2>
            </div>
            <div className="max-w-md">
              <p className="text-sm leading-relaxed text-[var(--muted-foreground)]">
                A structured four-stage transaction path from discovery to central bank
                change-of-control approval. Timelines vary by regulator.
              </p>
              <Link
                href="/how-it-works"
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#0b5cff] hover:underline dark:text-[#608aff]"
              >
                Read full regulatory guide
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: "01",
                cadence: "Discovery",
                title: "Browse & shortlist",
                body: "Compare licence scope, audited financials, implied valuation multiples, and asking ranges across African markets.",
                footer: "Side-by-side comparison",
              },
              {
                step: "02",
                cadence: "Qualification",
                title: "Sign an NDA",
                body: "Submit buyer credentials, obtain seller approval, and execute the Mutual NDA to unlock confidential licence references.",
                footer: "Identity & ref unlock",
              },
              {
                step: "03",
                cadence: "Diligence",
                title: "Run due diligence",
                body: "Inspect audited statements, AML/KYC policies, tax clearance certificates, and merchant cohorts in a private data room.",
                footer: "Audit-logged downloads",
              },
              {
                step: "04",
                cadence: "Execution",
                title: "Offer, approve, close",
                body: "Submit a non-binding indicative offer, align transaction structure, obtain mandatory regulator consent, and close.",
                footer: "Change-of-control approval",
              },
            ].map((stage) => (
              <div
                key={stage.step}
                className="flex flex-col justify-between rounded-2xl border border-[#e2e8f0] bg-[var(--surface-elevated)] p-6 transition-colors hover:border-[#0b5cff]/45 dark:border-slate-700/70"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-8 items-center rounded-full bg-[#eef2ff] px-3 font-mono text-xs font-semibold text-[#0b5cff] dark:bg-[#1e2f5c] dark:text-[#608aff]">
                      {stage.step}
                    </span>
                    <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--muted-foreground)]">
                      {stage.cadence}
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-normal tracking-[-0.01em] text-[var(--foreground)]">
                    {stage.title}
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-[var(--muted-foreground)]">
                    {stage.body}
                  </p>
                </div>

                <div className="mt-6 border-t border-[var(--border)] pt-3 text-[11px] font-medium text-[#1660ff] dark:text-[#608aff]">
                  {stage.footer}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10">
            <AfricaMapVisual countryCounts={countryCounts} />
          </div>
        </div>
      </section>

      {/* WHY ACQUIRE AN EXISTING LICENSED BUSINESS */}
      <section className="bg-[var(--background)]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0b5cff] dark:text-[#608aff]">
                Market Entry Thesis
              </p>
              <h2 className="mt-2.5 text-3xl font-normal tracking-[-0.025em] text-[var(--foreground)] sm:text-4xl">
                Why acquire an existing licensed business?
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[var(--muted-foreground)] sm:text-[15px]">
                De-novo central bank licensing across major African corridors routinely requires
                12–30 months, frozen escrow capital, and multi-year clearing integrations.
                Acquiring a clean, operating institution compresses time-to-market while preserving
                full regulatory governance.
              </p>
              <div className="mt-6">
                <Link
                  href="/businesses"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0b5cff] hover:underline dark:text-[#608aff]"
                >
                  Explore active mandates
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="grid border-l border-t border-[#e2e8f0] dark:border-slate-800 sm:grid-cols-2">
                {[
                  {
                    index: "01",
                    title: "Live clearing & settlement rails",
                    detail:
                      "Operational NIBSS, SWIFT, RTGS, and mobile money integrations already tested with local partner banks.",
                  },
                  {
                    index: "02",
                    title: "Audited financial track record",
                    detail:
                      "Historical revenue statements, statutory tax clearances, and active merchant cohorts ready for diligence.",
                  },
                  {
                    index: "03",
                    title: "Confidentiality-first NDA gates",
                    detail:
                      "Licence reference numbers and corporate filings remain sealed until buyer credentials clear NDA signing.",
                  },
                  {
                    index: "04",
                    title: "Mapped change-of-control paths",
                    detail:
                      "Transparent central bank filing windows, fit-and-proper disclosures, and local counsel checkpoints.",
                  },
                ].map((item) => (
                  <div
                    key={item.index}
                    className="border-b border-r border-[#e2e8f0] p-6 dark:border-slate-800 sm:p-7"
                  >
                    <span className="font-mono text-xs font-semibold text-[#0b5cff] dark:text-[#608aff]">
                      {item.index}
                    </span>
                    <h3 className="mt-3 text-base font-medium tracking-[-0.01em] text-[var(--foreground)]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-[13px] leading-relaxed text-[var(--muted-foreground)]">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* EXPLORE BY LICENCE CATEGORY */}
      <section className="border-y border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0b5cff] dark:text-[#608aff]">
                Charter Classification
              </p>
              <h2 className="mt-2 text-3xl font-normal tracking-[-0.025em] text-[var(--foreground)] sm:text-4xl">
                Explore by licence category
              </h2>
            </div>
            <Link
              href="/businesses"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0b5cff] hover:underline dark:text-[#608aff]"
            >
              View all categories
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid border-t border-[#e2e8f0] dark:border-slate-800 md:grid-cols-2">
            {DEMO_CATEGORIES.map((cat, idx) => {
              const count = categoryCounts[cat.slug] ?? 0;
              return (
                <Link
                  key={cat.id}
                  href={`/businesses?category=${cat.slug}`}
                  className="group flex items-start justify-between gap-6 border-b border-[#e2e8f0] px-2 py-5 transition-colors hover:bg-[var(--surface-elevated)] dark:border-slate-800 sm:px-5 md:odd:border-r"
                >
                  <div className="flex min-w-0 gap-4">
                    <span className="mt-0.5 font-mono text-xs font-medium text-[var(--muted-foreground)] group-hover:text-[#0b5cff]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <p className="text-base font-medium tracking-[-0.01em] text-[var(--foreground)] group-hover:text-[#0b5cff] dark:group-hover:text-[#608aff]">
                        {cat.name}
                      </p>
                      <p className="mt-1 text-[13px] leading-relaxed text-[var(--muted-foreground)]">
                        {cat.description}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5 pt-0.5 text-xs font-medium tabular-nums text-[var(--muted-foreground)] group-hover:text-[#0b5cff] dark:group-hover:text-[#608aff]">
                    <span>
                      {count} {count === 1 ? "mandate" : "mandates"}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* EXPLORE BY AFRICAN JURISDICTION */}
      <section className="bg-[var(--background)]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0b5cff] dark:text-[#608aff]">
                Statutory Authorities
              </p>
              <h2 className="mt-2 text-3xl font-normal tracking-[-0.025em] text-[var(--foreground)] sm:text-4xl">
                Explore by African jurisdiction
              </h2>
              <p className="mt-2 text-sm text-[var(--muted-foreground)]">
                Central bank frameworks, local reporting currencies, and statutory change-of-control
                review windows.
              </p>
            </div>
            <Link
              href="/businesses"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0b5cff] hover:underline dark:text-[#608aff]"
            >
              Filter marketplace
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 overflow-hidden rounded-2xl border border-[#e2e8f0] bg-[var(--surface-elevated)] dark:border-slate-800">
            <div className="hidden grid-cols-12 border-b border-[#e2e8f0] bg-[#f8fafc] px-6 py-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)] dark:border-slate-800 dark:bg-slate-900/60 md:grid">
              <span className="col-span-3">Jurisdiction</span>
              <span className="col-span-4">Regulatory Authority</span>
              <span className="col-span-1">Currency</span>
              <span className="col-span-2">Review Window</span>
              <span className="col-span-2 text-right">Active Mandates</span>
            </div>

            <div className="divide-y divide-[#e2e8f0] dark:divide-slate-800">
              {DEMO_COUNTRIES.map((c) => {
                const count = countryCounts[c.code] ?? 0;
                return (
                  <Link
                    key={c.id}
                    href={`/businesses?country=${c.code}`}
                    className="group grid gap-3 px-6 py-4 transition-colors hover:bg-[#f6f8fb] dark:hover:bg-slate-800/40 md:grid-cols-12 md:items-center"
                  >
                    <div className="flex items-center gap-3 md:col-span-3">
                      <span className="inline-flex h-7 w-9 shrink-0 items-center justify-center rounded border border-[#cbd5e1] bg-[#f8fafc] font-mono text-xs font-semibold text-[#0f172a] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        {c.code}
                      </span>
                      <div>
                        <p className="text-sm font-medium text-[var(--foreground)] group-hover:text-[#0b5cff] dark:group-hover:text-[#608aff]">
                          {c.name}
                        </p>
                        <p className="text-xs text-[var(--muted-foreground)]">{c.region}</p>
                      </div>
                    </div>

                    <div className="md:col-span-4">
                      <p className="text-sm text-[var(--foreground)]">{c.regulatorName}</p>
                      <p className="text-xs text-[var(--muted-foreground)]">
                        {c.regulatorShortName} · Statutory prior consent
                      </p>
                    </div>

                    <div className="font-mono text-xs font-medium text-[var(--muted-foreground)] md:col-span-1">
                      <span className="md:hidden">Currency: </span>
                      {c.currencyCode}
                    </div>

                    <div className="tabular-nums text-xs text-[var(--muted-foreground)] md:col-span-2">
                      <span className="md:hidden">Window: </span>
                      {c.typicalApprovalWindowMonths}
                    </div>

                    <div className="flex items-center justify-between md:col-span-2 md:justify-end md:gap-2">
                      <span className="tabular-nums text-xs font-semibold text-[#0b5cff] dark:text-[#608aff]">
                        {count} {count === 1 ? "listing" : "listings"}
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-[var(--muted-foreground)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0b5cff]" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* LATEST OPPORTUNITIES */}
      <section className="border-t border-[var(--border)] bg-[var(--background)]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-medium tracking-tight text-[var(--foreground)]">
                Latest opportunities
              </h2>
              <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                Recently published financial institutions across East, West, and Southern Africa.
              </p>
            </div>
            <Link href="/businesses?sort=recent" className="text-sm font-semibold text-[#0b5cff] hover:underline">
              View all
            </Link>
          </div>

          <div className="mt-7 grid gap-6 lg:grid-cols-2">
            {recent.map((listing) => (
              <ListingCard key={`recent-${listing.listingId}`} listing={listing} />
            ))}
          </div>
        </div>
      </section>

      {/* JOBS IN LICENSED FINANCE */}
      <section className="border-y border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-medium tracking-tight text-[var(--foreground)]">
                Jobs in licensed finance
              </h2>
              <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                Roles at listed businesses, acquirers, and M&amp;A advisers: compliance, risk,
                integration, and deal work across Africa.
              </p>
            </div>
            <Link href="/jobs">
              <Button variant="outline" size="sm">
                Browse all roles
                <ChevronRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="mt-7 grid gap-4 md:grid-cols-2">
            {DEMO_JOBS.slice(0, 4).map((job) => (
              <Card key={job.id} className="flex flex-col justify-between p-6">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[#0b5cff]">
                      {job.functionCategory}
                    </span>
                    <Badge variant="neutral" className="text-[11px]">
                      {job.employmentType.replaceAll("_", "-")}
                    </Badge>
                  </div>
                  <h3 className="mt-2 text-base font-semibold text-[var(--foreground)]">
                    {job.title}
                  </h3>
                  <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                    {job.companyName} · {job.locationLabel} · {job.salaryDisplay}
                  </p>
                </div>
                <div className="mt-4">
                  <Link href={`/jobs/${job.slug}`}>
                    <Button variant="outline" size="sm" className="w-full">
                      <Briefcase className="h-3.5 w-3.5" />
                      View and apply
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FOR SELLERS + FAQ */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Card className="h-full bg-[var(--surface)] p-6 sm:p-8">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#eef2ff] text-[#0b5cff]">
                <Building2 className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-xl font-semibold text-[var(--foreground)]">
                For sellers &amp; majority shareholders
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]">
                Present your licensed financial institution discreetly to vetted strategic buyers
                and funds. Maintain control over NDA approvals, data room permissions, and indicative
                offer negotiations.
              </p>
              <ul className="mt-5 space-y-2 text-sm text-[var(--foreground)]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#0b5cff]" />
                  Licence references stay hidden until NDA execution
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#0b5cff]" />
                  Encrypted private data room with download logging
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#0b5cff]" />
                  Compliance review before marketplace publication
                </li>
              </ul>
              <div className="mt-6">
                <Link href="/dashboard/seller/listings/new">
                  <Button className="w-full">Start listing wizard</Button>
                </Link>
              </div>
            </Card>
          </div>

          <div className="lg:col-span-7">
            <h2 className="text-2xl font-medium tracking-tight text-[var(--foreground)]">
              Frequently asked questions
            </h2>
            <div className="mt-5 space-y-3">
              {faqs.map((item) => (
                <Card key={item.q} className="p-5">
                  <h3 className="text-sm font-semibold text-[var(--foreground)]">{item.q}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted-foreground)]">
                    {item.a}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* DARK METALLIC WAVE CONSULTATION / CTA SECTION */}
      <section className="relative overflow-hidden bg-[#0b0c0e] py-20 text-center text-white sm:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 75% 80% at 30% 60%, rgba(124, 96, 56, 0.32), transparent 60%), radial-gradient(ellipse 65% 65% at 70% 40%, rgba(58, 52, 42, 0.35), transparent 65%)",
          }}
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 320"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-30"
          preserveAspectRatio="none"
        >
          <path
            d="M-40,260 C380,60 880,290 1480,110"
            fill="none"
            stroke="rgba(218,185,128,0.28)"
            strokeWidth="2"
          />
          <path
            d="M-40,140 C420,280 960,40 1480,220"
            fill="none"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="1.2"
          />
        </svg>

        <div className="relative mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-normal tracking-[-0.02em] text-white sm:text-5xl">
            Talk to an expert now
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-white/75 sm:text-base">
            Connect with a Charterly regulatory &amp; M&amp;A specialist right now — take your first
            step towards acquiring or divesting a licensed African financial business.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/contact"
              className="inline-flex items-center justify-center rounded-full bg-[#0b5cff] px-9 py-3.5 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-[#0046d5]"
            >
              Let&apos;s work
            </Link>
            <Link
              href="/businesses"
              className="inline-flex items-center justify-center rounded-full border border-white/35 px-7 py-3.5 text-sm font-medium text-white transition-colors hover:bg-white hover:text-[#0b0c0e]"
            >
              Browse listings
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
