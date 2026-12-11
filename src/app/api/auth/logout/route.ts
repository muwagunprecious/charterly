import { NextResponse } from "next/server";
import { revokeCurrentSession } from "@/modules/auth/session";

export async function POST() {
  await revokeCurrentSession();
  return NextResponse.json({ ok: true });
}
