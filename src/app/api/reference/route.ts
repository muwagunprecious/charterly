import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const [countries, categories, regulators] = await Promise.all([
    prisma.country.findMany({ where: { isSupported: true }, orderBy: { name: "asc" } }),
    prisma.businessCategory.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.regulator.findMany({ include: { country: true }, orderBy: { name: "asc" } }),
  ]);

  return NextResponse.json({ countries, categories, regulators });
}
