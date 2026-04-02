import useStore from "../store/useStore";

const NAV_ITEMS = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
    ),
  },
  {
    id: "transactions",
    label: "Transactions",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
        <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
      </svg>
    ),
  },
  {
    id: "insights",
    label: "Insights",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
      </svg>
    ),
  },
];

const QUICK_STATS = [
  { label: "Today",   value: "Apr 2" },
  { label: "Version", value: "1.0.0" },
];

export default function Sidebar({ setPage, currentPage }) {
  const { role, setRole, getTotals } = useStore();
  const { income, expense, balance } = getTotals();

  const formatINR = (v) =>
    v >= 1_00_000 ? `₹${(v / 1_00_000).toFixed(1)}L`
    : v >= 1_000  ? `₹${(v / 1_000).toFixed(1)}K`
    : `₹${v}`;

  return (
   <aside className="w-60 bg-gray-950 text-white flex flex-col border-r border-gray-800 h-screen sticky top-0">
      {/* ── Logo ── */}
      <div className="px-5 py-5 border-b border-gray-800 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-blue-500 flex items-center justify-center shadow-lg shadow-blue-900/40">
            <svg viewBox="0 0 24 24" fill="white" className="w-4 h-4">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-4H9l3-7 3 7h-2v4z" />
            </svg>
          </div>
          <div>
            <span className="text-base font-bold tracking-tight">FinanceOS</span>
            <p className="text-[10px] text-gray-500 leading-none mt-0.5">Personal Finance</p>
          </div>
        </div>
      </div>

      {/* ── Nav ── */}
      <nav className="px-3 pt-5 pb-3 shrink-0">
        <p className="text-[10px] font-bold text-gray-600 uppercase tracking-widest px-2 mb-3">
          Navigation
        </p>
        <div className="space-y-0.5">
          {NAV_ITEMS.map(({ id, label, icon }) => {
            const isActive = currentPage === id;
            return (
              <button
                key={id}
                onClick={() => setPage(id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
                            transition-all duration-150 group
                  ${isActive
                    ? "bg-blue-600 text-white shadow-md shadow-blue-900/40"
                    : "text-gray-400 hover:bg-gray-800/80 hover:text-white"}`}
              >
                <span className={`transition-colors ${isActive ? "text-white" : "text-gray-600 group-hover:text-gray-300"}`}>
                  {icon}
                </span>
                <span className="flex-1 text-left">{label}</span>
                {isActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-white/80" />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* ── Divider ── */}
      <div className="mx-4 border-t border-gray-800/60 shrink-0" />

      {/* ── Financial snapshot ── */}
      <div className="px-4 py-4 shrink-0">
        <p className="text-[10px] font-bold text-gray-600 uppercase tracking-widest mb-3">
          Snapshot
        </p>
        <div className="space-y-2">
          {[
            { label: "Income",  value: formatINR(income),  color: "text-emerald-400" },
            { label: "Expense", value: formatINR(expense), color: "text-rose-400"    },
            { label: "Balance", value: formatINR(balance), color: balance >= 0 ? "text-blue-400" : "text-rose-400" },
          ].map(({ label, value, color }) => (
            <div key={label} className="flex items-center justify-between px-2 py-1.5 rounded-lg bg-gray-900/60">
              <span className="text-xs text-gray-500">{label}</span>
              <span className={`text-xs font-bold tabular-nums ${color}`}>{value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Divider ── */}
      <div className="mx-4 border-t border-gray-800/60 shrink-0" />

      {/* ── Spacer — pushes footer to bottom ── */}
      <div className="flex-1" />

      {/* ── Quick info ── */}
      <div className="px-4 py-3 shrink-0">
        <div className="flex items-center justify-between">
          {QUICK_STATS.map(({ label, value }) => (
            <div key={label} className="text-center">
              <p className="text-[10px] text-gray-600">{label}</p>
              <p className="text-[11px] font-semibold text-gray-400">{value}</p>
            </div>
          ))}
          <div className="text-center">
            <p className="text-[10px] text-gray-600">Status</p>
            <div className="flex items-center gap-1 justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <p className="text-[11px] font-semibold text-emerald-400">Live</p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Divider ── */}
      <div className="mx-4 border-t border-gray-800/60 shrink-0" />

      {/* ── Role switcher ── */}
      <div className="px-4 py-4 shrink-0">
        <p className="text-[10px] font-bold text-gray-600 uppercase tracking-widest mb-2.5">
          Role
        </p>
        <div className="flex rounded-xl overflow-hidden border border-gray-800 text-xs font-semibold mb-4">
          {["Admin", "Viewer"].map((r) => (
            <button
              key={r}
              onClick={() => setRole(r)}
              className={`flex-1 py-2 transition-all duration-150
                ${role === r
                  ? "bg-blue-600 text-white"
                  : "text-gray-500 hover:bg-gray-800 hover:text-gray-300"}`}
            >
              {r}
            </button>
          ))}
        </div>

        {/* ── User chip ── */}
        <div className="flex items-center gap-3 p-2.5 rounded-xl bg-gray-900/60 border border-gray-800">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-violet-600
                          flex items-center justify-center text-xs font-bold shrink-0 shadow">
            {role[0]}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-white truncate">{role}</p>
            <p className="text-[10px] text-gray-500 truncate">finance@app.com</p>
          </div>
          <div className="ml-auto shrink-0">
            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full
              ${role === "Admin" ? "bg-blue-900/60 text-blue-400" : "bg-gray-800 text-gray-500"}`}>
              {role === "Admin" ? "ADM" : "VWR"}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}