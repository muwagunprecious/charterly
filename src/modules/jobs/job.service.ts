import type { EmploymentType, JobStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { slugify } from "@/lib/utils";
import { recordAuditLog } from "@/modules/audit/audit.service";
import { dispatchNotification } from "@/modules/notifications/notification.service";

export interface JobFilterParams {
  q?: string;
  functionCategory?: string;
  location?: string;
  employmentType?: string;
  page?: number;
  pageSize?: number;
}

export async function queryJobs(params: JobFilterParams) {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(30, Math.max(1, params.pageSize ?? 12));

  const andConditions: Prisma.JobWhereInput[] = [{ status: "OPEN" }];

  if (params.functionCategory && params.functionCategory !== "ALL") {
    andConditions.push({ functionCategory: params.functionCategory });
  }
  if (params.location && params.location !== "ALL") {
    andConditions.push({
      OR: [
        { countryName: { contains: params.location, mode: "insensitive" } },
        { locationLabel: { contains: params.location, mode: "insensitive" } },
      ],
    });
  }
  if (params.employmentType && params.employmentType !== "ALL") {
    andConditions.push({ employmentType: params.employmentType as EmploymentType });
  }
  if (params.q && params.q.trim().length > 0) {
    const query = params.q.trim();
    andConditions.push({
      OR: [
        { title: { contains: query, mode: "insensitive" } },
        { companyName: { contains: query, mode: "insensitive" } },
        { locationLabel: { contains: query, mode: "insensitive" } },
        { functionCategory: { contains: query, mode: "insensitive" } },
      ],
    });
  }

  const where: Prisma.JobWhereInput = { AND: andConditions };

  const [totalCount, items] = await Promise.all([
    prisma.job.count({ where }),
    prisma.job.findMany({
      where,
      orderBy: { postedAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        _count: { select: { applications: true } },
      },
    }),
  ]);

  return { items, totalCount, page, pageSize };
}

export async function createJobPosting(params: {
  postedById: string;
  postedByRole: string;
  input: {
    title: string;
    companyName: string;
    functionCategory: string;
    employmentType: EmploymentType;
    locationLabel: string;
    countryName: string;
    city?: string;
    salaryDisplay: string;
    salaryMinUsd?: number | null;
    salaryMaxUsd?: number | null;
    salaryPeriod: "YEAR" | "MONTH";
    description: string;
    requirements: string;
    applicationDeadline?: string;
    businessId?: string | null;
  };
}) {
  const { input } = params;
  const baseSlug = slugify(`${input.title}-${input.companyName}`) || `role-${Date.now()}`;
  const existing = await prisma.job.findUnique({ where: { slug: baseSlug } });
  const slug = existing ? `${baseSlug}-${Math.floor(1000 + Math.random() * 9000)}` : baseSlug;

  const job = await prisma.job.create({
    data: {
      slug,
      postedById: params.postedById,
      businessId: input.businessId ?? null,
      title: input.title,
      companyName: input.companyName,
      functionCategory: input.functionCategory,
      employmentType: input.employmentType,
      locationLabel: input.locationLabel,
      countryName: input.countryName,
      city: input.city || null,
      salaryDisplay: input.salaryDisplay,
      salaryMinUsd: input.salaryMinUsd ?? null,
      salaryMaxUsd: input.salaryMaxUsd ?? null,
      salaryPeriod: input.salaryPeriod,
      description: input.description,
      requirements: input.requirements,
      applicationDeadline: input.applicationDeadline ? new Date(input.applicationDeadline) : null,
      status: "OPEN" satisfies JobStatus,
    },
  });

  await recordAuditLog({
    actorId: params.postedById,
    actorRole: params.postedByRole,
    action: "JOB_POSTED",
    targetType: "Job",
    targetId: job.id,
    metadata: { title: job.title, companyName: job.companyName },
  });

  return job;
}

export async function submitJobApplication(params: {
  jobId: string;
  applicantId?: string | null;
  fullName: string;
  email: string;
  phone?: string;
  linkedinUrl?: string;
  coverNote: string;
  cvStorageKey?: string | null;
  cvFileName?: string | null;
}) {
  const job = await prisma.job.findUnique({
    where: { id: params.jobId },
  });

  if (!job || job.status !== "OPEN") {
    throw new Error("This position is no longer accepting applications");
  }

  const application = await prisma.jobApplication.create({
    data: {
      jobId: job.id,
      applicantId: params.applicantId ?? null,
      fullName: params.fullName,
      email: params.email,
      phone: params.phone || null,
      linkedinUrl: params.linkedinUrl || null,
      coverNote: params.coverNote,
      cvStorageKey: params.cvStorageKey ?? null,
      cvFileName: params.cvFileName ?? null,
      status: "SUBMITTED",
    },
  });

  await dispatchNotification({
    userId: job.postedById,
    type: "JOB",
    title: `New application for ${job.title}`,
    message: `${params.fullName} applied for ${job.title} at ${job.companyName}.`,
    actionUrl: "/dashboard/professional/applications",
    sendEmail: true,
  });

  return application;
}
