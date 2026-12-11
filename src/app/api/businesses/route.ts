import { NextResponse } from "next/server";
import { requireApiAuth } from "@/modules/auth/session";
import { businessWizardSchema } from "@/modules/businesses/listing.schemas";
import {
  createSellerListing,
  queryMarketplaceListings,
} from "@/modules/businesses/listing.service";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const sortParam = searchParams.get("sort");
    const validSort =
      sortParam === "recent" ||
      sortParam === "price_asc" ||
      sortParam === "price_desc" ||
      sortParam === "revenue_desc" ||
      sortParam === "profit_desc"
        ? sortParam
        : "featured";

    const result = await queryMarketplaceListings({
      q: searchParams.get("q") ?? undefined,
      country: searchParams.get("country") ?? undefined,
      category: searchParams.get("category") ?? undefined,
      priceBand: searchParams.get("priceBand") ?? undefined,
      verifiedOnly: searchParams.get("verifiedOnly") === "true",
      minYear: searchParams.get("minYear") ? Number(searchParams.get("minYear")) : undefined,
      minRevenueUsd: searchParams.get("minRevenueUsd")
        ? Number(searchParams.get("minRevenueUsd"))
        : undefined,
      minProfitUsd: searchParams.get("minProfitUsd")
        ? Number(searchParams.get("minProfitUsd"))
        : undefined,
      minReadiness: searchParams.get("minReadiness")
        ? Number(searchParams.get("minReadiness"))
        : undefined,
      sort: validSort,
      page: searchParams.get("page") ? Number(searchParams.get("page")) : 1,
      pageSize: searchParams.get("pageSize") ? Number(searchParams.get("pageSize")) : 12,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("GET /api/businesses error:", error);
    return NextResponse.json({ error: "Failed to load listings" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireApiAuth(["SELLER", "ADMIN"], "listings:create");
    if ("error" in auth) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const body = await request.json();
    const parsed = businessWizardSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const created = await createSellerListing({
      ownerId: auth.user.id,
      input: parsed.data,
    });

    return NextResponse.json(
      {
        businessId: created.business.id,
        slug: created.business.slug,
        listingId: created.listing.id,
        verificationStatus: created.listing.verificationStatus,
      },
      { status: 201 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create listing";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
