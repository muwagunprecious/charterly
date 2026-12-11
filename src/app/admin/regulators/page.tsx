import { requireAuth } from "@/modules/auth/session";
import { prisma } from "@/lib/db";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { getAdminNavItems } from "../layout-data";
import { Badge, Card } from "@/components/ui/primitives";
import { AdminAddRegulatorForm } from "@/components/dashboards/admin-clients";

export const dynamic = "force-dynamic";

export default async function AdminRegulatorsPage() {
  await requireAuth(["ADMIN"]);
  const [navItems, regulators, countries] = await Promise.all([
    getAdminNavItems(),
    prisma.regulator.findMany({
      include: { country: true, _count: { select: { licences: true } } },
      orderBy: { name: "asc" },
    }),
    prisma.country.findMany({
      where: { isSupported: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  return (
    <DashboardShell
      title="Financial Regulatory Authorities"
      subtitle="Manage central banks and licensing regulators across African markets."
      roleLabel="Administrator"
      navItems={navItems}
    >
      <div className="space-y-6">
        <AdminAddRegulatorForm countries={countries} />
        <div className="space-y-3">
          {regulators.map((r) => (
            <Card key={r.id} className="p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{r.name}</span>
                  <Badge variant="sage">{r.shortName}</Badge>
                  <Badge variant="outline">{r.country.name}</Badge>
                </div>
                <span className="text-xs text-[var(--muted-foreground)]">
                  {r._count.licences} active licences tracked
                </span>
              </div>
              <p className="mt-1.5 text-xs text-[var(--muted-foreground)]">
                {r.changeOfControlRules}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
