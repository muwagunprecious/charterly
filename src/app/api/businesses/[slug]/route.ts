import { NextResponse } from "next/server";
import { getCurrentUser, requireApiAuth } from "@/modules/auth/session";
import { getBusinessDetailBySlug } from "@/modules/businesses/listing.service";
import { prisma } from "@/lib/db";
import { recordAuditLog } from "@/modules/audit/audit.service";
import { calculateImpliedEarningsMultiple } from "@/modules/businesses/financials";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const user = await getCurrentUser();
    const detail = await getBusinessDetailBySlug(
      slug,
      user ? { id: user.id, role: user.role } : null
    );

    if (!detail) {
      return NextResponse.json({ error: "Listing not found" }, { status: 404 });
    }

    return NextResponse.json(detail);
  } catch (error) {
    console.error("GET /api/businesses/[slug] error:", error);
    return NextResponse.json({ error: "Failed to fetch listing" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const auth = await requireApiAuth(["SELLER", "ADMIN"]);
    if ("error" in auth) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { slug } = await context.params;
    const business = await prisma.business.findUnique({
      where: { slug },
      include: { listing: true },
    });

    if (!business || !business.listing) {
      return NextResponse.json({ error: "Business not found" }, { status: 404 });
    }

    if (business.ownerId !== auth.user.id && auth.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = (await request.json()) as {
      summary?: string;
      description?: string;
      askingPriceMinUsd?: number;
      askingPriceMaxUsd?: number;
      annualRevenueUsd?: number;
      netProfitUsd?: number;
      status?: "ACTIVE" | "PAUSED" | "SUBMITTED";
      submitForReview?: boolean;
    };

    const nextMin = body.askingPriceMinUsd ?? Number(business.listing.askingPriceMinUsd);
    const nextMax = body.askingPriceMaxUsd ?? Number(business.listing.askingPriceMaxUsd);
    const nextProfit = body.netProfitUsd ?? Number(business.listing.netProfitUsd);

    const multiple = calculateImpliedEarningsMultiple({
      askingPriceMinUsd: nextMin,
      askingPriceMaxUsd: nextMax,
      netProfitUsd: nextProfit,
    }).multiple;

    await prisma.$transaction([
      prisma.business.update({
        where: { id: business.id },
        data: {
          summary: body.summary ?? business.summary,
          description: body.description ?? business.description,
        },
      }),
      prisma.businessListing.update({
        where: { id: business.listing.id },
        data: {
          askingPriceMinUsd: nextMin,
          askingPriceMaxUsd: nextMax,
          annualRevenueUsd: body.annualRevenueUsd ?? business.listing.annualRevenueUsd,
          netProfitUsd: nextProfit,
          impliedMultiple: multiple,
          status:
            body.submitForReview
              ? "SUBMITTED"
              : body.status === "PAUSED" || body.status === "ACTIVE"
                ? body.status
                : business.listing.status,
          verificationStatus: body.submitForReview
            ? "PENDING_VERIFICATION"
            : business.listing.verificationStatus,
        },
      }),
    ]);

    await recordAuditLog({
      actorId: auth.user.id,
      actorRole: auth.user.role,
      action: "BUSINESS_LISTING_UPDATED",
      targetType: "Business",
      targetId: business.id,
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("PATCH /api/businesses/[slug] error:", error);
    return NextResponse.json({ error: "Failed to update listing" }, { status: 500 });
  }
}
