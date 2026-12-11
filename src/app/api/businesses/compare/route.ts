import { NextResponse } from "next/server";
import { prisma, decimalToNumber } from "@/lib/db";
import { requireApiAuth } from "@/modules/auth/session";
import { calculateImpliedEarningsMultiple } from "@/modules/businesses/financials";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const idsParam = searchParams.get("ids") ?? "";
    const ids = idsParam
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 3);

    if (ids.length === 0) {
      return NextResponse.json({ items: [] });
    }

    const listings = await prisma.businessListing.findMany({
      where: {
        id: { in: ids },
        deletedAt: null,
      },
      include: {
        business: {
          include: {
            country: true,
            category: true,
            licences: { include: { regulator: true }, take: 1 },
          },
        },
      },
    });

    const items = listings.map((l) => {
      const minUsd = decimalToNumber(l.askingPriceMinUsd);
      const maxUsd = decimalToNumber(l.askingPriceMaxUsd);
      const profitUsd = decimalToNumber(l.netProfitUsd);
      const revUsd = decimalToNumber(l.annualRevenueUsd);
      const multiple =
        l.impliedMultiple !== null
          ? decimalToNumber(l.impliedMultiple)
          : calculateImpliedEarningsMultiple({
              askingPriceMinUsd: minUsd,
              askingPriceMaxUsd: maxUsd,
              netProfitUsd: profitUsd,
            }).multiple;

      return {
        listingId: l.id,
        slug: l.business.slug,
        name: l.business.name,
        countryName: l.business.country.name,
        categoryName: l.business.category.name,
        regulatorName: l.business.licences[0]?.regulator.name ?? "—",
        yearEstablished: l.business.yearEstablished,
        annualRevenueUsd: revUsd,
        netProfitUsd: profitUsd,
        annualTxVolumeUsd: l.annualTxVolumeUsd ? decimalToNumber(l.annualTxVolumeUsd) : null,
        activeMerchantsCount: l.business.activeMerchantsCount,
        askingPriceMinUsd: minUsd,
        askingPriceMaxUsd: maxUsd,
        askingMidpointUsd: (minUsd + maxUsd) / 2,
        impliedMultiple: multiple,
        dataRoomReadinessPct: l.dataRoomReadinessPct,
        verificationStatus: l.verificationStatus,
      };
    });

    return NextResponse.json({ items });
  } catch (error) {
    console.error("Compare GET error:", error);
    return NextResponse.json({ error: "Failed to load comparison" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireApiAuth(["BUYER", "ADMIN"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await request.json()) as { name?: string; listingIds?: string[] };
  const listingIds = (body.listingIds ?? []).slice(0, 3);
  if (listingIds.length < 2) {
    return NextResponse.json({ error: "Select at least 2 businesses to save a comparison" }, { status: 400 });
  }

  const group = await prisma.comparisonGroup.create({
    data: {
      userId: auth.user.id,
      name: body.name?.trim() || `Comparison (${new Date().toLocaleDateString()})`,
      items: {
        create: listingIds.map((listingId, index) => ({
          listingId,
          position: index,
        })),
      },
    },
    include: { items: true },
  });

  return NextResponse.json({ group }, { status: 201 });
}
