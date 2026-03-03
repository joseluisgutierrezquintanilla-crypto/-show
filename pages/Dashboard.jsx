import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Show } from "@/entities/Show";
import { Finanza } from "@/entities/Finanza";
import { Multa } from "@/entities/Multa";
import { CajaChica } from "@/entities/CajaChica";
import { Tarea } from "@/entities/Tarea";
import User from "@/entities/User";
import * as RechartsPrimitive from "recharts";

const LOGO = "https://cdn.agentui.ai/cmm7zrzxn2el5qj1fjw2ekqtw/1772503395526-1ec5ae44/png_logo_adolescentes_show.png";

function StatCard({ icon, label, value, sub, color }) {
  return (
    <div className={`bg-gray-900 border border-white/10 rounded-2xl p-5 flex items-center gap-4`}>
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${color}`}>{icon}</div>
      <div>
        <div className="text-xs text-gray-400 mb-1">{label}</div>
        <div className="text-2xl font-black text-white">{value}</div>
        {sub && <div className="text-xs text-gray-500 mt-0.5">{sub}</div>}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [shows, setShows] = useState([]);
  const [finanzas, setFinanzas] = useState([]);
  const [multas, setMultas] = useState([]);
  const [cajaChica, setCajaChica] = useState([]);
  const [tareas, setTareas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    const [u, s, f, m, c, t] = await Promise.all([
      User.me().catch(() => null),
      Show.list("-fecha", 50),
      Finanza.list("-fecha", 100),
      Multa.list("-fecha", 50),
      CajaChica.list("-fecha", 100),
      Tarea.list("-createdAt", 20),
    ]);
    setUser(u);
    setShows(s);
    setFinanzas(f);
    setMultas(m);
    setCajaChica(c);
    setTareas(t);
    setLoading(false);
  }

  const now = new Date();
  const mesActual = now.getMonth();
  const anioActual = now.getFullYear();

  const finanzasMes = finanzas.filter(f => {
    const d = new Date(f.fecha);
    return d.getMonth() === mesActual && d.getFullYear() === anioActual;
  });

  const ingresosMes = finanzasMes.filter(f => f.tipo === "Ingreso").reduce((s, f) => s + (f.monto || 0), 0);
  const gastosMes = finanzasMes.filter(f => f.tipo === "Gasto").reduce((s, f) => s + (f.monto || 0), 0);
  const saldoCaja = cajaChica.reduce((s, c) => c.tipo === "Ingreso_Multa" ? s + c.monto : s - c.monto, 0);

  const proximosShows = shows
    .filter(s => new Date(s.fecha) >= now && s.estado !== "Cancelado")
    .sort((a, b) => new Date(a.fecha) - new Date(b.fecha))
    .slice(0, 5);

  const tareasPendientes = tareas.filter(t => t.estado === "Pendiente" || t.estado === "En_Progreso").slice(0, 5);

  // Gráfico: ingresos últimos 6 meses
  const chartData = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(anioActual, mesActual - 5 + i, 1);
    const mes = d.toLocaleDateString("es-BO", { month: "short" });
    const ingresos = finanzas
      .filter(f => { const fd = new Date(f.fecha); return fd.getMonth() === d.getMonth() && fd.getFullYear() === d.getFullYear() && f.tipo === "Ingreso"; })
      .reduce((s, f) => s + f.monto, 0);
    const gastos = finanzas
      .filter(f => { const fd = new Date(f.fecha); return fd.getMonth() === d.getMonth() && fd.getFullYear() === d.getFullYear() && f.tipo === "Gasto"; })
      .reduce((s, f) => s + f.monto, 0);
    return { mes, ingresos, gastos };
  });

  const isMusico = user?.role !== "admin" && user?.role !== "user";

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <img src={LOGO} alt="Logo" className="w-16 h-16 mx-auto mb-4 animate-pulse" />
          <div className="text-gray-400">Cargando dashboard...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Welcome */}
      <div className="flex items-center gap-4">
        <img src={LOGO} alt="Logo" className="w-12 h-12 object-contain" />
        <div>
          <h1 className="text-2xl font-black text-white">
            Bienvenido, {user?.fullName?.split(" ")[0] || "Socio"} 👋
          </h1>
          <p className="text-gray-400 text-sm">
            {new Date().toLocaleDateString("es-BO", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon="💰" label="Ingresos del Mes" value={`Bs ${ingresosMes.toLocaleString()}`} sub="Mes actual" color="bg-green-500/20" />
        <StatCard icon="📉" label="Gastos del Mes" value={`Bs ${gastosMes.toLocaleString()}`} sub="Mes actual" color="bg-red-500/20" />
        <StatCard icon="🏦" label="Caja Chica" value={`Bs ${saldoCaja.toLocaleString()}`} sub="Fondo de multas" color="bg-yellow-500/20" />
        <StatCard icon="🎤" label="Próximos Shows" value={proximosShows.length} sub="Confirmados/Pendientes" color="bg-cyan-500/20" />
      </div>

      {/* Chart + Próximos Shows */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Gráfico */}
        <div className="bg-gray-900 border border-white/10 rounded-2xl p-5">
          <h2 className="text-sm font-bold text-gray-300 mb-4">📈 Ingresos vs Gastos (6 meses)</h2>
          <RechartsPrimitive.ResponsiveContainer width="100%" height={220}>
            <RechartsPrimitive.BarChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
              <RechartsPrimitive.CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
              <RechartsPrimitive.XAxis dataKey="mes" tick={{ fill: "#9ca3af", fontSize: 11 }} />
              <RechartsPrimitive.YAxis tick={{ fill: "#9ca3af", fontSize: 11 }} />
              <RechartsPrimitive.Bar dataKey="ingresos" fill="#22c55e" radius={[4, 4, 0, 0]} name="Ingresos" />
              <RechartsPrimitive.Bar dataKey="gastos" fill="#ef4444" radius={[4, 4, 0, 0]} name="Gastos" />
              <RechartsPrimitive.Legend wrapperStyle={{ color: "#9ca3af", fontSize: 11 }} />
            </RechartsPrimitive.BarChart>
          </RechartsPrimitive.ResponsiveContainer>
        </div>

        {/* Próximos Shows */}
        <div className="bg-gray-900 border border-white/10 rounded-2xl p-5">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-sm font-bold text-gray-300">🎤 Próximos Shows</h2>
            <Link to={createPageUrl("Shows")} className="text-xs text-cyan-400 hover:underline">Ver todos →</Link>
          </div>
          {proximosShows.length === 0 ? (
            <div className="text-center py-8 text-gray-500 text-sm">No hay shows próximos</div>
          ) : (
            <div className="space-y-3">
              {proximosShows.map(show => (
                <div key={show.id} className="flex items-center gap-3 p-3 bg-white/5 rounded-xl">
                  <div className="text-center min-w-[48px]">
                    <div className="text-lg font-black text-orange-400">
                      {new Date(show.fecha + "T00:00:00").getDate()}
                    </div>
                    <div className="text-xs text-gray-500 uppercase">
                      {new Date(show.fecha + "T00:00:00").toLocaleDateString("es-BO", { month: "short" })}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-white truncate">{show.lugar}</div>
                    <div className="text-xs text-gray-400">{show.ciudad} · {show.hora || "Hora TBD"}</div>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                    show.estado === "Confirmado" ? "bg-green-500/20 text-green-400" :
                    show.estado === "Pendiente" ? "bg-yellow-500/20 text-yellow-400" :
                    "bg-gray-500/20 text-gray-400"
                  }`}>{show.estado}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Tareas + Multas recientes */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Tareas */}
        <div className="bg-gray-900 border border-white/10 rounded-2xl p-5">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-sm font-bold text-gray-300">✅ Tareas Pendientes</h2>
            <Link to={createPageUrl("Tareas")} className="text-xs text-cyan-400 hover:underline">Ver todas →</Link>
          </div>
          {tareasPendientes.length === 0 ? (
            <div className="text-center py-8 text-gray-500 text-sm">¡Sin tareas pendientes! 🎉</div>
          ) : (
            <div className="space-y-2">
              {tareasPendientes.map(t => (
                <div key={t.id} className="flex items-center gap-3 p-3 bg-white/5 rounded-xl">
                  <span className={`w-2 h-2 rounded-full flex-shrink-0 ${t.prioridad === "Alta" ? "bg-red-400" : t.prioridad === "Media" ? "bg-yellow-400" : "bg-green-400"}`} />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-white truncate">{t.titulo}</div>
                    <div className="text-xs text-gray-500">{t.asignado_a_nombre || t.asignado_a}</div>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${t.estado === "En_Progreso" ? "bg-blue-500/20 text-blue-400" : "bg-gray-500/20 text-gray-400"}`}>
                    {t.estado.replace("_", " ")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Multas recientes */}
        <div className="bg-gray-900 border border-white/10 rounded-2xl p-5">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-sm font-bold text-gray-300">⚠️ Multas Recientes</h2>
            <Link to={createPageUrl("Multas")} className="text-xs text-cyan-400 hover:underline">Ver todas →</Link>
          </div>
          {multas.length === 0 ? (
            <div className="text-center py-8 text-gray-500 text-sm">Sin multas registradas</div>
          ) : (
            <div className="space-y-2">
              {multas.slice(0, 5).map(m => (
                <div key={m.id} className="flex items-center gap-3 p-3 bg-white/5 rounded-xl">
                  <span className="text-lg">⚠️</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-white truncate">{m.musico_nombre}</div>
                    <div className="text-xs text-gray-500">{m.tipo?.replace("_", " ")} · {m.fecha}</div>
                  </div>
                  <span className="text-sm font-bold text-red-400">-Bs {m.monto}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick actions */}
      <div className="bg-gray-900 border border-white/10 rounded-2xl p-5">
        <h2 className="text-sm font-bold text-gray-300 mb-4">⚡ Acciones Rápidas</h2>
        <div className="flex flex-wrap gap-3">
          <Link to={createPageUrl("Shows")} className="flex items-center gap-2 bg-orange-500/20 hover:bg-orange-500/30 border border-orange-500/30 text-orange-400 px-4 py-2 rounded-xl text-sm font-medium transition">
            🎤 Nuevo Show
          </Link>
          <Link to={createPageUrl("Finanzas")} className="flex items-center gap-2 bg-green-500/20 hover:bg-green-500/30 border border-green-500/30 text-green-400 px-4 py-2 rounded-xl text-sm font-medium transition">
            💰 Registrar Ingreso
          </Link>
          <Link to={createPageUrl("Multas")} className="flex items-center gap-2 bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 text-red-400 px-4 py-2 rounded-xl text-sm font-medium transition">
            ⚠️ Registrar Multa
          </Link>
          <Link to={createPageUrl("Ganancias")} className="flex items-center gap-2 bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/30 text-cyan-400 px-4 py-2 rounded-xl text-sm font-medium transition">
            💵 Calcular Ganancias
          </Link>
          <Link to={createPageUrl("Tareas")} className="flex items-center gap-2 bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/30 text-purple-400 px-4 py-2 rounded-xl text-sm font-medium transition">
            ✅ Nueva Tarea
          </Link>
        </div>
      </div>
    </div>
  );
}