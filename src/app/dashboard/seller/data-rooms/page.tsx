"use client";

import { toast } from "sonner";
import { Download } from "lucide-react";
import { useDemoStore } from "@/components/providers/demo-store-provider";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { DemoRoleGate } from "@/components/dashboards/demo-gate";
import { getSellerNav } from "../page";
import { Badge, Button, Card } from "@/components/ui/primitives";

export default function SellerDataRoomsPage() {
  const { currentUser, businesses, ndas, offers } = useDemoStore();
  const mine = businesses.filter(
    (b) => currentUser?.role === "ADMIN" || b.ownerId === (currentUser?.id ?? "user-seller-ke")
  );
  const pendingNdas = ndas.filter((n) => n.status === "PENDING_SELLER_REVIEW").length;
  const openOffers = offers.filter((o) => o.status === "SUBMITTED").length;

  return (
    <DemoRoleGate requiredRole="SELLER" demoEmail="seller@zuripay.ke" label="Seller / Institution">
      <DashboardShell
        title="Secure Data Rooms"
        subtitle="Inspect document readiness and authorized NDA access across your listed businesses."
        roleLabel="Seller / Institution"
        navItems={getSellerNav(pendingNdas, openOffers)}
      >
        <div className="space-y-5">
          {mine.map((b) => (
            <Card key={b.id} className="p-5">
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
                <h2 className="text-base font-semibold">{b.name}</h2>
                <Badge variant="sage">{b.dataRoomReadinessPct}% complete</Badge>
              </div>
              <div className="mt-4 space-y-2">
                {b.dataRoomDocs.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between rounded-lg border border-[var(--border)] px-3 py-2 text-xs"
                  >
                    <div>
                      <p className="font-medium">{doc.title} · v{doc.version}</p>
                      <p className="text-[11px] text-[var(--muted-foreground)]">
                        {doc.fileName ?? "Checklist placeholder"}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={doc.isAvailable ? "verified" : "neutral"}>
                        {doc.isAvailable ? "Available" : "Pending"}
                      </Badge>
                      {doc.isAvailable ? (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => toast.info(`Demo preview: ${doc.fileName}`)}
                        >
                          <Download className="h-3.5 w-3.5" />
                        </Button>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </DashboardShell>
    </DemoRoleGate>
  );
}
