import { requireAuth } from "@/modules/auth/session";
import { prisma } from "@/lib/db";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { getSellerNavItems } from "../layout-data";
import { Badge, Card } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export default async function SellerAnalyticsPage() {
  const user = await requireAuth(["SELLER", "ADMIN"]);
  const [navItems, businesses] = await Promise.all([
    getSellerNavItems(user.id),
    prisma.business.findMany({
      where: { ownerId: user.id, deletedAt: null },
      include: {
        listing: {
          include: {
            _count: {
              select: {
                savedBy: true,
                ndaRequests: true,
                offers: true,
              },
            },
          },
        },
        dataRoom: {
          include: { _count: { select: { accessLogs: true } } },
        },
      },
    }),
  ]);

  return (
    <DashboardShell
      title="Listing Performance & Funnel Analytics"
      subtitle="Track buyer shortlists, NDA conversions, data room downloads, and indicative offers."
      roleLabel="Seller / Institution"
      navItems={navItems}
    >
      <div className="space-y-4">
        {businesses.map((b) => (
          <Card key={b.id} className="p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">{b.name}</h2>
              <Badge variant="sage">
                Data room {b.listing?.dataRoomReadinessPct ?? 0}% ready
              </Badge>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4 text-xs">
              <div className="rounded-lg bg-[var(--surface)] p-3">
                <span className="text-[var(--muted-foreground)]">Buyer shortlists</span>
                <p className="mt-1 tabular-nums text-xl font-semibold">
                  {b.listing?._count.savedBy ?? 0}
                </p>
              </div>
              <div className="rounded-lg bg-[var(--surface)] p-3">
                <span className="text-[var(--muted-foreground)]">NDA requests</span>
                <p className="mt-1 tabular-nums text-xl font-semibold">
                  {b.listing?._count.ndaRequests ?? 0}
                </p>
              </div>
              <div className="rounded-lg bg-[var(--surface)] p-3">
                <span className="text-[var(--muted-foreground)]">Indicative offers</span>
                <p className="mt-1 tabular-nums text-xl font-semibold">
                  {b.listing?._count.offers ?? 0}
                </p>
              </div>
              <div className="rounded-lg bg-[var(--surface)] p-3">
                <span className="text-[var(--muted-foreground)]">Data room events</span>
                <p className="mt-1 tabular-nums text-xl font-semibold">
                  {b.dataRoom?._count.accessLogs ?? 0}
                </p>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </DashboardShell>
  );
}
