import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { generateRandomToken, hashPassword, sha256Hex } from "@/lib/crypto";
import { checkRateLimit } from "@/lib/rate-limit";
import { registerSchema } from "@/modules/businesses/listing.schemas";
import { createSessionForUser, setSessionCookie } from "@/modules/auth/session";
import { recordAuditLog } from "@/modules/audit/audit.service";
import { dispatchNotification } from "@/modules/notifications/notification.service";

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for") ?? "local";
    const rl = checkRateLimit(`register:${ip}`, 10, 60_000 * 10);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many registration attempts. Please try again later." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { fullName, email, password, role, companyName, countryCode } = parsed.data;
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const verifyTokenRaw = generateRandomToken(24);
    const verifyTokenHash = sha256Hex(verifyTokenRaw);

    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          email,
          passwordHash,
          fullName,
          role,
          status: "ACTIVE",
          profile: {
            create: {
              companyName: companyName ?? null,
              countryCode: countryCode ?? null,
            },
          },
          notificationPref: {
            create: {},
          },
          emailVerifications: {
            create: {
              tokenHash: verifyTokenHash,
              expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
            },
          },
        },
      });

      if (role === "BUYER") {
        await tx.buyerProfile.create({
          data: {
            userId: created.id,
            entityName: companyName || `${fullName} Capital`,
            entityType: "Strategic / Institutional Acquirer",
            jurisdiction: countryCode || "Pan-Africa",
            targetCountries: countryCode ? [countryCode] : ["NG", "KE", "GH"],
            targetLicenceTypes: [],
          },
        });
      } else if (role === "SELLER") {
        await tx.sellerProfile.create({
          data: {
            userId: created.id,
            companyLegalName: companyName || `${fullName} Holdings`,
            jurisdiction: countryCode || "Nigeria",
          },
        });
      } else if (role === "PROFESSIONAL") {
        await tx.professionalProfile.create({
          data: {
            userId: created.id,
            companyName: companyName || `${fullName} Advisory`,
            countryCode: countryCode || null,
          },
        });
      }

      return created;
    });

    const session = await createSessionForUser({
      userId: user.id,
      role: user.role,
      ipAddress: ip,
      userAgent: request.headers.get("user-agent"),
    });
    await setSessionCookie(session.token, session.expiresAt);

    await recordAuditLog({
      actorId: user.id,
      actorRole: user.role,
      action: "USER_REGISTERED",
      targetType: "User",
      targetId: user.id,
      metadata: { role: user.role, email: user.email },
      ipAddress: ip,
    });

    await dispatchNotification({
      userId: user.id,
      type: "SYSTEM",
      title: "Welcome to Charterly",
      message: `Please verify your email address (${user.email}) to unlock full qualification workflows. Verification link: /verify-email?token=${verifyTokenRaw}`,
      actionUrl: `/verify-email?token=${verifyTokenRaw}`,
      sendEmail: true,
      emailSubject: "Verify your Charterly account",
    });

    return NextResponse.json(
      {
        user: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          role: user.role,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json({ error: "Unable to create account" }, { status: 500 });
  }
}
