import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Briefcase, Building2, MapPin } from "lucide-react";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/modules/auth/session";
import { Badge, Card } from "@/components/ui/primitives";
import { JobApplyForm } from "@/components/jobs/job-apply-form";

export const dynamic = "force-dynamic";

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [job, user] = await Promise.all([
    prisma.job.findUnique({
      where: { slug },
      include: { business: { select: { slug: true, name: true } } },
    }),
    getCurrentUser().catch(() => null),
  ]);

  if (!job) notFound();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/jobs"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to all roles
      </Link>

      <div className="mt-4 border-b border-[var(--border)] pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-[var(--primary)]">
            {job.functionCategory}
          </span>
          <Badge variant="outline">{job.employmentType.replaceAll("_", "-")}</Badge>
          {job.isDemonstrationData ? <Badge variant="neutral">Demonstration role</Badge> : null}
        </div>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--foreground)]">
          {job.title}
        </h1>
        <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-[var(--muted-foreground)]">
          <span className="inline-flex items-center gap-1.5 font-medium text-[var(--foreground)]">
            <Building2 className="h-4 w-4 text-[var(--primary)]" />
            {job.companyName}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-4 w-4" />
            {job.locationLabel}
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-[var(--foreground)]">
            <Briefcase className="h-4 w-4" />
            {job.salaryDisplay}
          </span>
        </div>
        {job.business ? (
          <div className="mt-3">
            <Link
              href={`/businesses/${job.business.slug}`}
              className="text-xs font-medium text-[var(--primary)] hover:underline"
            >
              View listed entity: {job.business.name} →
            </Link>
          </div>
        ) : null}
      </div>

      <div className="mt-6 space-y-6">
        <Card className="p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
            Role overview
          </h2>
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[var(--foreground)]">
            {job.description}
          </p>

          <h2 className="mt-6 text-sm font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
            Requirements & qualifications
          </h2>
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[var(--foreground)]">
            {job.requirements}
          </p>
        </Card>

        <JobApplyForm
          slug={job.slug}
          jobTitle={job.title}
          defaultName={user?.fullName}
          defaultEmail={user?.email}
        />
      </div>
    </div>
  );
}
