import { useState, useEffect } from "react";
import { Outlet }              from "react-router-dom";
import Sidebar                 from "../components/Sidebar";
import Navbar                  from "../components/Navbar";

export default function DashboardLayout() {
  // Desktop: expanded/collapsed
  const [sidebarOpen, setSidebarOpen] = useState(true);
  // Mobile: drawer open/closed
  const [mobileOpen, setMobileOpen]   = useState(false);

  // Close mobile drawer on route change (resize safety)
  useEffect(() => {
    const close = () => setMobileOpen(false);
    window.addEventListener("resize", close);
    return () => window.removeEventListener("resize", close);
  }, []);

  return (
    <div
      className="flex h-screen overflow-hidden"
      style={{ background: "#1a1232" }}
    >
      {/* ── Mobile backdrop ──────────────────────────────────── */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-20 md:hidden"
          style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(2px)" }}
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* ── Sidebar ──────────────────────────────────────────── */}
      <Sidebar
        open={sidebarOpen}
        onToggle={() => setSidebarOpen((v) => !v)}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      {/* ── Right column ─────────────────────────────────────── */}
      <div className="flex flex-col flex-1 min-w-0">
        <Navbar
          onMenuToggle={() => setMobileOpen((v) => !v)}
          mobileOpen={mobileOpen}
          sidebarOpen={sidebarOpen}
          onSidebarToggle={() => setSidebarOpen((v) => !v)}
        />
        <main className="flex-1 overflow-y-auto p-3 sm:p-4 lg:p-5">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
