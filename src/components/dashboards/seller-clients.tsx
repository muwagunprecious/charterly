"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Check, Download, Ban, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Button, Card, Input, Select, Textarea } from "@/components/ui/primitives";

export function SellerNdaReviewControls({
  ndaRequestId,
  status,
  buyerEntityName,
}: {
  ndaRequestId: string;
  status: string;
  buyerEntityName: string;
}) {
  const router = useRouter();
  const [notes, setNotes] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  async function decide(decision: "APPROVE" | "REJECT" | "REVOKE") {
    setBusy(true);
    try {
      const res = await fetch(`/api/ndas/${ndaRequestId}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision, notes }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Action failed");
        return;
      }
      toast.success(
        decision === "APPROVE"
          ? `Approved NDA for ${buyerEntityName}. Buyer notified to sign.`
          : decision === "REJECT"
            ? `Declined NDA request from ${buyerEntityName}`
            : `Revoked data room access for ${buyerEntityName}`
      );
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-4 space-y-3 border-t border-[var(--border)] pt-3">
      <Input
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Optional compliance note or condition for buyer..."
        className="h-9 text-xs"
      />
      <div className="flex flex-wrap gap-2">
        {status === "PENDING_SELLER_REVIEW" ? (
          <>
            <Button size="sm" disabled={busy} onClick={() => decide("APPROVE")}>
              <Check className="h-3.5 w-3.5" />
              Approve for signature
            </Button>
            <Button variant="danger" size="sm" disabled={busy} onClick={() => decide("REJECT")}>
              <X className="h-3.5 w-3.5" />
              Reject
            </Button>
          </>
        ) : null}
        {status === "SIGNED_ACTIVE" || status === "APPROVED_AWAITING_SIGNATURE" ? (
          <Button variant="danger" size="sm" disabled={busy} onClick={() => decide("REVOKE")}>
            <Ban className="h-3.5 w-3.5" />
            Revoke access
          </Button>
        ) : null}
      </div>
    </div>
  );
}

export function SellerOfferReviewControls({
  offerId,
  status,
  currentAmountUsd,
  currentShares,
}: {
  offerId: string;
  status: string;
  currentAmountUsd: number;
  currentShares: number;
}) {
  const router = useRouter();
  const [notes, setNotes] = React.useState("");
  const [counterMillions, setCounterMillions] = React.useState(
    (currentAmountUsd / 1_000_000).toFixed(1)
  );
  const [counterShares, setCounterShares] = React.useState(String(currentShares));
  const [showCounter, setShowCounter] = React.useState(false);
  const [busy, setBusy] = React.useState(false);

  async function respond(
    newStatus: "UNDER_REVIEW" | "CLARIFICATION_REQUESTED" | "COUNTERED" | "ACCEPTED_FOR_DISCUSSION" | "REJECTED"
  ) {
    setBusy(true);
    try {
      const res = await fetch(`/api/offers/${offerId}/respond`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          newStatus,
          notes: notes.trim() || `Seller updated status to ${newStatus.replaceAll("_", " ")}`,
          counterAmountUsd:
            newStatus === "COUNTERED" ? Math.round(Number(counterMillions) * 1_000_000) : undefined,
          counterSharesPercent:
            newStatus === "COUNTERED" ? Number(counterShares) : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Unable to update offer");
        return;
      }
      toast.success("Offer response recorded and buyer notified");
      setNotes("");
      setShowCounter(false);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  if (status === "REJECTED" || status === "WITHDRAWN") {
    return null;
  }

  return (
    <div className="mt-4 space-y-3 border-t border-[var(--border)] pt-3">
      <Textarea
        rows={2}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Response message or diligence terms for the buyer..."
        className="text-xs"
      />

      {showCounter ? (
        <div className="grid gap-3 rounded-lg bg-[var(--surface)] p-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium">Counter valuation ($M USD)</label>
            <Input
              type="number"
              step="0.1"
              value={counterMillions}
              onChange={(e) => setCounterMillions(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Counter stake (%)</label>
            <Input
              type="number"
              min={1}
              max={100}
              value={counterShares}
              onChange={(e) => setCounterShares(e.target.value)}
            />
          </div>
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <Button size="sm" disabled={busy} onClick={() => respond("ACCEPTED_FOR_DISCUSSION")}>
          Accept for discussion
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={busy}
          onClick={() => (showCounter ? respond("COUNTERED") : setShowCounter(true))}
        >
          {showCounter ? "Send counter-proposal" : "Counter-propose"}
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={busy}
          onClick={() => respond("CLARIFICATION_REQUESTED")}
        >
          Request clarification
        </Button>
        <Button variant="danger" size="sm" disabled={busy} onClick={() => respond("REJECTED")}>
          Decline
        </Button>
      </div>
    </div>
  );
}

export function DataRoomUploadClient({
  businesses,
}: {
  businesses: Array<{ id: string; name: string }>;
}) {
  const router = useRouter();
  const [businessId, setBusinessId] = React.useState(businesses[0]?.id ?? "");
  const [category, setCategory] = React.useState("FINANCIAL_STATEMENTS");
  const [title, setTitle] = React.useState("");
  const [file, setFile] = React.useState<File | null>(null);
  const [uploading, setUploading] = React.useState(false);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!businessId || !title || !file) {
      toast.error("Select a business, enter a document title, and attach a file");
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("businessId", businessId);
      fd.append("category", category);
      fd.append("title", title);
      fd.append("file", file);

      const res = await fetch("/api/data-room/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Upload failed");
        return;
      }
      toast.success(`Uploaded ${file.name} (v${data.document.version})`);
      setTitle("");
      setFile(null);
      router.refresh();
    } finally {
      setUploading(false);
    }
  }

  return (
    <Card className="p-5">
      <h2 className="text-sm font-semibold">Upload encrypted document to private data room</h2>
      <form onSubmit={handleUpload} className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium">Business</label>
          <Select value={businessId} onChange={(e) => setBusinessId(e.target.value)}>
            {businesses.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">Document category</label>
          <Select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="CORPORATE_DOCUMENTS">1. Corporate documents</option>
            <option value="REGULATORY_DOCUMENTS">2. Regulatory documents</option>
            <option value="FINANCIAL_STATEMENTS">3. Financial statements</option>
            <option value="TAX_DOCUMENTS">4. Tax documents</option>
            <option value="COMPLIANCE_AML_KYC">5. Compliance and AML/KYC</option>
            <option value="OPERATIONS">6. Operations</option>
            <option value="SHAREHOLDER_INFORMATION">7. Shareholder information</option>
            <option value="CUSTOMER_MERCHANT_INFO">8. Customer & merchant info</option>
            <option value="CONTRACTS_INTEGRATIONS">9. Contracts & integrations</option>
            <option value="ADDITIONAL_DOCUMENTS">10. Additional documents</option>
          </Select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">Document title</label>
          <Input
            required
            placeholder="e.g. FY2025 Audited Financial Statements"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">File (PDF, DOCX, XLSX, CSV, PNG)</label>
          <Input
            type="file"
            required
            accept=".pdf,.docx,.xlsx,.csv,.txt,.png,.jpg,.jpeg"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="pt-1.5 text-xs"
          />
        </div>
        <div className="sm:col-span-2">
          <Button type="submit" disabled={uploading}>
            <Upload className="h-4 w-4" />
            {uploading ? "Encrypting & uploading..." : "Upload to private room"}
          </Button>
        </div>
      </form>
    </Card>
  );
}

export function SellerDocumentDownloadBtn({ docId }: { docId: string }) {
  async function download() {
    const res = await fetch(`/api/data-room/download?documentId=${encodeURIComponent(docId)}`);
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error || "Download unavailable");
      return;
    }
    window.open(data.downloadUrl, "_blank", "noopener,noreferrer");
  }
  return (
    <Button variant="secondary" size="sm" onClick={download}>
      <Download className="h-3.5 w-3.5" />
      Download
    </Button>
  );
}

export function SellerListingEditForm({
  slug,
  initialSummary,
  initialDescription,
  initialMinM,
  initialMaxM,
  initialRevM,
  initialProfitM,
  initialStatus,
}: {
  slug: string;
  initialSummary: string;
  initialDescription: string;
  initialMinM: number;
  initialMaxM: number;
  initialRevM: number;
  initialProfitM: number;
  initialStatus: string;
}) {
  const router = useRouter();
  const [summary, setSummary] = React.useState(initialSummary);
  const [description, setDescription] = React.useState(initialDescription);
  const [minM, setMinM] = React.useState(String(initialMinM));
  const [maxM, setMaxM] = React.useState(String(initialMaxM));
  const [revM, setRevM] = React.useState(String(initialRevM));
  const [profitM, setProfitM] = React.useState(String(initialProfitM));
  const [status, setStatus] = React.useState(initialStatus);
  const [saving, setSaving] = React.useState(false);

  async function save(submitForReview = false) {
    setSaving(true);
    try {
      const res = await fetch(`/api/businesses/${slug}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          summary,
          description,
          askingPriceMinUsd: Math.round(Number(minM) * 1_000_000),
          askingPriceMaxUsd: Math.round(Number(maxM) * 1_000_000),
          annualRevenueUsd: Math.round(Number(revM) * 1_000_000),
          netProfitUsd: Math.round(Number(profitM) * 1_000_000),
          status,
          submitForReview,
        }),
      });
      if (res.ok) {
        toast.success(submitForReview ? "Resubmitted for compliance review" : "Listing updated");
        router.refresh();
      } else {
        const data = await res.json();
        toast.error(data.error || "Update failed");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="p-6 space-y-4">
      <div>
        <label className="mb-1 block text-xs font-medium">Executive summary</label>
        <Input value={summary} onChange={(e) => setSummary(e.target.value)} />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium">Full description</label>
        <Textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>
      <div className="grid gap-4 sm:grid-cols-4">
        <div>
          <label className="mb-1 block text-xs font-medium">Revenue ($M)</label>
          <Input type="number" step="0.1" value={revM} onChange={(e) => setRevM(e.target.value)} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">Net profit ($M)</label>
          <Input type="number" step="0.1" value={profitM} onChange={(e) => setProfitM(e.target.value)} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">Asking min ($M)</label>
          <Input type="number" step="0.1" value={minM} onChange={(e) => setMinM(e.target.value)} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">Asking max ($M)</label>
          <Input type="number" step="0.1" value={maxM} onChange={(e) => setMaxM(e.target.value)} />
        </div>
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium">Listing visibility</label>
        <Select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="ACTIVE">Active on marketplace</option>
          <option value="PAUSED">Paused (hidden from public search)</option>
        </Select>
      </div>
      <div className="flex flex-wrap gap-3 pt-2">
        <Button onClick={() => save(false)} disabled={saving}>
          Save changes
        </Button>
        <Button variant="outline" onClick={() => save(true)} disabled={saving}>
          Resubmit for verification
        </Button>
      </div>
    </Card>
  );
}
