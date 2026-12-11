import Link from "next/link";
import { FileSignature } from "lucide-react";
import { requireAuth } from "@/modules/auth/session";
import { prisma } from "@/lib/db";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { getBuyerNavItems } from "../layout-data";
import { Badge, Button, Card, EmptyState } from "@/components/ui/primitives";
import { ExecuteNdaClient } from "@/components/dashboards/buyer-clients";

export const dynamic = "force-dynamic";

export default async function BuyerNdasPage() {
  const user = await requireAuth(["BUYER", "ADMIN"]);
  const [navItems, ndas] = await Promise.all([
    getBuyerNavItems(user.id),
    prisma.ndaRequest.findMany({
      where: { buyerId: user.id },
      include: {
        listing: { include: { business: { include: { country: true, category: true } } } },
        documents: { orderBy: { createdAt: "desc" }, take: 1 },
        signatures: { orderBy: { signedAt: "desc" }, take: 1 },
      },
      orderBy: { updatedAt: "desc" },
    }),
  ]);

  return (
    <DashboardShell
      title="NDA & Data Room Access"
      subtitle="Track pending, seller-approved, executed, rejected, and expired confidentiality agreements."
      roleLabel="Buyer / Investor"
      navItems={navItems}
    >
      {ndas.length === 0 ? (
        <EmptyState
          icon={FileSignature}
          title="No NDA requests submitted"
          description="Request an NDA from any business profile to unlock confidential licence references and private data rooms."
          action={
            <Link href="/businesses">
              <Button>Browse listings</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {ndas.map((nda) => {
            const doc = nda.documents[0];
            const sig = nda.signatures[0];
            return (
              <Card key={nda.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/businesses/${nda.listing.business.slug}`}
                        className="text-base font-semibold hover:text-[var(--primary)]"
                      >
                        {nda.listing.business.name}
                      </Link>
                      <Badge variant="outline">{nda.listing.business.country.name}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                      Entity: {nda.buyerEntityName} · Requested {nda.createdAt.toLocaleDateString()}
                      {nda.expiresAt ? ` · Expires ${nda.expiresAt.toLocaleDateString()}` : ""}
                    </p>
                  </div>

                  <Badge
                    variant={
                      nda.status === "SIGNED_ACTIVE"
                        ? "verified"
                        : nda.status === "REJECTED" || nda.status === "REVOKED"
                          ? "rejected"
                          : "pending"
                    }
                  >
                    {nda.status.replaceAll("_", " ")}
                  </Badge>
                </div>

                {nda.sellerDecisionNotes ? (
                  <p className="mt-3 rounded-lg bg-[var(--surface)] p-3 text-xs text-[var(--muted-foreground)]">
                    Seller note: {nda.sellerDecisionNotes}
                  </p>
                ) : null}

                {sig ? (
                  <p className="mt-3 text-xs text-[var(--status-verified-text)]">
                    Executed electronically by {sig.signerFullName} ({sig.signerCapacity}) on{" "}
                    {sig.signedAt.toLocaleString()} · Digest {sig.documentHash.slice(0, 12)}…
                  </p>
                ) : null}

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  {nda.status === "APPROVED_AWAITING_SIGNATURE" && doc ? (
                    <ExecuteNdaClient
                      ndaRequestId={nda.id}
                      businessName={nda.listing.business.name}
                      documentTitle={doc.documentTitle}
                      bodyMarkdown={doc.bodyMarkdown}
                      defaultSignerName={user.fullName}
                    />
                  ) : null}

                  <Link href={`/businesses/${nda.listing.business.slug}`}>
                    <Button variant="outline" size="sm">
                      {nda.status === "SIGNED_ACTIVE" ? "Open Data Room" : "View Business"}
                    </Button>
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </DashboardShell>
  );
}
