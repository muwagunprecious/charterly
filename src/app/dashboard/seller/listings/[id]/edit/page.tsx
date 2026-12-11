import { notFound } from "next/navigation";
import { requireAuth } from "@/modules/auth/session";
import { prisma, decimalToNumber } from "@/lib/db";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { getSellerNavItems } from "../../../layout-data";
import { SellerListingEditForm } from "@/components/dashboards/seller-clients";
import { VerificationBadge } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export default async function EditSellerListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireAuth(["SELLER", "ADMIN"]);
  const { id } = await params;

  const [navItems, business] = await Promise.all([
    getSellerNavItems(user.id),
    prisma.business.findUnique({
      where: { id },
      include: { listing: true },
    }),
  ]);

  if (!business || !business.listing) notFound();
  if (business.ownerId !== user.id && user.role !== "ADMIN") {
    notFound();
  }

  return (
    <DashboardShell
      title={`Edit ${business.name}`}
      subtitle="Update valuation ranges, financial figures, or pause marketplace visibility."
      roleLabel="Seller / Institution"
      navItems={navItems}
    >
      <div className="mb-4 flex items-center gap-3">
        <VerificationBadge status={business.listing.verificationStatus} />
        {business.listing.verificationSummary ? (
          <span className="text-xs text-[var(--muted-foreground)]">
            {business.listing.verificationSummary}
          </span>
        ) : null}
      </div>

      <SellerListingEditForm
        slug={business.slug}
        initialSummary={business.summary}
        initialDescription={business.description}
        initialMinM={decimalToNumber(business.listing.askingPriceMinUsd) / 1_000_000}
        initialMaxM={decimalToNumber(business.listing.askingPriceMaxUsd) / 1_000_000}
        initialRevM={decimalToNumber(business.listing.annualRevenueUsd) / 1_000_000}
        initialProfitM={decimalToNumber(business.listing.netProfitUsd) / 1_000_000}
        initialStatus={business.listing.status}
      />
    </DashboardShell>
  );
}
