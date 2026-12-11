import { FolderLock } from "lucide-react";
import { requireAuth } from "@/modules/auth/session";
import { prisma } from "@/lib/db";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { getSellerNavItems } from "../layout-data";
import { Badge, Card, EmptyState } from "@/components/ui/primitives";
import {
  DataRoomUploadClient,
  SellerDocumentDownloadBtn,
} from "@/components/dashboards/seller-clients";

export const dynamic = "force-dynamic";

export default async function SellerDataRoomsPage() {
  const user = await requireAuth(["SELLER", "ADMIN"]);
  const [navItems, businesses] = await Promise.all([
    getSellerNavItems(user.id),
    prisma.business.findMany({
      where: { ownerId: user.id, deletedAt: null },
      include: {
        dataRoom: {
          include: {
            documents: { where: { deletedAt: null }, orderBy: [{ category: "asc" }, { createdAt: "desc" }] },
            accessList: {
              include: { user: { select: { fullName: true, email: true } } },
            },
            accessLogs: {
              include: {
                user: { select: { fullName: true } },
                document: { select: { title: true } },
              },
              orderBy: { createdAt: "desc" },
              take: 10,
            },
          },
        },
      },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <DashboardShell
      title="Secure Data Rooms"
      subtitle="Upload encrypted diligence documents, track completeness, and monitor buyer downloads."
      roleLabel="Seller / Institution"
      navItems={navItems}
    >
      {businesses.length === 0 ? (
        <EmptyState
          icon={FolderLock}
          title="No business data rooms yet"
          description="Create a business listing first to initialize its private encrypted data room."
        />
      ) : (
        <div className="space-y-6">
          <DataRoomUploadClient
            businesses={businesses.map((b) => ({ id: b.id, name: b.name }))}
          />

          {businesses.map((b) => (
            <Card key={b.id} className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-3">
                <div>
                  <h3 className="text-base font-semibold">{b.name}</h3>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    Authorized buyers: {b.dataRoom?.accessList.filter((a) => !a.revokedAt).length ?? 0}
                  </p>
                </div>
                <Badge variant="sage">
                  {b.dataRoom?.readinessPct ?? 0}% complete
                </Badge>
              </div>

              <div className="mt-4 space-y-2">
                {b.dataRoom?.documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border)] px-3 py-2 text-xs"
                  >
                    <div>
                      <p className="font-medium text-[var(--foreground)]">
                        {doc.title}{" "}
                        <span className="text-[var(--muted-foreground)]">· v{doc.version}</span>
                      </p>
                      <p className="text-[11px] text-[var(--muted-foreground)]">
                        {doc.category.replaceAll("_", " ")} ·{" "}
                        {doc.fileName ? `${doc.fileName} (${Math.round((doc.fileSizeBytes ?? 0) / 1024)} KB)` : "Checklist placeholder"}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={doc.isAvailable ? "verified" : "neutral"}>
                        {doc.isAvailable ? "Available" : "Pending"}
                      </Badge>
                      {doc.storageKey ? <SellerDocumentDownloadBtn docId={doc.id} /> : null}
                    </div>
                  </div>
                ))}
              </div>

              {b.dataRoom && b.dataRoom.accessLogs.length > 0 ? (
                <div className="mt-4 rounded-lg bg-[var(--surface)] p-3 text-xs">
                  <p className="font-semibold text-[var(--muted-foreground)]">Recent access logs</p>
                  <div className="mt-2 space-y-1">
                    {b.dataRoom.accessLogs.map((log) => (
                      <div key={log.id} className="flex justify-between">
                        <span>
                          {log.user.fullName} — {log.action} {log.document?.title ?? ""}
                        </span>
                        <span className="text-[var(--muted-foreground)]">
                          {log.createdAt.toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
