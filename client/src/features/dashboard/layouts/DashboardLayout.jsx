import { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

export default function DashboardLayout() {
  // Desktop: expanded/collapsed
  const [sidebarOpen, setSidebarOpen] = useState(true);
  // Mobile: drawer open/closed
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close mobile drawer on route change (resize safety)
  useEffect(() => {
    const close = () => setMobileOpen(false);
    window.addEventListener("resize", close);
    return () => window.removeEventListener("resize", close);
  }, []);

  return (
    <div
      className="relative flex h-screen overflow-hidden"
      style={{ background: "#050506" }}
    >
      {/* Subtle top ambient spotlight */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] z-0"
        style={{
          background: "radial-gradient(ellipse 70% 50% at 55% -10%, rgba(255,255,255,0.06), transparent 70%)",
        }}
      />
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
      <div className="relative z-10 flex flex-col flex-1 min-w-0">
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
