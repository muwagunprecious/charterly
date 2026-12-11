import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireApiAuth } from "@/modules/auth/session";
import { recordAuditLog } from "@/modules/audit/audit.service";

export async function POST(request: Request) {
  const auth = await requireApiAuth(["ADMIN"], "countries:manage");
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await request.json()) as {
    kind?: "COUNTRY" | "REGULATOR" | "CATEGORY";
    code?: string;
    name?: string;
    region?: string;
    currencyCode?: string;
    changeOfControlFramework?: string;
    typicalApprovalWindowMonths?: string;
    countryId?: string;
    shortName?: string;
    website?: string;
    changeOfControlRules?: string;
    slug?: string;
    description?: string;
  };

  if (body.kind === "COUNTRY" && body.code && body.name) {
    const country = await prisma.country.create({
      data: {
        code: body.code.toUpperCase(),
        name: body.name,
        region: body.region || "Africa",
        currencyCode: body.currencyCode || "USD",
        changeOfControlFramework: body.changeOfControlFramework || "Central Bank Regulatory Approval",
        typicalApprovalWindowMonths: body.typicalApprovalWindowMonths || "4–8 months",
      },
    });
    await recordAuditLog({
      actorId: auth.user.id,
      actorRole: "ADMIN",
      action: "ADMIN_COUNTRY_CREATED",
      targetType: "Country",
      targetId: country.id,
    });
    return NextResponse.json({ country }, { status: 201 });
  }

  if (body.kind === "REGULATOR" && body.countryId && body.name && body.shortName) {
    const regulator = await prisma.regulator.create({
      data: {
        countryId: body.countryId,
        name: body.name,
        shortName: body.shortName,
        website: body.website || null,
        changeOfControlRules: body.changeOfControlRules || "Prior written regulatory consent required.",
      },
    });
    await recordAuditLog({
      actorId: auth.user.id,
      actorRole: "ADMIN",
      action: "ADMIN_REGULATOR_CREATED",
      targetType: "Regulator",
      targetId: regulator.id,
    });
    return NextResponse.json({ regulator }, { status: 201 });
  }

  if (body.kind === "CATEGORY" && body.slug && body.name) {
    const category = await prisma.businessCategory.create({
      data: {
        slug: body.slug,
        name: body.name,
        description: body.description || body.name,
      },
    });
    return NextResponse.json({ category }, { status: 201 });
  }

  return NextResponse.json({ error: "Invalid reference data payload" }, { status: 400 });
}
