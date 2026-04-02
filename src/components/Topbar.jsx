import { useState, useEffect } from "react";
import useStore from "../store/useStore";

const ClockIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-3.5 h-3.5">
    <circle cx="12" cy="12" r="10" />
    <path d="M12 6v6l4 2" />
  </svg>
);

const BellIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-5 h-5">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
  </svg>
);

const SearchIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.35-4.35" />
  </svg>
);

const ShieldIcon = ({ isAdmin }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-3.5 h-3.5">
    {isAdmin
      ? <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      : <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="M9 12l2 2 4-4" /></>
    }
  </svg>
);

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
};

const formatDateTime = (date) => {
  const d = date.toLocaleDateString("en-IN", { weekday: "short", month: "short", day: "numeric" });
  const t = date.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
  return { d, t };
};

// ─────────────────────────────────────────────────────────────────────────────

export default function Topbar({ currentPage }) {
  const { role, setRole, filters, setFilters } = useStore();
  const [now, setNow]               = useState(new Date());
  const [notifications]             = useState(2); // stub — wire to real data later
  const isAdmin                     = role === "Admin";

  // live clock
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  const { d, t } = formatDateTime(now);
  const pageLabel = currentPage
    ? currentPage.charAt(0).toUpperCase() + currentPage.slice(1)
    : "Dashboard";

  return (
    <header className="bg-white border-b border-gray-100 px-6 py-3 flex items-center gap-4">

      {/* ── Page title + breadcrumb ── */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 text-xs text-gray-400 mb-0.5">
          <span>FinanceOS</span>
          <span>/</span>
          <span className="text-gray-600 font-medium">{pageLabel}</span>
        </div>
        <h2 className="text-base font-bold text-gray-900 leading-tight truncate">
          {getGreeting()},{" "}
          <span className="text-blue-600">{isAdmin ? "Admin" : "Viewer"}</span> 👋
        </h2>
      </div>

      {/* ── Date & time chip ── */}
      <div className="hidden sm:flex items-center gap-1.5 text-xs text-gray-500 bg-gray-50 border border-gray-100 px-3 py-1.5 rounded-full">
        <ClockIcon />
        <span>{d} · {t}</span>
      </div>

      {/* ── Search bar ── */}
      <div className="hidden md:flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-full px-3 py-1.5 w-48 focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-50 transition-all">
        <SearchIcon />
        <input
          type="text"
          placeholder="Search..."
          value={filters.search}
          onChange={(e) => setFilters({ search: e.target.value })}
          className="bg-transparent text-sm outline-none w-full text-gray-700 placeholder-gray-400"
        />
      </div>

      {/* ── Notification bell ── */}
      <button className="relative p-2 rounded-full hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors">
        <BellIcon />
        {notifications > 0 && (
          <span className="absolute top-1 right-1 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white" />
        )}
      </button>

      {/* ── Role badge + switcher ── */}
      <div className="flex items-center gap-2 pl-3 border-l border-gray-100">
        <span className={`hidden sm:flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full
          ${isAdmin ? "bg-blue-50 text-blue-700" : "bg-gray-100 text-gray-600"}`}>
          <ShieldIcon isAdmin={isAdmin} />
          {role}
        </span>

        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="text-sm border border-gray-200 rounded-lg px-2 py-1.5 bg-white text-gray-700
                     focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400
                     cursor-pointer transition-all"
        >
          <option>Admin</option>
          <option>Viewer</option>
        </select>
      </div>
    </header>
  );
}