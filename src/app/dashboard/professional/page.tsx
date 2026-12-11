import Link from "next/link";
import { requireAuth } from "@/modules/auth/session";
import { prisma } from "@/lib/db";
import { DashboardShell, type DashboardNavItem } from "@/components/layout/dashboard-shell";
import { Badge, Button, Card } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

const PRO_NAV: DashboardNavItem[] = [
  { href: "/dashboard/professional", label: "Overview", icon: "overview" },
  { href: "/dashboard/professional/jobs", label: "Manage jobs", icon: "jobs" },
  { href: "/dashboard/professional/applications", label: "Applications", icon: "users" },
];

export default async function ProfessionalOverviewPage() {
  const user = await requireAuth(["PROFESSIONAL", "SELLER", "ADMIN"]);
  const [postedJobs, myApplications] = await Promise.all([
    prisma.job.findMany({
      where: { postedById: user.id },
      include: { _count: { select: { applications: true } } },
      orderBy: { postedAt: "desc" },
    }),
    prisma.jobApplication.findMany({
      where: { applicantId: user.id },
      include: { job: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const totalApplicants = postedJobs.reduce((acc, j) => acc + j._count.applications, 0);

  return (
    <DashboardShell
      title="Professional & Employer Hub"
      subtitle={`Signed in as ${user.fullName} · Post compliance, risk, and M&A advisory roles or track applications.`}
      roleLabel="Professional / Employer"
      navItems={PRO_NAV}
    >
      <div className="grid grid-cols-3 gap-4">
        <Card className="p-4">
          <p className="text-xs text-[var(--muted-foreground)]">Posted vacancies</p>
          <p className="mt-1 tabular-nums text-2xl font-semibold">{postedJobs.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-[var(--muted-foreground)]">Total applicants</p>
          <p className="mt-1 tabular-nums text-2xl font-semibold">{totalApplicants}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-[var(--muted-foreground)]">My applications</p>
          <p className="mt-1 tabular-nums text-2xl font-semibold">{myApplications.length}</p>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Posted roles</h2>
            <Link href="/dashboard/professional/jobs">
              <Button size="sm" variant="outline">
                Post / Manage
              </Button>
            </Link>
          </div>
          <div className="mt-3 space-y-2 text-xs">
            {postedJobs.length === 0 ? (
              <p className="text-[var(--muted-foreground)]">No roles posted yet.</p>
            ) : (
              postedJobs.slice(0, 5).map((j) => (
                <div key={j.id} className="flex items-center justify-between rounded-lg border border-[var(--border)] p-3">
                  <div>
                    <p className="font-semibold">{j.title}</p>
                    <p className="text-[var(--muted-foreground)]">{j.locationLabel}</p>
                  </div>
                  <Badge variant="sage">{j._count.applications} applicants</Badge>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-sm font-semibold">My submitted applications</h2>
          <div className="mt-3 space-y-2 text-xs">
            {myApplications.length === 0 ? (
              <p className="text-[var(--muted-foreground)]">
                Browse the <Link href="/jobs" className="text-[var(--primary)] underline">Jobs board</Link> to apply.
              </p>
            ) : (
              myApplications.map((a) => (
                <div key={a.id} className="flex items-center justify-between rounded-lg border border-[var(--border)] p-3">
                  <div>
                    <p className="font-semibold">{a.job.title}</p>
                    <p className="text-[var(--muted-foreground)]">{a.job.companyName}</p>
                  </div>
                  <Badge variant="neutral">{a.status}</Badge>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </DashboardShell>
  );
}
