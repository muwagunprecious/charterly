import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

interface HubMetric {
  code: string;
  name: string;
  region: string;
  regulator: string;
  window: string;
  count: number;
  x: number;
  y: number;
}

export function AfricaMapVisual({
  countryCounts,
}: {
  countryCounts: Record<string, number>;
}) {
  const hubs: HubMetric[] = [
    {
      code: "NG",
      name: "Nigeria",
      region: "West Africa",
      regulator: "CBN",
      window: "4–9 mo",
      count: countryCounts["NG"] ?? 0,
      x: 174,
      y: 158,
    },
    {
      code: "KE",
      name: "Kenya",
      region: "East Africa",
      regulator: "CBK",
      window: "3–6 mo",
      count: countryCounts["KE"] ?? 0,
      x: 278,
      y: 192,
    },
    {
      code: "GH",
      name: "Ghana",
      region: "West Africa",
      regulator: "BoG",
      window: "4–7 mo",
      count: countryCounts["GH"] ?? 0,
      x: 132,
      y: 162,
    },
    {
      code: "ZA",
      name: "South Africa",
      region: "Southern Africa",
      regulator: "NCR / SARB",
      window: "3–5 mo",
      count: countryCounts["ZA"] ?? 0,
      x: 222,
      y: 318,
    },
    {
      code: "UG",
      name: "Uganda",
      region: "East Africa",
      regulator: "BoU",
      window: "5–9 mo",
      count: countryCounts["UG"] ?? 0,
      x: 256,
      y: 184,
    },
    {
      code: "RW",
      name: "Rwanda",
      region: "East Africa",
      regulator: "BNR",
      window: "3–6 mo",
      count: countryCounts["RW"] ?? 0,
      x: 244,
      y: 204,
    },
    {
      code: "SN",
      name: "Senegal",
      region: "WAEMU",
      regulator: "BCEAO",
      window: "4–8 mo",
      count: countryCounts["SN"] ?? 0,
      x: 74,
      y: 128,
    },
  ];

  return (
    <div className="overflow-hidden rounded-2xl border border-[#e2e8f0] bg-[var(--surface-elevated)] dark:border-slate-800">
      <div className="flex flex-col justify-between gap-3 border-b border-[#e2e8f0] px-6 py-5 dark:border-slate-800 sm:flex-row sm:items-center sm:px-8">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0b5cff] dark:text-[#608aff]">
            Regulatory Coverage
          </p>
          <h3 className="mt-1 text-lg font-normal tracking-[-0.015em] text-[var(--foreground)]">
            Active African central bank corridors
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--muted-foreground)]">
          <span className="font-mono tabular-nums text-[var(--foreground)]">
            7 jurisdictions
          </span>
          <span className="h-3 w-px bg-[var(--border)]" />
          <span>Change-of-control timelines tracked per charter</span>
        </div>
      </div>

      <div className="grid lg:grid-cols-12">
        {/* Clean monochrome cartographic plate */}
        <div className="flex flex-col justify-between border-b border-[#e2e8f0] bg-[#f6f8fb] p-6 dark:border-slate-800 dark:bg-[#0e1420] lg:col-span-5 lg:border-b-0 lg:border-r lg:p-7">
          <svg
            viewBox="0 0 360 365"
            className="mx-auto h-64 w-full max-w-[300px] sm:h-72"
            role="img"
            aria-label="Pan-African licensed financial institution corridors"
          >
            <defs>
              <pattern
                id="charterly-arch-grid"
                width="28"
                height="28"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 28 0 L 0 0 0 28"
                  fill="none"
                  className="stroke-slate-300/50 dark:stroke-slate-700/40"
                  strokeWidth="0.75"
                />
              </pattern>
            </defs>

            <rect
              width="360"
              height="365"
              fill="url(#charterly-arch-grid)"
              rx="10"
            />

            {/* Crisp Africa silhouette */}
            <path
              d="M126 36 L195 32 L245 48 L266 78 L286 118 L314 146 L298 188 L284 226 L262 272 L236 322 L212 340 L194 316 L186 274 L168 232 L162 192 L134 176 L98 172 L72 152 L66 116 L84 80 L108 52 Z"
              className="fill-white stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700"
              strokeWidth="1.25"
            />

            {/* Inter-corridor settlement vectors */}
            <path
              d="M74 128 L132 162 L174 158 L256 184 L278 192 M256 184 L244 204 L222 318"
              fill="none"
              stroke="#0b5cff"
              strokeOpacity="0.45"
              strokeWidth="1.25"
              strokeDasharray="3 3"
            />

            {hubs.map((hub) => (
              <g key={hub.code} transform={`translate(${hub.x}, ${hub.y})`}>
                <circle
                  r="6.5"
                  className="fill-white stroke-[#0b5cff] dark:fill-slate-950"
                  strokeWidth="1.5"
                />
                <circle r="2.2" fill="#0b5cff" />
                <text
                  x="10"
                  y="3"
                  fontSize="9.5"
                  fontWeight="600"
                  className="fill-slate-800 font-mono dark:fill-slate-200"
                >
                  {hub.code}
                </text>
              </g>
            ))}
          </svg>

          <div className="mt-4 flex items-center justify-between border-t border-[#e2e8f0] pt-3 text-[11px] text-[var(--muted-foreground)] dark:border-slate-800">
            <span className="font-mono uppercase tracking-wider">West · East · Southern</span>
            <span>Cross-border M&amp;A coverage</span>
          </div>
        </div>

        {/* Tabular jurisdiction register */}
        <div className="flex flex-col justify-between lg:col-span-7">
          <div className="hidden grid-cols-12 border-b border-[#e2e8f0] bg-[#f8fafc] px-6 py-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)] dark:border-slate-800 dark:bg-slate-900/50 sm:grid">
            <span className="col-span-4">Jurisdiction</span>
            <span className="col-span-3">Regulator</span>
            <span className="col-span-3">CoC Window</span>
            <span className="col-span-2 text-right">Mandates</span>
          </div>

          <div className="divide-y divide-[#e2e8f0] dark:divide-slate-800">
            {hubs.map((hub) => (
              <Link
                key={hub.code}
                href={`/businesses?country=${hub.code}`}
                className="group grid grid-cols-12 items-center gap-2 px-6 py-3.5 text-sm transition-colors hover:bg-[#f6f8fb] dark:hover:bg-slate-800/40"
              >
                <div className="col-span-6 flex items-center gap-3 sm:col-span-4">
                  <span className="inline-flex h-6 w-8 shrink-0 items-center justify-center rounded border border-[#cbd5e1] bg-[#f8fafc] font-mono text-[11px] font-semibold text-[#0f172a] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    {hub.code}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[var(--foreground)] group-hover:text-[#0b5cff] dark:group-hover:text-[#608aff]">
                      {hub.name}
                    </p>
                  </div>
                </div>

                <div className="col-span-3 hidden text-xs font-medium text-[var(--muted-foreground)] sm:block">
                  {hub.regulator}
                </div>

                <div className="col-span-4 tabular-nums text-xs text-[var(--muted-foreground)] sm:col-span-3">
                  <span className="sm:hidden">{hub.regulator} · </span>
                  {hub.window}
                </div>

                <div className="col-span-2 flex items-center justify-end gap-1.5 text-xs font-semibold tabular-nums text-[var(--foreground)] group-hover:text-[#0b5cff] dark:group-hover:text-[#608aff]">
                  <span>{hub.count}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[var(--muted-foreground)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0b5cff]" />
                </div>
              </Link>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e2e8f0] bg-[#f8fafc] px-6 py-3 text-[11px] text-[var(--muted-foreground)] dark:border-slate-800 dark:bg-slate-900/40">
            <span>Statutory change-of-control approval required by local central bank</span>
            <Link
              href="/how-it-works"
              className="font-medium text-[#0b5cff] hover:underline dark:text-[#608aff]"
            >
              Regulatory workflow guide
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
