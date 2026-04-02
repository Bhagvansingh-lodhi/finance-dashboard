const CARD_CONFIG = {
  Income: {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-5 h-5">
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    ),
    accent: "from-emerald-500 to-teal-500",
    bg: "bg-emerald-50",
    text: "text-emerald-600",
    badge: "bg-emerald-100 text-emerald-700",
  },
  Expenses: {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-5 h-5">
        <path d="M12 5v14M5 12l7 7 7-7" />
      </svg>
    ),
    accent: "from-rose-500 to-pink-500",
    bg: "bg-rose-50",
    text: "text-rose-600",
    badge: "bg-rose-100 text-rose-700",
  },
  Balance: {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-5 h-5">
        <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
      </svg>
    ),
    accent: "from-blue-500 to-indigo-500",
    bg: "bg-blue-50",
    text: "text-blue-600",
    badge: "bg-blue-100 text-blue-700",
  },
  Budget: {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-5 h-5">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 8v4l3 3" />
      </svg>
    ),
    accent: "from-violet-500 to-purple-500",
    bg: "bg-violet-50",
    text: "text-violet-600",
    badge: "bg-violet-100 text-violet-700",
  },
};

const formatValue = (value) => {
  if (value >= 1_00_000)
    return `₹${(value / 1_00_000).toFixed(1)}L`;
  if (value >= 1_000)
    return `₹${(value / 1_000).toFixed(1)}K`;
  return `₹${value}`;
};

export default function SummaryCard({ title, value, trend, trendLabel, subtitle }) {
  const config = CARD_CONFIG[title] || CARD_CONFIG["Balance"];
  const isPositiveTrend = trend >= 0;

  return (
    <div className="relative bg-white rounded-2xl p-5 shadow-sm border border-gray-100 overflow-hidden group hover:shadow-md transition-shadow duration-200">

      {/* ── Gradient accent bar ── */}
      <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${config.accent}`} />

      {/* ── Top row: icon + badge ── */}
      <div className="flex items-start justify-between mb-4">
        <div className={`${config.bg} ${config.text} p-2.5 rounded-xl`}>
          {config.icon}
        </div>

        {trend !== undefined && (
          <span className={`text-xs font-semibold px-2 py-1 rounded-full flex items-center gap-1
            ${isPositiveTrend ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}
              className={`w-3 h-3 ${isPositiveTrend ? "" : "rotate-180"}`}>
              <path d="M12 19V5M5 12l7-7 7 7" />
            </svg>
            {Math.abs(trend)}%
          </span>
        )}
      </div>

      {/* ── Value ── */}
      <p className="text-gray-400 text-xs font-semibold uppercase tracking-widest mb-1">
        {title}
      </p>
      <h2 className="text-2xl font-bold text-gray-900 tracking-tight">
        {formatValue(value)}
      </h2>

      {/* ── Subtitle / trend label ── */}
      {(subtitle || trendLabel) && (
        <p className="text-xs text-gray-400 mt-1.5">
          {subtitle || trendLabel}
        </p>
      )}

      {/* ── Subtle corner glow on hover ── */}
      <div className={`absolute -bottom-4 -right-4 w-20 h-20 rounded-full bg-gradient-to-br ${config.accent} opacity-0 group-hover:opacity-10 transition-opacity duration-300 blur-xl`} />
    </div>
  );
}