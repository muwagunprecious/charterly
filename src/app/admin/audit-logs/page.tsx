import { Download, ShieldCheck } from "lucide-react";
import { requireAuth } from "@/modules/auth/session";
import { prisma } from "@/lib/db";
import { verifyAuditLogChain } from "@/modules/audit/audit.service";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { getAdminNavItems } from "../layout-data";
import { Badge, Button, Card } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export default async function AdminAuditLogsPage() {
  await requireAuth(["ADMIN"]);
  const [navItems, logs, chainStatus] = await Promise.all([
    getAdminNavItems(),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 150,
      include: { actor: { select: { email: true, fullName: true } } },
    }),
    verifyAuditLogChain(250),
  ]);

  return (
    <DashboardShell
      title="Tamper-Evident Audit Logs"
      subtitle="Cryptographically hash-chained record of all authentication, verification, NDA, and offer actions."
      roleLabel="Administrator"
      navItems={navItems}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-[var(--primary)]" />
          <Badge variant={chainStatus.intact ? "verified" : "rejected"}>
            {chainStatus.intact
              ? `Hash chain intact (${chainStatus.checked} entries verified)`
              : "Hash chain mismatch detected"}
          </Badge>
        </div>

        <a href="/api/admin/reports?type=audit&format=csv">
          <Button variant="secondary" size="sm">
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </Button>
        </a>
      </div>

      <Card className="overflow-x-auto">
        <table className="w-full min-w-[700px] text-left text-xs">
          <thead className="border-b border-[var(--border)] bg-[var(--surface)] text-[var(--muted-foreground)]">
            <tr>
              <th className="p-3">Timestamp</th>
              <th className="p-3">Actor</th>
              <th className="p-3">Action</th>
              <th className="p-3">Target</th>
              <th className="p-3">Entry Digest</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {logs.map((l) => (
              <tr key={l.id}>
                <td className="p-3 whitespace-nowrap text-[var(--muted-foreground)]">
                  {l.createdAt.toLocaleString()}
                </td>
                <td className="p-3">
                  {l.actor?.email ?? "SYSTEM"} {l.actorRole ? `(${l.actorRole})` : ""}
                </td>
                <td className="p-3 font-mono font-medium">{l.action}</td>
                <td className="p-3">
                  {l.targetType} {l.targetId ? `· ${l.targetId.slice(0, 8)}…` : ""}
                </td>
                <td className="p-3 font-mono text-[11px] text-[var(--muted-foreground)]">
                  {l.entryHash.slice(0, 16)}…
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </DashboardShell>
  );
}
