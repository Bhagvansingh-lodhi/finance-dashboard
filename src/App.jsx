import { useState } from "react";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import Insights from "./pages/Insights";

export default function App() {
  const [page, setPage] = useState("dashboard");

  return (
    <div className="flex">
      <Sidebar setPage={setPage} />

      <div className="flex-1">
        <Topbar />

        {page === "dashboard" && <Dashboard />}
        {page === "transactions" && <Transactions />}
        {page === "insights" && <Insights />}
      </div>
    </div>
  );
}