import { requireAuth } from "@/modules/auth/session";
import { prisma } from "@/lib/db";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { getAdminNavItems } from "../layout-data";
import { Badge, Card } from "@/components/ui/primitives";
import { JobStatusControls } from "@/components/dashboards/professional-clients";

export const dynamic = "force-dynamic";

export default async function AdminJobsPage() {
  await requireAuth(["ADMIN"]);
  const [navItems, jobs] = await Promise.all([
    getAdminNavItems(),
    prisma.job.findMany({
      include: {
        postedBy: { select: { email: true } },
        _count: { select: { applications: true } },
      },
      orderBy: { postedAt: "desc" },
    }),
  ]);

  return (
    <DashboardShell
      title="Job Moderation"
      subtitle="Monitor employer vacancies and remove unauthorized or fraudulent postings."
      roleLabel="Administrator"
      navItems={navItems}
    >
      <div className="space-y-3">
        {jobs.map((j) => (
          <Card key={j.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold">{j.title}</span>
                <Badge variant={j.status === "OPEN" ? "verified" : "neutral"}>{j.status}</Badge>
              </div>
              <p className="text-xs text-[var(--muted-foreground)]">
                {j.companyName} · {j.locationLabel} · Posted by {j.postedBy.email} ·{" "}
                {j._count.applications} applicants
              </p>
            </div>
            <JobStatusControls jobId={j.id} currentStatus={j.status} />
          </Card>
        ))}
      </div>
    </DashboardShell>
  );
}
