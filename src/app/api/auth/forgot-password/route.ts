import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { generateRandomToken, hashPassword, sha256Hex } from "@/lib/crypto";
import { sendTransactionalEmail } from "@/modules/notifications/notification.service";
import { getServerEnv } from "@/lib/env";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string; token?: string; newPassword?: string };

    if (body.token && body.newPassword) {
      if (body.newPassword.length < 8) {
        return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });
      }
      const tokenHash = sha256Hex(body.token);
      const reset = await prisma.passwordResetToken.findUnique({ where: { tokenHash } });
      if (!reset || reset.usedAt || reset.expiresAt < new Date()) {
        return NextResponse.json({ error: "Reset token is invalid or expired" }, { status: 400 });
      }

      const passwordHash = await hashPassword(body.newPassword);
      await prisma.$transaction([
        prisma.passwordResetToken.update({ where: { id: reset.id }, data: { usedAt: new Date() } }),
        prisma.user.update({ where: { id: reset.userId }, data: { passwordHash } }),
        prisma.session.updateMany({ where: { userId: reset.userId }, data: { revokedAt: new Date() } }),
      ]);
      return NextResponse.json({ ok: true, message: "Password updated successfully" });
    }

    if (body.email) {
      const user = await prisma.user.findUnique({ where: { email: body.email.toLowerCase().trim() } });
      if (user) {
        const raw = generateRandomToken(24);
        await prisma.passwordResetToken.create({
          data: {
            userId: user.id,
            tokenHash: sha256Hex(raw),
            expiresAt: new Date(Date.now() + 1000 * 60 * 60),
          },
        });
        const { APP_URL } = getServerEnv();
        await sendTransactionalEmail({
          toEmail: user.email,
          subject: "Charterly Password Reset",
          htmlBody: `<p>Reset your Charterly password using this token link: <a href="${APP_URL}/forgot-password?token=${raw}">Reset password</a></p>`,
        });
      }
      return NextResponse.json({
        ok: true,
        message: "If an account exists for that email, a password reset link has been queued.",
      });
    }

    return NextResponse.json({ error: "Email or reset token required" }, { status: 400 });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json({ error: "Request failed" }, { status: 500 });
  }
}
