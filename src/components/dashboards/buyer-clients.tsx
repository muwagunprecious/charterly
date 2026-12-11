"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, FileSignature, Send, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Badge, Button, Card, Input } from "@/components/ui/primitives";
import { formatUsdCompact } from "@/lib/utils";

export function RemoveShortlistButton({ listingId }: { listingId: string }) {
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);

  async function remove() {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/businesses/shortlist?listingId=${encodeURIComponent(listingId)}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        toast.success("Removed from shortlist");
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button variant="ghost" size="sm" onClick={remove} disabled={loading}>
      <Trash2 className="h-3.5 w-3.5 text-[var(--muted-foreground)]" />
      Remove
    </Button>
  );
}

export function ExecuteNdaClient({
  ndaRequestId,
  businessName,
  documentTitle,
  bodyMarkdown,
  defaultSignerName,
}: {
  ndaRequestId: string;
  businessName: string;
  documentTitle: string;
  bodyMarkdown: string;
  defaultSignerName: string;
}) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [signerFullName, setSignerFullName] = React.useState(defaultSignerName);
  const [signerCapacity, setSignerCapacity] = React.useState("Authorized Signatory");
  const [signatureText, setSignatureText] = React.useState(defaultSignerName);
  const [acceptedTerms, setAcceptedTerms] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);

  async function handleSign(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(`/api/ndas/${ndaRequestId}/execute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          signerFullName,
          signerCapacity,
          signatureText,
          acceptedTerms,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "NDA execution failed");
        return;
      }
      toast.success(`NDA executed for ${businessName}. Data room unlocked.`);
      setOpen(false);
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}>
        <FileSignature className="h-3.5 w-3.5" />
        Review & Execute NDA
      </Button>

      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <Card className="max-h-[90vh] w-full max-w-2xl overflow-y-auto p-6">
            <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
              <div>
                <h3 className="text-base font-semibold">{documentTitle}</h3>
                <p className="text-xs text-[var(--muted-foreground)]">
                  Formal electronic execution unlocks confidential licence reference & data room
                </p>
              </div>
              <button type="button" onClick={() => setOpen(false)}>
                <X className="h-4 w-4 text-[var(--muted-foreground)]" />
              </button>
            </div>

            <div className="mt-4 max-h-60 overflow-y-auto rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 font-mono text-xs whitespace-pre-wrap">
              {bodyMarkdown}
            </div>

            <form onSubmit={handleSign} className="mt-4 space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium">Signer full legal name</label>
                  <Input
                    required
                    value={signerFullName}
                    onChange={(e) => setSignerFullName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Capacity / Title</label>
                  <Input
                    required
                    value={signerCapacity}
                    onChange={(e) => setSignerCapacity(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">
                  Electronic Signature (type full name to sign)
                </label>
                <Input
                  required
                  value={signatureText}
                  onChange={(e) => setSignatureText(e.target.value)}
                  className="font-serif italic"
                />
              </div>

              <label className="flex items-start gap-2 text-xs text-[var(--muted-foreground)]">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  required
                  className="mt-0.5 h-4 w-4 accent-[var(--primary)]"
                />
                <span>
                  I confirm I am authorized to bind the receiving entity to this Mutual NDA and
                  acknowledge audit logging of all data room downloads.
                </span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="secondary" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Executing..." : "Sign & Unlock Data Room"}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      ) : null}
    </>
  );
}

export function BuyerOfferActions({
  offerId,
  status,
  offerAmountUsd,
  slug,
  businessName,
}: {
  offerId: string;
  status: string;
  offerAmountUsd: number;
  slug: string;
  businessName: string;
}) {
  const router = useRouter();
  const [msg, setMsg] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  async function withdrawOffer() {
    setBusy(true);
    try {
      const res = await fetch(`/api/offers/${offerId}/respond`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          newStatus: "WITHDRAWN",
          notes: "Indicative offer withdrawn by buyer.",
        }),
      });
      if (res.ok) {
        toast.info(`Offer on ${businessName} withdrawn`);
        router.refresh();
      } else {
        const data = await res.json();
        toast.error(data.error || "Unable to withdraw offer");
      }
    } finally {
      setBusy(false);
    }
  }

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!msg.trim()) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/offers/${offerId}/respond`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "MESSAGE", notes: msg }),
      });
      if (res.ok) {
        setMsg("");
        toast.success("Message sent to seller");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-4 space-y-3 border-t border-[var(--border)] pt-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
          <span>Indicative amount:</span>
          <span className="tabular-nums font-semibold text-[var(--foreground)]">
            {formatUsdCompact(offerAmountUsd)}
          </span>
          <Badge variant="neutral">{status.replaceAll("_", " ")}</Badge>
        </div>

        <div className="flex items-center gap-2">
          <Link href={`/businesses/${slug}`}>
            <Button variant="secondary" size="sm">
              View listing
            </Button>
          </Link>
          {status !== "WITHDRAWN" && status !== "REJECTED" ? (
            <Button variant="danger" size="sm" disabled={busy} onClick={withdrawOffer}>
              Withdraw
            </Button>
          ) : null}
        </div>
      </div>

      {status !== "WITHDRAWN" && status !== "REJECTED" ? (
        <form onSubmit={sendMessage} className="flex gap-2">
          <Input
            value={msg}
            onChange={(e) => setMsg(e.target.value)}
            placeholder="Send negotiation clarification to seller..."
            className="h-9 text-xs"
          />
          <Button type="submit" size="sm" variant="outline" disabled={busy}>
            <Send className="h-3.5 w-3.5" />
            Send
          </Button>
        </form>
      ) : null}
    </div>
  );
}

export function MarkNotificationsReadButton() {
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);

  async function markAll() {
    setLoading(true);
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markAllRead: true }),
      });
      toast.success("All notifications marked as read");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button variant="secondary" size="sm" onClick={markAll} disabled={loading}>
      <CheckCircle2 className="h-3.5 w-3.5" />
      Mark all read
    </Button>
  );
}
