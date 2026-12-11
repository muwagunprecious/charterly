import { NextResponse } from "next/server";
import type { DataRoomCategory } from "@prisma/client";
import { requireApiAuth } from "@/modules/auth/session";
import { uploadDataRoomDocument } from "@/modules/dataroom/storage.service";

const VALID_CATEGORIES = new Set<DataRoomCategory>([
  "CORPORATE_DOCUMENTS",
  "REGULATORY_DOCUMENTS",
  "FINANCIAL_STATEMENTS",
  "TAX_DOCUMENTS",
  "COMPLIANCE_AML_KYC",
  "OPERATIONS",
  "SHAREHOLDER_INFORMATION",
  "CUSTOMER_MERCHANT_INFO",
  "CONTRACTS_INTEGRATIONS",
  "ADDITIONAL_DOCUMENTS",
]);

export async function POST(request: Request) {
  try {
    const auth = await requireApiAuth(["SELLER", "ADMIN"]);
    if ("error" in auth) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const formData = await request.formData();
    const businessId = String(formData.get("businessId") ?? "");
    const category = String(formData.get("category") ?? "") as DataRoomCategory;
    const title = String(formData.get("title") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim();
    const expiresAtRaw = String(formData.get("expiresAt") ?? "").trim();
    const file = formData.get("file");

    if (!businessId || !title || !VALID_CATEGORIES.has(category)) {
      return NextResponse.json(
        { error: "businessId, valid category, and title are required" },
        { status: 400 }
      );
    }

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Document file is required" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const doc = await uploadDataRoomDocument({
      businessId,
      uploaderId: auth.user.id,
      uploaderRole: auth.user.role,
      category,
      title,
      description: description || undefined,
      fileName: file.name,
      mimeType: file.type || "application/octet-stream",
      buffer,
      expiresAt: expiresAtRaw ? new Date(expiresAtRaw) : null,
    });

    return NextResponse.json({ document: doc }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Upload failed";
    const status = message.startsWith("Forbidden") ? 403 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
