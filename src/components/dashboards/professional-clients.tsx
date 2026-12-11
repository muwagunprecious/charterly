"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button, Card, Input, Select, Textarea } from "@/components/ui/primitives";

export function PostJobFormClient() {
  const router = useRouter();
  const [title, setTitle] = React.useState("");
  const [companyName, setCompanyName] = React.useState("");
  const [functionCategory, setFunctionCategory] = React.useState("Compliance");
  const [employmentType, setEmploymentType] = React.useState("FULL_TIME");
  const [locationLabel, setLocationLabel] = React.useState("");
  const [countryName, setCountryName] = React.useState("Nigeria");
  const [salaryDisplay, setSalaryDisplay] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [requirements, setRequirements] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          companyName,
          functionCategory,
          employmentType,
          locationLabel,
          countryName,
          salaryDisplay,
          salaryPeriod: "YEAR",
          description,
          requirements,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not publish job");
        return;
      }
      toast.success(`Published role: ${title}`);
      setTitle("");
      setDescription("");
      setRequirements("");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="p-5">
      <h2 className="text-sm font-semibold">Post a role in licensed finance</h2>
      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium">Job title</label>
            <Input required placeholder="e.g. Head of Compliance & MLRO" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Company / Institution</label>
            <Input required placeholder="e.g. PayNest Microfinance Bank" value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-medium">Function</label>
            <Select value={functionCategory} onChange={(e) => setFunctionCategory(e.target.value)}>
              <option>Compliance</option>
              <option>Risk</option>
              <option>Finance</option>
              <option>Operations</option>
              <option>Product</option>
              <option>Engineering</option>
              <option>Deal advisory</option>
              <option>Regulatory affairs</option>
              <option>Integration</option>
              <option>Legal</option>
            </Select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Employment type</label>
            <Select value={employmentType} onChange={(e) => setEmploymentType(e.target.value)}>
              <option value="FULL_TIME">Full-time</option>
              <option value="CONTRACT">Contract</option>
              <option value="HYBRID">Hybrid</option>
              <option value="REMOTE">Remote</option>
              <option value="ADVISORY">Advisory</option>
            </Select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Location label</label>
            <Input required placeholder="e.g. Lagos, Nigeria" value={locationLabel} onChange={(e) => setLocationLabel(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Compensation</label>
            <Input required placeholder="e.g. $55k–75k / yr" value={salaryDisplay} onChange={(e) => setSalaryDisplay(e.target.value)} />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">Country / Market</label>
          <Input required value={countryName} onChange={(e) => setCountryName(e.target.value)} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">Role description (30+ chars)</label>
          <Textarea rows={3} required value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">Requirements (20+ chars)</label>
          <Textarea rows={2} required value={requirements} onChange={(e) => setRequirements(e.target.value)} />
        </div>
        <Button type="submit" disabled={submitting}>
          <Plus className="h-4 w-4" />
          {submitting ? "Publishing..." : "Publish role"}
        </Button>
      </form>
    </Card>
  );
}

export function JobStatusControls({ jobId, currentStatus }: { jobId: string; currentStatus: string }) {
  const router = useRouter();
  async function updateStatus(status: "OPEN" | "CLOSED") {
    const res = await fetch("/api/jobs", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jobId, status }),
    });
    if (res.ok) {
      toast.success(`Job marked ${status}`);
      router.refresh();
    }
  }
  return currentStatus === "OPEN" ? (
    <Button variant="secondary" size="sm" onClick={() => updateStatus("CLOSED")}>
      Close vacancy
    </Button>
  ) : (
    <Button variant="outline" size="sm" onClick={() => updateStatus("OPEN")}>
      Reopen
    </Button>
  );
}

export function ApplicationStatusSelect({
  applicationId,
  currentStatus,
}: {
  applicationId: string;
  currentStatus: string;
}) {
  const router = useRouter();
  async function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const res = await fetch("/api/jobs", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        applicationId,
        applicationStatus: e.target.value,
      }),
    });
    if (res.ok) {
      toast.success("Candidate status updated");
      router.refresh();
    }
  }
  return (
    <Select value={currentStatus} onChange={handleChange} className="h-8 w-36 text-xs">
      <option value="SUBMITTED">Submitted</option>
      <option value="UNDER_REVIEW">Under review</option>
      <option value="SHORTLISTED">Shortlisted</option>
      <option value="INTERVIEWING">Interviewing</option>
      <option value="REJECTED">Declined</option>
    </Select>
  );
}
