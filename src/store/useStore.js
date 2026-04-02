import { create } from "zustand";

// ─── helpers ────────────────────────────────────────────────────────────────
const load = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const save = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    console.warn("localStorage write failed:", key);
  }
};

// ─── default data ────────────────────────────────────────────────────────────
const DEFAULT_TRANSACTIONS = [
  { id: 1, date: "2026-04-01", amount: 5000, category: "Salary",  type: "income"  },
  { id: 2, date: "2026-04-02", amount: 1200, category: "Food",    type: "expense" },
];

const DEFAULT_FILTERS = {
  search:   "",
  category: "All",
  type:     "All",
  sort:     "date",
};

// ─── store ───────────────────────────────────────────────────────────────────
const useStore = create((set, get) => ({
  // ── state ──────────────────────────────────────────────────────────────────
  role:         load("role", "Admin"),           // "Admin" | "Viewer"
  transactions: load("tx",   DEFAULT_TRANSACTIONS),
  filters:      load("filters", DEFAULT_FILTERS),
  budget:       load("budget", 10000),           // monthly budget cap

  // ── role ───────────────────────────────────────────────────────────────────
  setRole: (role) => {
    save("role", role);
    set({ role });
  },

  // ── budget ─────────────────────────────────────────────────────────────────
  setBudget: (budget) => {
    save("budget", budget);
    set({ budget });
  },

  // ── transactions ───────────────────────────────────────────────────────────
  addTransaction: (tx) => {
    const updated = [...get().transactions, { ...tx, id: Date.now() }];
    save("tx", updated);
    set({ transactions: updated });
  },

  deleteTransaction: (id) => {
    const updated = get().transactions.filter((t) => t.id !== id);
    save("tx", updated);
    set({ transactions: updated });
  },

  updateTransaction: (updatedTx) => {
    const updated = get().transactions.map((t) =>
      t.id === updatedTx.id ? updatedTx : t
    );
    save("tx", updated);
    set({ transactions: updated });
  },

  // ── filters ────────────────────────────────────────────────────────────────
  setFilters: (partial) =>
    set((s) => {
      const merged = { ...s.filters, ...partial };
      save("filters", merged);
      return { filters: merged };
    }),

  resetFilters: () => {
    save("filters", DEFAULT_FILTERS);
    set({ filters: DEFAULT_FILTERS });
  },

  // ── computed (called as functions) ─────────────────────────────────────────
  getTotals: () => {
    const txs = get().transactions;
    const income  = txs.filter((t) => t.type === "income" ).reduce((s, t) => s + t.amount, 0);
    const expense = txs.filter((t) => t.type === "expense").reduce((s, t) => s + t.amount, 0);
    return { income, expense, balance: income - expense };
  },

  getFilteredTransactions: () => {
    const { transactions, filters } = get();
    const { search, category, type, sort } = filters;

    return [...transactions]
      .filter((t) => {
        const matchSearch   = t.category.toLowerCase().includes(search.toLowerCase()) ||
                              String(t.amount).includes(search);
        const matchCategory = category === "All" || t.category === category;
        const matchType     = type     === "All" || t.type     === type;
        return matchSearch && matchCategory && matchType;
      })
      .sort((a, b) => {
        if (sort === "date")       return new Date(b.date)   - new Date(a.date);
        if (sort === "amount")     return b.amount - a.amount;
        if (sort === "category")   return a.category.localeCompare(b.category);
        return 0;
      });
  },

  getCategories: () => {
    const txs = get().transactions;
    return ["All", ...new Set(txs.map((t) => t.category))];
  },
}));

export default useStore;