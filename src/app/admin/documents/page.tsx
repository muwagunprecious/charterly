import { requireAuth } from "@/modules/auth/session";
import { prisma } from "@/lib/db";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { getAdminNavItems } from "../layout-data";
import { Badge, Card } from "@/components/ui/primitives";
import { SellerDocumentDownloadBtn } from "@/components/dashboards/seller-clients";

export const dynamic = "force-dynamic";

export default async function AdminDocumentsPage() {
  await requireAuth(["ADMIN"]);
  const [navItems, docs, logs] = await Promise.all([
    getAdminNavItems(),
    prisma.dataRoomDocument.findMany({
      where: { deletedAt: null },
      include: { dataRoom: { include: { business: true } } },
      orderBy: { createdAt: "desc" },
      take: 60,
    }),
    prisma.dataRoomAccessLog.findMany({
      include: { user: { select: { email: true } }, document: { select: { title: true } } },
      orderBy: { createdAt: "desc" },
      take: 25,
    }),
  ]);

  return (
    <DashboardShell
      title="Data Room Documents & Access Logs"
      subtitle="Monitor encrypted private documents, SHA-256 checksums, and download attempts."
      roleLabel="Administrator"
      navItems={navItems}
    >
      <div className="space-y-3">
        {docs.map((d) => (
          <Card key={d.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-xs">
            <div>
              <p className="font-semibold text-sm">
                {d.dataRoom.business.name} — {d.title}
              </p>
              <p className="text-[var(--muted-foreground)]">
                {d.category.replaceAll("_", " ")} · v{d.version} · {d.storageProvider}
                {d.sha256Hash ? ` · SHA256 ${d.sha256Hash.slice(0, 12)}…` : ""}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={d.isAvailable ? "verified" : "neutral"}>
                {d.isAvailable ? "Available" : "Pending"}
              </Badge>
              {d.storageKey ? <SellerDocumentDownloadBtn docId={d.id} /> : null}
            </div>
          </Card>
        ))}
      </div>

      <Card className="mt-6 p-5">
        <h2 className="text-sm font-semibold">Recent data room download & denied-access events</h2>
        <div className="mt-3 space-y-2 text-xs">
          {logs.length === 0 ? (
            <p className="text-[var(--muted-foreground)]">No access events recorded yet.</p>
          ) : (
            logs.map((l) => (
              <div key={l.id} className="flex justify-between border-b border-[var(--border)] py-1.5 last:border-0">
                <span>
                  <strong>{l.user.email}</strong> — {l.action} ({l.document?.title ?? "Room"})
                </span>
                <span className="text-[var(--muted-foreground)]">{l.createdAt.toLocaleString()}</span>
              </div>
            ))
          )}
        </div>
      </Card>
    </DashboardShell>
  );
}
