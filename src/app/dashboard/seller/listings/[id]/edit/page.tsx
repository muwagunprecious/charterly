"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import { useDemoStore } from "@/components/providers/demo-store-provider";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { DemoRoleGate } from "@/components/dashboards/demo-gate";
import { getSellerNav } from "../../../page";
import { Button, Card, VerificationBadge } from "@/components/ui/primitives";

export default function EditSellerListingPage() {
  const params = useParams<{ id: string }>();
  const { businesses, ndas, offers, toggleListingPause } = useDemoStore();
  const business = businesses.find((b) => b.id === params.id);
  const pendingNdas = ndas.filter((n) => n.status === "PENDING_SELLER_REVIEW").length;
  const openOffers = offers.filter((o) => o.status === "SUBMITTED").length;

  return (
    <DemoRoleGate requiredRole="SELLER" demoEmail="seller@zuripay.ke" label="Seller / Institution">
      <DashboardShell
        title={business ? `Manage ${business.name}` : "Listing not found"}
        subtitle="Control marketplace visibility and review verification status."
        roleLabel="Seller / Institution"
        navItems={getSellerNav(pendingNdas, openOffers)}
      >
        {business ? (
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <VerificationBadge status={business.verificationStatus} />
              <span className="text-xs text-[var(--muted-foreground)]">Status: {business.listingStatus}</span>
            </div>
            <p className="text-sm">{business.summary}</p>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  toggleListingPause(business.id);
                  toast.success("Listing visibility toggled");
                }}
              >
                {business.listingStatus === "ACTIVE" ? "Pause listing" : "Activate listing"}
              </Button>
              <Link href={`/businesses/${business.slug}`}>
                <Button variant="secondary">Preview public profile</Button>
              </Link>
            </div>
          </Card>
        ) : null}
      </DashboardShell>
    </DemoRoleGate>
  );
}
