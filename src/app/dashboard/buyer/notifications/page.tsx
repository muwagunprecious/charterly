import Link from "next/link";
import { Bell } from "lucide-react";
import { requireAuth } from "@/modules/auth/session";
import { prisma } from "@/lib/db";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { getBuyerNavItems } from "../layout-data";
import { Badge, Card, EmptyState } from "@/components/ui/primitives";
import { MarkNotificationsReadButton } from "@/components/dashboards/buyer-clients";

export const dynamic = "force-dynamic";

export default async function BuyerNotificationsPage() {
  const user = await requireAuth(["BUYER", "ADMIN"]);
  const [navItems, notifications] = await Promise.all([
    getBuyerNavItems(user.id),
    prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
  ]);

  return (
    <DashboardShell
      title="Notifications"
      subtitle="Updates from sellers, NDA approvals, data room events, and administrators."
      roleLabel="Buyer / Investor"
      navItems={navItems}
    >
      <div className="mb-4 flex justify-end">
        <MarkNotificationsReadButton />
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No notifications yet"
          description="You will receive real-time alerts here when sellers respond to your NDA requests or indicative offers."
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <Card key={n.id} className="flex items-start justify-between gap-4 p-4">
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant={n.readAt ? "neutral" : "sage"}>{n.type}</Badge>
                  <span className="text-xs text-[var(--muted-foreground)]">
                    {n.createdAt.toLocaleString()}
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-semibold">{n.title}</p>
                <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">{n.message}</p>
              </div>
              {n.actionUrl ? (
                <Link href={n.actionUrl} className="shrink-0 text-xs font-medium text-[var(--primary)] hover:underline">
                  Open →
                </Link>
              ) : null}
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
