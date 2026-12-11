"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Plus, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { useDemoStore } from "@/components/providers/demo-store-provider";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { DemoRoleGate } from "@/components/dashboards/demo-gate";
import { getSellerNav } from "../../page";
import { Badge, Button, Card, Input, Select, Textarea } from "@/components/ui/primitives";
import { slugify } from "@/lib/utils";
import { calculateImpliedEarningsMultiple } from "@/modules/businesses/financials";

const STEPS = [
  "Business identity",
  "Licence info",
  "Financials",
  "Strengths & risks",
  "Documents",
  "Review & submit",
];

export default function NewListingWizardPage() {
  const router = useRouter();
  const { currentUser, countries, categories, ndas, offers, createBusiness } = useDemoStore();
  const [step, setStep] = React.useState(0);

  const [name, setName] = React.useState("");
  const [legalName, setLegalName] = React.useState("");
  const [countryCode, setCountryCode] = React.useState(countries[0]?.code ?? "NG");
  const [yearEstablished, setYearEstablished] = React.useState("2019");
  const [headquartersCity, setHeadquartersCity] = React.useState("Lagos");
  const [summary, setSummary] = React.useState("");
  const [description, setDescription] = React.useState("");

  const [categorySlug, setCategorySlug] = React.useState(categories[0]?.slug ?? "microfinance-bank");
  const [licenceType, setLicenceType] = React.useState("Payment Service Provider");
  const [licenceReference, setLicenceReference] = React.useState("CBN/DEMO/2026");
  const [regulatoryStanding, setRegulatoryStanding] = React.useState("Active, in good standing");
  const [changeOfControlReq, setChangeOfControlReq] = React.useState("Prior central bank approval required");

  const [annualRevenueM, setAnnualRevenueM] = React.useState("3.5");
  const [netProfitM, setNetProfitM] = React.useState("0.8");
  const [askingMinM, setAskingMinM] = React.useState("6.0");
  const [askingMaxM, setAskingMaxM] = React.useState("8.0");
  const [stakeOfferedPercent, setStakeOfferedPercent] = React.useState("100");

  const [highlights, setHighlights] = React.useState<string[]>(["Active operating licence in good standing"]);
  const [newHighlight, setNewHighlight] = React.useState("");
  const [risks, setRisks] = React.useState<string[]>([]);
  const [newRisk, setNewRisk] = React.useState("");
  const [stagedDocs, setStagedDocs] = React.useState<string[]>([]);

  const pendingNdas = ndas.filter((n) => n.status === "PENDING_SELLER_REVIEW").length;
  const openOffers = offers.filter((o) => o.status === "SUBMITTED").length;

  function submitDemoListing(submitForReview: boolean) {
    if (!name.trim()) {
      toast.error("Please enter a business name in Step 1");
      setStep(0);
      return;
    }
    const c = countries.find((x) => x.code === countryCode) ?? countries[0];
    const cat = categories.find((x) => x.slug === categorySlug) ?? categories[0];
    const revUsd = Math.round(Number(annualRevenueM || 1) * 1_000_000);
    const profitUsd = Math.round(Number(netProfitM || 0.2) * 1_000_000);
    const minUsd = Math.round(Number(askingMinM || 2) * 1_000_000);
    const maxUsd = Math.round(Number(askingMaxM || 3) * 1_000_000);
    const mult = calculateImpliedEarningsMultiple({
      askingPriceMinUsd: minUsd,
      askingPriceMaxUsd: maxUsd,
      netProfitUsd: profitUsd,
    }).multiple;

    const slug = `${slugify(name)}-${Math.floor(100 + Math.random() * 900)}`;

    createBusiness({
      id: `biz-${Date.now()}`,
      listingId: `lst-${Date.now()}`,
      slug,
      ownerId: currentUser?.id ?? "user-seller-ke",
      name,
      legalName: legalName || `${name} Limited`,
      website: "https://demo.charterly.africa",
      summary: summary || `${name} — licensed ${cat.name} operating in ${c.name}.`,
      description:
        description ||
        `DEMONSTRATION LISTING: ${name} is a ${cat.name} regulated by ${c.regulatorName}.`,
      countryCode: c.code,
      countryName: c.name,
      countryRegion: c.region,
      categorySlug: cat.slug,
      categoryName: cat.name,
      regulatorName: c.regulatorName,
      regulatorShortName: c.regulatorShortName,
      licenceType,
      licenceReference,
      licenceStatus: "ACTIVE_GOOD_STANDING",
      regulatoryStanding,
      changeOfControlReq,
      yearEstablished: Number(yearEstablished) || 2019,
      headquartersCity,
      reportingCurrency: c.currencyCode,
      annualRevenueUsd: revUsd,
      netProfitUsd: profitUsd,
      annualTxVolumeUsd: null,
      activeMerchantsCount: null,
      askingPriceMinUsd: minUsd,
      askingPriceMaxUsd: maxUsd,
      stakeOfferedPercent: Number(stakeOfferedPercent) || 100,
      preferredDealStructure: "FULL_SHARE_PURCHASE",
      impliedMultiple: mult,
      dataRoomReadinessPct: Math.min(100, Math.max(25, stagedDocs.length * 20)),
      verificationStatus: submitForReview ? "PENDING_VERIFICATION" : "DRAFT",
      verificationSummary: submitForReview
        ? "Seller-submitted — pending Charterly compliance review."
        : "Draft listing.",
      verificationTier: "SELLER_SUBMITTED",
      listingStatus: "ACTIVE",
      featured: false,
      isDemonstrationData: true,
      highlights,
      risks,
      financialHistory: [],
      dataRoomDocs: [
        {
          id: "doc-1",
          category: "REGULATORY_DOCUMENTS",
          title: "Regulatory Licence Certificate",
          isAvailable: stagedDocs.length > 0,
          fileName: stagedDocs[0] ?? null,
          fileSizeKb: stagedDocs.length > 0 ? 540 : null,
          version: 1,
        },
      ],
      publishedAt: new Date().toISOString().slice(0, 10),
    });

    toast.success("Demo listing created and added to the marketplace");
    router.push("/dashboard/seller/listings");
  }

  return (
    <DemoRoleGate requiredRole="SELLER" demoEmail="seller@zuripay.ke" label="Seller / Institution">
      <DashboardShell
        title="List Your Licensed Business"
        subtitle="6-step onboarding wizard (demo mode: new listings are saved in your browser session)."
        roleLabel="Seller Onboarding"
        navItems={getSellerNav(pendingNdas, openOffers)}
      >
        <div className="space-y-6">
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {STEPS.map((label, idx) => (
              <button
                key={label}
                type="button"
                onClick={() => setStep(idx)}
                className={`rounded-lg border px-2.5 py-2 text-left text-xs ${
                  idx === step
                    ? "border-[var(--primary)] bg-[var(--muted-sage)] font-semibold text-[var(--primary)]"
                    : "border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--muted-foreground)]"
                }`}
              >
                <span className="block font-mono text-[10px]">0{idx + 1}</span>
                <span className="block truncate">{label}</span>
              </button>
            ))}
          </div>

          <Card className="p-6">
            {step === 0 ? (
              <div className="space-y-4">
                <h2 className="text-lg font-semibold">Step 1: Business identity</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium">Business name</label>
                    <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Atlas PSP Kenya" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium">Registered legal name</label>
                    <Input value={legalName} onChange={(e) => setLegalName(e.target.value)} />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium">Country</label>
                    <Select value={countryCode} onChange={(e) => setCountryCode(e.target.value)}>
                      {countries.map((c) => (
                        <option key={c.code} value={c.code}>{c.name}</option>
                      ))}
                    </Select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium">City</label>
                    <Input value={headquartersCity} onChange={(e) => setHeadquartersCity(e.target.value)} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium">Year established</label>
                    <Input type="number" value={yearEstablished} onChange={(e) => setYearEstablished(e.target.value)} />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Executive summary</label>
                  <Input value={summary} onChange={(e) => setSummary(e.target.value)} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Full description</label>
                  <Textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
                </div>
              </div>
            ) : null}

            {step === 1 ? (
              <div className="space-y-4">
                <h2 className="text-lg font-semibold">Step 2: Licence information</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium">Licence category</label>
                    <Select value={categorySlug} onChange={(e) => setCategorySlug(e.target.value)}>
                      {categories.map((cat) => (
                        <option key={cat.slug} value={cat.slug}>{cat.name}</option>
                      ))}
                    </Select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium">Licence title</label>
                    <Input value={licenceType} onChange={(e) => setLicenceType(e.target.value)} />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium">Licence ref (hidden until NDA)</label>
                    <Input value={licenceReference} onChange={(e) => setLicenceReference(e.target.value)} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium">Regulatory standing</label>
                    <Input value={regulatoryStanding} onChange={(e) => setRegulatoryStanding(e.target.value)} />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Change-of-control requirements</label>
                  <Input value={changeOfControlReq} onChange={(e) => setChangeOfControlReq(e.target.value)} />
                </div>
              </div>
            ) : null}

            {step === 2 ? (
              <div className="space-y-4">
                <h2 className="text-lg font-semibold">Step 3: Financial information (USD millions)</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium">Annual revenue ($M)</label>
                    <Input type="number" step="0.1" value={annualRevenueM} onChange={(e) => setAnnualRevenueM(e.target.value)} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium">Net profit ($M)</label>
                    <Input type="number" step="0.1" value={netProfitM} onChange={(e) => setNetProfitM(e.target.value)} />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium">Asking low ($M)</label>
                    <Input type="number" step="0.1" value={askingMinM} onChange={(e) => setAskingMinM(e.target.value)} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium">Asking high ($M)</label>
                    <Input type="number" step="0.1" value={askingMaxM} onChange={(e) => setAskingMaxM(e.target.value)} />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium">Stake offered (%)</label>
                    <Input type="number" min={1} max={100} value={stakeOfferedPercent} onChange={(e) => setStakeOfferedPercent(e.target.value)} />
                  </div>
                </div>
              </div>
            ) : null}

            {step === 3 ? (
              <div className="space-y-5">
                <h2 className="text-lg font-semibold">Step 4: Strengths &amp; watch-outs</h2>
                <div>
                  <label className="mb-2 block text-xs font-semibold">Highlights</label>
                  <div className="space-y-2">
                    {highlights.map((h, i) => (
                      <div key={i} className="flex items-center justify-between rounded border border-[var(--border)] px-3 py-2 text-xs">
                        <span>{h}</span>
                        <button type="button" onClick={() => setHighlights(highlights.filter((_, idx) => idx !== i))}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="mt-2 flex gap-2">
                    <Input value={newHighlight} onChange={(e) => setNewHighlight(e.target.value)} placeholder="Add highlight..." />
                    <Button variant="secondary" onClick={() => { if (newHighlight.trim()) { setHighlights([...highlights, newHighlight.trim()]); setNewHighlight(""); } }}>
                      <Plus className="h-4 w-4" /> Add
                    </Button>
                  </div>
                </div>
                <div>
                  <label className="mb-2 block text-xs font-semibold">Disclosed watch-outs</label>
                  <div className="space-y-2">
                    {risks.map((r, i) => (
                      <div key={i} className="flex items-center justify-between rounded border border-[var(--border)] px-3 py-2 text-xs">
                        <span>{r}</span>
                        <button type="button" onClick={() => setRisks(risks.filter((_, idx) => idx !== i))}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="mt-2 flex gap-2">
                    <Input value={newRisk} onChange={(e) => setNewRisk(e.target.value)} placeholder="Add watch-out..." />
                    <Button variant="secondary" onClick={() => { if (newRisk.trim()) { setRisks([...risks, newRisk.trim()]); setNewRisk(""); } }}>
                      <Plus className="h-4 w-4" /> Add
                    </Button>
                  </div>
                </div>
              </div>
            ) : null}

            {step === 4 ? (
              <div className="space-y-4">
                <h2 className="text-lg font-semibold">Step 5: Document uploads (demo)</h2>
                <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-[var(--border)] p-6 text-xs text-[var(--muted-foreground)]">
                  <Upload className="h-4 w-4 text-[var(--primary)]" />
                  <span>Select licence or financial PDFs to attach to demo room...</span>
                  <input
                    type="file"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      const files = Array.from(e.target.files ?? []).map((f) => f.name);
                      setStagedDocs((p) => [...p, ...files]);
                      toast.success(`${files.length} document(s) staged`);
                    }}
                  />
                </label>
                {stagedDocs.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {stagedDocs.map((d, i) => (
                      <Badge key={i} variant="sage">{d}</Badge>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}

            {step === 5 ? (
              <div className="space-y-4">
                <h2 className="text-lg font-semibold">Step 6: Review and submit</h2>
                <div className="rounded-lg bg-[var(--surface)] p-4 text-sm space-y-2">
                  <div className="flex justify-between"><span>Name</span><strong>{name || "—"}</strong></div>
                  <div className="flex justify-between"><span>Revenue / Profit</span><span>${annualRevenueM}M / ${netProfitM}M</span></div>
                  <div className="flex justify-between"><span>Asking range</span><span>${askingMinM}–{askingMaxM}M ({stakeOfferedPercent}%)</span></div>
                </div>
                <div className="flex items-start gap-2 text-xs text-[var(--muted-foreground)]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 text-[var(--primary)]" />
                  <span>Submitted listings enter Pending verification status in the Admin queue.</span>
                </div>
                <div className="flex justify-end gap-3">
                  <Button variant="secondary" onClick={() => submitDemoListing(false)}>Save draft</Button>
                  <Button onClick={() => submitDemoListing(true)}>Submit for verification</Button>
                </div>
              </div>
            ) : null}

            <div className="mt-6 flex items-center justify-between border-t border-[var(--border)] pt-4">
              <Button variant="ghost" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
                <ArrowLeft className="h-4 w-4" /> Previous
              </Button>
              {step < STEPS.length - 1 ? (
                <Button onClick={() => setStep((s) => s + 1)}>
                  Next step <ArrowRight className="h-4 w-4" />
                </Button>
              ) : null}
            </div>
          </Card>
        </div>
      </DashboardShell>
    </DemoRoleGate>
  );
}
