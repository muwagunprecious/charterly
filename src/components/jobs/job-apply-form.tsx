"use client";

import * as React from "react";
import { Upload, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Button, Card, Input, Textarea } from "@/components/ui/primitives";

export function JobApplyForm({
  slug,
  jobTitle,
  defaultName,
  defaultEmail,
}: {
  slug: string;
  jobTitle: string;
  defaultName?: string;
  defaultEmail?: string;
}) {
  const [fullName, setFullName] = React.useState(defaultName ?? "");
  const [email, setEmail] = React.useState(defaultEmail ?? "");
  const [phone, setPhone] = React.useState("");
  const [linkedinUrl, setLinkedinUrl] = React.useState("");
  const [coverNote, setCoverNote] = React.useState("");
  const [cvFile, setCvFile] = React.useState<File | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("fullName", fullName);
      formData.append("email", email);
      formData.append("phone", phone);
      formData.append("linkedinUrl", linkedinUrl);
      formData.append("coverNote", coverNote);
      if (cvFile) {
        formData.append("cv", cvFile);
      }

      const res = await fetch(`/api/jobs/${slug}/apply`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Application failed");
        return;
      }
      setSubmitted(true);
      toast.success("Application submitted to employer");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <Card className="p-6 text-center">
        <CheckCircle2 className="mx-auto h-8 w-8 text-[var(--primary)]" />
        <h3 className="mt-3 text-base font-semibold">Application received</h3>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          Your application for {jobTitle} has been delivered to the hiring team.
        </p>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <h2 className="text-base font-semibold text-[var(--foreground)]">Apply for this role</h2>
      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium">Full name</label>
            <Input required value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Email</label>
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium">Phone (optional)</label>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">LinkedIn URL (optional)</label>
            <Input
              type="url"
              placeholder="https://linkedin.com/in/..."
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium">
            Relevant regulatory / financial experience
          </label>
          <Textarea
            rows={4}
            required
            placeholder="Summarize your licensing, compliance, risk, or M&A integration background"
            value={coverNote}
            onChange={(e) => setCoverNote(e.target.value)}
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium">Upload CV (PDF or DOCX, max 20MB)</label>
          <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-xs text-[var(--muted-foreground)] hover:border-[var(--primary)]">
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

        <Button type="submit" disabled={submitting} className="w-full rounded-full sm:w-auto sm:px-8">
          {submitting ? "Submitting..." : "Submit application"}
        </Button>
      </form>
    </Card>
  );
}
