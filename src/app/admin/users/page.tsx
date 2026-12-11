import { requireAuth } from "@/modules/auth/session";
import { prisma } from "@/lib/db";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { getAdminNavItems } from "../layout-data";
import { Badge, Card } from "@/components/ui/primitives";
import { AdminUserControls } from "@/components/dashboards/admin-clients";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  await requireAuth(["ADMIN"]);
  const [navItems, users] = await Promise.all([
    getAdminNavItems(),
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        buyerProfile: true,
        sellerProfile: true,
        professionalProfile: true,
      },
      take: 100,
    }),
  ]);

  return (
    <DashboardShell
      title="User Management & KYC/KYB"
      subtitle="Verify buyer/seller onboarding profiles, review account status, and suspend compromised accounts."
      roleLabel="Administrator"
      navItems={navItems}
    >
      <div className="space-y-3">
        {users.map((u) => {
          const kycStatus =
            u.buyerProfile?.kycStatus ??
            u.sellerProfile?.kybStatus ??
            u.professionalProfile?.employerStatus ??
            "N/A";
          return (
            <Card key={u.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">{u.fullName}</span>
                  <Badge variant="sage">{u.role}</Badge>
                  <Badge variant={u.status === "SUSPENDED" ? "rejected" : "verified"}>
                    {u.status}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                  {u.email} · KYC/KYB: <strong>{kycStatus}</strong> · Joined{" "}
                  {u.createdAt.toLocaleDateString()}
                </p>
              </div>
              <AdminUserControls userId={u.id} currentStatus={u.status} />
            </Card>
          );
        })}
      </div>
    </DashboardShell>
  );
}
