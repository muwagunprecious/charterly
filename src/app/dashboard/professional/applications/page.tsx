import { Users } from "lucide-react";
import { requireAuth } from "@/modules/auth/session";
import { prisma } from "@/lib/db";
import { DashboardShell, type DashboardNavItem } from "@/components/layout/dashboard-shell";
import { Card, EmptyState } from "@/components/ui/primitives";
import { ApplicationStatusSelect } from "@/components/dashboards/professional-clients";

export const dynamic = "force-dynamic";

const PRO_NAV: DashboardNavItem[] = [
  { href: "/dashboard/professional", label: "Overview", icon: "overview" },
  { href: "/dashboard/professional/jobs", label: "Manage jobs", icon: "jobs" },
  { href: "/dashboard/professional/applications", label: "Applications", icon: "users" },
];

export default async function ProfessionalApplicationsPage() {
  const user = await requireAuth(["PROFESSIONAL", "SELLER", "ADMIN"]);
  const applications = await prisma.jobApplication.findMany({
    where: { job: { postedById: user.id } },
    include: { job: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <DashboardShell
      title="Candidate Applications"
      subtitle="Review compliance, risk, and M&A integration candidates across your open roles."
      roleLabel="Professional / Employer"
      navItems={PRO_NAV}
    >
      {applications.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No candidate applications yet"
          description="Applications submitted to your published roles will appear here."
        />
      ) : (
        <div className="space-y-3">
          {applications.map((app) => (
            <Card key={app.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold">{app.fullName}</h2>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    Applied for <strong>{app.job.title}</strong> · {app.email}
                    {app.phone ? ` · ${app.phone}` : ""}
                  </p>
                </div>
                <ApplicationStatusSelect applicationId={app.id} currentStatus={app.status} />
              </div>
              <p className="mt-3 rounded-lg bg-[var(--surface)] p-3 text-xs leading-relaxed">
                {app.coverNote}
              </p>
              {app.cvFileName ? (
                <p className="mt-2 text-xs text-[var(--primary)]">
                  Attached CV: {app.cvFileName} (stored in private bucket)
                </p>
              ) : null}
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
