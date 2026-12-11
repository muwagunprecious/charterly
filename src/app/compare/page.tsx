"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Scale, Trash2 } from "lucide-react";
import { useCompare } from "@/components/providers/compare-provider";
import { useDemoStore } from "@/components/providers/demo-store-provider";
import { Badge, Button, Card, EmptyState, VerificationBadge } from "@/components/ui/primitives";
import { formatAskingRange, formatNumberCompact, formatUsdCompact } from "@/lib/utils";

export default function ComparePage() {
  const { items, removeItem, clearAll } = useCompare();
  const { businesses } = useDemoStore();

  const activeRows = React.useMemo(
    () =>
      items
        .map((it) => businesses.find((b) => b.listingId === it.listingId))
        .filter((b): b is NonNullable<typeof b> => Boolean(b)),
    [items, businesses]
  );

  const maxRev = activeRows.length > 1 ? Math.max(...activeRows.map((r) => r.annualRevenueUsd)) : null;
  const maxProfit = activeRows.length > 1 ? Math.max(...activeRows.map((r) => r.netProfitUsd)) : null;
  const minAsking =
    activeRows.length > 1
      ? Math.min(...activeRows.map((r) => (r.askingPriceMinUsd + r.askingPriceMaxUsd) / 2))
      : null;
  const maxReadiness =
    activeRows.length > 1 ? Math.max(...activeRows.map((r) => r.dataRoomReadinessPct)) : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/businesses"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to marketplace
          </Link>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--foreground)]">
            Business comparison engine
          </h1>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            Compare up to three licensed financial businesses side by side across regulatory and
            financial metrics.
          </p>
        </div>

        {activeRows.length > 0 ? (
          <Button variant="secondary" size="sm" onClick={clearAll}>
            Clear all
          </Button>
        ) : null}
      </div>

      {activeRows.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={Scale}
            title="No businesses selected for comparison"
            description="Check the Compare option on up to three business cards in the marketplace to benchmark revenue, profit, valuation multiples, and data room readiness."
            action={
              <Link href="/businesses">
                <Button>Browse listings</Button>
              </Link>
            }
          />
        </div>
      ) : (
        <Card className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--surface)]">
                <th className="w-52 p-4 text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                  Metric
                </th>
                {activeRows.map((r) => (
                  <th key={r.listingId} className="p-4 align-top">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/businesses/${r.slug}`}
                          className="text-base font-semibold text-[var(--foreground)] hover:text-[var(--primary)]"
                        >
                          {r.name}
                        </Link>
                        <p className="text-xs font-normal text-[var(--muted-foreground)]">
                          {r.countryName} · {r.categoryName}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(r.listingId)}
                        title="Remove from comparison"
                        className="rounded p-1 text-[var(--muted-foreground)] hover:bg-[var(--background)] hover:text-[var(--status-rejected-text)]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              <tr>
                <td className="p-4 font-medium text-[var(--muted-foreground)]">Verification</td>
                {activeRows.map((r) => (
                  <td key={r.listingId} className="p-4">
                    <VerificationBadge status={r.verificationStatus} />
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[var(--muted-foreground)]">Regulator</td>
                {activeRows.map((r) => (
                  <td key={r.listingId} className="p-4 font-medium">
                    {r.regulatorName}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[var(--muted-foreground)]">Established</td>
                {activeRows.map((r) => (
                  <td key={r.listingId} className="p-4 tabular-nums">
                    {r.yearEstablished}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[var(--muted-foreground)]">Annual revenue</td>
                {activeRows.map((r) => (
                  <td key={r.listingId} className="p-4 tabular-nums font-semibold">
                    <span className="inline-flex items-center gap-1.5">
                      {formatUsdCompact(r.annualRevenueUsd)}
                      {maxRev !== null && r.annualRevenueUsd === maxRev ? (
                        <Badge variant="verified" className="text-[10px]">
                          <CheckCircle2 className="h-3 w-3" /> Highest
                        </Badge>
                      ) : null}
                    </span>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[var(--muted-foreground)]">Net profit</td>
                {activeRows.map((r) => (
                  <td key={r.listingId} className="p-4 tabular-nums font-semibold">
                    <span className="inline-flex items-center gap-1.5">
                      {formatUsdCompact(r.netProfitUsd)}
                      {maxProfit !== null && r.netProfitUsd === maxProfit ? (
                        <Badge variant="verified" className="text-[10px]">
                          <CheckCircle2 className="h-3 w-3" /> Highest
                        </Badge>
                      ) : null}
                    </span>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[var(--muted-foreground)]">Annual volume</td>
                {activeRows.map((r) => (
                  <td key={r.listingId} className="p-4 tabular-nums">
                    {r.annualTxVolumeUsd ? formatUsdCompact(r.annualTxVolumeUsd) : "Post-NDA"}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[var(--muted-foreground)]">Merchants</td>
                {activeRows.map((r) => (
                  <td key={r.listingId} className="p-4 tabular-nums">
                    {r.activeMerchantsCount ? formatNumberCompact(r.activeMerchantsCount) : "N/A"}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[var(--muted-foreground)]">Asking range</td>
                {activeRows.map((r) => {
                  const mid = (r.askingPriceMinUsd + r.askingPriceMaxUsd) / 2;
                  return (
                    <td key={r.listingId} className="p-4 tabular-nums font-semibold">
                      <span className="inline-flex items-center gap-1.5">
                        {formatAskingRange(r.askingPriceMinUsd, r.askingPriceMaxUsd)}
                        {minAsking !== null && mid === minAsking ? (
                          <Badge variant="sage" className="text-[10px]">
                            Lowest asking
                          </Badge>
                        ) : null}
                      </span>
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[var(--muted-foreground)]">Implied multiple</td>
                {activeRows.map((r) => (
                  <td key={r.listingId} className="p-4 tabular-nums">
                    {r.impliedMultiple ? `${r.impliedMultiple.toFixed(1)}× earnings` : "N/A"}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[var(--muted-foreground)]">Data room</td>
                {activeRows.map((r) => (
                  <td key={r.listingId} className="p-4 tabular-nums">
                    <span className="inline-flex items-center gap-1.5">
                      {r.dataRoomReadinessPct}%
                      {maxReadiness !== null && r.dataRoomReadinessPct === maxReadiness ? (
                        <Badge variant="verified" className="text-[10px]">
                          Most complete
                        </Badge>
                      ) : null}
                    </span>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
