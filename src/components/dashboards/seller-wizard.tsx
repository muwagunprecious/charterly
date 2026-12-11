"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Plus, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Badge, Button, Card, Input, Select, Textarea } from "@/components/ui/primitives";

interface CountryOption {
  id: string;
  code: string;
  name: string;
  currencyCode: string;
}

interface CategoryOption {
  id: string;
  name: string;
}

interface RegulatorOption {
  id: string;
  countryId: string;
  name: string;
  shortName: string;
}

const STEPS = [
  "Business identity",
  "Licence info",
  "Financials",
  "Strengths & risks",
  "Documents",
  "Review & submit",
];

export function SellerListingWizard({
  countries,
  categories,
  regulators,
}: {
  countries: CountryOption[];
  categories: CategoryOption[];
  regulators: RegulatorOption[];
}) {
  const router = useRouter();
  const [step, setStep] = React.useState(0);
  const [submitting, setSubmitting] = React.useState(false);

  // Step 1: Identity
  const [name, setName] = React.useState("");
  const [legalName, setLegalName] = React.useState("");
  const [countryId, setCountryId] = React.useState(countries[0]?.id ?? "");
  const [website, setWebsite] = React.useState("");
  const [yearEstablished, setYearEstablished] = React.useState("2018");
  const [headquartersCity, setHeadquartersCity] = React.useState("");
  const [summary, setSummary] = React.useState("");
  const [description, setDescription] = React.useState("");

  // Step 2: Licence
  const filteredRegulators = regulators.filter((r) => r.countryId === countryId);
  const [categoryId, setCategoryId] = React.useState(categories[0]?.id ?? "");
  const [regulatorId, setRegulatorId] = React.useState(filteredRegulators[0]?.id ?? regulators[0]?.id ?? "");
  const [licenceType, setLicenceType] = React.useState("");
  const [licenceReference, setLicenceReference] = React.useState("");
  const [licenceIssueDate, setLicenceIssueDate] = React.useState("");
  const [licenceExpiryDate, setLicenceExpiryDate] = React.useState("");
  const [licenceStatus, setLicenceStatus] = React.useState("ACTIVE_GOOD_STANDING");
  const [regulatoryStanding, setRegulatoryStanding] = React.useState("Active, in good standing");
  const [changeOfControlReq, setChangeOfControlReq] = React.useState(
    "Prior central bank change-of-control approval required"
  );
  const [restrictions, setRestrictions] = React.useState("");

  function handleCountryChange(nextCountryId: string) {
    setCountryId(nextCountryId);
    const match = regulators.find((r) => r.countryId === nextCountryId);
    if (match) setRegulatorId(match.id);
  }

  // Step 3: Financials
  const [reportingCurrency, setReportingCurrency] = React.useState("USD");
  const [annualRevenueM, setAnnualRevenueM] = React.useState("");
  const [netProfitM, setNetProfitM] = React.useState("");
  const [annualVolumeM, setAnnualVolumeM] = React.useState("");
  const [activeMerchantsCount, setActiveMerchantsCount] = React.useState("");
  const [askingMinM, setAskingMinM] = React.useState("");
  const [askingMaxM, setAskingMaxM] = React.useState("");
  const [stakeOfferedPercent, setStakeOfferedPercent] = React.useState("100");
  const [preferredDealStructure, setPreferredDealStructure] = React.useState("FULL_SHARE_PURCHASE");

  // Step 4: Strengths & Risks
  const [highlights, setHighlights] = React.useState<string[]>([
    "Active operating licence in good standing",
  ]);
  const [newHighlight, setNewHighlight] = React.useState("");
  const [risks, setRisks] = React.useState<string[]>([]);
  const [newRisk, setNewRisk] = React.useState("");

  // Step 5: Staged documents
  const [stagedDocs, setStagedDocs] = React.useState<
    Array<{ category: string; title: string; file: File }>
  >([]);

  function addHighlight() {
    if (newHighlight.trim().length < 4) return;
    setHighlights((prev) => [...prev, newHighlight.trim()]);
    setNewHighlight("");
  }

  function addRisk() {
    if (newRisk.trim().length < 4) return;
    setRisks((prev) => [...prev, newRisk.trim()]);
    setNewRisk("");
  }

  function handleDocSelect(category: string, title: string, file: File | undefined) {
    if (!file) return;
    setStagedDocs((prev) => [
      ...prev.filter((d) => d.category !== category),
      { category, title, file },
    ]);
    toast.success(`${file.name} staged for private data room upload`);
  }

  async function handleFinalSubmit(submitForReview: boolean) {
    setSubmitting(true);
    try {
      const res = await fetch("/api/businesses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          legalName,
          countryId,
          website: website || "",
          yearEstablished: Number(yearEstablished),
          headquartersCity,
          summary,
          description,
          categoryId,
          regulatorId,
          licenceType,
          licenceReference,
          licenceIssueDate: licenceIssueDate || undefined,
          licenceExpiryDate: licenceExpiryDate || undefined,
          licenceStatus,
          regulatoryStanding,
          changeOfControlReq,
          restrictions: restrictions || undefined,
          reportingCurrency,
          annualRevenueUsd: Math.round(Number(annualRevenueM) * 1_000_000),
          netProfitUsd: Math.round(Number(netProfitM) * 1_000_000),
          annualTxVolumeUsd: annualVolumeM ? Math.round(Number(annualVolumeM) * 1_000_000) : null,
          activeMerchantsCount: activeMerchantsCount ? Number(activeMerchantsCount) : null,
          askingPriceMinUsd: Math.round(Number(askingMinM) * 1_000_000),
          askingPriceMaxUsd: Math.round(Number(askingMaxM) * 1_000_000),
          stakeOfferedPercent: Number(stakeOfferedPercent),
          preferredDealStructure,
          highlights,
          risks,
          submitForReview,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Please check all required fields");
        return;
      }

      // Upload staged documents into the newly created business's private Data Room
      for (const doc of stagedDocs) {
        const fd = new FormData();
        fd.append("businessId", data.businessId);
        fd.append("category", doc.category);
        fd.append("title", doc.title);
        fd.append("file", doc.file);
        await fetch("/api/data-room/upload", { method: "POST", body: fd });
      }

      toast.success(
        submitForReview
          ? "Listing submitted for Charterly compliance verification"
          : "Listing saved as draft"
      );
      router.push("/dashboard/seller/listings");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Stepper */}
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {STEPS.map((label, idx) => (
          <button
            key={label}
            type="button"
            onClick={() => setStep(idx)}
            className={`rounded-lg border px-2.5 py-2 text-left text-xs transition-colors ${
              idx === step
                ? "border-[var(--primary)] bg-[var(--muted-sage)] font-semibold text-[var(--primary)]"
                : idx < step
                  ? "border-[var(--primary)]/30 bg-[var(--surface)] text-[var(--foreground)]"
                  : "border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--muted-foreground)]"
            }`}
          >
            <span className="block font-mono text-[10px]">0{idx + 1}</span>
            <span className="truncate block">{label}</span>
          </button>
        ))}
      </div>

      <Card className="p-6">
        {step === 0 ? (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Step 1: Business identity</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium">Marketplace display name</label>
                <Input
                  required
                  placeholder="e.g. Kora Microfinance Bank"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Registered legal company name (NDA-protected)</label>
                <Input
                  required
                  placeholder="e.g. Kora Microfinance Bank Limited"
                  value={legalName}
                  onChange={(e) => setLegalName(e.target.value)}
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium">Country</label>
                <Select value={countryId} onChange={(e) => handleCountryChange(e.target.value)}>
                  {countries.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Headquarters city</label>
                <Input
                  placeholder="e.g. Lagos"
                  value={headquartersCity}
                  onChange={(e) => setHeadquartersCity(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Year established</label>
                <Input
                  type="number"
                  min={1950}
                  max={2026}
                  value={yearEstablished}
                  onChange={(e) => setYearEstablished(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Website (hidden until NDA)</label>
              <Input
                type="url"
                placeholder="https://..."
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Executive summary (20–320 chars)</label>
              <Input
                required
                placeholder="Concise one-line overview of licence scope and traction"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Full business description (40+ chars)</label>
              <Textarea
                rows={4}
                required
                placeholder="Describe products, settlement integrations, customer base, and strategic rationale for exit"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>
        ) : null}

        {step === 1 ? (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Step 2: Licence & regulatory details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium">Licence category</label>
                <Select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Licensing regulator</label>
                <Select value={regulatorId} onChange={(e) => setRegulatorId(e.target.value)}>
                  {(filteredRegulators.length > 0 ? filteredRegulators : regulators).map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.shortName})
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium">Exact licence title</label>
                <Input
                  required
                  placeholder="e.g. Payment Service Provider (Tier 1)"
                  value={licenceType}
                  onChange={(e) => setLicenceType(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">
                  Licence reference number (kept hidden until NDA)
                </label>
                <Input
                  required
                  placeholder="e.g. CBN/PSMD/2020/092"
                  value={licenceReference}
                  onChange={(e) => setLicenceReference(e.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium">Current licence status</label>
                <Select value={licenceStatus} onChange={(e) => setLicenceStatus(e.target.value)}>
                  <option value="ACTIVE_GOOD_STANDING">Active, in good standing</option>
                  <option value="ACTIVE_WITH_CONDITIONS">Active with conditions</option>
                  <option value="PROVISIONAL">Provisional / AIP</option>
                  <option value="RENEWAL_PENDING">Renewal pending</option>
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Issue date</label>
                <Input
                  type="date"
                  value={licenceIssueDate}
                  onChange={(e) => setLicenceIssueDate(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Expiry date (if applicable)</label>
                <Input
                  type="date"
                  value={licenceExpiryDate}
                  onChange={(e) => setLicenceExpiryDate(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Regulatory standing notes</label>
              <Input
                value={regulatoryStanding}
                onChange={(e) => setRegulatoryStanding(e.target.value)}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Change-of-control requirements</label>
              <Input
                value={changeOfControlReq}
                onChange={(e) => setChangeOfControlReq(e.target.value)}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Regulatory restrictions (optional)</label>
              <Input
                placeholder="e.g. Non-deposit taking; capped wallet limits"
                value={restrictions}
                onChange={(e) => setRestrictions(e.target.value)}
              />
            </div>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Step 3: Financial information (USD)</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium">Annual revenue (USD millions)</label>
                <Input
                  type="number"
                  step="0.1"
                  required
                  placeholder="e.g. 4.2"
                  value={annualRevenueM}
                  onChange={(e) => setAnnualRevenueM(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Net profit, last 12 months (USD millions)</label>
                <Input
                  type="number"
                  step="0.1"
                  required
                  placeholder="e.g. 0.7"
                  value={netProfitM}
                  onChange={(e) => setNetProfitM(e.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium">Annual transaction volume ($M)</label>
                <Input
                  type="number"
                  step="0.1"
                  placeholder="e.g. 310"
                  value={annualVolumeM}
                  onChange={(e) => setAnnualVolumeM(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Active merchants</label>
                <Input
                  type="number"
                  placeholder="e.g. 9400"
                  value={activeMerchantsCount}
                  onChange={(e) => setActiveMerchantsCount(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Original reporting currency</label>
                <Input
                  value={reportingCurrency}
                  onChange={(e) => setReportingCurrency(e.target.value.toUpperCase())}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-medium">Asking low ($M)</label>
                <Input
                  type="number"
                  step="0.1"
                  required
                  placeholder="e.g. 9.0"
                  value={askingMinM}
                  onChange={(e) => setAskingMinM(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Asking high ($M)</label>
                <Input
                  type="number"
                  step="0.1"
                  required
                  placeholder="e.g. 12.0"
                  value={askingMaxM}
                  onChange={(e) => setAskingMaxM(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Shares offered (%)</label>
                <Input
                  type="number"
                  min={1}
                  max={100}
                  value={stakeOfferedPercent}
                  onChange={(e) => setStakeOfferedPercent(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Preferred structure</label>
                <Select
                  value={preferredDealStructure}
                  onChange={(e) => setPreferredDealStructure(e.target.value)}
                >
                  <option value="FULL_SHARE_PURCHASE">100% share purchase</option>
                  <option value="MAJORITY_ACQUISITION">Majority acquisition</option>
                  <option value="MINORITY_INVESTMENT">Minority investment</option>
                  <option value="ASSET_ACQUISITION">Asset acquisition</option>
                </Select>
              </div>
            </div>
          </div>
        ) : null}

        {step === 3 ? (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold">Step 4: Business strengths & disclosed watch-outs</h2>
              <p className="text-xs text-[var(--muted-foreground)]">
                Highlight key integrations and licensing strengths while transparently disclosing
                concentration or regulatory watch-outs.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                What makes this business attractive?
              </label>
              <div className="space-y-2">
                {highlights.map((h, i) => (
                  <div key={i} className="flex items-center justify-between rounded-lg border border-[var(--border)] px-3 py-2 text-sm">
                    <span>{h}</span>
                    <button
                      type="button"
                      onClick={() => setHighlights(highlights.filter((_, idx) => idx !== i))}
                    >
                      <Trash2 className="h-3.5 w-3.5 text-[var(--muted-foreground)]" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="mt-2 flex gap-2">
                <Input
                  placeholder="e.g. Direct MNO integrations and NIBSS connectivity"
                  value={newHighlight}
                  onChange={(e) => setNewHighlight(e.target.value)}
                />
                <Button variant="secondary" onClick={addHighlight}>
                  <Plus className="h-4 w-4" />
                  Add
                </Button>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                Disclosed watch-outs / material risks
              </label>
              <div className="space-y-2">
                {risks.map((r, i) => (
                  <div key={i} className="flex items-center justify-between rounded-lg border border-[var(--border)] px-3 py-2 text-sm">
                    <span>{r}</span>
                    <button
                      type="button"
                      onClick={() => setRisks(risks.filter((_, idx) => idx !== i))}
                    >
                      <Trash2 className="h-3.5 w-3.5 text-[var(--muted-foreground)]" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="mt-2 flex gap-2">
                <Input
                  placeholder="e.g. Top 3 merchants account for 28% of volume"
                  value={newRisk}
                  onChange={(e) => setNewRisk(e.target.value)}
                />
                <Button variant="secondary" onClick={addRisk}>
                  <Plus className="h-4 w-4" />
                  Add
                </Button>
              </div>
            </div>
          </div>
        ) : null}

        {step === 4 ? (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Step 5: Confidential document uploads</h2>
            <p className="text-xs text-[var(--muted-foreground)]">
              Files are encrypted and stored privately for Charterly compliance verification and
              NDA-approved buyer diligence. Allowed: PDF, DOCX, XLSX, PNG, JPEG.
            </p>

            {[
              { category: "REGULATORY_DOCUMENTS", title: "Regulatory Licence Certificate" },
              { category: "FINANCIAL_STATEMENTS", title: "Audited Financial Statements" },
              { category: "COMPLIANCE_AML_KYC", title: "AML/KYC & Sanctions Policy" },
              { category: "CORPORATE_DOCUMENTS", title: "Certificate of Incorporation" },
              { category: "TAX_DOCUMENTS", title: "Tax Clearance Certificate" },
              { category: "SHAREHOLDER_INFORMATION", title: "Shareholder Register" },
            ].map((slot) => {
              const staged = stagedDocs.find((d) => d.category === slot.category);
              return (
                <div
                  key={slot.category}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border)] p-3.5"
                >
                  <div>
                    <p className="text-sm font-medium">{slot.title}</p>
                    <p className="text-xs text-[var(--muted-foreground)]">
                      {staged ? `Ready: ${staged.file.name}` : "Optional at creation — can also upload later in Data Room"}
                    </p>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium hover:border-[var(--primary)]">
                    <Upload className="h-3.5 w-3.5 text-[var(--primary)]" />
                    {staged ? "Replace file" : "Upload file"}
                    <input
                      type="file"
                      accept=".pdf,.docx,.xlsx,.csv,.png,.jpg,.jpeg"
                      className="hidden"
                      onChange={(e) =>
                        handleDocSelect(slot.category, slot.title, e.target.files?.[0])
                      }
                    />
                  </label>
                </div>
              );
            })}
          </div>
        ) : null}

        {step === 5 ? (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Step 6: Review and submit</h2>
            <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 text-sm space-y-2">
              <div className="flex justify-between">
                <span className="text-[var(--muted-foreground)]">Business name</span>
                <span className="font-semibold">{name || "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--muted-foreground)]">Licence type</span>
                <span className="font-medium">{licenceType || "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--muted-foreground)]">Revenue / Net profit</span>
                <span className="tabular-nums font-medium">
                  ${annualRevenueM || 0}M / ${netProfitM || 0}M
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--muted-foreground)]">Asking range</span>
                <span className="tabular-nums font-semibold">
                  ${askingMinM || 0}–{askingMaxM || 0}M ({stakeOfferedPercent}%)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--muted-foreground)]">Staged documents</span>
                <Badge variant="sage">{stagedDocs.length} files</Badge>
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-lg border border-[var(--border)] p-3 text-xs text-[var(--muted-foreground)]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
              <span>
                Submitted listings enter <strong>Pending verification</strong> status. Charterly
                compliance administrators review uploaded documents before the listing receives a
                verified badge.
              </span>
            </div>

            <div className="flex flex-wrap justify-end gap-3 pt-2">
              <Button
                variant="secondary"
                disabled={submitting}
                onClick={() => handleFinalSubmit(false)}
              >
                Save as draft
              </Button>
              <Button
                disabled={submitting}
                onClick={() => handleFinalSubmit(true)}
                className="rounded-full px-6"
              >
                {submitting ? "Submitting..." : "Submit for compliance verification"}
              </Button>
            </div>
          </div>
        ) : null}

        <div className="mt-6 flex items-center justify-between border-t border-[var(--border)] pt-4">
          <Button
            variant="ghost"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
          >
            <ArrowLeft className="h-4 w-4" />
            Previous
          </Button>
          {step < STEPS.length - 1 ? (
            <Button onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}>
              Next step
              <ArrowRight className="h-4 w-4" />
            </Button>
          ) : null}
        </div>
      </Card>
    </div>
  );
}
