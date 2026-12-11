import { prisma } from "@/lib/db";
import type { DashboardNavItem } from "@/components/layout/dashboard-shell";

export async function getBuyerNavItems(userId: string): Promise<DashboardNavItem[]> {
  const unreadCount = await prisma.notification.count({
    where: { userId, readAt: null },
  });

  return [
    { href: "/dashboard/buyer", label: "Overview", icon: "overview" },
    { href: "/dashboard/buyer/shortlist", label: "My shortlist", icon: "shortlist" },
    { href: "/dashboard/buyer/comparisons", label: "My comparisons", icon: "comparisons" },
    { href: "/dashboard/buyer/ndas", label: "NDA management", icon: "ndas" },
    { href: "/dashboard/buyer/offers", label: "My offers", icon: "offers" },
    {
      href: "/dashboard/buyer/notifications",
      label: "Notifications",
      icon: "notifications",
      badge: unreadCount,
    },
  ];
}
