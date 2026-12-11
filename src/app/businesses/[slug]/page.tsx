import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, AlertTriangle, CheckCircle2, Lock, ShieldCheck } from "lucide-react";
import { getCurrentUser } from "@/modules/auth/session";
import { getBusinessDetailBySlug } from "@/modules/businesses/listing.service";
import { describeVerificationTier } from "@/modules/verification/verification.service";
import { formatAskingRange, formatNumberCompact, formatUsdCompact } from "@/lib/utils";
import { Badge, Card, VerificationBadge } from "@/components/ui/primitives";
import { FinancialPerformanceChart } from "@/components/marketplace/financial-chart";
import {
  BusinessAcquisitionActions,
  DataRoomDocumentList,
} from "@/components/marketplace/business-actions";

export const dynamic = "force-dynamic";

export default async function BusinessDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await getCurrentUser().catch(() => null);
  const detail = await getBusinessDetailBySlug(
    slug,
    user ? { id: user.id, role: user.role } : null
  );

  if (!detail) {
    notFound();
  }

  const { business, listing, licences, financialRecords, highlights, risks, dataRoom, viewerAccess } =
    detail;
  const primaryLicence = licences[0];
  const tierMeta = primaryLicence
    ? describeVerificationTier(primaryLicence.verificationTier)
    : null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/businesses"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to marketplace
      </Link>

      {/* Header */}
      <div className="mt-4 border-b border-[var(--border)] pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-3xl font-semibold tracking-tight text-[var(--foreground)]">
                {business.name}
              </h1>
              {business.isDemonstrationData ? (
                <Badge variant="neutral">Demonstration data</Badge>
              ) : null}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
              <span className="font-semibold text-[var(--primary)]">{business.category.name}</span>
              <Badge variant="outline">{business.country.name}</Badge>
              <span className="text-xs text-[var(--muted-foreground)]">
                Est. {business.yearEstablished}
                {business.headquartersCity ? ` · ${business.headquartersCity}` : ""}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1">
            <VerificationBadge status={listing.verificationStatus} />
            {tierMeta ? (
              <span className="text-[11px] text-[var(--muted-foreground)]">{tierMeta.label}</span>
            ) : null}
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[var(--muted-foreground)]">
          {business.description}
        </p>

        {listing.verificationSummary ? (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-xs text-[var(--muted-foreground)]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
            <span>{listing.verificationSummary}</span>
          </div>
        ) : null}
      </div>

      {/* Top Financial KPIs */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card className="p-4">
          <p className="text-xs text-[var(--muted-foreground)]">Revenue</p>
          <p className="mt-1 tabular-nums text-xl font-semibold text-[var(--foreground)]">
            {formatUsdCompact(listing.annualRevenueUsd)}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-[var(--muted-foreground)]">Net profit</p>
          <p className="mt-1 tabular-nums text-xl font-semibold text-[var(--foreground)]">
            {formatUsdCompact(listing.netProfitUsd)}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-[var(--muted-foreground)]">Annual volume</p>
          <p className="mt-1 tabular-nums text-xl font-semibold text-[var(--foreground)]">
            {listing.annualTxVolumeUsd ? formatUsdCompact(listing.annualTxVolumeUsd) : "Disclosed post-NDA"}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-[var(--muted-foreground)]">Merchants</p>
          <p className="mt-1 tabular-nums text-xl font-semibold text-[var(--foreground)]">
            {business.activeMerchantsCount
              ? formatNumberCompact(business.activeMerchantsCount)
              : "N/A"}
          </p>
        </Card>
      </div>

      {/* Historical Financial Chart (only rendered when audited/stored historical records exist) */}
      {financialRecords.length > 0 ? (
        <Card className="mt-6 p-5 sm:p-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                Historical financial performance (USD)
              </h2>
              <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                Reported currency: {business.reportingCurrency} · Converted to USD for comparison
              </p>
            </div>
            <Badge variant="neutral">Audited / Seller-reported series</Badge>
          </div>
          <FinancialPerformanceChart data={financialRecords} />
        </Card>
      ) : null}

      {/* Licence & Regulatory + Deal Snapshot */}
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <Card className="p-5 sm:p-6">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
            Licence and regulatory
          </h2>
          {primaryLicence ? (
            <dl className="mt-4 divide-y divide-[var(--border)] text-sm">
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-[var(--muted-foreground)]">Regulator</dt>
                <dd className="text-right font-medium">{primaryLicence.regulatorName}</dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-[var(--muted-foreground)]">Licence type</dt>
                <dd className="text-right font-medium">{primaryLicence.licenceType}</dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-[var(--muted-foreground)]">Licence ref.</dt>
                <dd className="text-right font-mono text-xs font-medium">
                  {primaryLicence.isReferenceHidden ? (
                    <span className="inline-flex items-center gap-1 text-[var(--muted-foreground)]">
                      <Lock className="h-3 w-3" />
                      Hidden until NDA
                    </span>
                  ) : (
                    primaryLicence.licenceReference
                  )}
                </dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-[var(--muted-foreground)]">Status</dt>
                <dd className="text-right font-medium">{primaryLicence.regulatoryStanding}</dd>
              </div>
              <div className="flex justify-between gap-4 py-2.5">
                <dt className="text-[var(--muted-foreground)]">Change of control</dt>
                <dd className="text-right font-medium">{primaryLicence.changeOfControlReq}</dd>
              </div>
            </dl>
          ) : null}
        </Card>

        <Card className="p-5 sm:p-6">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
            Deal snapshot
          </h2>
          <dl className="mt-4 divide-y divide-[var(--border)] text-sm">
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-[var(--muted-foreground)]">Asking range</dt>
              <dd className="tabular-nums text-right font-semibold">
                {formatAskingRange(listing.askingPriceMinUsd, listing.askingPriceMaxUsd)}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-[var(--muted-foreground)]">Implied multiple</dt>
              <dd className="tabular-nums text-right font-medium">
                {listing.impliedMultipleLabel}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-[var(--muted-foreground)]">Stake offered</dt>
              <dd className="tabular-nums text-right font-medium">
                {listing.stakeOfferedPercent}%
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-[var(--muted-foreground)]">Preferred structure</dt>
              <dd className="text-right font-medium">
                {listing.preferredDealStructure.replaceAll("_", " ")}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="text-[var(--muted-foreground)]">Established</dt>
              <dd className="tabular-nums text-right font-medium">{business.yearEstablished}</dd>
            </div>
          </dl>
        </Card>
      </div>

      {/* Highlights & Watch-outs */}
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <Card className="p-5 sm:p-6">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
            Highlights
          </h2>
          <ul className="mt-3 space-y-2.5 text-sm">
            {highlights.map((h) => (
              <li key={h.id} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--primary)]" />
                <span>{h.title}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-5 sm:p-6">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
            Watch-outs & disclosed risks
          </h2>
          {risks.length === 0 ? (
            <p className="mt-3 text-xs text-[var(--muted-foreground)]">
              No specific material watch-outs disclosed yet. Buyers should verify concentrations
              and liabilities inside the data room.
            </p>
          ) : (
            <ul className="mt-3 space-y-2.5 text-sm">
              {risks.map((r) => (
                <li key={r.id} className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-pending-text)]" />
                  <span>{r.title}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* Data Room Checklist */}
      {dataRoom ? (
        <div className="mt-6">
          <DataRoomDocumentList
            documents={dataRoom.documents}
            hasConfidentialAccess={viewerAccess.hasConfidentialAccess}
            readinessPct={listing.dataRoomReadinessPct}
          />
        </div>
      ) : null}

      {/* Actions & Non-Binding Offer Form */}
      <div className="mt-6">
        <BusinessAcquisitionActions
          listingId={listing.id}
          slug={business.slug}
          businessName={business.name}
          countryName={business.country.name}
          categoryName={business.category.name}
          isAuthenticated={viewerAccess.isAuthenticated}
          isOwner={viewerAccess.isOwner}
          isSaved={viewerAccess.isSaved}
          ndaStatus={viewerAccess.ndaStatus}
          ndaRequestId={viewerAccess.ndaRequestId}
          hasConfidentialAccess={viewerAccess.hasConfidentialAccess}
        />
      </div>
    </div>
  );
}
