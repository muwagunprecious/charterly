import { requireAuth } from "@/modules/auth/session";
import { prisma } from "@/lib/db";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { getAdminNavItems } from "../layout-data";
import { Badge, Card, VerificationBadge } from "@/components/ui/primitives";
import { AdminVerificationControls } from "@/components/dashboards/admin-clients";
import { SellerDocumentDownloadBtn } from "@/components/dashboards/seller-clients";

export const dynamic = "force-dynamic";

export default async function AdminVerificationsPage() {
  await requireAuth(["ADMIN"]);
  const [navItems, businesses] = await Promise.all([
    getAdminNavItems(),
    prisma.business.findMany({
      where: { deletedAt: null },
      include: {
        country: true,
        category: true,
        owner: { select: { fullName: true, email: true } },
        listing: true,
        licences: { include: { regulator: true } },
        dataRoom: { include: { documents: { where: { deletedAt: null } } } },
        verifications: { orderBy: { createdAt: "desc" }, take: 2 },
      },
      orderBy: [{ listing: { verificationStatus: "asc" } }, { createdAt: "desc" }],
    }),
  ]);

  return (
    <DashboardShell
      title="Business & Regulatory Verifications"
      subtitle="Audit seller-submitted licence references, corporate documents, and compliance checklists before verification."
      roleLabel="Administrator"
      navItems={navItems}
    >
      <div className="space-y-5">
        {businesses.map((b) => {
          const lic = b.licences[0];
          const uploadedDocs = b.dataRoom?.documents.filter((d) => d.storageKey) ?? [];
          return (
            <Card key={b.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-semibold">{b.name}</h2>
                    <Badge variant="outline">{b.country.name}</Badge>
                    {b.isDemonstrationData ? <Badge variant="neutral">Demo data</Badge> : null}
                  </div>
                  <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                    Legal entity: {b.legalName} · Owner: {b.owner.fullName} ({b.owner.email})
                  </p>
                </div>
                {b.listing ? <VerificationBadge status={b.listing.verificationStatus} /> : null}
              </div>

              {lic ? (
                <div className="mt-3 grid gap-2 rounded-lg bg-[var(--surface)] p-3 text-xs sm:grid-cols-3">
                  <div>
                    <span className="text-[var(--muted-foreground)]">Regulator:</span>{" "}
                    <strong>{lic.regulator.name}</strong>
                  </div>
                  <div>
                    <span className="text-[var(--muted-foreground)]">Licence ref (confidential):</span>{" "}
                    <span className="font-mono">{lic.licenceReference}</span>
                  </div>
                  <div>
                    <span className="text-[var(--muted-foreground)]">Standing:</span>{" "}
                    {lic.regulatoryStanding}
                  </div>
                </div>
              ) : null}

              {uploadedDocs.length > 0 ? (
                <div className="mt-3 space-y-1.5">
                  <p className="text-xs font-semibold text-[var(--muted-foreground)]">
                    Uploaded compliance files ({uploadedDocs.length})
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {uploadedDocs.map((doc) => (
                      <div key={doc.id} className="flex items-center gap-2 rounded border border-[var(--border)] px-2.5 py-1 text-xs">
                        <span>{doc.title}</span>
                        <SellerDocumentDownloadBtn docId={doc.id} />
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="mt-3 text-xs text-[var(--muted-foreground)]">
                  No binary files uploaded yet (checklist placeholders only).
                </p>
              )}

              <AdminVerificationControls businessId={b.id} businessName={b.name} />
            </Card>
          );
        })}
      </div>
    </DashboardShell>
  );
}
