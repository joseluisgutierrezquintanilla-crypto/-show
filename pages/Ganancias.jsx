import { useState, useEffect } from "react";
import { Show } from "@/entities/Show";
import { Multa } from "@/entities/Multa";
import { Ganancia } from "@/entities/Ganancia";
import User from "@/entities/User";
import * as RechartsPrimitive from "recharts";

export default function Ganancias() {
  const [shows, setShows] = useState([]);
  const [multas, setMultas] = useState([]);
  const [ganancias, setGanancias] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("calcular");

  // Calculadora
  const [showSeleccionado, setShowSeleccionado] = useState(null);
  const [musicos, setMusicos] = useState([{ nombre: "", email: "", porcentaje: 0 }]);
  const [distribucionIgual, setDistribucionIgual] = useState(true);
  const [notas, setNotas] = useState("");
  const [saving, setSaving] = useState(false);
  const [resultado, setResultado] = useState(null);

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    setLoading(true);
    const [s, m, g, u] = await Promise.all([
      Show.filter({ estado: "Realizado" }, "-fecha", 50),
      Multa.list("-fecha", 100),
      Ganancia.list("-fecha_calculo", 50),
      User.me().catch(() => null),
    ]);
    setShows(s);
    setMultas(m);
    setGanancias(g);
    setUser(u);
    setLoading(false);
  }

  function seleccionarShow(show) {
    setShowSeleccionado(show);
    // Pre-cargar músicos del show si tiene asistentes
    if (show.musicos_asistentes?.length > 0) {
      const m = show.musicos_asistentes.map(email => ({
        nombre: email.split("@")[0],
        email,
        porcentaje: Math.floor(100 / show.musicos_asistentes.length),
      }));
      setMusicos(m);
    } else {
      setMusicos([{ nombre: "", email: "", porcentaje: 0 }]);
    }
    setResultado(null);
  }

  function calcularGanancia() {
    if (!showSeleccionado) return;
    const cobrado = (showSeleccionado.adelanto_pagado || 0) + (showSeleccionado.pago_final || 0);
    const gastos = showSeleccionado.gastos_show || 0;
    const multasShow = multas.filter(m => m.show_id === showSeleccionado.id).reduce((s, m) => s + m.monto, 0);
    const neta = cobrado - gastos - multasShow;

    const totalPct = musicos.reduce((s, m) => s + (parseFloat(m.porcentaje) || 0), 0);
    const musicosConMonto = musicos.map(m => {
      const pct = distribucionIgual ? (100 / musicos.length) : (parseFloat(m.porcentaje) || 0);
      return { ...m, porcentaje: pct, monto: Math.round((neta * pct) / 100) };
    });

    setResultado({ cobrado, gastos, multasShow, neta, musicos: musicosConMonto, totalPct });
  }

  async function guardarDistribucion() {
    if (!resultado || !showSeleccionado) return;
    setSaving(true);
    await Ganancia.create({
      show_id: showSeleccionado.id,
      show_nombre: showSeleccionado.lugar,
      show_fecha: showSeleccionado.fecha,
      monto_total_show: resultado.cobrado,
      total_gastos: resultado.gastos,
      total_multas: resultado.multasShow,
      ganancia_neta: resultado.neta,
      musicos_participantes: resultado.musicos,
      calculado_por: user?.email || "",
      fecha_calculo: new Date().toISOString().split("T")[0],
      notas,
    });
    setSaving(false);
    setResultado(null);
    setShowSeleccionado(null);
    setTab("historial");
    loadData();
  }

  // Ganancias por músico (historial)
  const gananciasPorMusico = {};
  ganancias.forEach(g => {
    g.musicos_participantes?.forEach(m => {
      if (!gananciasPorMusico[m.nombre || m.email]) gananciasPorMusico[m.nombre || m.email] = 0;
      gananciasPorMusico[m.nombre || m.email] += m.monto || 0;
    });
  });
  const chartData = Object.entries(gananciasPorMusico).map(([name, value]) => ({ name, value }));

  return (
    <div className="p-4 md:p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-black text-white">💵 Ganancias & Distribución</h1>
        <p className="text-gray-400 text-sm">Calcula y distribuye las ganancias de cada show</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-white/10">
        {[["calcular", "🧮 Calcular"], ["historial", "📋 Historial"], ["resumen", "📊 Por Músico"]].map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)}
            className={`px-4 py-2 text-sm font-medium transition border-b-2 -mb-px ${tab === key ? "border-orange-500 text-white" : "border-transparent text-gray-400 hover:text-white"}`}>
            {label}
          </button>
        ))}
      </div>

      {/* Tab Calcular */}
      {tab === "calcular" && (
        <div className="space-y-6">
          {/* Seleccionar Show */}
          <div className="bg-gray-900 border border-white/10 rounded-2xl p-5">
            <h2 className="text-sm font-bold text-gray-300 mb-4">1️⃣ Seleccionar Show Realizado</h2>
            {shows.length === 0 ? (
              <div className="text-center py-6 text-gray-500 text-sm">No hay shows con estado "Realizado"</div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-3">
                {shows.map(show => (
                  <button key={show.id} onClick={() => seleccionarShow(show)}
                    className={`p-4 rounded-xl border text-left transition ${showSeleccionado?.id === show.id ? "border-orange-500 bg-orange-500/10" : "border-white/10 bg-white/5 hover:border-white/20"}`}>
                    <div className="font-semibold text-white text-sm">{show.lugar}</div>
                    <div className="text-xs text-gray-400 mt-1">📅 {show.fecha} · 📍 {show.ciudad}</div>
                    <div className="text-xs text-green-400 mt-1">Cobrado: Bs {((show.adelanto_pagado || 0) + (show.pago_final || 0)).toLocaleString()}</div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {showSeleccionado && (
            <>
              {/* Resumen financiero del show */}
              <div className="bg-gray-900 border border-white/10 rounded-2xl p-5">
                <h2 className="text-sm font-bold text-gray-300 mb-4">2️⃣ Resumen Financiero: {showSeleccionado.lugar}</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                  <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-3 text-center">
                    <div className="text-xs text-gray-400">Total Cobrado</div>
                    <div className="text-lg font-black text-green-400">Bs {((showSeleccionado.adelanto_pagado || 0) + (showSeleccionado.pago_final || 0)).toLocaleString()}</div>
                  </div>
                  <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-center">
                    <div className="text-xs text-gray-400">Gastos Show</div>
                    <div className="text-lg font-black text-red-400">Bs {(showSeleccionado.gastos_show || 0).toLocaleString()}</div>
                  </div>
                  <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-3 text-center">
                    <div className="text-xs text-gray-400">Multas</div>
                    <div className="text-lg font-black text-yellow-400">Bs {multas.filter(m => m.show_id === showSeleccionado.id).reduce((s, m) => s + m.monto, 0).toLocaleString()}</div>
                  </div>
                  <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-xl p-3 text-center">
                    <div className="text-xs text-gray-400">Ganancia Neta</div>
                    <div className="text-lg font-black text-cyan-400">
                      Bs {(((showSeleccionado.adelanto_pagado || 0) + (showSeleccionado.pago_final || 0)) - (showSeleccionado.gastos_show || 0) - multas.filter(m => m.show_id === showSeleccionado.id).reduce((s, m) => s + m.monto, 0)).toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>

              {/* Músicos */}
              <div className="bg-gray-900 border border-white/10 rounded-2xl p-5">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-sm font-bold text-gray-300">3️⃣ Músicos Participantes</h2>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-400">Distribución:</span>
                    <button onClick={() => setDistribucionIgual(true)} className={`text-xs px-2 py-1 rounded-lg transition ${distribucionIgual ? "bg-orange-500 text-white" : "bg-gray-800 text-gray-400"}`}>Igualitaria</button>
                    <button onClick={() => setDistribucionIgual(false)} className={`text-xs px-2 py-1 rounded-lg transition ${!distribucionIgual ? "bg-orange-500 text-white" : "bg-gray-800 text-gray-400"}`}>Por %</button>
                  </div>
                </div>
                <div className="space-y-2">
                  {musicos.map((m, i) => (
                    <div key={i} className="flex gap-2 items-center">
                      <input type="text" value={m.nombre} onChange={e => { const n = [...musicos]; n[i].nombre = e.target.value; setMusicos(n); }} placeholder="Nombre"
                        className="flex-1 bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500" />
                      <input type="email" value={m.email} onChange={e => { const n = [...musicos]; n[i].email = e.target.value; setMusicos(n); }} placeholder="Email"
                        className="flex-1 bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500" />
                      {!distribucionIgual && (
                        <input type="number" value={m.porcentaje} onChange={e => { const n = [...musicos]; n[i].porcentaje = e.target.value; setMusicos(n); }} placeholder="%"
                          className="w-16 bg-gray-800 border border-white/10 rounded-xl px-2 py-2 text-white text-sm focus:outline-none focus:border-orange-500" />
                      )}
                      <button onClick={() => setMusicos(musicos.filter((_, j) => j !== i))} className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg text-xs transition">✕</button>
                    </div>
                  ))}
                </div>
                <button onClick={() => setMusicos([...musicos, { nombre: "", email: "", porcentaje: 0 }])}
                  className="mt-3 text-xs text-cyan-400 hover:underline">+ Agregar músico</button>
              </div>

              <div>
                <label className="text-xs text-gray-400 mb-1 block">Notas</label>
                <textarea value={notas} onChange={e => setNotas(e.target.value)} rows={2} placeholder="Notas sobre esta distribución..."
                  className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500 resize-none" />
              </div>

              <button onClick={calcularGanancia} className="w-full bg-cyan-600 hover:bg-cyan-500 text-white py-3 rounded-xl font-black text-sm transition">
                🧮 Calcular Distribución
              </button>

              {/* Resultado */}
              {resultado && (
                <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-2xl p-5 space-y-4">
                  <h3 className="font-black text-white">✅ Resultado de Distribución</h3>
                  <div className="text-sm text-gray-300">
                    Ganancia neta: <span className="text-cyan-400 font-black text-lg">Bs {resultado.neta.toLocaleString()}</span>
                  </div>
                  <div className="space-y-2">
                    {resultado.musicos.map((m, i) => (
                      <div key={i} className="flex justify-between items-center bg-white/5 rounded-xl p-3">
                        <div>
                          <div className="text-sm font-semibold text-white">{m.nombre || m.email}</div>
                          <div className="text-xs text-gray-400">{m.porcentaje.toFixed(1)}%</div>
                        </div>
                        <div className="text-lg font-black text-green-400">Bs {m.monto.toLocaleString()}</div>
                      </div>
                    ))}
                  </div>
                  <button onClick={guardarDistribucion} disabled={saving} className="w-full bg-green-600 hover:bg-green-500 text-white py-3 rounded-xl font-black text-sm transition disabled:opacity-50">
                    {saving ? "Guardando..." : "💾 Guardar Distribución"}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Tab Historial */}
      {tab === "historial" && (
        <div className="space-y-3">
          {loading ? (
            <div className="text-center py-8 text-gray-400">Cargando...</div>
          ) : ganancias.length === 0 ? (
            <div className="text-center py-12 bg-gray-900 rounded-2xl border border-white/10">
              <div className="text-4xl mb-3">💵</div>
              <div className="text-gray-400">Sin distribuciones registradas</div>
            </div>
          ) : (
            ganancias.map(g => (
              <div key={g.id} className="bg-gray-900 border border-white/10 rounded-2xl p-5">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-bold text-white">{g.show_nombre}</h3>
                    <div className="text-xs text-gray-400">📅 {g.show_fecha} · Calculado: {g.fecha_calculo}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-black text-cyan-400">Bs {(g.ganancia_neta || 0).toLocaleString()}</div>
                    <div className="text-xs text-gray-500">Ganancia neta</div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs mb-3">
                  <div className="bg-green-500/10 rounded-lg p-2 text-center"><div className="text-gray-400">Cobrado</div><div className="text-green-400 font-bold">Bs {(g.monto_total_show || 0).toLocaleString()}</div></div>
                  <div className="bg-red-500/10 rounded-lg p-2 text-center"><div className="text-gray-400">Gastos</div><div className="text-red-400 font-bold">Bs {(g.total_gastos || 0).toLocaleString()}</div></div>
                  <div className="bg-yellow-500/10 rounded-lg p-2 text-center"><div className="text-gray-400">Multas</div><div className="text-yellow-400 font-bold">Bs {(g.total_multas || 0).toLocaleString()}</div></div>
                </div>
                <div className="space-y-1">
                  {g.musicos_participantes?.map((m, i) => (
                    <div key={i} className="flex justify-between text-sm">
                      <span className="text-gray-300">{m.nombre || m.email}</span>
                      <span className="text-green-400 font-semibold">Bs {(m.monto || 0).toLocaleString()} ({(m.porcentaje || 0).toFixed(1)}%)</span>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Tab Por Músico */}
      {tab === "resumen" && (
        <div className="space-y-6">
          {chartData.length === 0 ? (
            <div className="text-center py-12 bg-gray-900 rounded-2xl border border-white/10">
              <div className="text-4xl mb-3">📊</div>
              <div className="text-gray-400">Sin datos de ganancias</div>
            </div>
          ) : (
            <>
              <div className="bg-gray-900 border border-white/10 rounded-2xl p-5">
                <h2 className="text-sm font-bold text-gray-300 mb-4">📊 Ganancias Totales por Músico</h2>
                <RechartsPrimitive.ResponsiveContainer width="100%" height={250}>
                  <RechartsPrimitive.BarChart data={chartData} layout="vertical" margin={{ left: 20, right: 20 }}>
                    <RechartsPrimitive.CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                    <RechartsPrimitive.XAxis type="number" tick={{ fill: "#9ca3af", fontSize: 11 }} />
                    <RechartsPrimitive.YAxis type="category" dataKey="name" tick={{ fill: "#9ca3af", fontSize: 11 }} width={80} />
                    <RechartsPrimitive.Bar dataKey="value" fill="#22c55e" radius={[0, 4, 4, 0]} name="Bs" />
                  </RechartsPrimitive.BarChart>
                </RechartsPrimitive.ResponsiveContainer>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {chartData.sort((a, b) => b.value - a.value).map((d, i) => (
                  <div key={i} className="bg-gray-900 border border-white/10 rounded-2xl p-4 flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-500/20 rounded-xl flex items-center justify-center font-black text-green-400">#{i + 1}</div>
                    <div className="flex-1">
                      <div className="font-semibold text-white">{d.name}</div>
                      <div className="text-xs text-gray-400">Total acumulado</div>
                    </div>
                    <div className="text-xl font-black text-green-400">Bs {d.value.toLocaleString()}</div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}