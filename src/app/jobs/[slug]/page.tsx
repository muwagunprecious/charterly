"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Briefcase, Building2, CheckCircle2, MapPin, Upload } from "lucide-react";
import { toast } from "sonner";
import { useDemoStore } from "@/components/providers/demo-store-provider";
import { Badge, Button, Card, Input, Textarea } from "@/components/ui/primitives";

export default function JobDetailPage() {
  const params = useParams<{ slug: string }>();
  const { jobs, currentUser, applyJob } = useDemoStore();
  const job = jobs.find((j) => j.slug === params.slug);

  const [fullName, setFullName] = React.useState(currentUser?.fullName ?? "");
  const [email, setEmail] = React.useState(currentUser?.email ?? "");
  const [phone, setPhone] = React.useState("");
  const [coverNote, setCoverNote] = React.useState("");
  const [cvFile, setCvFile] = React.useState<File | null>(null);
  const [submitted, setSubmitted] = React.useState(false);

  if (!job) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold">Role not found</h1>
        <Link href="/jobs" className="mt-4 inline-block">
          <Button>Back to jobs</Button>
        </Link>
      </div>
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    applyJob({
      jobId: job!.id,
      jobTitle: job!.title,
      companyName: job!.companyName,
      fullName,
      email,
      phone,
      coverNote,
      cvFileName: cvFile?.name,
    });
    setSubmitted(true);
    toast.success("Application submitted (demo workflow)");
  }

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
          <span className="text-xs font-semibold text-[var(--primary)]">{job.functionCategory}</span>
          <Badge variant="outline">{job.employmentType.replaceAll("_", "-")}</Badge>
          <Badge variant="neutral">Demonstration role</Badge>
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
        {job.businessSlug ? (
          <div className="mt-3">
            <Link
              href={`/businesses/${job.businessSlug}`}
              className="text-xs font-medium text-[var(--primary)] hover:underline"
            >
              View listed entity: {job.companyName} →
            </Link>
          </div>
        ) : null}
      </div>

      <div className="mt-6 space-y-6">
        <Card className="p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
            Role overview
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--foreground)]">{job.description}</p>

          <h2 className="mt-6 text-sm font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
            Requirements &amp; qualifications
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--foreground)]">{job.requirements}</p>
        </Card>

        {submitted ? (
          <Card className="p-6 text-center">
            <CheckCircle2 className="mx-auto h-8 w-8 text-[var(--primary)]" />
            <h3 className="mt-3 text-base font-semibold">Application received</h3>
            <p className="mt-1 text-sm text-[var(--muted-foreground)]">
              Your application for {job.title} is now visible in the Employer Dashboard.
            </p>
          </Card>
        ) : (
          <Card className="p-6">
            <h2 className="text-base font-semibold">Apply for this role</h2>
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium">Full name</label>
                  <Input required value={fullName} onChange={(e) => setFullName(e.target.value)} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Email</label>
                  <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Phone (optional)</label>
                <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">
                  Relevant regulatory / financial experience
                </label>
                <Textarea
                  rows={4}
                  required
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Attach CV (optional demo)</label>
                <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-xs text-[var(--muted-foreground)]">
                  <Upload className="h-4 w-4 text-[var(--primary)]" />
                  <span>{cvFile ? cvFile.name : "Choose CV file..."}</span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    className="hidden"
                    onChange={(e) => setCvFile(e.target.files?.[0] ?? null)}
                  />
                </label>
              </div>
              <Button type="submit">Submit application</Button>
            </form>
          </Card>
        )}
      </div>
    </div>
  );
}
