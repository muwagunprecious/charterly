import Link from "next/link";
import { ArrowUpRight, Globe2, Lock, ShieldCheck } from "lucide-react";

interface HubMetric {
  code: string;
  name: string;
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
    { code: "SN", name: "Senegal", regulator: "BCEAO", window: "4–8 mo", count: countryCounts["SN"] ?? 0, x: 74, y: 128 },
    { code: "GH", name: "Ghana", regulator: "BoG", window: "4–7 mo", count: countryCounts["GH"] ?? 0, x: 132, y: 162 },
    { code: "NG", name: "Nigeria", regulator: "CBN", window: "4–9 mo", count: countryCounts["NG"] ?? 0, x: 174, y: 158 },
    { code: "UG", name: "Uganda", regulator: "BoU", window: "5–9 mo", count: countryCounts["UG"] ?? 0, x: 256, y: 184 },
    { code: "RW", name: "Rwanda", regulator: "BNR", window: "3–6 mo", count: countryCounts["RW"] ?? 0, x: 244, y: 204 },
    { code: "KE", name: "Kenya", regulator: "CBK", window: "3–6 mo", count: countryCounts["KE"] ?? 0, x: 278, y: 192 },
    { code: "ZA", name: "South Africa", regulator: "NCR / SARB", window: "3–5 mo", count: countryCounts["ZA"] ?? 0, x: 222, y: 318 },
  ];

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0b0c0e] p-6 text-white sm:p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 65% 55% at 80% 15%, rgba(11, 92, 255, 0.16), transparent 60%), radial-gradient(ellipse 50% 50% at 15% 85%, rgba(124, 96, 56, 0.18), transparent 65%)",
        }}
      />

      <div className="relative flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-4">
        <div className="flex items-center gap-2">
          <Globe2 className="h-4 w-4 text-[#0b5cff]" />
          <span className="text-xs font-semibold uppercase tracking-wider text-white/75">
            Pan-African Regulatory Corridors
          </span>
        </div>
        <span className="rounded-full bg-[#d9f900] px-3 py-0.5 text-[11px] font-semibold text-[#0b0c0e]">
          7 Active Jurisdictions
        </span>
      </div>

      <div className="relative mt-6 grid items-center gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <svg
            viewBox="0 0 360 365"
            className="mx-auto h-64 w-full max-w-[300px] sm:h-72"
            role="img"
            aria-label="Pan-African licensed financial institution corridors"
          >
            <defs>
              <pattern id="charterly-dark-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                <path
                  d="M 24 0 L 0 0 0 24"
                  fill="none"
                  stroke="#ffffff"
                  strokeOpacity="0.05"
                  strokeWidth="1"
                />
              </pattern>
            </defs>
            <rect width="360" height="365" fill="url(#charterly-dark-grid)" rx="14" />

            {/* Stylized Africa silhouette */}
            <path
              d="M126 36 L195 32 L245 48 L266 78 L286 118 L314 146 L298 188 L284 226 L262 272 L236 322 L212 340 L194 316 L186 274 L168 232 L162 192 L134 176 L98 172 L72 152 L66 116 L84 80 L108 52 Z"
              fill="#151922"
              stroke="rgba(255,255,255,0.18)"
              strokeWidth="1.5"
            />

            {/* Corridor links */}
            <path
              d="M74 128 L132 162 L174 158 L256 184 L278 192 M256 184 L244 204 L222 318"
              fill="none"
              stroke="#0b5cff"
              strokeOpacity="0.55"
              strokeWidth="1.6"
              strokeDasharray="4 4"
            />

            {hubs.map((hub) => (
              <g key={hub.code} transform={`translate(${hub.x}, ${hub.y})`}>
                <circle r="11" fill="#0b5cff" fillOpacity="0.22" />
                <circle r="4.5" fill="#d9f900" />
                <text
                  x="10"
                  y="3"
                  fontSize="9.5"
                  fontWeight="600"
                  fill="#ffffff"
                  fillOpacity="0.9"
                >
                  {hub.code}
                </text>
              </g>
            ))}
          </svg>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:col-span-7">
          {hubs.map((hub) => (
            <Link
              key={hub.code}
              href={`/businesses?country=${hub.code}`}
              className="group flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs transition-colors hover:border-[#0b5cff] hover:bg-white/[0.08]"
            >
              <div>
                <p className="font-medium text-white group-hover:text-[#608aff]">
                  {hub.name}
                </p>
                <p className="mt-0.5 text-[11px] text-white/55">
                  {hub.regulator} · {hub.window}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="tabular-nums font-semibold text-[#d9f900]">
                  {hub.count}
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-white/40 group-hover:text-white" />
              </div>
            </Link>
          ))}
        </div>
      </div>

      <div className="relative mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4 text-[11px] text-white/60">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-[#0b5cff]" />
          Jurisdiction-specific central bank change-of-control workflows
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Lock className="h-3.5 w-3.5 text-[#0b5cff]" />
          AES-256 encrypted, NDA-gated data rooms
        </span>
      </div>
    </div>
  );
}
