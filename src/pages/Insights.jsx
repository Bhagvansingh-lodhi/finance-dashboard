import { useState } from "react";
import useStore from "../store/useStore";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, Cell, AreaChart, Area,
} from "recharts";

// ── Palette ──────────────────────────────────────────────────────────────────
const BAR_COLORS = ["#3b82f6","#10b981","#f59e0b","#ef4444","#8b5cf6","#ec4899","#14b8a6","#f97316"];

// ── Helpers ──────────────────────────────────────────────────────────────────
const formatINR = (v) =>
  v >= 1_00_000 ? `₹${(v / 1_00_000).toFixed(1)}L`
  : v >= 1_000  ? `₹${(v / 1_000).toFixed(1)}K`
  : `₹${v}`;

const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short" });

const pct = (part, total) => total === 0 ? 0 : Math.round((part / total) * 100);

// Build category breakdown
const buildCategoryData = (transactions) => {
  const map = {};
  transactions
    .filter((t) => t.type === "expense")
    .forEach(({ category, amount }) => {
      map[category] = (map[category] || 0) + amount;
    });
  return Object.entries(map)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
};

// Build daily balance trend
const buildTrendData = (transactions) => {
  const map = {};
  [...transactions]
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .forEach(({ date, amount, type }) => {
      if (!map[date]) map[date] = { date, balance: 0 };
      map[date].balance += type === "income" ? amount : -amount;
    });
  let running = 0;
  return Object.values(map).map((d) => {
    running += d.balance;
    return { date: formatDate(d.date), balance: running };
  });
};

// Build monthly comparison
const buildMonthlyData = (transactions) => {
  const map = {};
  transactions.forEach(({ date, amount, type }) => {
    const key = new Date(date).toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
    if (!map[key]) map[key] = { month: key, income: 0, expense: 0 };
    map[key][type] += amount;
  });
  return Object.values(map);
};

// ── Stat chip ─────────────────────────────────────────────────────────────────
const StatChip = ({ label, value, accent }) => (
  <div className={`rounded-2xl p-4 border ${accent}`}>
    <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-1">{label}</p>
    <p className="text-lg font-bold text-gray-900 truncate">{value}</p>
  </div>
);

// ── Custom tooltips ───────────────────────────────────────────────────────────
const BarTip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-100 rounded-xl shadow-lg px-4 py-3 text-xs">
      <p className="font-semibold text-gray-700 mb-0.5">{payload[0].payload.name}</p>
      <p className="font-bold text-gray-900">{formatINR(payload[0].value)}</p>
    </div>
  );
};

const AreaTip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const v = payload[0].value;
  return (
    <div className="bg-white border border-gray-100 rounded-xl shadow-lg px-4 py-3 text-xs">
      <p className="font-semibold text-gray-500 mb-1">{label}</p>
      <p className={`font-bold ${v >= 0 ? "text-emerald-600" : "text-rose-500"}`}>
        {v >= 0 ? "+" : ""}{formatINR(v)}
      </p>
    </div>
  );
};

// ── AI insight panel ─────────────────────────────────────────────────────────
const AIInsight = ({ transactions, budget }) => {
  const [loading, setLoading] = useState(false);
  const [insight, setInsight] = useState(null);
  const [error,   setError]   = useState(null);

  const fetchInsight = async () => {
    setLoading(true);
    setInsight(null);
    setError(null);
    try {
      const summary = buildCategoryData(transactions)
        .map((d) => `${d.name}: ₹${d.value}`)
        .join(", ");
      const income  = transactions.filter((t) => t.type === "income").reduce((s, t) => s + t.amount, 0);
      const expense = transactions.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);

      const res  = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{
            role: "user",
            content: `You are a concise personal finance advisor. Given this spending data, provide 3-4 short, actionable bullet-point insights. Be specific, practical, and encouraging. No fluff.

Income: ₹${income} | Expenses: ₹${expense} | Budget: ₹${budget}
Category breakdown: ${summary}

Format your response as a JSON object: { "summary": "one sentence overall assessment", "tips": ["tip1", "tip2", "tip3"] }
Only return JSON, no markdown.`,
          }],
        }),
      });

      const data = await res.json();
      const text = data.content?.find((b) => b.type === "text")?.text || "";
      const parsed = JSON.parse(text.replace(/```json|```/g, "").trim());
      setInsight(parsed);
    } catch {
      setError("Couldn't load AI insights. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-blue-950 to-indigo-950 rounded-2xl p-5 text-white">
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-6 h-6 rounded-lg bg-blue-400/20 flex items-center justify-center">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-3.5 h-3.5 text-blue-300">
                <path d="M12 2a10 10 0 1 0 10 10H12V2z" />
                <path d="M12 2a10 10 0 0 1 10 10" />
                <path d="M12 12 2.1 9.1" />
              </svg>
            </div>
            <h3 className="text-sm font-bold text-white">AI Financial Advisor</h3>
          </div>
          <p className="text-xs text-blue-300">Powered by Claude</p>
        </div>
        <button
          onClick={fetchInsight}
          disabled={loading}
          className="flex items-center gap-2 bg-blue-500 hover:bg-blue-400 disabled:bg-blue-800
                     text-white text-xs font-semibold px-4 py-2 rounded-xl transition-colors"
        >
          {loading ? (
            <>
              <svg className="animate-spin w-3.5 h-3.5" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={3} strokeOpacity={0.3} />
                <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth={3} strokeLinecap="round" />
              </svg>
              Analysing…
            </>
          ) : "✦ Get Insights"}
        </button>
      </div>

      {!insight && !loading && !error && (
        <div className="border border-blue-800 rounded-xl px-4 py-6 text-center">
          <p className="text-blue-300 text-sm">Click <strong>Get Insights</strong> to receive personalised AI advice based on your spending patterns.</p>
        </div>
      )}

      {error && (
        <div className="border border-rose-700 bg-rose-900/20 rounded-xl px-4 py-3 text-rose-300 text-sm">
          {error}
        </div>
      )}

      {insight && (
        <div className="space-y-3">
          <div className="bg-blue-900/40 rounded-xl px-4 py-3 border border-blue-800">
            <p className="text-sm text-blue-100 leading-relaxed">{insight.summary}</p>
          </div>
          <div className="space-y-2">
            {insight.tips.map((tip, i) => (
              <div key={i} className="flex items-start gap-2.5 text-sm text-blue-100">
                <span className="mt-0.5 w-5 h-5 shrink-0 rounded-full bg-blue-500/20 text-blue-300
                                 flex items-center justify-center text-xs font-bold">
                  {i + 1}
                </span>
                {tip}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
export default function Insights() {
  const { transactions, budget, getTotals } = useStore();
  const { income, expense, balance }        = getTotals();
  const categoryData = buildCategoryData(transactions);
  const trendData    = buildTrendData(transactions);
  const monthlyData  = buildMonthlyData(transactions);
  const topCategory  = categoryData[0]?.name ?? "—";
  const savingsRate  = income > 0 ? pct(income - expense, income) : 0;
  const avgExpense   = expense > 0 && transactions.length > 0
    ? Math.round(expense / transactions.filter((t) => t.type === "expense").length)
    : 0;

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">

      {/* ── Header ── */}
      <div>
        <h2 className="text-xl font-bold text-gray-900">Insights</h2>
        <p className="text-sm text-gray-400 mt-0.5">A deep look at your financial patterns</p>
      </div>

      {/* ── Stat chips ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatChip label="Top Category"   value={topCategory}          accent="border-amber-100  bg-amber-50/50" />
        <StatChip label="Savings Rate"   value={`${savingsRate}%`}    accent="border-emerald-100 bg-emerald-50/50" />
        <StatChip label="Avg. Expense"   value={formatINR(avgExpense)} accent="border-rose-100   bg-rose-50/50" />
        <StatChip label="Net Balance"    value={formatINR(balance)}   accent="border-blue-100   bg-blue-50/50" />
      </div>

      {/* ── AI insights ── */}
      <AIInsight transactions={transactions} budget={budget} />

      {/* ── Charts row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        {/* Category bar chart */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h3 className="text-sm font-bold text-gray-800 mb-1">Spending by Category</h3>
          <p className="text-xs text-gray-400 mb-4">Total expenses per category</p>
          {categoryData.length === 0 ? (
            <div className="flex items-center justify-center h-48 text-gray-300 text-sm">No expense data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={categoryData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#9ca3af" }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} tickLine={false} axisLine={false} tickFormatter={formatINR} />
                <Tooltip content={<BarTip />} cursor={{ fill: "#f9fafb" }} />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {categoryData.map((_, i) => (
                    <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Balance trend area chart */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h3 className="text-sm font-bold text-gray-800 mb-1">Running Balance</h3>
          <p className="text-xs text-gray-400 mb-4">Cumulative net position over time</p>
          {trendData.length === 0 ? (
            <div className="flex items-center justify-center h-48 text-gray-300 text-sm">No data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={trendData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="balGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#9ca3af" }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} tickLine={false} axisLine={false} tickFormatter={formatINR} />
                <Tooltip content={<AreaTip />} />
                <Area type="monotone" dataKey="balance" stroke="#3b82f6" strokeWidth={2.5}
                  fill="url(#balGrad)" dot={{ r: 3, fill: "#3b82f6" }} activeDot={{ r: 5 }} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* ── Category breakdown table ── */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h3 className="text-sm font-bold text-gray-800">Category Breakdown</h3>
          <p className="text-xs text-gray-400 mt-0.5">% of total expenses</p>
        </div>
        <div className="divide-y divide-gray-50">
          {categoryData.length === 0 ? (
            <div className="py-10 text-center text-sm text-gray-300">No expenses recorded</div>
          ) : categoryData.map((d, i) => (
            <div key={d.name} className="px-5 py-3.5 flex items-center gap-4">
              <span className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: BAR_COLORS[i % BAR_COLORS.length] }} />
              <span className="text-sm font-medium text-gray-700 w-28 truncate">{d.name}</span>
              <div className="flex-1 bg-gray-100 rounded-full h-1.5 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${pct(d.value, expense)}%`,
                    backgroundColor: BAR_COLORS[i % BAR_COLORS.length],
                  }}
                />
              </div>
              <span className="text-xs text-gray-400 w-8 text-right">{pct(d.value, expense)}%</span>
              <span className="text-sm font-bold text-gray-800 w-20 text-right tabular-nums">
                {formatINR(d.value)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}