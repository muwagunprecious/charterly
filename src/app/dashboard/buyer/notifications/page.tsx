"use client";

import Link from "next/link";
import { Bell, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { useDemoStore } from "@/components/providers/demo-store-provider";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { DemoRoleGate } from "@/components/dashboards/demo-gate";
import { getBuyerNav } from "../page";
import { Badge, Button, Card, EmptyState } from "@/components/ui/primitives";

export default function BuyerNotificationsPage() {
  const { notifications, markAllNotificationsRead } = useDemoStore();
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <DemoRoleGate requiredRole="BUYER" demoEmail="buyer@kestrelcapital.africa" label="Buyer / Investor">
      <DashboardShell
        title="Notifications"
        subtitle="Updates from sellers, NDA approvals, data room events, and administrators."
        roleLabel="Buyer / Investor"
        navItems={getBuyerNav(unread)}
      >
        <div className="mb-4 flex justify-end">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              markAllNotificationsRead();
              toast.success("All notifications marked read");
            }}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Mark all read
          </Button>
        </div>

        {notifications.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="No notifications yet"
            description="Alerts about NDA approvals and offer updates appear here."
          />
        ) : (
          <div className="space-y-3">
            {notifications.map((n) => (
              <Card key={n.id} className="flex items-start justify-between gap-4 p-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge variant={n.read ? "neutral" : "sage"}>{n.type}</Badge>
                    <span className="text-xs text-[var(--muted-foreground)]">{n.createdAt}</span>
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
    </DemoRoleGate>
  );
}
