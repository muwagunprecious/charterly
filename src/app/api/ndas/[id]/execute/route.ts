import { NextResponse } from "next/server";
import { requireApiAuth } from "@/modules/auth/session";
import { ndaExecuteSchema } from "@/modules/businesses/listing.schemas";
import { executeNdaSignature } from "@/modules/nda/nda.service";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireApiAuth(["BUYER", "ADMIN"]);
    if ("error" in auth) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { id } = await context.params;
    const body = await request.json();
    const parsed = ndaExecuteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const result = await executeNdaSignature({
      ndaRequestId: id,
      signerId: auth.user.id,
      signerFullName: parsed.data.signerFullName,
      signerCapacity: parsed.data.signerCapacity,
      signatureText: parsed.data.signatureText,
      ipAddress: request.headers.get("x-forwarded-for") ?? "local",
      userAgent: request.headers.get("user-agent"),
    });

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to execute NDA";
    const status = message.startsWith("Forbidden") ? 403 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
