"use client";

import * as React from "react";
import Link from "next/link";
import { Briefcase, Plus, Search } from "lucide-react";
import { useDemoStore } from "@/components/providers/demo-store-provider";
import { Badge, Button, Card, EmptyState, Input, Select } from "@/components/ui/primitives";

export default function JobsPage() {
  const { jobs } = useDemoStore();
  const [q, setQ] = React.useState("");
  const [func, setFunc] = React.useState("ALL");
  const [loc, setLoc] = React.useState("ALL");
  const [type, setType] = React.useState("ALL");

  const openJobs = React.useMemo(() => jobs.filter((j) => j.status === "OPEN"), [jobs]);
  const functions = React.useMemo(
    () => Array.from(new Set(openJobs.map((j) => j.functionCategory))).sort(),
    [openJobs]
  );
  const locations = React.useMemo(
    () => Array.from(new Set(openJobs.map((j) => j.countryName))).sort(),
    [openJobs]
  );

  const filtered = React.useMemo(() => {
    const query = q.trim().toLowerCase();
    return openJobs.filter((j) => {
      if (func !== "ALL" && j.functionCategory !== func) return false;
      if (loc !== "ALL" && j.countryName !== loc) return false;
      if (type !== "ALL" && j.employmentType !== type) return false;
      if (query) {
        const hay = `${j.title} ${j.companyName} ${j.locationLabel} ${j.functionCategory}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }, [openJobs, q, func, loc, type]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-3xl font-normal tracking-[-0.02em] text-[var(--foreground)] sm:text-4xl">
          Jobs in licensed finance
        </h1>
        <p className="mt-1.5 text-sm text-[var(--muted-foreground)]">
          Roles at listed businesses, acquirers, and M&amp;A advisers: compliance, risk, integration,
          and deal work across Africa.
        </p>
      </div>

      <Card className="p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-[var(--muted-foreground)]" />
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
            {filtered.length} open {filtered.length === 1 ? "role" : "roles"}
          </span>
          <Link href="/dashboard/professional/jobs">
            <Button variant="outline" size="sm">
              <Plus className="h-3.5 w-3.5" />
              Post a job
            </Button>
          </Link>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={Briefcase}
            title="No matching roles"
            description="Adjust your function, location, or employment type filter."
          />
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {filtered.map((job) => (
            <Card key={job.id} className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-[var(--primary)]">
                    {job.functionCategory}
                  </span>
                  <Badge variant="neutral" className="text-[11px]">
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
                  {job.companyName} · {job.locationLabel} · {job.salaryDisplay} · Posted {job.postedAt}
                </p>
              </div>
              <Link href={`/jobs/${job.slug}`} className="shrink-0">
                <Button variant="outline" className="w-full sm:w-auto">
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
