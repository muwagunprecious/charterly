"use client";

import Link from "next/link";
import { Bookmark, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useDemoStore } from "@/components/providers/demo-store-provider";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { DemoRoleGate } from "@/components/dashboards/demo-gate";
import { getBuyerNav } from "../page";
import { Badge, Button, Card, EmptyState, VerificationBadge } from "@/components/ui/primitives";
import { formatAskingRange, formatUsdCompact } from "@/lib/utils";

export default function BuyerShortlistPage() {
  const { businesses, shortlistIds, toggleShortlist, notifications } = useDemoStore();
  const saved = businesses.filter((b) => shortlistIds.includes(b.listingId));
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <DemoRoleGate requiredRole="BUYER" demoEmail="buyer@kestrelcapital.africa" label="Buyer / Investor">
      <DashboardShell
        title="My Shortlist"
        subtitle="Saved licensed financial businesses under active evaluation."
        roleLabel="Buyer / Investor"
        navItems={getBuyerNav(unread)}
      >
        {saved.length === 0 ? (
          <EmptyState
            icon={Bookmark}
            title="Your shortlist is empty"
            description="Save acquisition opportunities from the marketplace to track them here."
            action={
              <Link href="/businesses">
                <Button>Explore businesses</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {saved.map((b) => (
              <Card key={b.id} className="p-5">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="outline">{b.countryName}</Badge>
                  <VerificationBadge status={b.verificationStatus} />
                </div>
                <Link
                  href={`/businesses/${b.slug}`}
                  className="mt-3 block text-lg font-semibold hover:text-[var(--primary)]"
                >
                  {b.name}
                </Link>
                <p className="text-xs text-[var(--muted-foreground)]">
                  {b.categoryName} · {b.regulatorName}
                </p>

                <div className="mt-4 grid grid-cols-3 gap-2 border-y border-[var(--border)] py-3 text-xs">
                  <div>
                    <span className="text-[var(--muted-foreground)]">Revenue</span>
                    <p className="tabular-nums font-semibold">{formatUsdCompact(b.annualRevenueUsd)}</p>
                  </div>
                  <div>
                    <span className="text-[var(--muted-foreground)]">Profit</span>
                    <p className="tabular-nums font-semibold">{formatUsdCompact(b.netProfitUsd)}</p>
                  </div>
                  <div>
                    <span className="text-[var(--muted-foreground)]">Asking</span>
                    <p className="tabular-nums font-semibold">
                      {formatAskingRange(b.askingPriceMinUsd, b.askingPriceMaxUsd)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      toggleShortlist(b.listingId);
                      toast.info("Removed from shortlist");
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </Button>
                  <Link href={`/businesses/${b.slug}`}>
                    <Button variant="outline" size="sm">
                      View profile
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </DashboardShell>
    </DemoRoleGate>
  );
}
