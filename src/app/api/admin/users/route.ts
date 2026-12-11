import { NextResponse } from "next/server";
import type { AccountStatus, VerificationStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireApiAuth } from "@/modules/auth/session";
import { recordAuditLog } from "@/modules/audit/audit.service";

export async function GET(request: Request) {
  const auth = await requireApiAuth(["ADMIN"], "users:manage");
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim();

  const users = await prisma.user.findMany({
    where: q
      ? {
          OR: [
            { fullName: { contains: q, mode: "insensitive" } },
            { email: { contains: q, mode: "insensitive" } },
          ],
        }
      : {},
    select: {
      id: true,
      email: true,
      fullName: true,
      role: true,
      status: true,
      emailVerifiedAt: true,
      lastLoginAt: true,
      createdAt: true,
      buyerProfile: { select: { entityName: true, kycStatus: true } },
      sellerProfile: { select: { companyLegalName: true, kybStatus: true } },
      professionalProfile: { select: { companyName: true, employerStatus: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return NextResponse.json({ users });
}

export async function PATCH(request: Request) {
  const auth = await requireApiAuth(["ADMIN"], "users:manage");
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await request.json()) as {
    userId?: string;
    status?: AccountStatus;
    kycStatus?: VerificationStatus;
  };

  if (!body.userId) {
    return NextResponse.json({ error: "userId is required" }, { status: 400 });
  }

  if (body.userId === auth.user.id && body.status === "SUSPENDED") {
    return NextResponse.json({ error: "Cannot suspend your own admin account" }, { status: 400 });
  }

  const target = await prisma.user.findUnique({
    where: { id: body.userId },
    include: { buyerProfile: true, sellerProfile: true, professionalProfile: true },
  });
  if (!target) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  if (body.status) {
    await prisma.user.update({
      where: { id: target.id },
      data: { status: body.status },
    });
    if (body.status === "SUSPENDED") {
      await prisma.session.updateMany({
        where: { userId: target.id },
        data: { revokedAt: new Date() },
      });
    }
  }

  if (body.kycStatus) {
    const verifiedAt = body.kycStatus === "VERIFIED" ? new Date() : null;
    if (target.buyerProfile) {
      await prisma.buyerProfile.update({
        where: { userId: target.id },
        data: { kycStatus: body.kycStatus, verifiedAt },
      });
    }
    if (target.sellerProfile) {
      await prisma.sellerProfile.update({
        where: { userId: target.id },
        data: { kybStatus: body.kycStatus, verifiedAt },
      });
    }
    if (target.professionalProfile) {
      await prisma.professionalProfile.update({
        where: { userId: target.id },
        data: { employerStatus: body.kycStatus, verifiedAt },
      });
    }
  }

  await recordAuditLog({
    actorId: auth.user.id,
    actorRole: "ADMIN",
    action: "ADMIN_USER_UPDATED",
    targetType: "User",
    targetId: target.id,
    metadata: { status: body.status, kycStatus: body.kycStatus },
  });

  return NextResponse.json({ ok: true });
}
