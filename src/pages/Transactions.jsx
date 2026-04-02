import { useState } from "react";
import useStore from "../store/useStore";
import TransactionTable from "../components/TransactionTable";
import TransactionModal from "../components/TransactionModal";

// ── Icons ─────────────────────────────────────────────────────────────────────
const PlusIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-4 h-4">
    <path d="M12 5v14M5 12h14" />
  </svg>
);

const DownloadIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);

// ── CSV export ────────────────────────────────────────────────────────────────
const exportCSV = (transactions) => {
  const header = "Date,Category,Type,Amount\n";
  const rows   = transactions
    .map((t) => `${t.date},${t.category},${t.type},${t.amount}`)
    .join("\n");
  const blob = new Blob([header + rows], { type: "text/csv" });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement("a");
  a.href     = url;
  a.download = `transactions-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
};

// ── Toast ─────────────────────────────────────────────────────────────────────
const Toast = ({ message, type }) => (
  <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg
                   text-sm font-medium text-white transition-all
                   ${type === "success" ? "bg-emerald-600" : "bg-rose-600"}`}>
    <span>{type === "success" ? "✓" : "✕"}</span>
    {message}
  </div>
);

// ─────────────────────────────────────────────────────────────────────────────
export default function Transactions() {
  const { addTransaction, updateTransaction, role, getFilteredTransactions, getTotals } = useStore();

  const [open,  setOpen]  = useState(false);
  const [edit,  setEdit]  = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSave = (data) => {
    try {
      edit ? updateTransaction(data) : addTransaction(data);
      showToast(edit ? "Transaction updated!" : "Transaction added!");
    } catch {
      showToast("Something went wrong.", "error");
    }
  };

  const handleEdit = (t) => { setEdit(t); setOpen(true); };
  const handleAdd  = ()  => { setEdit(null); setOpen(true); };

  const filtered = getFilteredTransactions();
  const { income, expense, balance } = getTotals();

  return (
    <div className="p-6 space-y-5 max-w-7xl mx-auto">

      {/* ── Page header ── */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Transactions</h2>
          <p className="text-sm text-gray-400 mt-0.5">
            {filtered.length} transaction{filtered.length !== 1 ? "s" : ""} found
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Export CSV */}
          <button
            onClick={() => exportCSV(filtered)}
            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-gray-600
                       border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
          >
            <DownloadIcon />
            Export CSV
          </button>

          {/* Add transaction (Admin only) */}
          {role === "Admin" && (
            <button
              onClick={handleAdd}
              className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white
                         bg-blue-600 hover:bg-blue-700 active:scale-95 rounded-xl
                         shadow-sm shadow-blue-200 transition-all"
            >
              <PlusIcon />
              Add Transaction
            </button>
          )}
        </div>
      </div>

      {/* ── Quick stats strip ── */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Total Income",  value: income,  color: "text-emerald-600", bg: "bg-emerald-50  border-emerald-100" },
          { label: "Total Expense", value: expense, color: "text-rose-500",    bg: "bg-rose-50    border-rose-100"    },
          { label: "Net Balance",   value: balance, color: balance >= 0 ? "text-blue-600" : "text-rose-500",
            bg: balance >= 0 ? "bg-blue-50 border-blue-100" : "bg-rose-50 border-rose-100" },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className={`rounded-2xl border px-4 py-3.5 ${bg}`}>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-1">{label}</p>
            <p className={`text-lg font-bold tabular-nums ${color}`}>
              {value >= 0 ? "" : "−"}₹{Math.abs(value).toLocaleString("en-IN")}
            </p>
          </div>
        ))}
      </div>

      {/* ── Viewer notice ── */}
      {role === "Viewer" && (
        <div className="flex items-center gap-2.5 px-4 py-3 bg-amber-50 border border-amber-100 rounded-xl text-sm text-amber-700">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4 shrink-0">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          You're in <strong className="mx-1">Viewer</strong> mode — switch to Admin in the sidebar to add or edit transactions.
        </div>
      )}

      {/* ── Table ── */}
      <TransactionTable onEdit={handleEdit} />

      {/* ── Modal ── */}
      <TransactionModal
        open={open}
        editData={edit}
        onClose={() => { setOpen(false); setEdit(null); }}
        onSave={handleSave}
      />

      {/* ── Toast ── */}
      {toast && <Toast message={toast.message} type={toast.type} />}
    </div>
  );
}