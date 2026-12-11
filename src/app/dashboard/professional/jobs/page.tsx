"use client";

import * as React from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { useDemoStore } from "@/components/providers/demo-store-provider";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { DemoRoleGate } from "@/components/dashboards/demo-gate";
import { PRO_NAV } from "../page";
import { Badge, Button, Card, Input, Select, Textarea } from "@/components/ui/primitives";
import { slugify } from "@/lib/utils";

export default function ProfessionalJobsPage() {
  const { currentUser, jobs, createJob, toggleJobStatus } = useDemoStore();
  const [title, setTitle] = React.useState("");
  const [companyName, setCompanyName] = React.useState("");
  const [functionCategory, setFunctionCategory] = React.useState("Compliance");
  const [employmentType, setEmploymentType] = React.useState<"FULL_TIME" | "CONTRACT" | "HYBRID" | "REMOTE" | "ADVISORY">("FULL_TIME");
  const [locationLabel, setLocationLabel] = React.useState("");
  const [countryName, setCountryName] = React.useState("Nigeria");
  const [salaryDisplay, setSalaryDisplay] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [requirements, setRequirements] = React.useState("");

  function handlePost(e: React.FormEvent) {
    e.preventDefault();
    createJob({
      id: `job-${Date.now()}`,
      slug: `${slugify(title)}-${Math.floor(100 + Math.random() * 900)}`,
      postedById: currentUser?.id ?? "user-pro-1",
      businessSlug: null,
      title,
      companyName,
      functionCategory,
      employmentType,
      locationLabel,
      countryName,
      salaryDisplay,
      description,
      requirements,
      status: "OPEN",
      postedAt: new Date().toISOString().slice(0, 10),
    });
    toast.success(`Published role: ${title}`);
    setTitle("");
    setDescription("");
    setRequirements("");
  }

  return (
    <DemoRoleGate requiredRole="PROFESSIONAL" demoEmail="talent@charterlypartners.africa" label="Professional / Employer">
      <DashboardShell
        title="Manage Job Vacancies"
        subtitle="Publish licensed finance roles and control vacancy availability."
        roleLabel="Professional / Employer"
        navItems={PRO_NAV}
      >
        <div className="space-y-6">
          <Card className="p-5">
            <h2 className="text-sm font-semibold">Post a role in licensed finance</h2>
            <form onSubmit={handlePost} className="mt-4 space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <Input required placeholder="Job title" value={title} onChange={(e) => setTitle(e.target.value)} />
                <Input required placeholder="Company name" value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
              </div>
              <div className="grid gap-3 sm:grid-cols-4">
                <Select value={functionCategory} onChange={(e) => setFunctionCategory(e.target.value)}>
                  <option>Compliance</option>
                  <option>Risk</option>
                  <option>Finance</option>
                  <option>Operations</option>
                  <option>Deal advisory</option>
                </Select>
                <Select value={employmentType} onChange={(e) => setEmploymentType(e.target.value as typeof employmentType)}>
                  <option value="FULL_TIME">Full-time</option>
                  <option value="CONTRACT">Contract</option>
                  <option value="HYBRID">Hybrid</option>
                  <option value="REMOTE">Remote</option>
                </Select>
                <Input required placeholder="Location (e.g. Lagos, Nigeria)" value={locationLabel} onChange={(e) => setLocationLabel(e.target.value)} />
                <Input required placeholder="Salary (e.g. $55k–75k / yr)" value={salaryDisplay} onChange={(e) => setSalaryDisplay(e.target.value)} />
              </div>
              <Input required placeholder="Country" value={countryName} onChange={(e) => setCountryName(e.target.value)} />
              <Textarea rows={2} required placeholder="Role description" value={description} onChange={(e) => setDescription(e.target.value)} />
              <Textarea rows={2} required placeholder="Requirements" value={requirements} onChange={(e) => setRequirements(e.target.value)} />
              <Button type="submit">
                <Plus className="h-4 w-4" /> Publish role
              </Button>
            </form>
          </Card>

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
                    {j.companyName} · {j.locationLabel} · {j.salaryDisplay}
                  </p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    toggleJobStatus(j.id);
                    toast.success("Job status updated");
                  }}
                >
                  {j.status === "OPEN" ? "Close vacancy" : "Reopen"}
                </Button>
              </Card>
            ))}
          </div>
        </div>
      </DashboardShell>
    </DemoRoleGate>
  );
}
