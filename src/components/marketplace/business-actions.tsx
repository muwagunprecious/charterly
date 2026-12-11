"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bookmark,
  Check,
  Download,
  Flag,
  Lock,
  Scale,
  Send,
  ShieldCheck,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useCompare } from "@/components/providers/compare-provider";
import { Badge, Button, Card, Input, Select, Textarea } from "@/components/ui/primitives";

interface DataRoomDoc {
  id: string;
  category: string;
  title: string;
  description: string | null;
  isAvailable: boolean;
  fileName: string | null;
  fileSizeBytes: number | null;
  hasStoredFile: boolean;
  verificationTier: string;
}

export function DataRoomDocumentList({
  documents,
  hasConfidentialAccess,
  readinessPct,
}: {
  documents: DataRoomDoc[];
  hasConfidentialAccess: boolean;
  readinessPct: number;
}) {
  const [downloadingId, setDownloadingId] = React.useState<string | null>(null);

  async function handleDownload(docId: string) {
    setDownloadingId(docId);
    try {
      const res = await fetch(`/api/data-room/download?documentId=${encodeURIComponent(docId)}`);
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Unable to access document");
        return;
      }
      window.open(data.downloadUrl, "_blank", "noopener,noreferrer");
      toast.success("Signed download URL generated (expires in 5 minutes)");
    } catch {
      toast.error("Network error while requesting download");
    } finally {
      setDownloadingId(null);
    }
  }

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
          Data room: {readinessPct}% ready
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
          className="h-full rounded-full bg-[var(--primary)] transition-all"
          style={{ width: `${Math.min(100, Math.max(0, readinessPct))}%` }}
        />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {documents.map((doc) => {
          const canDownload = hasConfidentialAccess && doc.isAvailable && doc.hasStoredFile;
          return (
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
              {canDownload ? (
                <button
                  type="button"
                  disabled={downloadingId === doc.id}
                  onClick={() => handleDownload(doc.id)}
                  className="ml-1 inline-flex items-center gap-1 rounded bg-[var(--primary)] px-2 py-0.5 text-[11px] font-medium text-white hover:bg-[var(--primary-hover)]"
                >
                  <Download className="h-3 w-3" />
                  {downloadingId === doc.id ? "..." : "Download"}
                </button>
              ) : null}
            </div>
          );
        })}
      </div>
    </Card>
  );
}

export function BusinessAcquisitionActions({
  listingId,
  slug,
  businessName,
  countryName,
  categoryName,
  isAuthenticated,
  isOwner,
  isSaved: initialSaved,
  ndaStatus,
  ndaRequestId,
  hasConfidentialAccess,
}: {
  listingId: string;
  slug: string;
  businessName: string;
  countryName: string;
  categoryName: string;
  isAuthenticated: boolean;
  isOwner: boolean;
  isSaved: boolean;
  ndaStatus: string | null;
  ndaRequestId: string | null;
  hasConfidentialAccess: boolean;
}) {
  const router = useRouter();
  const { isSelected, toggleItem } = useCompare();
  const inCompare = isSelected(listingId);

  const [saved, setSaved] = React.useState(initialSaved);
  const [showNdaModal, setShowNdaModal] = React.useState(false);
  const [showReportModal, setShowReportModal] = React.useState(false);

  // NDA form state
  const [buyerEntityName, setBuyerEntityName] = React.useState("");
  const [buyerJurisdiction, setBuyerJurisdiction] = React.useState("");
  const [buyerRoleTitle, setBuyerRoleTitle] = React.useState("");
  const [fundingOverview, setFundingOverview] = React.useState("");
  const [acquisitionPurpose, setAcquisitionPurpose] = React.useState("");
  const [submittingNda, setSubmittingNda] = React.useState(false);

  // Indicative Offer state
  const [offerMillions, setOfferMillions] = React.useState("");
  const [dealStructure, setDealStructure] = React.useState("FULL_SHARE_PURCHASE");
  const [sharesPercent, setSharesPercent] = React.useState("100");
  const [timeline, setTimeline] = React.useState("90–150 days subject to regulator approval");
  const [fundingSource, setFundingSource] = React.useState("");
  const [buyerBackground, setBuyerBackground] = React.useState("");
  const [messageToSeller, setMessageToSeller] = React.useState("");
  const [disclaimerAccepted, setDisclaimerAccepted] = React.useState(false);
  const [submittingOffer, setSubmittingOffer] = React.useState(false);

  // Report state
  const [reportReason, setReportReason] = React.useState("Inaccurate regulatory information");
  const [reportDetails, setReportDetails] = React.useState("");
  const [submittingReport, setSubmittingReport] = React.useState(false);

  async function toggleShortlist() {
    if (!isAuthenticated) {
      router.push(`/login?redirect=/businesses/${slug}`);
      return;
    }
    const method = saved ? "DELETE" : "POST";
    const url = saved
      ? `/api/businesses/shortlist?listingId=${encodeURIComponent(listingId)}`
      : "/api/businesses/shortlist";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: saved ? undefined : JSON.stringify({ listingId }),
    });
    if (res.ok) {
      setSaved(!saved);
      toast.success(saved ? "Removed from shortlist" : "Saved to your shortlist");
    } else {
      toast.error("Could not update shortlist");
    }
  }

  async function handleNdaSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmittingNda(true);
    try {
      const res = await fetch("/api/ndas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId,
          buyerEntityName,
          buyerJurisdiction,
          buyerRoleTitle,
          fundingOverview,
          acquisitionPurpose,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "NDA request failed");
        return;
      }
      toast.success("NDA request sent to seller for review");
      setShowNdaModal(false);
      router.refresh();
    } finally {
      setSubmittingNda(false);
    }
  }

  async function handleOfferSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isAuthenticated) {
      router.push(`/login?redirect=/businesses/${slug}`);
      return;
    }
    const millions = Number(offerMillions);
    if (!Number.isFinite(millions) || millions <= 0) {
      toast.error("Enter a valid positive offer amount in USD millions");
      return;
    }
    setSubmittingOffer(true);
    try {
      const res = await fetch("/api/offers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId,
          offerAmountUsd: Math.round(millions * 1_000_000),
          dealStructure,
          sharesSoughtPercent: Number(sharesPercent),
          proposedTimeline: timeline,
          fundingSource,
          buyerBackground,
          messageToSeller,
          legalDisclaimerAccepted: disclaimerAccepted,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not submit indicative offer");
        return;
      }
      toast.success("Non-binding indicative offer submitted to seller");
      setOfferMillions("");
      setMessageToSeller("");
      router.refresh();
    } finally {
      setSubmittingOffer(false);
    }
  }

  async function handleReportSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmittingReport(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingId, reason: reportReason, details: reportDetails }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not submit report");
        return;
      }
      toast.success("Compliance report submitted to Charterly administrators");
      setShowReportModal(false);
      setReportDetails("");
    } finally {
      setSubmittingReport(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Primary Action Bar */}
      <div className="flex flex-wrap items-center gap-3">
        {hasConfidentialAccess ? (
          <Badge variant="verified" className="px-3.5 py-2 text-xs">
            <ShieldCheck className="h-4 w-4" />
            Confidential NDA Active
          </Badge>
        ) : ndaStatus === "APPROVED_AWAITING_SIGNATURE" && ndaRequestId ? (
          <Link href="/dashboard/buyer/ndas">
            <Button>Execute approved NDA</Button>
          </Link>
        ) : ndaStatus === "PENDING_SELLER_REVIEW" ? (
          <Badge variant="pending" className="px-3.5 py-2 text-xs">
            NDA pending seller review
          </Badge>
        ) : (
          <Button
            variant="primary"
            disabled={isOwner}
            onClick={() => {
              if (!isAuthenticated) {
                router.push(`/login?redirect=/businesses/${slug}`);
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
              listingId,
              slug,
              name: businessName,
              countryName,
              categoryName,
            })
          }
        >
          <Scale className="h-4 w-4" />
          {inCompare ? "In comparison" : "Add to compare"}
        </Button>

        <Button variant="outline" onClick={toggleShortlist}>
          <Bookmark className={`h-4 w-4 ${saved ? "fill-current text-[var(--primary)]" : ""}`} />
          {saved ? "Saved" : "Shortlist"}
        </Button>

        {isAuthenticated ? (
          <button
            type="button"
            onClick={() => setShowReportModal(true)}
            className="ml-auto inline-flex items-center gap-1.5 text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
          >
            <Flag className="h-3.5 w-3.5" />
            Report listing
          </button>
        ) : null}
      </div>

      {/* Indicative Offer (Non-Binding) */}
      {!isOwner ? (
        <Card className="p-5 sm:p-6">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
            Indicative offer (non-binding)
          </h3>
          <p className="mt-1 text-xs text-[var(--muted-foreground)]">
            Initiate structured M&A discussions with the seller. Indicative offers are non-binding
            and subject to data room due diligence and statutory regulator change-of-control
            approval.
          </p>

          <form onSubmit={handleOfferSubmit} className="mt-4 space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]">
                  Offer, USD millions
                </label>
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
                <label className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]">
                  Structure
                </label>
                <Select
                  value={dealStructure}
                  onChange={(e) => setDealStructure(e.target.value)}
                >
                  <option value="FULL_SHARE_PURCHASE">100% share purchase</option>
                  <option value="MAJORITY_ACQUISITION">Majority acquisition</option>
                  <option value="MINORITY_INVESTMENT">Minority investment</option>
                  <option value="ASSET_ACQUISITION">Asset acquisition</option>
                  <option value="OTHER_PROPOSED">Other proposed structure</option>
                </Select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]">
                  Shares sought (%)
                </label>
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
                <label className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]">
                  Proposed transaction timeline
                </label>
                <Input
                  required
                  value={timeline}
                  onChange={(e) => setTimeline(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]">
                  Funding source
                </label>
                <Input
                  required
                  placeholder="e.g. Committed balance sheet cash / PE fund equity"
                  value={fundingSource}
                  onChange={(e) => setFundingSource(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]">
                Buyer regulatory & institutional background
              </label>
              <Input
                required
                placeholder="Acquiring entity profile, prior regulated holdings, and advisory counsel"
                value={buyerBackground}
                onChange={(e) => setBuyerBackground(e.target.value)}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]">
                Message to seller
              </label>
              <Textarea
                rows={3}
                required
                placeholder="Your strategic rationale, valuation assumptions, and diligence priorities"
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
                I acknowledge that this indicative offer is non-binding, does not constitute a
                definitive sale agreement, and any closing requires regulator change-of-control
                approval.
              </span>
            </label>

            <Button type="submit" disabled={submittingOffer}>
              <Send className="h-3.5 w-3.5" />
              {submittingOffer ? "Submitting..." : "Submit offer"}
            </Button>
          </form>
        </Card>
      ) : null}

      {/* NDA Request Modal */}
      {showNdaModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-lg p-6">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h3 className="text-base font-semibold text-[var(--foreground)]">
                Request Confidential NDA — {businessName}
              </h3>
              <button type="button" onClick={() => setShowNdaModal(false)}>
                <X className="h-4 w-4 text-[var(--muted-foreground)]" />
              </button>
            </div>
            <form onSubmit={handleNdaSubmit} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium">Acquiring legal entity name</label>
                <Input
                  required
                  placeholder="e.g. Kestrel Fintech Holdings Ltd"
                  value={buyerEntityName}
                  onChange={(e) => setBuyerEntityName(e.target.value)}
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium">Jurisdiction</label>
                  <Input
                    required
                    placeholder="e.g. Kenya / Mauritius"
                    value={buyerJurisdiction}
                    onChange={(e) => setBuyerJurisdiction(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Your role / title</label>
                  <Input
                    required
                    placeholder="e.g. Managing Partner"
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
                  placeholder="Describe committed capital or balance sheet capacity"
                  value={fundingOverview}
                  onChange={(e) => setFundingOverview(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Acquisition purpose</label>
                <Textarea
                  rows={2}
                  required
                  placeholder="Strategic fit, licensing rationale, and expected timeline"
                  value={acquisitionPurpose}
                  onChange={(e) => setAcquisitionPurpose(e.target.value)}
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="secondary" onClick={() => setShowNdaModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={submittingNda}>
                  {submittingNda ? "Sending..." : "Submit NDA request"}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      ) : null}

      {/* Report Modal */}
      {showReportModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-md p-6">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <h3 className="text-base font-semibold">Report Listing to Compliance</h3>
              <button type="button" onClick={() => setShowReportModal(false)}>
                <X className="h-4 w-4 text-[var(--muted-foreground)]" />
              </button>
            </div>
            <form onSubmit={handleReportSubmit} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium">Reason</label>
                <Select value={reportReason} onChange={(e) => setReportReason(e.target.value)}>
                  <option>Inaccurate regulatory information</option>
                  <option>Suspected misrepresentation of financial metrics</option>
                  <option>Unauthorized representation of institution</option>
                  <option>Other compliance concern</option>
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Details</label>
                <Textarea
                  rows={3}
                  required
                  placeholder="Provide specific evidence or context for our compliance desk"
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="secondary" onClick={() => setShowReportModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={submittingReport}>
                  {submittingReport ? "Sending..." : "Submit report"}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
