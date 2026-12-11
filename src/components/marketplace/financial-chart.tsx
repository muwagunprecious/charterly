"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

export interface FinancialHistoryPoint {
  periodLabel: string;
  revenueUsd: number;
  netProfitUsd: number;
}

export function FinancialPerformanceChart({
  data,
}: {
  data: FinancialHistoryPoint[];
}) {
  if (!data || data.length === 0) {
    return null;
  }

  const chartData = data.map((d) => ({
    period: d.periodLabel,
    RevenueM: Number((d.revenueUsd / 1_000_000).toFixed(2)),
    NetProfitM: Number((d.netProfitUsd / 1_000_000).toFixed(2)),
  }));

  return (
    <div className="h-60 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis
            dataKey="period"
            tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
            axisLine={{ stroke: "var(--border)" }}
            tickLine={false}
          />
          <YAxis
            tickFormatter={(v) => `$${v}M`}
            tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
            axisLine={false}
            tickLine={false}
            width={52}
          />
          <Tooltip
            formatter={(value) => [`$${value}M`, ""]}
            contentStyle={{
              backgroundColor: "var(--surface-elevated)",
              borderColor: "var(--border)",
              borderRadius: "8px",
              fontSize: "12px",
            }}
          />
          <Bar dataKey="RevenueM" name="Revenue ($M)" fill="var(--primary)" radius={[4, 4, 0, 0]} />
          <Bar dataKey="NetProfitM" name="Net profit ($M)" fill="#64748b" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
