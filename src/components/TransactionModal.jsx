import { useState, useEffect, useRef } from "react";

const CATEGORY_PRESETS = {
  income:  ["Salary", "Freelance", "Investment", "Bonus", "Rental", "Other"],
  expense: ["Food", "Transport", "Shopping", "Health", "Utilities", "Entertainment", "Rent", "Other"],
};

const CloseIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="w-4 h-4">
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);

const EMPTY_FORM = { date: "", amount: "", category: "", type: "expense" };

const validate = (form) => {
  const errors = {};
  if (!form.date)                        errors.date     = "Date is required";
  if (!form.amount || form.amount <= 0)  errors.amount   = "Enter a valid amount";
  if (!form.category.trim())             errors.category = "Category is required";
  return errors;
};

// ─────────────────────────────────────────────────────────────────────────────

export default function TransactionModal({ open, onClose, onSave, editData }) {
  const [form,   setForm]   = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const firstRef            = useRef(null);
  const isEditing           = !!editData;

  // populate form when editing
  useEffect(() => {
    if (open) {
      setForm(editData ?? EMPTY_FORM);
      setErrors({});
      setTimeout(() => firstRef.current?.focus(), 50);
    }
  }, [open, editData]);

  // close on Escape
  useEffect(() => {
    if (!open) return;
    const handler = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  if (!open) return null;

  const set = (field, value) => {
    setForm((f) => ({ ...f, [field]: value }));
    setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const handleSave = () => {
    const errs = validate(form);
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSaving(true);
    setTimeout(() => {                        // brief visual feedback
      onSave(form);
      setSaving(false);
      onClose();
    }, 300);
  };

  const presets = CATEGORY_PRESETS[form.type];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 overflow-hidden">

        {/* ── Header ── */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h3 className="text-base font-bold text-gray-900">
              {isEditing ? "Edit Transaction" : "New Transaction"}
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              {isEditing ? "Update the details below" : "Fill in the details to add"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <CloseIcon />
          </button>
        </div>

        {/* ── Body ── */}
        <div className="px-6 py-5 space-y-4">

          {/* Type toggle */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-widest block mb-2">
              Type
            </label>
            <div className="grid grid-cols-2 gap-2">
              {["income", "expense"].map((t) => (
                <button
                  key={t}
                  onClick={() => set("type", t)}
                  className={`py-2 rounded-xl text-sm font-semibold capitalize border-2 transition-all duration-150
                    ${form.type === t
                      ? t === "income"
                        ? "bg-emerald-50 border-emerald-500 text-emerald-700"
                        : "bg-rose-50 border-rose-500 text-rose-700"
                      : "border-gray-200 text-gray-400 hover:border-gray-300"
                    }`}
                >
                  {t === "income" ? "⬆ Income" : "⬇ Expense"}
                </button>
              ))}
            </div>
          </div>

          {/* Date */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-widest block mb-1.5">
              Date
            </label>
            <input
              ref={firstRef}
              type="date"
              value={form.date}
              onChange={(e) => set("date", e.target.value)}
              className={`w-full px-3 py-2.5 rounded-xl border text-sm text-gray-800 outline-none transition-all
                focus:ring-2 focus:ring-blue-100 focus:border-blue-400
                ${errors.date ? "border-rose-400 bg-rose-50" : "border-gray-200 bg-gray-50"}`}
            />
            {errors.date && <p className="text-xs text-rose-500 mt-1">{errors.date}</p>}
          </div>

          {/* Amount */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-widest block mb-1.5">
              Amount
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-semibold text-sm">₹</span>
              <input
                type="number"
                min="0"
                placeholder="0.00"
                value={form.amount}
                onChange={(e) => set("amount", +e.target.value)}
                className={`w-full pl-7 pr-3 py-2.5 rounded-xl border text-sm text-gray-800 outline-none transition-all
                  focus:ring-2 focus:ring-blue-100 focus:border-blue-400
                  ${errors.amount ? "border-rose-400 bg-rose-50" : "border-gray-200 bg-gray-50"}`}
              />
            </div>
            {errors.amount && <p className="text-xs text-rose-500 mt-1">{errors.amount}</p>}
          </div>

          {/* Category */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-widest block mb-1.5">
              Category
            </label>

            {/* Preset chips */}
            <div className="flex flex-wrap gap-1.5 mb-2">
              {presets.map((c) => (
                <button
                  key={c}
                  onClick={() => set("category", c)}
                  className={`text-xs px-2.5 py-1 rounded-full border transition-all
                    ${form.category === c
                      ? "bg-blue-600 border-blue-600 text-white"
                      : "border-gray-200 text-gray-500 hover:border-blue-300 hover:text-blue-600"
                    }`}
                >
                  {c}
                </button>
              ))}
            </div>

            {/* Custom input */}
            <input
              placeholder="Or type a custom category…"
              value={form.category}
              onChange={(e) => set("category", e.target.value)}
              className={`w-full px-3 py-2.5 rounded-xl border text-sm text-gray-800 outline-none transition-all
                focus:ring-2 focus:ring-blue-100 focus:border-blue-400
                ${errors.category ? "border-rose-400 bg-rose-50" : "border-gray-200 bg-gray-50"}`}
            />
            {errors.category && <p className="text-xs text-rose-500 mt-1">{errors.category}</p>}
          </div>
        </div>

        {/* ── Footer ── */}
        <div className="px-6 py-4 border-t border-gray-100 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className={`flex-1 py-2.5 rounded-xl text-sm font-semibold text-white transition-all
              ${saving
                ? "bg-blue-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700 active:scale-95"
              }`}
          >
            {saving ? "Saving…" : isEditing ? "Update" : "Add Transaction"}
          </button>
        </div>
      </div>
    </div>
  );
}