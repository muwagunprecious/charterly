import { prisma } from "@/lib/db";
import type { DashboardNavItem } from "@/components/layout/dashboard-shell";

export async function getSellerNavItems(userId: string): Promise<DashboardNavItem[]> {
  const [pendingNdas, activeOffers] = await Promise.all([
    prisma.ndaRequest.count({
      where: {
        listing: { business: { ownerId: userId } },
        status: "PENDING_SELLER_REVIEW",
      },
    }),
    prisma.offer.count({
      where: {
        listing: { business: { ownerId: userId } },
        status: { in: ["SUBMITTED", "UNDER_REVIEW", "CLARIFICATION_REQUESTED"] },
      },
    }),
  ]);

  return [
    { href: "/dashboard/seller", label: "Overview", icon: "overview" },
    { href: "/dashboard/seller/listings", label: "My listings", icon: "listings" },
    { href: "/dashboard/seller/listings/new", label: "List a business", icon: "new" },
    { href: "/dashboard/seller/ndas", label: "NDA requests", icon: "ndas", badge: pendingNdas },
    { href: "/dashboard/seller/offers", label: "Offers", icon: "offers", badge: activeOffers },
    { href: "/dashboard/seller/data-rooms", label: "Data rooms", icon: "dataroom" },
    { href: "/dashboard/seller/analytics", label: "Analytics", icon: "analytics" },
  ];
}
