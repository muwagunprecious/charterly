"use client";

import * as React from "react";
import Link from "next/link";
import { Search, Briefcase, Plus } from "lucide-react";
import { Badge, Button, Card, EmptyState, Input, Select } from "@/components/ui/primitives";

interface JobListItem {
  id: string;
  slug: string;
  title: string;
  companyName: string;
  functionCategory: string;
  employmentType: string;
  locationLabel: string;
  countryName: string;
  salaryDisplay: string;
  postedAt: string;
}

export function JobsBrowser({
  initialJobs,
  functions,
  locations,
}: {
  initialJobs: JobListItem[];
  functions: string[];
  locations: string[];
}) {
  const [q, setQ] = React.useState("");
  const [func, setFunc] = React.useState("ALL");
  const [loc, setLoc] = React.useState("ALL");
  const [type, setType] = React.useState("ALL");
  const [jobs, setJobs] = React.useState<JobListItem[]>(initialJobs);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (q.trim()) params.set("q", q.trim());
        if (func !== "ALL") params.set("function", func);
        if (loc !== "ALL") params.set("location", loc);
        if (type !== "ALL") params.set("type", type);
        const res = await fetch(`/api/jobs?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          setJobs(data.items ?? []);
        }
      } finally {
        setLoading(false);
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [q, func, loc, type]);

  return (
    <div>
      <Card className="p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[var(--muted-foreground)]" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search role, company or city"
              className="pl-9"
            />
          </div>
          <div className="md:col-span-3">
            <Select value={func} onChange={(e) => setFunc(e.target.value)}>
              <option value="ALL">All functions</option>
              {functions.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </Select>
          </div>
          <div className="md:col-span-2">
            <Select value={loc} onChange={(e) => setLoc(e.target.value)}>
              <option value="ALL">All locations</option>
              {locations.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </Select>
          </div>
          <div className="md:col-span-2">
            <Select value={type} onChange={(e) => setType(e.target.value)}>
              <option value="ALL">All job types</option>
              <option value="FULL_TIME">Full-time</option>
              <option value="CONTRACT">Contract</option>
              <option value="HYBRID">Hybrid</option>
              <option value="REMOTE">Remote</option>
              <option value="ADVISORY">Advisory</option>
            </Select>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-3">
          <span className="text-xs text-[var(--muted-foreground)]">
            {jobs.length} open {jobs.length === 1 ? "role" : "roles"}
          </span>
          <Link href="/dashboard/professional/jobs">
            <Button variant="outline" size="sm" className="rounded-full">
              <Plus className="h-3.5 w-3.5" />
              Post a job
            </Button>
          </Link>
        </div>
      </Card>

      {loading ? (
        <div className="mt-6 space-y-3">
          <Card className="h-28 animate-pulse p-5" />
          <Card className="h-28 animate-pulse p-5" />
        </div>
      ) : jobs.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={Briefcase}
            title="No matching roles"
            description="Adjust your function, location, or employment type filter."
          />
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {jobs.map((job) => (
            <Card key={job.id} className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-[var(--primary)]">
                    {job.functionCategory}
                  </span>
                  <Badge variant="outline" className="text-[11px]">
                    {job.employmentType.replaceAll("_", "-")}
                  </Badge>
                </div>
                <Link
                  href={`/jobs/${job.slug}`}
                  className="mt-1.5 block text-lg font-semibold text-[var(--foreground)] hover:text-[var(--primary)]"
                >
                  {job.title}
                </Link>
                <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                  {job.companyName} · {job.locationLabel} · {job.salaryDisplay} · Posted{" "}
                  {new Date(job.postedAt).toLocaleDateString()}
                </p>
              </div>
              <Link href={`/jobs/${job.slug}`} className="shrink-0">
                <Button variant="outline" className="w-full rounded-full sm:w-auto">
                  View and apply
                </Button>
              </Link>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
