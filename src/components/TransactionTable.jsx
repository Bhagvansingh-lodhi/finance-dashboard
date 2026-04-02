import { useState } from "react";
import useStore from "../store/useStore";

// ── Icons ────────────────────────────────────────────────────────────────────
const EditIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-3.5 h-3.5">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);

const TrashIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-3.5 h-3.5">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6M14 11v6" />
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
  </svg>
);

const ChevronIcon = ({ dir = "up" }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}
    className={`w-3 h-3 transition-transform ${dir === "down" ? "rotate-180" : ""}`}>
    <path d="M18 15l-6-6-6 6" />
  </svg>
);

const EmptyIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-10 h-10 text-gray-300">
    <path d="M9 17H7A5 5 0 0 1 7 7h2" />
    <path d="M15 7h2a5 5 0 0 1 0 10h-2" />
    <line x1="8" y1="12" x2="16" y2="12" />
  </svg>
);

// ── Helpers ──────────────────────────────────────────────────────────────────
const PAGE_SIZE = 8;

const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

// ─────────────────────────────────────────────────────────────────────────────
export default function TransactionTable({ onEdit }) {
  const { filters, setFilters, deleteTransaction, role, getFilteredTransactions, getCategories } =
    useStore();

  const [page,          setPage]          = useState(1);
  const [confirmId,     setConfirmId]     = useState(null);   // delete confirm
  const [sortField,     setSortField]     = useState("date");
  const [sortDir,       setSortDir]       = useState("desc");

  const allFiltered = getFilteredTransactions();

  // client-side column sort (on top of store sort)
  const sorted = [...allFiltered].sort((a, b) => {
    const mul = sortDir === "asc" ? 1 : -1;
    if (sortField === "amount")   return (a.amount - b.amount) * mul;
    if (sortField === "category") return a.category.localeCompare(b.category) * mul;
    return (new Date(a.date) - new Date(b.date)) * mul;
  });

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const paginated  = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleSort = (field) => {
    if (sortField === field) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortField(field); setSortDir("desc"); }
    setPage(1);
  };

  const handleDelete = (id) => {
    if (confirmId === id) { deleteTransaction(id); setConfirmId(null); }
    else setConfirmId(id);
  };

  const categories = getCategories();

  const ThBtn = ({ field, label }) => (
    <button
      onClick={() => handleSort(field)}
      className="flex items-center gap-1 font-semibold hover:text-blue-600 transition-colors"
    >
      {label}
      <span className={sortField === field ? "text-blue-500" : "text-gray-300"}>
        <ChevronIcon dir={sortField === field && sortDir === "asc" ? "up" : "down"} />
      </span>
    </button>
  );

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

      {/* ── Filter bar ── */}
      <div className="flex flex-wrap items-center gap-3 px-5 py-4 border-b border-gray-100 bg-gray-50/60">

        {/* Search */}
        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2
                        focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-50 transition-all flex-1 min-w-40">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4 text-gray-400 shrink-0">
            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
          </svg>
          <input
            placeholder="Search transactions…"
            value={filters.search}
            onChange={(e) => { setFilters({ search: e.target.value }); setPage(1); }}
            className="text-sm outline-none w-full bg-transparent text-gray-700 placeholder-gray-400"
          />
        </div>

        {/* Type */}
        <select
          value={filters.type}
          onChange={(e) => { setFilters({ type: e.target.value }); setPage(1); }}
          className="text-sm border border-gray-200 rounded-xl px-3 py-2 bg-white text-gray-700
                     focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 cursor-pointer"
        >
          {["All", "income", "expense"].map((v) => (
            <option key={v} value={v}>{v === "All" ? "All Types" : v.charAt(0).toUpperCase() + v.slice(1)}</option>
          ))}
        </select>

        {/* Category */}
        <select
          value={filters.category}
          onChange={(e) => { setFilters({ category: e.target.value }); setPage(1); }}
          className="text-sm border border-gray-200 rounded-xl px-3 py-2 bg-white text-gray-700
                     focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 cursor-pointer"
        >
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        {/* Result count */}
        <span className="ml-auto text-xs text-gray-400 whitespace-nowrap">
          {sorted.length} result{sorted.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* ── Table ── */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-gray-400 uppercase tracking-widest border-b border-gray-100">
              <th className="text-left px-5 py-3"><ThBtn field="date"     label="Date"     /></th>
              <th className="text-left px-5 py-3"><ThBtn field="category" label="Category" /></th>
              <th className="text-left px-5 py-3">Type</th>
              <th className="text-right px-5 py-3"><ThBtn field="amount"  label="Amount"   /></th>
              {role === "Admin" && <th className="px-5 py-3" />}
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-50">
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={role === "Admin" ? 5 : 4} className="py-16 text-center">
                  <div className="flex flex-col items-center gap-2 text-gray-400">
                    <EmptyIcon />
                    <p className="text-sm font-medium">No transactions found</p>
                    <p className="text-xs">Try adjusting your filters</p>
                  </div>
                </td>
              </tr>
            ) : (
              paginated.map((t) => (
                <tr key={t.id} className="hover:bg-gray-50/70 transition-colors group">

                  {/* Date */}
                  <td className="px-5 py-3.5 text-gray-500 text-xs whitespace-nowrap">
                    {formatDate(t.date)}
                  </td>

                  {/* Category */}
                  <td className="px-5 py-3.5">
                    <span className="font-medium text-gray-800">{t.category}</span>
                  </td>

                  {/* Type badge */}
                  <td className="px-5 py-3.5">
                    <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full
                      ${t.type === "income"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-rose-50 text-rose-700"}`}>
                      <span>{t.type === "income" ? "↑" : "↓"}</span>
                      {t.type.charAt(0).toUpperCase() + t.type.slice(1)}
                    </span>
                  </td>

                  {/* Amount */}
                  <td className={`px-5 py-3.5 text-right font-bold tabular-nums
                    ${t.type === "income" ? "text-emerald-600" : "text-rose-500"}`}>
                    {t.type === "income" ? "+" : "−"}₹{t.amount.toLocaleString("en-IN")}
                  </td>

                  {/* Actions (Admin only) */}
                  {role === "Admin" && (
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => onEdit(t)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                          title="Edit"
                        >
                          <EditIcon />
                        </button>

                        <button
                          onClick={() => handleDelete(t.id)}
                          className={`p-1.5 rounded-lg transition-colors
                            ${confirmId === t.id
                              ? "bg-rose-500 text-white"
                              : "text-gray-400 hover:text-rose-600 hover:bg-rose-50"}`}
                          title={confirmId === t.id ? "Click again to confirm" : "Delete"}
                        >
                          <TrashIcon />
                        </button>

                        {confirmId === t.id && (
                          <span className="text-xs text-rose-500 font-medium whitespace-nowrap">
                            Confirm?
                          </span>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ── Pagination ── */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-5 py-3 border-t border-gray-100 bg-gray-50/40">
          <span className="text-xs text-gray-400">
            Page {page} of {totalPages}
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1.5 text-xs rounded-lg border border-gray-200 text-gray-600
                         hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              ← Prev
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((n) => n === 1 || n === totalPages || Math.abs(n - page) <= 1)
              .reduce((acc, n, idx, arr) => {
                if (idx > 0 && n - arr[idx - 1] > 1)
                  acc.push(<span key={`ellipsis-${n}`} className="px-1 text-gray-300 text-xs">…</span>);
                acc.push(
                  <button
                    key={n}
                    onClick={() => setPage(n)}
                    className={`w-7 h-7 text-xs rounded-lg transition-colors
                      ${page === n
                        ? "bg-blue-600 text-white font-semibold"
                        : "text-gray-500 hover:bg-white border border-gray-200"}`}
                  >
                    {n}
                  </button>
                );
                return acc;
              }, [])}
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-3 py-1.5 text-xs rounded-lg border border-gray-200 text-gray-600
                         hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Next →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}