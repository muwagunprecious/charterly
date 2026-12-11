"use client";

import Link from "next/link";
import { Scale } from "lucide-react";
import { useCompare } from "@/components/providers/compare-provider";
import { useDemoStore } from "@/components/providers/demo-store-provider";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { DemoRoleGate } from "@/components/dashboards/demo-gate";
import { getBuyerNav } from "../page";
import { Badge, Button, Card, EmptyState } from "@/components/ui/primitives";
import { formatAskingRange, formatUsdCompact } from "@/lib/utils";

export default function BuyerComparisonsPage() {
  const { items } = useCompare();
  const { businesses, notifications } = useDemoStore();
  const unread = notifications.filter((n) => !n.read).length;
  const matched = items
    .map((i) => businesses.find((b) => b.listingId === i.listingId))
    .filter((b): b is NonNullable<typeof b> => Boolean(b));

  return (
    <DemoRoleGate requiredRole="BUYER" demoEmail="buyer@kestrelcapital.africa" label="Buyer / Investor">
      <DashboardShell
        title="My Comparisons"
        subtitle="Active side-by-side acquisition comparison selections."
        roleLabel="Buyer / Investor"
        navItems={getBuyerNav(unread)}
      >
        {matched.length === 0 ? (
          <EmptyState
            icon={Scale}
            title="No businesses currently selected"
            description="Check Compare on up to three businesses in the marketplace to benchmark them."
            action={
              <Link href="/businesses">
                <Button>Explore marketplace</Button>
              </Link>
            }
          />
        ) : (
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">Active comparison ({matched.length}/3)</h2>
              <Link href="/compare">
                <Button size="sm">Open comparison table</Button>
              </Link>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {matched.map((b) => (
                <Link
                  key={b.id}
                  href={`/businesses/${b.slug}`}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3 text-xs hover:border-[var(--primary)]"
                >
                  <p className="font-semibold">{b.name}</p>
                  <p className="text-[var(--muted-foreground)]">{b.countryName} · {b.categoryName}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="tabular-nums font-medium">Rev {formatUsdCompact(b.annualRevenueUsd)}</span>
                    <Badge variant="sage">{formatAskingRange(b.askingPriceMinUsd, b.askingPriceMaxUsd)}</Badge>
                  </div>
                </Link>
              ))}
            </div>
          </Card>
        )}
      </DashboardShell>
    </DemoRoleGate>
  );
}
