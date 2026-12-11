import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/modules/auth/session";
import { jobApplicationSchema } from "@/modules/businesses/listing.schemas";
import { submitJobApplication } from "@/modules/jobs/job.service";
import { storePrivateFile, validateUploadedFile } from "@/modules/dataroom/storage.service";

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const job = await prisma.job.findUnique({ where: { slug } });
    if (!job) {
      return NextResponse.json({ error: "Role not found" }, { status: 404 });
    }

    const user = await getCurrentUser();
    const contentType = request.headers.get("content-type") ?? "";

    let fields: Record<string, string> = {};
    let cvStorageKey: string | null = null;
    let cvFileName: string | null = null;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      fields = {
        fullName: String(formData.get("fullName") ?? ""),
        email: String(formData.get("email") ?? ""),
        phone: String(formData.get("phone") ?? ""),
        linkedinUrl: String(formData.get("linkedinUrl") ?? ""),
        coverNote: String(formData.get("coverNote") ?? ""),
      };

      const cv = formData.get("cv");
      if (cv instanceof File && cv.size > 0) {
        const buffer = Buffer.from(await cv.arrayBuffer());
        const validation = validateUploadedFile({
          fileName: cv.name,
          mimeType: cv.type || "application/pdf",
          buffer,
        });
        if (!validation.ok) {
          return NextResponse.json({ error: validation.error }, { status: 400 });
        }
        const stored = await storePrivateFile({
          folder: `jobs/${job.id}/cvs`,
          fileName: validation.sanitizedName,
          mimeType: cv.type || "application/pdf",
          buffer,
        });
        cvStorageKey = stored.storageKey;
        cvFileName = validation.sanitizedName;
      }
    } else {
      fields = (await request.json()) as Record<string, string>;
    }

    const parsed = jobApplicationSchema.safeParse(fields);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const application = await submitJobApplication({
      jobId: job.id,
      applicantId: user?.id ?? null,
      fullName: parsed.data.fullName,
      email: parsed.data.email,
      phone: parsed.data.phone,
      linkedinUrl: parsed.data.linkedinUrl,
      coverNote: parsed.data.coverNote,
      cvStorageKey,
      cvFileName,
    });

    return NextResponse.json({ application }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Application submission failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
