import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import type { AccountStatus, UserRole } from "@prisma/client";
import { prisma } from "@/lib/db";
import { generateRandomToken, sha256Hex } from "@/lib/crypto";
import { getServerEnv } from "@/lib/env";
import { hasPermission } from "./rbac";

export const SESSION_COOKIE_NAME = "charterly_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export interface AuthenticatedUser {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  status: AccountStatus;
  emailVerifiedAt: Date | null;
  mfaEnabled: boolean;
  sessionId: string;
}

function getJwtSecret(): Uint8Array {
  return new TextEncoder().encode(getServerEnv().SESSION_SECRET);
}

export async function createSessionForUser(params: {
  userId: string;
  role: UserRole;
  ipAddress?: string | null;
  userAgent?: string | null;
}): Promise<{ token: string; expiresAt: Date }> {
  const rawToken = generateRandomToken(32);
  const tokenHash = sha256Hex(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  const session = await prisma.session.create({
    data: {
      userId: params.userId,
      tokenHash,
      ipAddress: params.ipAddress ?? null,
      userAgent: params.userAgent ?? null,
      expiresAt,
    },
  });

  await prisma.user.update({
    where: { id: params.userId },
    data: { lastLoginAt: new Date() },
  });

  const signedJwt = await new SignJWT({
    sid: session.id,
    sub: params.userId,
    role: params.role,
    t: rawToken,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(Math.floor(expiresAt.getTime() / 1000))
    .sign(getJwtSecret());

  return { token: signedJwt, expiresAt };
}

export async function setSessionCookie(token: string, expiresAt: Date) {
  const cookieStore = await cookies();
  const isHttps = process.env.APP_URL?.startsWith("https://") ?? false;
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && isHttps,
    path: "/",
    expires: expiresAt,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function verifySessionToken(cookieValue: string): Promise<AuthenticatedUser | null> {
  try {
    const { payload } = await jwtVerify(cookieValue, getJwtSecret());
    const sid = typeof payload.sid === "string" ? payload.sid : null;
    const rawToken = typeof payload.t === "string" ? payload.t : null;
    if (!sid || !rawToken) return null;

    const session = await prisma.session.findUnique({
      where: { id: sid },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
            role: true,
            status: true,
            emailVerifiedAt: true,
            mfaEnabled: true,
            deletedAt: true,
          },
        },
      },
    });

    if (!session || session.revokedAt || session.expiresAt < new Date()) {
      return null;
    }

    if (session.tokenHash !== sha256Hex(rawToken)) {
      return null;
    }

    if (!session.user || session.user.deletedAt || session.user.status === "SUSPENDED") {
      return null;
    }

    return {
      id: session.user.id,
      email: session.user.email,
      fullName: session.user.fullName,
      role: session.user.role,
      status: session.user.status,
      emailVerifiedAt: session.user.emailVerifiedAt,
      mfaEnabled: session.user.mfaEnabled,
      sessionId: session.id,
    };
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<AuthenticatedUser | null> {
  const cookieStore = await cookies();
  const cookie = cookieStore.get(SESSION_COOKIE_NAME);
  if (!cookie?.value) return null;
  return verifySessionToken(cookie.value);
}

export async function revokeCurrentSession() {
  const user = await getCurrentUser();
  if (user) {
    await prisma.session.update({
      where: { id: user.sessionId },
      data: { revokedAt: new Date() },
    });
  }
  await clearSessionCookie();
}

export async function requireAuth(allowedRoles?: UserRole[]): Promise<AuthenticatedUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    redirect("/unauthorized");
  }
  return user;
}

export async function requireApiAuth(
  allowedRoles?: UserRole[],
  requiredPermission?: string
): Promise<{ user: AuthenticatedUser } | { error: string; status: 401 | 403 }> {
  const user = await getCurrentUser();
  if (!user) {
    return { error: "Authentication required", status: 401 };
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return { error: "Insufficient role privileges", status: 403 };
  }
  if (requiredPermission && !hasPermission(user.role, requiredPermission)) {
    return { error: "Permission denied", status: 403 };
  }
  return { user };
}
