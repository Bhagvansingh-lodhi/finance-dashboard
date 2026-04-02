import useStore from "../store/useStore";
import SummaryCard from "../components/SummaryCard";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell, Legend,
} from "recharts";

// ── Palette ──────────────────────────────────────────────────────────────────
const PIE_COLORS = ["#3b82f6","#10b981","#f59e0b","#ef4444","#8b5cf6","#ec4899","#14b8a6","#f97316"];

// ── Helpers ──────────────────────────────────────────────────────────────────
const formatINR = (v) =>
  v >= 1_00_000 ? `₹${(v / 1_00_000).toFixed(1)}L`
  : v >= 1_000  ? `₹${(v / 1_000).toFixed(1)}K`
  : `₹${v}`;

const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short" });

// Build daily line-chart data from transactions
const buildLineData = (transactions) => {
  const map = {};
  [...transactions]
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .forEach(({ date, amount, type }) => {
      if (!map[date]) map[date] = { date, income: 0, expense: 0 };
      map[date][type] += amount;
    });
  return Object.values(map).map((d) => ({ ...d, date: formatDate(d.date) }));
};

// Build pie data grouped by category (expenses only)
const buildPieData = (transactions) => {
  const map = {};
  transactions
    .filter((t) => t.type === "expense")
    .forEach(({ category, amount }) => {
      map[category] = (map[category] || 0) + amount;
    });
  return Object.entries(map).map(([name, value]) => ({ name, value }));
};

// ── Custom tooltip ────────────────────────────────────────────────────────────
const LineTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-100 rounded-xl shadow-lg px-4 py-3 text-xs">
      <p className="font-semibold text-gray-600 mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} style={{ color: p.color }} className="font-bold">
          {p.dataKey.charAt(0).toUpperCase() + p.dataKey.slice(1)}: {formatINR(p.value)}
        </p>
      ))}
    </div>
  );
};

const PieTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-100 rounded-xl shadow-lg px-4 py-3 text-xs">
      <p className="font-semibold text-gray-700">{payload[0].name}</p>
      <p className="font-bold text-gray-900">{formatINR(payload[0].value)}</p>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
export default function Dashboard() {
  const { transactions, budget, getTotals } = useStore();
  const { income, expense, balance }        = getTotals();
  const lineData = buildLineData(transactions);
  const pieData  = buildPieData(transactions);
  const budgetPct = Math.min(100, Math.round((expense / budget) * 100));
  const recent    = [...transactions]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">

      {/* ── Summary cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard title="Balance"  value={balance} subtitle="Net position" />
        <SummaryCard title="Income"   value={income}  trend={8}  trendLabel="vs last month" />
        <SummaryCard title="Expenses" value={expense} trend={-3} trendLabel="vs last month" />
        <SummaryCard title="Budget"   value={budget}  subtitle="Monthly cap" />
      </div>

      {/* ── Budget progress ── */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-bold text-gray-800">Monthly Budget</h3>
            <p className="text-xs text-gray-400 mt-0.5">
              {formatINR(expense)} spent of {formatINR(budget)}
            </p>
          </div>
          <span className={`text-sm font-bold px-3 py-1 rounded-full
            ${budgetPct >= 90 ? "bg-rose-100 text-rose-600"
            : budgetPct >= 70 ? "bg-amber-100 text-amber-600"
            : "bg-emerald-100 text-emerald-600"}`}>
            {budgetPct}%
          </span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700
              ${budgetPct >= 90 ? "bg-rose-500"
              : budgetPct >= 70 ? "bg-amber-400"
              : "bg-emerald-500"}`}
            style={{ width: `${budgetPct}%` }}
          />
        </div>
        {budgetPct >= 90 && (
          <p className="text-xs text-rose-500 mt-2 font-medium">
            ⚠ You've used {budgetPct}% of your monthly budget
          </p>
        )}
      </div>

      {/* ── Charts row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

        {/* Line chart (spans 2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h3 className="text-sm font-bold text-gray-800 mb-1">Income vs Expenses</h3>
          <p className="text-xs text-gray-400 mb-4">Daily breakdown</p>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={lineData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#9ca3af" }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} tickLine={false} axisLine={false} tickFormatter={formatINR} />
              <Tooltip content={<LineTooltip />} />
              <Line type="monotone" dataKey="income"  stroke="#10b981" strokeWidth={2.5} dot={{ r: 3, fill: "#10b981" }} activeDot={{ r: 5 }} />
              <Line type="monotone" dataKey="expense" stroke="#ef4444" strokeWidth={2.5} dot={{ r: 3, fill: "#ef4444" }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
          <div className="flex items-center gap-4 mt-3 justify-center">
            <span className="flex items-center gap-1.5 text-xs text-gray-500"><span className="w-3 h-3 rounded-full bg-emerald-500 inline-block" />Income</span>
            <span className="flex items-center gap-1.5 text-xs text-gray-500"><span className="w-3 h-3 rounded-full bg-rose-500 inline-block" />Expenses</span>
          </div>
        </div>

        {/* Pie chart */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h3 className="text-sm font-bold text-gray-800 mb-1">Spending by Category</h3>
          <p className="text-xs text-gray-400 mb-2">Expenses only</p>
          {pieData.length === 0 ? (
            <div className="flex items-center justify-center h-48 text-gray-300 text-sm">No expense data</div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%" cy="50%"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={3}
                  >
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<PieTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5 mt-2">
                {pieData.map((d, i) => (
                  <div key={d.name} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 text-gray-600">
                      <span className="w-2 h-2 rounded-full inline-block shrink-0"
                        style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }} />
                      {d.name}
                    </span>
                    <span className="font-semibold text-gray-800">{formatINR(d.value)}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* ── Recent transactions ── */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-sm font-bold text-gray-800">Recent Transactions</h3>
          <span className="text-xs text-gray-400">{recent.length} latest</span>
        </div>
        <div className="divide-y divide-gray-50">
          {recent.map((t) => (
            <div key={t.id} className="flex items-center justify-between px-5 py-3.5 hover:bg-gray-50 transition-colors">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0
                  ${t.type === "income" ? "bg-emerald-100 text-emerald-600" : "bg-rose-100 text-rose-600"}`}>
                  {t.category[0]}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-800">{t.category}</p>
                  <p className="text-xs text-gray-400">{formatDate(t.date)}</p>
                </div>
              </div>
              <span className={`text-sm font-bold tabular-nums
                ${t.type === "income" ? "text-emerald-600" : "text-rose-500"}`}>
                {t.type === "income" ? "+" : "−"}₹{t.amount.toLocaleString("en-IN")}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}