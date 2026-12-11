import Link from "next/link";
import { requireAuth } from "@/modules/auth/session";
import { prisma } from "@/lib/db";
import { DashboardShell, type DashboardNavItem } from "@/components/layout/dashboard-shell";
import { Badge, Card } from "@/components/ui/primitives";
import {
  JobStatusControls,
  PostJobFormClient,
} from "@/components/dashboards/professional-clients";

export const dynamic = "force-dynamic";

const PRO_NAV: DashboardNavItem[] = [
  { href: "/dashboard/professional", label: "Overview", icon: "overview" },
  { href: "/dashboard/professional/jobs", label: "Manage jobs", icon: "jobs" },
  { href: "/dashboard/professional/applications", label: "Applications", icon: "users" },
];

export default async function ProfessionalJobsPage() {
  const user = await requireAuth(["PROFESSIONAL", "SELLER", "ADMIN"]);
  const jobs = await prisma.job.findMany({
    where: { postedById: user.id },
    include: { _count: { select: { applications: true } } },
    orderBy: { postedAt: "desc" },
  });

  return (
    <DashboardShell
      title="Manage Job Vacancies"
      subtitle="Publish licensed finance roles and control vacancy availability."
      roleLabel="Professional / Employer"
      navItems={PRO_NAV}
    >
      <div className="space-y-6">
        <PostJobFormClient />

        <div className="space-y-3">
          {jobs.map((j) => (
            <Card key={j.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <div className="flex items-center gap-2">
                  <Link href={`/jobs/${j.slug}`} className="font-semibold hover:text-[var(--primary)]">
                    {j.title}
                  </Link>
                  <Badge variant={j.status === "OPEN" ? "verified" : "neutral"}>{j.status}</Badge>
                </div>
                <p className="text-xs text-[var(--muted-foreground)]">
                  {j.companyName} · {j.locationLabel} · {j.salaryDisplay} · {j._count.applications} applicants
                </p>
              </div>
              <JobStatusControls jobId={j.id} currentStatus={j.status} />
            </Card>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
