import { queryJobs } from "@/modules/jobs/job.service";
import { JobsBrowser } from "@/components/jobs/jobs-browser";

export const dynamic = "force-dynamic";

export default async function JobsPage() {
  const result = await queryJobs({ pageSize: 30 });
  const items = result.items.map((j) => ({
    id: j.id,
    slug: j.slug,
    title: j.title,
    companyName: j.companyName,
    functionCategory: j.functionCategory,
    employmentType: j.employmentType,
    locationLabel: j.locationLabel,
    countryName: j.countryName,
    salaryDisplay: j.salaryDisplay,
    postedAt: j.postedAt.toISOString(),
  }));

  const functions = Array.from(new Set(items.map((i) => i.functionCategory))).sort();
  const locations = Array.from(new Set(items.map((i) => i.countryName))).sort();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--foreground)]">
          Jobs in licensed finance
        </h1>
        <p className="mt-1.5 text-sm text-[var(--muted-foreground)]">
          Roles at listed businesses, acquirers, and M&A advisers: compliance, risk, integration,
          and deal work across Africa.
        </p>
      </div>

      <JobsBrowser initialJobs={items} functions={functions} locations={locations} />
    </div>
  );
}
