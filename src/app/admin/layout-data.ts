import { prisma } from "@/lib/db";
import type { DashboardNavItem } from "@/components/layout/dashboard-shell";

export async function getAdminNavItems(): Promise<DashboardNavItem[]> {
  const [pendingVerifications, openReports] = await Promise.all([
    prisma.businessListing.count({
      where: { verificationStatus: { in: ["PENDING_VERIFICATION", "INFO_REQUESTED"] } },
    }),
    prisma.report.count({ where: { status: "OPEN" } }),
  ]);

  return [
    { href: "/admin", label: "Overview", icon: "overview" },
    { href: "/admin/verifications", label: "Verifications", icon: "verifications", badge: pendingVerifications },
    { href: "/admin/businesses", label: "Marketplace", icon: "listings", badge: openReports },
    { href: "/admin/users", label: "Users & KYC", icon: "users" },
    { href: "/admin/documents", label: "Data room docs", icon: "documents" },
    { href: "/admin/ndas", label: "NDA monitor", icon: "ndas" },
    { href: "/admin/offers", label: "Deal offers", icon: "offers" },
    { href: "/admin/jobs", label: "Job moderation", icon: "jobs" },
    { href: "/admin/countries", label: "Countries", icon: "countries" },
    { href: "/admin/regulators", label: "Regulators", icon: "reports" },
    { href: "/admin/audit-logs", label: "Audit logs", icon: "audit" },
    { href: "/admin/settings", label: "Settings", icon: "settings" },
  ];
}
