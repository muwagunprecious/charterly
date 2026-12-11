import { requireAuth } from "@/modules/auth/session";
import { prisma } from "@/lib/db";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { getSellerNavItems } from "../../layout-data";
import { SellerListingWizard } from "@/components/dashboards/seller-wizard";

export const dynamic = "force-dynamic";

export default async function NewListingWizardPage() {
  const user = await requireAuth(["SELLER", "ADMIN"]);
  const [navItems, countries, categories, regulators] = await Promise.all([
    getSellerNavItems(user.id),
    prisma.country.findMany({
      where: { isSupported: true },
      orderBy: { name: "asc" },
      select: { id: true, code: true, name: true, currencyCode: true },
    }),
    prisma.businessCategory.findMany({
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true },
    }),
    prisma.regulator.findMany({
      orderBy: { name: "asc" },
      select: { id: true, countryId: true, name: true, shortName: true },
    }),
  ]);

  return (
    <DashboardShell
      title="List Your Licensed Business"
      subtitle="Tell qualified buyers what licence you hold and what transaction structure you seek. New submissions undergo Charterly compliance verification before receiving a Verified badge."
      roleLabel="Seller Onboarding"
      navItems={navItems}
    >
      <SellerListingWizard
        countries={countries}
        categories={categories}
        regulators={regulators}
      />
    </DashboardShell>
  );
}
