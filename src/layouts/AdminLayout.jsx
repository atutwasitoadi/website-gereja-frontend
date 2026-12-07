import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/admin/Sidebar";

export default function AdminLayout() {
  const [open, setOpen] = useState(false);

  return (
    <div className="admin-shell">
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <div className="admin-main">
        <div className="admin-topbar">
          <button className="admin-burger" onClick={() => setOpen(true)} aria-label="Buka menu">
            <i className="bi bi-list"></i>
          </button>
        </div>
        <div className="admin-content fade-in">
          <Outlet />
        </div>
      </div>
    </div>
  );
}