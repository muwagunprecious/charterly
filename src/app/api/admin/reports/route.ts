import { NextResponse } from "next/server";
import { prisma, decimalToNumber } from "@/lib/db";
import { requireApiAuth } from "@/modules/auth/session";
import { recordAuditLog, verifyAuditLogChain } from "@/modules/audit/audit.service";

export async function GET(request: Request) {
  const auth = await requireApiAuth(["ADMIN"], "reports:export");
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { searchParams } = new URL(request.url);
  const reportType = searchParams.get("type") ?? "listings";
  const format = searchParams.get("format") ?? "json";

  if (reportType === "audit") {
    const [logs, integrity] = await Promise.all([
      prisma.auditLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 250,
        include: { actor: { select: { email: true, fullName: true } } },
      }),
      verifyAuditLogChain(250),
    ]);

    if (format === "csv") {
      const header = "timestamp,actor_email,actor_role,action,target_type,target_id,entry_hash\n";
      const rows = logs
        .map((l) =>
          [
            l.createdAt.toISOString(),
            csvCell(l.actor?.email ?? "SYSTEM"),
            csvCell(l.actorRole ?? ""),
            csvCell(l.action),
            csvCell(l.targetType),
            csvCell(l.targetId ?? ""),
            csvCell(l.entryHash),
          ].join(",")
        )
        .join("\n");
      return new NextResponse(header + rows, {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="charterly-audit-logs.csv"`,
        },
      });
    }

    return NextResponse.json({ logs, integrity });
  }

  const listings = await prisma.businessListing.findMany({
    include: {
      business: { include: { country: true, category: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  if (format === "csv") {
    const header = "business,country,category,verification_status,listing_status,revenue_usd,net_profit_usd,asking_min_usd,asking_max_usd,readiness_pct,demo_data\n";
    const rows = listings
      .map((l) =>
        [
          csvCell(l.business.name),
          csvCell(l.business.country.name),
          csvCell(l.business.category.name),
          l.verificationStatus,
          l.status,
          decimalToNumber(l.annualRevenueUsd),
          decimalToNumber(l.netProfitUsd),
          decimalToNumber(l.askingPriceMinUsd),
          decimalToNumber(l.askingPriceMaxUsd),
          l.dataRoomReadinessPct,
          l.business.isDemonstrationData,
        ].join(",")
      )
      .join("\n");
    return new NextResponse(header + rows, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="charterly-marketplace-report.csv"`,
      },
    });
  }

  return NextResponse.json({ listings });
}

export async function PATCH(request: Request) {
  const auth = await requireApiAuth(["ADMIN"]);
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = (await request.json()) as {
    reportId?: string;
    status?: "RESOLVED" | "DISMISSED" | "INVESTIGATING";
    resolution?: string;
  };
  if (!body.reportId || !body.status) {
    return NextResponse.json({ error: "reportId and status required" }, { status: 400 });
  }

  const updated = await prisma.report.update({
    where: { id: body.reportId },
    data: {
      status: body.status,
      resolution: body.resolution ?? null,
      reviewedById: auth.user.id,
    },
  });

  await recordAuditLog({
    actorId: auth.user.id,
    actorRole: "ADMIN",
    action: "ADMIN_REPORT_UPDATED",
    targetType: "Report",
    targetId: updated.id,
    metadata: { status: body.status },
  });

  return NextResponse.json({ report: updated });
}

function csvCell(val: string): string {
  const safe = val.replace(/"/g, '""');
  return `"${safe}"`;
}
