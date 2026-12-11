"use client";

import Link from "next/link";
import { Ban, Star } from "lucide-react";
import { toast } from "sonner";
import { useDemoStore } from "@/components/providers/demo-store-provider";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { DemoRoleGate } from "@/components/dashboards/demo-gate";
import { getAdminNav } from "../page";
import { Badge, Button, Card, VerificationBadge } from "@/components/ui/primitives";
import { formatAskingRange } from "@/lib/utils";

export default function AdminBusinessesPage() {
  const { businesses, toggleFeatured, toggleListingPause } = useDemoStore();
  const pending = businesses.filter((b) => b.verificationStatus === "PENDING_VERIFICATION").length;

  return (
    <DemoRoleGate requiredRole="ADMIN" demoEmail="admin@charterly.africa" label="Administrator">
      <DashboardShell
        title="Marketplace Moderation"
        subtitle="Feature high-readiness listings or pause marketplace visibility."
        roleLabel="Administrator"
        navItems={getAdminNav(pending)}
      >
        <div className="space-y-3">
          {businesses.map((b) => (
            <Card key={b.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Link href={`/businesses/${b.slug}`} className="font-semibold hover:text-[var(--primary)]">
                    {b.name}
                  </Link>
                  <Badge variant="outline">{b.countryName}</Badge>
                  <Badge variant="neutral">{b.listingStatus}</Badge>
                  {b.featured ? <Badge variant="sage">Featured</Badge> : null}
                </div>
                <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                  {b.categoryName} · {formatAskingRange(b.askingPriceMinUsd, b.askingPriceMaxUsd)} · Data room{" "}
                  {b.dataRoomReadinessPct}%
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <VerificationBadge status={b.verificationStatus} />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    toggleFeatured(b.id);
                    toast.success("Featured status updated");
                  }}
                >
                  <Star className={`h-3.5 w-3.5 ${b.featured ? "fill-current" : ""}`} />
                  {b.featured ? "Unfeature" : "Feature"}
                </Button>
                <Button
                  variant={b.listingStatus === "ACTIVE" ? "danger" : "secondary"}
                  size="sm"
                  onClick={() => {
                    toggleListingPause(b.id);
                    toast.success("Listing status updated");
                  }}
                >
                  <Ban className="h-3.5 w-3.5" />
                  {b.listingStatus === "ACTIVE" ? "Pause" : "Activate"}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </DashboardShell>
    </DemoRoleGate>
  );
}
