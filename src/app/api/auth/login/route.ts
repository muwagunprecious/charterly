import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyPassword } from "@/lib/crypto";
import { checkRateLimit } from "@/lib/rate-limit";
import { loginSchema } from "@/modules/businesses/listing.schemas";
import { createSessionForUser, setSessionCookie } from "@/modules/auth/session";
import { recordAuditLog } from "@/modules/audit/audit.service";

export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for") ?? "local";
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid email or password format" },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;
    const rl = checkRateLimit(`login:${ip}:${email}`, 12, 60_000 * 15);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many login attempts. Retry in ${rl.retryAfterSeconds}s.` },
        { status: 429 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        status: true,
        passwordHash: true,
        deletedAt: true,
      },
    });

    if (!user || user.deletedAt) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    if (user.status === "SUSPENDED") {
      return NextResponse.json(
        { error: "This account has been suspended by Charterly compliance." },
        { status: 403 }
      );
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      await recordAuditLog({
        actorId: user.id,
        actorRole: user.role,
        action: "LOGIN_FAILED",
        targetType: "User",
        targetId: user.id,
        ipAddress: ip,
      });
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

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
      action: "LOGIN_SUCCESS",
      targetType: "User",
      targetId: user.id,
      ipAddress: ip,
    });

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ error: "Authentication failed" }, { status: 500 });
  }
}
