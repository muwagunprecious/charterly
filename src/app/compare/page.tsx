"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Scale, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useCompare } from "@/components/providers/compare-provider";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  VerificationBadge,
} from "@/components/ui/primitives";
import { formatAskingRange, formatNumberCompact, formatUsdCompact } from "@/lib/utils";

interface ComparedBusiness {
  listingId: string;
  slug: string;
  name: string;
  countryName: string;
  categoryName: string;
  regulatorName: string;
  yearEstablished: number;
  annualRevenueUsd: number;
  netProfitUsd: number;
  annualTxVolumeUsd: number | null;
  activeMerchantsCount: number | null;
  askingPriceMinUsd: number;
  askingPriceMaxUsd: number;
  askingMidpointUsd: number;
  impliedMultiple: number | null;
  dataRoomReadinessPct: number;
  verificationStatus: string;
}

export default function ComparePage() {
  const { items, removeItem, clearAll } = useCompare();
  const [rows, setRows] = React.useState<ComparedBusiness[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [groupName, setGroupName] = React.useState("");
  const [savingGroup, setSavingGroup] = React.useState(false);

  React.useEffect(() => {
    if (items.length === 0) {
      return;
    }
    const ids = items.map((i) => i.listingId).join(",");
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) setLoading(true);
    });
    fetch(`/api/businesses/compare?ids=${encodeURIComponent(ids)}`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) setRows(data.items ?? []);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [items]);

  const activeRows = items.length === 0 ? [] : rows;

  async function saveComparisonGroup() {
    if (activeRows.length < 2) return;
    setSavingGroup(true);
    try {
      const res = await fetch("/api/businesses/compare", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: groupName.trim() || "Saved Comparison",
          listingIds: activeRows.map((r) => r.listingId),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Sign in as a buyer to save comparison groups");
        return;
      }
      toast.success("Comparison group saved to your buyer dashboard");
      setGroupName("");
    } finally {
      setSavingGroup(false);
    }
  }

  const maxRev = activeRows.length > 1 ? Math.max(...activeRows.map((r) => r.annualRevenueUsd)) : null;
  const maxProfit = activeRows.length > 1 ? Math.max(...activeRows.map((r) => r.netProfitUsd)) : null;
  const minAsking = activeRows.length > 1 ? Math.min(...activeRows.map((r) => r.askingMidpointUsd)) : null;
  const maxReadiness = activeRows.length > 1 ? Math.max(...activeRows.map((r) => r.dataRoomReadinessPct)) : null;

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
          <div className="flex flex-wrap items-center gap-2">
            {activeRows.length >= 2 ? (
              <div className="flex items-center gap-2">
                <Input
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="Comparison name..."
                  className="h-9 w-44 text-xs"
                />
                <Button size="sm" onClick={saveComparisonGroup} disabled={savingGroup}>
                  Save group
                </Button>
              </div>
            ) : null}
            <Button variant="secondary" size="sm" onClick={clearAll}>
              Clear all
            </Button>
          </div>
        ) : null}
      </div>

      {activeRows.length === 0 && !loading ? (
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
                <td className="p-4 font-medium text-[var(--muted-foreground)]">Verification status</td>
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
                <td className="p-4 font-medium text-[var(--muted-foreground)]">Year established</td>
                {activeRows.map((r) => (
                  <td key={r.listingId} className="p-4 tabular-nums">
                    {r.yearEstablished}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[var(--muted-foreground)]">Annual revenue</td>
                {rows.map((r) => {
                  const isBest = maxRev !== null && r.annualRevenueUsd === maxRev;
                  return (
                    <td key={r.listingId} className="p-4 tabular-nums font-semibold">
                      <span className="inline-flex items-center gap-1.5">
                        {formatUsdCompact(r.annualRevenueUsd)}
                        {isBest ? (
                          <Badge variant="verified" className="text-[10px]">
                            <CheckCircle2 className="h-3 w-3" /> Highest
                          </Badge>
                        ) : null}
                      </span>
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[var(--muted-foreground)]">Net profit</td>
                {rows.map((r) => {
                  const isBest = maxProfit !== null && r.netProfitUsd === maxProfit;
                  return (
                    <td key={r.listingId} className="p-4 tabular-nums font-semibold">
                      <span className="inline-flex items-center gap-1.5">
                        {formatUsdCompact(r.netProfitUsd)}
                        {isBest ? (
                          <Badge variant="verified" className="text-[10px]">
                            <CheckCircle2 className="h-3 w-3" /> Highest
                          </Badge>
                        ) : null}
                      </span>
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[var(--muted-foreground)]">Annual tx volume</td>
                {activeRows.map((r) => (
                  <td key={r.listingId} className="p-4 tabular-nums">
                    {r.annualTxVolumeUsd ? formatUsdCompact(r.annualTxVolumeUsd) : "Post-NDA"}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[var(--muted-foreground)]">Active merchants</td>
                {activeRows.map((r) => (
                  <td key={r.listingId} className="p-4 tabular-nums">
                    {r.activeMerchantsCount ? formatNumberCompact(r.activeMerchantsCount) : "N/A"}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-medium text-[var(--muted-foreground)]">Asking price range</td>
                {rows.map((r) => {
                  const isLowest = minAsking !== null && r.askingMidpointUsd === minAsking;
                  return (
                    <td key={r.listingId} className="p-4 tabular-nums font-semibold">
                      <span className="inline-flex items-center gap-1.5">
                        {formatAskingRange(r.askingPriceMinUsd, r.askingPriceMaxUsd)}
                        {isLowest ? (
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
                <td className="p-4 font-medium text-[var(--muted-foreground)]">Data room readiness</td>
                {rows.map((r) => {
                  const isBest = maxReadiness !== null && r.dataRoomReadinessPct === maxReadiness;
                  return (
                    <td key={r.listingId} className="p-4 tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        {r.dataRoomReadinessPct}%
                        {isBest ? (
                          <Badge variant="verified" className="text-[10px]">
                            Most complete
                          </Badge>
                        ) : null}
                      </span>
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
