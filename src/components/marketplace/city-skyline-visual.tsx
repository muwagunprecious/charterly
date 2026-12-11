export function CitySkylineVisual({
  countryCode,
  label,
}: {
  countryCode: string;
  label: string;
}) {
  const variant =
    countryCode === "NG"
      ? "lagos"
      : countryCode === "KE"
        ? "nairobi"
        : countryCode === "GH"
          ? "accra"
          : countryCode === "UG"
            ? "kampala"
            : countryCode === "ZA"
              ? "cape"
              : countryCode === "SN"
                ? "dakar"
                : "kigali";

  return (
    <div
      className="relative h-44 w-full shrink-0 overflow-hidden rounded-xl bg-[#0f1115] sm:h-48 sm:w-48"
      aria-label={`${label} financial district`}
    >
      <svg
        viewBox="0 0 200 200"
        className="h-full w-full"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id={`bg-${variant}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1b1f26" />
            <stop offset="55%" stopColor="#0e1116" />
            <stop offset="100%" stopColor="#050608" />
          </linearGradient>
          <linearGradient id={`tower-hi-${variant}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f1f5f9" stopOpacity="0.92" />
            <stop offset="50%" stopColor="#94a3b8" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#1e293b" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id={`tower-mid-${variant}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#cbd5e1" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#0f172a" stopOpacity="0.95" />
          </linearGradient>
          <pattern id={`win-${variant}`} width="6" height="6" patternUnits="userSpaceOnUse">
            <rect x="1" y="1" width="2" height="3" fill="#ffffff" fillOpacity="0.24" />
            <rect x="4" y="1" width="1.5" height="3" fill="#000000" fillOpacity="0.35" />
          </pattern>
          <pattern id={`fine-${variant}`} width="4" height="5" patternUnits="userSpaceOnUse">
            <line x1="0" y1="2" x2="4" y2="2" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="0.6" />
          </pattern>
        </defs>

        <rect width="200" height="200" fill={`url(#bg-${variant})`} />

        {/* Aerial light haze */}
        <ellipse cx="145" cy="40" rx="75" ry="50" fill="#ffffff" fillOpacity="0.06" />

        {variant === "lagos" || variant === "nairobi" ? (
          <>
            {/* Aerial metropolitan skyline (isometric financial core) */}
            <polygon points="8,200 8,92 38,78 38,200" fill="#1e242d" />
            <polygon points="38,200 38,78 66,92 66,200" fill={`url(#tower-mid-${variant})`} />
            <polygon points="38,78 66,92 38,106 8,92" fill="#e2e8f0" fillOpacity="0.55" />
            <rect x="12" y="94" width="24" height="100" fill={`url(#win-${variant})`} />

            <polygon points="56,200 56,42 94,24 94,200" fill="#151922" />
            <polygon points="94,200 94,24 132,42 132,200" fill={`url(#tower-hi-${variant})`} />
            <polygon points="94,24 132,42 94,60 56,42" fill="#f8fafc" fillOpacity="0.82" />
            <rect x="96" y="46" width="32" height="148" fill={`url(#win-${variant})`} />
            <rect x="60" y="48" width="30" height="146" fill={`url(#fine-${variant})`} />

            <polygon points="124,200 124,68 156,54 156,200" fill="#1e2530" />
            <polygon points="156,200 156,54 188,68 188,200" fill={`url(#tower-mid-${variant})`} />
            <polygon points="156,54 188,68 156,82 124,68" fill="#cbd5e1" fillOpacity="0.65" />
            <rect x="158" y="72" width="26" height="122" fill={`url(#win-${variant})`} />

            {/* Foreground avenue & light trails */}
            <path d="M0 176 L200 152 L200 200 L0 200 Z" fill="#07080a" fillOpacity="0.85" />
            <line x1="0" y1="184" x2="200" y2="162" stroke="#ffffff" strokeOpacity="0.3" strokeWidth="1" strokeDasharray="10 6" />
          </>
        ) : variant === "accra" || variant === "kigali" ? (
          <>
            {/* Glass boulevard towers + elevated overpass */}
            <rect x="14" y="64" width="38" height="120" fill="#1a202c" />
            <rect x="18" y="70" width="30" height="108" fill={`url(#win-${variant})`} />

            <rect x="60" y="26" width="52" height="160" fill={`url(#tower-hi-${variant})`} />
            <rect x="64" y="32" width="44" height="148" fill={`url(#win-${variant})`} />

            <rect x="120" y="48" width="42" height="138" fill={`url(#tower-mid-${variant})`} />
            <rect x="124" y="54" width="34" height="126" fill={`url(#fine-${variant})`} />

            <rect x="168" y="84" width="24" height="102" fill="#1e293b" />
            <path d="M0 158 Q95 128 200 148 L200 200 L0 200 Z" fill="#080a0d" />
            <path d="M0 162 Q95 132 200 152" fill="none" stroke="#e2e8f0" strokeOpacity="0.4" strokeWidth="1.2" />
          </>
        ) : (
          <>
            {/* Aerial river/bay & bridge financial district */}
            <rect x="0" y="136" width="200" height="64" fill="#080a0e" />
            <line x1="0" y1="148" x2="200" y2="148" stroke="#ffffff" strokeOpacity="0.16" strokeDasharray="12 8" />
            <line x1="0" y1="164" x2="200" y2="164" stroke="#ffffff" strokeOpacity="0.1" strokeDasharray="8 10" />

            <rect x="14" y="74" width="26" height="62" fill="#27303f" />
            <rect x="17" y="78" width="20" height="54" fill={`url(#win-${variant})`} />

            <rect x="46" y="34" width="42" height="102" fill={`url(#tower-hi-${variant})`} />
            <rect x="50" y="40" width="34" height="90" fill={`url(#win-${variant})`} />

            <rect x="96" y="52" width="36" height="84" fill={`url(#tower-mid-${variant})`} />
            <rect x="100" y="58" width="28" height="72" fill={`url(#fine-${variant})`} />

            <rect x="140" y="68" width="30" height="68" fill="#1e293b" />
            <rect x="144" y="74" width="22" height="58" fill={`url(#win-${variant})`} />

            {/* Suspension bridge geometry */}
            <path d="M-10 136 L68 48 L150 136" fill="none" stroke="#e2e8f0" strokeOpacity="0.32" strokeWidth="1.2" />
            <path d="M52 136 L114 62 L192 136" fill="none" stroke="#ffffff" strokeOpacity="0.2" strokeWidth="0.9" />
          </>
        )}
      </svg>
    </div>
  );
}
