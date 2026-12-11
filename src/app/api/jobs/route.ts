import { NextResponse } from "next/server";
import { requireApiAuth } from "@/modules/auth/session";
import { jobCreateSchema } from "@/modules/businesses/listing.schemas";
import { createJobPosting, queryJobs } from "@/modules/jobs/job.service";
import { prisma } from "@/lib/db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const result = await queryJobs({
      q: searchParams.get("q") ?? undefined,
      functionCategory: searchParams.get("function") ?? undefined,
      location: searchParams.get("location") ?? undefined,
      employmentType: searchParams.get("type") ?? undefined,
      page: searchParams.get("page") ? Number(searchParams.get("page")) : 1,
      pageSize: searchParams.get("pageSize") ? Number(searchParams.get("pageSize")) : 12,
    });
    return NextResponse.json(result);
  } catch (error) {
    console.error("GET /api/jobs error:", error);
    return NextResponse.json({ error: "Failed to load jobs" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireApiAuth(["PROFESSIONAL", "SELLER", "ADMIN"], "jobs:post_own");
    if ("error" in auth) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const body = await request.json();
    const parsed = jobCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const job = await createJobPosting({
      postedById: auth.user.id,
      postedByRole: auth.user.role,
      input: parsed.data,
    });

    return NextResponse.json({ job }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create job";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  const auth = await requireApiAuth(["PROFESSIONAL", "SELLER", "ADMIN"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await request.json()) as {
    jobId?: string;
    status?: "OPEN" | "PAUSED" | "CLOSED" | "REMOVED";
    applicationId?: string;
    applicationStatus?: "SUBMITTED" | "UNDER_REVIEW" | "SHORTLISTED" | "INTERVIEWING" | "REJECTED";
    reviewerNotes?: string;
  };

  if (body.applicationId && body.applicationStatus) {
    const app = await prisma.jobApplication.findUnique({
      where: { id: body.applicationId },
      include: { job: true },
    });
    if (!app) return NextResponse.json({ error: "Application not found" }, { status: 404 });
    if (app.job.postedById !== auth.user.id && auth.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const updated = await prisma.jobApplication.update({
      where: { id: app.id },
      data: {
        status: body.applicationStatus,
        reviewerNotes: body.reviewerNotes ?? app.reviewerNotes,
      },
    });
    return NextResponse.json({ application: updated });
  }

  if (body.jobId && body.status) {
    const job = await prisma.job.findUnique({ where: { id: body.jobId } });
    if (!job) return NextResponse.json({ error: "Job not found" }, { status: 404 });
    if (job.postedById !== auth.user.id && auth.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const updated = await prisma.job.update({
      where: { id: job.id },
      data: { status: body.status },
    });
    return NextResponse.json({ job: updated });
  }

  return NextResponse.json({ error: "Invalid patch payload" }, { status: 400 });
}
