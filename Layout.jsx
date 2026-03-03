import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import User from "@/entities/User";

const LOGO = "https://cdn.agentui.ai/cmm7zrzxn2el5qj1fjw2ekqtw/1772503395526-1ec5ae44/png_logo_adolescentes_show.png";

const navItems = [
  { label: "Dashboard", page: "Dashboard", icon: "📊", roles: ["admin", "user"] },
  { label: "Shows", page: "Shows", icon: "🎤", roles: ["admin", "user"] },
  { label: "Finanzas", page: "Finanzas", icon: "💰", roles: ["admin", "user"] },
  { label: "Multas", page: "Multas", icon: "⚠️", roles: ["admin", "user"] },
  { label: "Ganancias", page: "Ganancias", icon: "💵", roles: ["admin", "user"] },
  { label: "Inventario", page: "Inventario", icon: "📦", roles: ["admin", "user"] },
  { label: "Tareas", page: "Tareas", icon: "✅", roles: ["admin", "user"] },
];

const PUBLIC_PAGES = ["Home"];

export default function Layout({ children, currentPageName }) {
  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const isPublicPage = PUBLIC_PAGES.includes(currentPageName);

  useEffect(() => {
    if (!isPublicPage) {
      User.me().then(setUser).catch(() => setUser(null));
    }
  }, [isPublicPage]);

  if (isPublicPage) {
    return <>{children}</>;
  }

  // CRM Layout
  return (
    <div className="flex h-screen bg-gray-950 text-white overflow-hidden">
      <style>{`
        .sidebar-item.active { background: linear-gradient(135deg, rgba(249,115,22,0.2), rgba(0,229,255,0.1)); border-left: 3px solid #f97316; }
        .sidebar-item:hover { background: rgba(255,255,255,0.05); }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-track { background: #111; } ::-webkit-scrollbar-thumb { background: #333; border-radius: 2px; }
      `}</style>

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-gray-900 border-r border-white/10 flex flex-col transition-transform duration-300 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0 lg:static lg:flex`}>
        {/* Logo */}
        <div className="p-4 border-b border-white/10 flex items-center gap-3">
          <img src={LOGO} alt="Logo" className="w-10 h-10 object-contain" />
          <div>
            <div className="font-black text-sm text-white leading-tight">Adolescentes</div>
            <div className="text-xs text-orange-400 font-bold">SHOW · CRM</div>
          </div>
          <button className="ml-auto lg:hidden text-gray-400 hover:text-white" onClick={() => setSidebarOpen(false)}>✕</button>
        </div>

        {/* User info */}
        {user && (
          <div className="px-4 py-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-500 to-cyan-500 flex items-center justify-center text-xs font-bold">
                {user.fullName?.charAt(0) || user.email?.charAt(0) || "U"}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold truncate">{user.fullName || user.email}</div>
                <div className="text-xs text-gray-400 capitalize">{user.role === "admin" ? "👑 Admin" : "🎵 Socio"}</div>
              </div>
            </div>
          </div>
        )}

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4 px-2">
          {navItems.map((item) => {
            const isActive = currentPageName === item.page;
            return (
              <Link
                key={item.page}
                to={createPageUrl(item.page)}
                onClick={() => setSidebarOpen(false)}
                className={`sidebar-item flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 text-sm transition cursor-pointer ${isActive ? "active text-white font-semibold" : "text-gray-400 hover:text-white"}`}
              >
                <span className="text-lg">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-white/10 space-y-2">
          <Link to={createPageUrl("Home")} className="flex items-center gap-2 text-xs text-gray-500 hover:text-cyan-400 transition">
            🌐 Ver sitio público
          </Link>
          {user && (
            <button
              onClick={async () => { await User.logout(); window.location.href = "/"; }}
              className="flex items-center gap-2 text-xs text-gray-500 hover:text-red-400 transition w-full"
            >
              🚪 Cerrar sesión
            </button>
          )}
        </div>
      </aside>

      {/* Overlay mobile */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/60 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="bg-gray-900 border-b border-white/10 px-4 py-3 flex items-center gap-3 flex-shrink-0">
          <button className="lg:hidden text-gray-400 hover:text-white text-xl" onClick={() => setSidebarOpen(true)}>☰</button>
          <h1 className="text-sm font-semibold text-gray-300">
            {navItems.find(n => n.page === currentPageName)?.icon} {navItems.find(n => n.page === currentPageName)?.label || currentPageName}
          </h1>
          <div className="ml-auto text-xs text-gray-500">
            {new Date().toLocaleDateString("es-BO", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto bg-gray-950">
          {children}
        </main>
      </div>
    </div>
  );
}