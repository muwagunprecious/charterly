"use client";

import * as React from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Check,
  CheckCircle2,
  Download,
  Lock,
  Scale,
  Send,
  ShieldCheck,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useDemoStore } from "@/components/providers/demo-store-provider";
import { useCompare } from "@/components/providers/compare-provider";
import { Badge, Button, Card, Input, Select, Textarea, VerificationBadge } from "@/components/ui/primitives";
import { FinancialPerformanceChart } from "@/components/marketplace/financial-chart";
import { formatAskingRange, formatNumberCompact, formatUsdCompact } from "@/lib/utils";

export default function BusinessDetailPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const {
    businesses,
    currentUser,
    ndas,
    shortlistIds,
    toggleShortlist,
    requestNda,
    submitOffer,
  } = useDemoStore();
  const { isSelected, toggleItem } = useCompare();

  const business = businesses.find((b) => b.slug === params.slug);

  const [showNdaModal, setShowNdaModal] = React.useState(false);
  const [buyerEntityName, setBuyerEntityName] = React.useState("");
  const [buyerJurisdiction, setBuyerJurisdiction] = React.useState("");
  const [buyerRoleTitle, setBuyerRoleTitle] = React.useState("");
  const [fundingOverview, setFundingOverview] = React.useState("");
  const [acquisitionPurpose, setAcquisitionPurpose] = React.useState("");

  const [offerMillions, setOfferMillions] = React.useState("");
  const [dealStructure, setDealStructure] = React.useState("FULL_SHARE_PURCHASE");
  const [sharesPercent, setSharesPercent] = React.useState("100");
  const [timeline, setTimeline] = React.useState("90–150 days subject to regulator approval");
  const [fundingSource, setFundingSource] = React.useState("");
  const [buyerBackground, setBuyerBackground] = React.useState("");
  const [messageToSeller, setMessageToSeller] = React.useState("");
  const [disclaimerAccepted, setDisclaimerAccepted] = React.useState(false);

  if (!business) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold">Listing not found</h1>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">
          This listing does not exist in the demonstration catalog.
        </p>
        <Link href="/businesses" className="mt-5 inline-block">
          <Button>Back to marketplace</Button>
        </Link>
      </div>
    );
  }

  const isOwner = currentUser?.id === business.ownerId;
  const userNda = currentUser
    ? ndas.find((n) => n.listingId === business.listingId && n.buyerId === currentUser.id)
    : null;
  const hasConfidentialAccess =
    currentUser?.role === "ADMIN" ||
    isOwner ||
    userNda?.status === "SIGNED_ACTIVE";
  const isSaved = shortlistIds.includes(business.listingId);
  const inCompare = isSelected(business.listingId);

  function handleNdaSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!currentUser) {
      router.push(`/login?redirect=/businesses/${business!.slug}`);
      return;
    }
    requestNda({
      listingId: business!.listingId,
      businessSlug: business!.slug,
      businessName: business!.name,
      countryName: business!.countryName,
      buyerId: currentUser.id,
      buyerName: currentUser.fullName,
      buyerEmail: currentUser.email,
      buyerEntityName,
      buyerJurisdiction,
      buyerRoleTitle,
      fundingOverview,
      acquisitionPurpose,
    });
    setShowNdaModal(false);
    toast.success("NDA request sent to seller (demo workflow)");
  }

  function handleOfferSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!currentUser) {
      router.push(`/login?redirect=/businesses/${business!.slug}`);
      return;
    }
    const millions = Number(offerMillions);
    if (!Number.isFinite(millions) || millions <= 0) {
      toast.error("Enter a positive USD amount");
      return;
    }
    submitOffer({
      listingId: business!.listingId,
      businessSlug: business!.slug,
      businessName: business!.name,
      countryName: business!.countryName,
      buyerId: currentUser.id,
      buyerName: currentUser.fullName,
      buyerEntityName: currentUser.companyName,
      offerAmountUsd: Math.round(millions * 1_000_000),
      dealStructure,
      sharesSoughtPercent: Number(sharesPercent),
      proposedTimeline: timeline,
      fundingSource,
      buyerBackground,
      messageToSeller,
    });
    setOfferMillions("");
    setMessageToSeller("");
    toast.success("Non-binding indicative offer logged to your Buyer Dashboard");
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/businesses"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to marketplace
      </Link>

      <div className="mt-4 border-b border-[var(--border)] pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-3xl font-semibold tracking-tight text-[var(--foreground)]">
                {business.name}
              </h1>
              {business.isDemonstrationData ? <Badge variant="neutral">Demonstration data</Badge> : null}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
              <span className="font-semibold text-[var(--primary)]">{business.categoryName}</span>
              <Badge variant="outline">{business.countryName}</Badge>
              <span className="text-xs text-[var(--muted-foreground)]">
                Est. {business.yearEstablished} · {business.headquartersCity}
              </span>
            </div>
          </div>

          <VerificationBadge status={business.verificationStatus} />
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[var(--muted-foreground)]">
          {business.description}
        </p>

        <div className="mt-4 flex items-start gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-xs text-[var(--muted-foreground)]">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
          <span>{business.verificationSummary}</span>
        </div>
      </div>

      {/* KPIs */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card className="p-4">
          <p className="text-xs text-[var(--muted-foreground)]">Revenue</p>
          <p className="mt-1 tabular-nums text-xl font-semibold">
            {formatUsdCompact(business.annualRevenueUsd)}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-[var(--muted-foreground)]">Net profit</p>
          <p className="mt-1 tabular-nums text-xl font-semibold">
            {formatUsdCompact(business.netProfitUsd)}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-[var(--muted-foreground)]">Annual volume</p>
          <p className="mt-1 tabular-nums text-xl font-semibold">
            {business.annualTxVolumeUsd ? formatUsdCompact(business.annualTxVolumeUsd) : "Post-NDA"}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-[var(--muted-foreground)]">Merchants</p>
          <p className="mt-1 tabular-nums text-xl font-semibold">
            {business.activeMerchantsCount ? formatNumberCompact(business.activeMerchantsCount) : "N/A"}
          </p>
        </Card>
      </div>

      {business.financialHistory.length > 0 ? (
        <Card className="mt-6 p-5 sm:p-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                Historical financial performance (USD)
              </h2>
              <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                Reported currency: {business.reportingCurrency} · Demonstration series
              </p>
            </div>
            <Badge variant="neutral">Audited / Seller-reported series</Badge>
          </div>
          <FinancialPerformanceChart data={business.financialHistory} />
        </Card>
      ) : null}

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <Card className="p-5 sm:p-6">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
            Licence and regulatory
          </h2>
          <dl className="mt-4 divide-y divide-[var(--border)] text-sm">
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-[var(--muted-foreground)]">Regulator</dt>
              <dd className="text-right font-medium">{business.regulatorName}</dd>
            </div>
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-[var(--muted-foreground)]">Licence type</dt>
              <dd className="text-right font-medium">{business.licenceType}</dd>
            </div>
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-[var(--muted-foreground)]">Licence ref.</dt>
              <dd className="text-right font-mono text-xs font-medium">
                {hasConfidentialAccess ? (
                  business.licenceReference
                ) : (
                  <span className="inline-flex items-center gap-1 text-[var(--muted-foreground)]">
                    <Lock className="h-3 w-3" />
                    Hidden until NDA
                  </span>
                )}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-[var(--muted-foreground)]">Status</dt>
              <dd className="text-right font-medium">{business.regulatoryStanding}</dd>
            </div>
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-[var(--muted-foreground)]">Change of control</dt>
              <dd className="text-right font-medium">{business.changeOfControlReq}</dd>
            </div>
          </dl>
        </Card>

        <Card className="p-5 sm:p-6">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
            Deal snapshot
          </h2>
          <dl className="mt-4 divide-y divide-[var(--border)] text-sm">
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-[var(--muted-foreground)]">Asking range</dt>
              <dd className="tabular-nums text-right font-semibold">
                {formatAskingRange(business.askingPriceMinUsd, business.askingPriceMaxUsd)}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-[var(--muted-foreground)]">Implied multiple</dt>
              <dd className="tabular-nums text-right font-medium">
                {business.impliedMultiple ? `${business.impliedMultiple.toFixed(1)}× earnings` : "N/A"}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-[var(--muted-foreground)]">Stake offered</dt>
              <dd className="tabular-nums text-right font-medium">{business.stakeOfferedPercent}%</dd>
            </div>
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-[var(--muted-foreground)]">Preferred structure</dt>
              <dd className="text-right font-medium">
                {business.preferredDealStructure.replaceAll("_", " ")}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-[var(--muted-foreground)]">Established</dt>
              <dd className="tabular-nums text-right font-medium">{business.yearEstablished}</dd>
            </div>
          </dl>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <Card className="p-5 sm:p-6">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
            Highlights
          </h2>
          <ul className="mt-3 space-y-2.5 text-sm">
            {business.highlights.map((h) => (
              <li key={h} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-5 sm:p-6">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
            Watch-outs & disclosed risks
          </h2>
          <ul className="mt-3 space-y-2.5 text-sm">
            {business.risks.map((r) => (
              <li key={r} className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-pending-text)]" />
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* Data Room Checklist */}
      <Card className="mt-6 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
            Data room: {business.dataRoomReadinessPct}% ready
          </h3>
          {hasConfidentialAccess ? (
            <Badge variant="verified">NDA executed · Access granted</Badge>
          ) : (
            <Badge variant="neutral">
              <Lock className="h-3 w-3" />
              NDA required for downloads
            </Badge>
          )}
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--surface)]">
          <div
            className="h-full rounded-full bg-[var(--primary)]"
            style={{ width: `${business.dataRoomReadinessPct}%` }}
          />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {business.dataRoomDocs.map((doc) => (
            <div
              key={doc.id}
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs ${
                doc.isAvailable
                  ? "border-[var(--primary)]/30 bg-[var(--muted-sage)]/60 text-[var(--foreground)]"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted-foreground)]"
              }`}
            >
              {doc.isAvailable ? (
                <Check className="h-3.5 w-3.5 text-[var(--primary)]" />
              ) : (
                <span className="h-2 w-2 rounded-full bg-[var(--muted-foreground)]/40" />
              )}
              <span>{doc.title}</span>
              {hasConfidentialAccess && doc.isAvailable ? (
                <button
                  type="button"
                  onClick={() => toast.info(`Demo preview: ${doc.fileName} (${doc.fileSizeKb} KB)`)}
                  className="ml-1 inline-flex items-center gap-1 rounded bg-[var(--primary)] px-2 py-0.5 text-[11px] font-medium text-white"
                >
                  <Download className="h-3 w-3" />
                  Preview
                </button>
              ) : null}
            </div>
          ))}
        </div>
      </Card>

      {/* Actions */}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        {hasConfidentialAccess ? (
          <Badge variant="verified" className="px-3.5 py-2 text-xs">
            <ShieldCheck className="h-4 w-4" />
            Confidential NDA Active
          </Badge>
        ) : userNda?.status === "APPROVED_AWAITING_SIGNATURE" ? (
          <Link href="/dashboard/buyer/ndas">
            <Button>Execute approved NDA</Button>
          </Link>
        ) : userNda?.status === "PENDING_SELLER_REVIEW" ? (
          <Badge variant="pending" className="px-3.5 py-2 text-xs">
            NDA pending seller review
          </Badge>
        ) : (
          <Button
            onClick={() => {
              if (!currentUser) {
                router.push(`/login?redirect=/businesses/${business.slug}`);
                return;
              }
              setShowNdaModal(true);
            }}
          >
            Request NDA
          </Button>
        )}

        <Button
          variant={inCompare ? "secondary" : "outline"}
          onClick={() =>
            toggleItem({
              listingId: business.listingId,
              slug: business.slug,
              name: business.name,
              countryName: business.countryName,
              categoryName: business.categoryName,
            })
          }
        >
          <Scale className="h-4 w-4" />
          {inCompare ? "In comparison" : "Add to compare"}
        </Button>

        <Button
          variant="outline"
          onClick={() => {
            const added = toggleShortlist(business.listingId);
            toast.success(added ? "Saved to shortlist" : "Removed from shortlist");
          }}
        >
          <Bookmark className={`h-4 w-4 ${isSaved ? "fill-current text-[var(--primary)]" : ""}`} />
          {isSaved ? "Saved" : "Shortlist"}
        </Button>
      </div>

      {/* Indicative Offer Form */}
      {!isOwner ? (
        <Card className="mt-6 p-5 sm:p-6">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
            Indicative offer (non-binding)
          </h3>
          <p className="mt-1 text-xs text-[var(--muted-foreground)]">
            Demonstration workflow — submitted offers are stored locally in your browser session.
          </p>

          <form onSubmit={handleOfferSubmit} className="mt-4 space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium">Offer, USD millions</label>
                <Input
                  type="number"
                  step="0.1"
                  min="0.1"
                  required
                  placeholder="e.g. 10.5"
                  value={offerMillions}
                  onChange={(e) => setOfferMillions(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Structure</label>
                <Select value={dealStructure} onChange={(e) => setDealStructure(e.target.value)}>
                  <option value="FULL_SHARE_PURCHASE">100% share purchase</option>
                  <option value="MAJORITY_ACQUISITION">Majority acquisition</option>
                  <option value="MINORITY_INVESTMENT">Minority investment</option>
                  <option value="ASSET_ACQUISITION">Asset acquisition</option>
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Shares sought (%)</label>
                <Input
                  type="number"
                  min="1"
                  max="100"
                  required
                  value={sharesPercent}
                  onChange={(e) => setSharesPercent(e.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium">Proposed timeline</label>
                <Input required value={timeline} onChange={(e) => setTimeline(e.target.value)} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Funding source</label>
                <Input
                  required
                  placeholder="e.g. Committed PE fund equity"
                  value={fundingSource}
                  onChange={(e) => setFundingSource(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Buyer background</label>
              <Input
                required
                placeholder="Acquiring entity profile and regulatory track record"
                value={buyerBackground}
                onChange={(e) => setBuyerBackground(e.target.value)}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">Message to seller</label>
              <Textarea
                rows={3}
                required
                placeholder="Your strategic rationale and diligence priorities"
                value={messageToSeller}
                onChange={(e) => setMessageToSeller(e.target.value)}
              />
            </div>

            <label className="flex items-start gap-2.5 text-xs text-[var(--muted-foreground)]">
              <input
                type="checkbox"
                checked={disclaimerAccepted}
                onChange={(e) => setDisclaimerAccepted(e.target.checked)}
                required
                className="mt-0.5 h-4 w-4 accent-[var(--primary)]"
              />
              <span>
                I acknowledge that this indicative offer is non-binding and any closing requires
                regulator change-of-control approval.
              </span>
            </label>

            <Button type="submit">
              <Send className="h-3.5 w-3.5" />
              Submit offer
            </Button>
          </form>
        </Card>
      ) : null}

      {showNdaModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-lg p-6">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h3 className="text-base font-semibold">Request Confidential NDA — {business.name}</h3>
              <button type="button" onClick={() => setShowNdaModal(false)}>
                <X className="h-4 w-4 text-[var(--muted-foreground)]" />
              </button>
            </div>
            <form onSubmit={handleNdaSubmit} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium">Acquiring legal entity</label>
                <Input
                  required
                  value={buyerEntityName}
                  onChange={(e) => setBuyerEntityName(e.target.value)}
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium">Jurisdiction</label>
                  <Input
                    required
                    value={buyerJurisdiction}
                    onChange={(e) => setBuyerJurisdiction(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Your title</label>
                  <Input
                    required
                    value={buyerRoleTitle}
                    onChange={(e) => setBuyerRoleTitle(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Funding readiness</label>
                <Textarea
                  rows={2}
                  required
                  value={fundingOverview}
                  onChange={(e) => setFundingOverview(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Acquisition purpose</label>
                <Textarea
                  rows={2}
                  required
                  value={acquisitionPurpose}
                  onChange={(e) => setAcquisitionPurpose(e.target.value)}
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="secondary" onClick={() => setShowNdaModal(false)}>
                  Cancel
                </Button>
                <Button type="submit">Submit NDA request</Button>
              </div>
            </form>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
