import { NextResponse } from "next/server";
import { getCurrentUser } from "@/modules/auth/session";
import { prisma } from "@/lib/db";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 200 });
  }

  const unreadNotifications = await prisma.notification.count({
    where: { userId: user.id, readAt: null },
  });

  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      emailVerifiedAt: user.emailVerifiedAt,
      unreadNotifications,
    },
  });
}
