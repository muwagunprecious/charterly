import { requireAuth } from "@/modules/auth/session";
import { prisma } from "@/lib/db";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { getAdminNavItems } from "../layout-data";
import { Badge, Card } from "@/components/ui/primitives";
import { AdminAddCountryForm } from "@/components/dashboards/admin-clients";

export const dynamic = "force-dynamic";

export default async function AdminCountriesPage() {
  await requireAuth(["ADMIN"]);
  const [navItems, countries] = await Promise.all([
    getAdminNavItems(),
    prisma.country.findMany({
      include: { _count: { select: { businesses: true, regulators: true } } },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <DashboardShell
      title="Supported African Countries"
      subtitle="Configure country-specific change-of-control frameworks and statutory review timelines."
      roleLabel="Administrator"
      navItems={navItems}
    >
      <div className="space-y-6">
        <AdminAddCountryForm />
        <div className="space-y-3">
          {countries.map((c) => (
            <Card key={c.id} className="p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{c.name}</span>
                  <Badge variant="outline">{c.code}</Badge>
                  <Badge variant="neutral">{c.currencyCode}</Badge>
                </div>
                <span className="text-xs text-[var(--primary)]">
                  {c._count.businesses} listings · {c._count.regulators} regulators
                </span>
              </div>
              <p className="mt-1.5 text-xs text-[var(--muted-foreground)]">
                Framework: {c.changeOfControlFramework} · Window: {c.typicalApprovalWindowMonths}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
