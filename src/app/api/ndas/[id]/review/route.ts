import { NextResponse } from "next/server";
import { requireApiAuth } from "@/modules/auth/session";
import { reviewNdaRequest } from "@/modules/nda/nda.service";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireApiAuth(["SELLER", "ADMIN"]);
    if ("error" in auth) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { id } = await context.params;
    const body = (await request.json()) as {
      decision?: "APPROVE" | "REJECT" | "REVOKE";
      notes?: string;
      validityDays?: number;
    };

    if (!body.decision || !["APPROVE", "REJECT", "REVOKE"].includes(body.decision)) {
      return NextResponse.json({ error: "Invalid NDA decision" }, { status: 400 });
    }

    const result = await reviewNdaRequest({
      ndaRequestId: id,
      reviewerId: auth.user.id,
      isAdmin: auth.user.role === "ADMIN",
      decision: body.decision,
      notes: body.notes,
      validityDays: body.validityDays,
      ipAddress: request.headers.get("x-forwarded-for") ?? "local",
    });

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to review NDA";
    const status = message.startsWith("Forbidden") ? 403 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
