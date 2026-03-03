import { useState, useEffect } from "react";
import { Finanza } from "@/entities/Finanza";
import { Show } from "@/entities/Show";
import * as RechartsPrimitive from "recharts";

const CATEGORIAS_INGRESO = ["Show_Adelanto", "Show_Final", "Otro_Ingreso"];
const CATEGORIAS_GASTO = ["Equipo", "Transporte", "Publicidad", "Vestuario", "Alimentacion", "Otro_Gasto"];
const CAT_LABELS = {
  Show_Adelanto: "Adelanto Show", Show_Final: "Pago Final Show", Otro_Ingreso: "Otro Ingreso",
  Equipo: "Equipo", Transporte: "Transporte", Publicidad: "Publicidad",
  Vestuario: "Vestuario", Alimentacion: "Alimentación", Otro_Gasto: "Otro Gasto",
};

const EMPTY_FORM = { tipo: "Ingreso", categoria: "Show_Final", concepto: "", monto: "", fecha: new Date().toISOString().split("T")[0], show_id: "", show_nombre: "" };

export default function Finanzas() {
  const [finanzas, setFinanzas] = useState([]);
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [filtroTipo, setFiltroTipo] = useState("Todos");
  const [filtroMes, setFiltroMes] = useState("");

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    setLoading(true);
    const [f, s] = await Promise.all([Finanza.list("-fecha", 200), Show.list("-fecha", 50)]);
    setFinanzas(f);
    setShows(s);
    setLoading(false);
  }

  function openNew(tipo = "Ingreso") {
    setForm({ ...EMPTY_FORM, tipo, categoria: tipo === "Ingreso" ? "Show_Final" : "Equipo" });
    setEditingId(null);
    setShowForm(true);
  }

  function openEdit(f) {
    setForm({ ...f });
    setEditingId(f.id);
    setShowForm(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    const data = { ...form, monto: parseFloat(form.monto) || 0 };
    if (editingId) await Finanza.update(editingId, data);
    else await Finanza.create(data);
    setSaving(false);
    setShowForm(false);
    loadData();
  }

  async function handleDelete(id) {
    if (!confirm("¿Eliminar este movimiento?")) return;
    await Finanza.delete(id);
    loadData();
  }

  // Filtros
  let filtered = finanzas;
  if (filtroTipo !== "Todos") filtered = filtered.filter(f => f.tipo === filtroTipo);
  if (filtroMes) filtered = filtered.filter(f => f.fecha?.startsWith(filtroMes));

  const totalIngresos = filtered.filter(f => f.tipo === "Ingreso").reduce((s, f) => s + f.monto, 0);
  const totalGastos = filtered.filter(f => f.tipo === "Gasto").reduce((s, f) => s + f.monto, 0);
  const balance = totalIngresos - totalGastos;

  // Datos para gráfico por categoría
  const catData = [...CATEGORIAS_INGRESO, ...CATEGORIAS_GASTO].map(cat => ({
    name: CAT_LABELS[cat],
    value: finanzas.filter(f => f.categoria === cat).reduce((s, f) => s + f.monto, 0),
    tipo: CATEGORIAS_INGRESO.includes(cat) ? "Ingreso" : "Gasto",
  })).filter(d => d.value > 0);

  const COLORS = ["#22c55e", "#16a34a", "#4ade80", "#ef4444", "#dc2626", "#f97316", "#f59e0b", "#a855f7", "#06b6d4"];

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">💰 Módulo Financiero</h1>
          <p className="text-gray-400 text-sm">{finanzas.length} movimientos registrados</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => openNew("Ingreso")} className="bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded-xl font-bold text-sm transition">
            + Ingreso
          </button>
          <button onClick={() => openNew("Gasto")} className="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-xl font-bold text-sm transition">
            + Gasto
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-gray-900 border border-green-500/20 rounded-2xl p-4 text-center">
          <div className="text-xs text-gray-400 mb-1">Ingresos</div>
          <div className="text-2xl font-black text-green-400">Bs {totalIngresos.toLocaleString()}</div>
        </div>
        <div className="bg-gray-900 border border-red-500/20 rounded-2xl p-4 text-center">
          <div className="text-xs text-gray-400 mb-1">Gastos</div>
          <div className="text-2xl font-black text-red-400">Bs {totalGastos.toLocaleString()}</div>
        </div>
        <div className={`bg-gray-900 border rounded-2xl p-4 text-center ${balance >= 0 ? "border-cyan-500/20" : "border-red-500/20"}`}>
          <div className="text-xs text-gray-400 mb-1">Balance</div>
          <div className={`text-2xl font-black ${balance >= 0 ? "text-cyan-400" : "text-red-400"}`}>Bs {balance.toLocaleString()}</div>
        </div>
      </div>

      {/* Gráfico + Filtros */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-gray-900 border border-white/10 rounded-2xl p-5">
          <h2 className="text-sm font-bold text-gray-300 mb-4">📊 Distribución por Categoría</h2>
          {catData.length === 0 ? (
            <div className="text-center py-8 text-gray-500 text-sm">Sin datos para mostrar</div>
          ) : (
            <RechartsPrimitive.ResponsiveContainer width="100%" height={220}>
              <RechartsPrimitive.PieChart>
                <RechartsPrimitive.Pie data={catData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false} fontSize={10}>
                  {catData.map((_, i) => (
                    <RechartsPrimitive.Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </RechartsPrimitive.Pie>
              </RechartsPrimitive.PieChart>
            </RechartsPrimitive.ResponsiveContainer>
          )}
        </div>

        {/* Filtros */}
        <div className="bg-gray-900 border border-white/10 rounded-2xl p-5 space-y-4">
          <h2 className="text-sm font-bold text-gray-300">🔍 Filtros</h2>
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Tipo</label>
            <div className="flex gap-2">
              {["Todos", "Ingreso", "Gasto"].map(t => (
                <button key={t} onClick={() => setFiltroTipo(t)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${filtroTipo === t ? "bg-orange-500 text-white" : "bg-gray-800 text-gray-400 hover:bg-gray-700"}`}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Mes</label>
            <input type="month" value={filtroMes} onChange={e => setFiltroMes(e.target.value)}
              className="bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500" />
            {filtroMes && <button onClick={() => setFiltroMes("")} className="ml-2 text-xs text-gray-500 hover:text-white">✕ Limpiar</button>}
          </div>
          <div className="bg-white/5 rounded-xl p-3 text-sm">
            <div className="text-gray-400 text-xs mb-2">Resumen filtrado</div>
            <div className="space-y-1">
              <div className="flex justify-between"><span className="text-gray-400">Movimientos:</span><span className="text-white font-semibold">{filtered.length}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Ingresos:</span><span className="text-green-400 font-semibold">Bs {totalIngresos.toLocaleString()}</span></div>
              <div className="flex justify-between"><span className="text-gray-400">Gastos:</span><span className="text-red-400 font-semibold">Bs {totalGastos.toLocaleString()}</span></div>
              <div className="flex justify-between border-t border-white/10 pt-1 mt-1"><span className="text-gray-300 font-semibold">Balance:</span><span className={`font-black ${balance >= 0 ? "text-cyan-400" : "text-red-400"}`}>Bs {balance.toLocaleString()}</span></div>
            </div>
          </div>
        </div>
      </div>

      {/* Lista */}
      <div className="bg-gray-900 border border-white/10 rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-white/10">
          <h2 className="text-sm font-bold text-gray-300">📋 Movimientos ({filtered.length})</h2>
        </div>
        {loading ? (
          <div className="text-center py-8 text-gray-400">Cargando...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-8 text-gray-500 text-sm">Sin movimientos registrados</div>
        ) : (
          <div className="divide-y divide-white/5">
            {filtered.map(f => (
              <div key={f.id} className="flex items-center gap-3 p-4 hover:bg-white/5 transition">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0 ${f.tipo === "Ingreso" ? "bg-green-500/20" : "bg-red-500/20"}`}>
                  {f.tipo === "Ingreso" ? "💰" : "📉"}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-white truncate">{f.concepto}</div>
                  <div className="text-xs text-gray-500">{CAT_LABELS[f.categoria]} · {f.fecha} {f.show_nombre && `· ${f.show_nombre}`}</div>
                </div>
                <div className={`text-lg font-black ${f.tipo === "Ingreso" ? "text-green-400" : "text-red-400"}`}>
                  {f.tipo === "Ingreso" ? "+" : "-"}Bs {(f.monto || 0).toLocaleString()}
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(f)} className="p-1.5 bg-white/5 hover:bg-white/10 text-gray-400 rounded-lg text-xs transition">✏️</button>
                  <button onClick={() => handleDelete(f.id)} className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg text-xs transition">🗑️</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal Formulario */}
      {showForm && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-white/10 rounded-2xl w-full max-w-md">
            <div className="p-5 border-b border-white/10 flex justify-between items-center">
              <h2 className="font-black text-white">{editingId ? "✏️ Editar" : form.tipo === "Ingreso" ? "💰 Nuevo Ingreso" : "📉 Nuevo Gasto"}</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-white text-xl">✕</button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-4">
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Tipo</label>
                <div className="flex gap-2">
                  {["Ingreso", "Gasto"].map(t => (
                    <button key={t} type="button" onClick={() => setForm({...form, tipo: t, categoria: t === "Ingreso" ? "Show_Final" : "Equipo"})}
                      className={`flex-1 py-2 rounded-xl text-sm font-bold transition ${form.tipo === t ? (t === "Ingreso" ? "bg-green-600 text-white" : "bg-red-600 text-white") : "bg-gray-800 text-gray-400"}`}>
                      {t === "Ingreso" ? "💰 Ingreso" : "📉 Gasto"}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Categoría</label>
                <select value={form.categoria} onChange={e => setForm({...form, categoria: e.target.value})}
                  className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500">
                  {(form.tipo === "Ingreso" ? CATEGORIAS_INGRESO : CATEGORIAS_GASTO).map(c => (
                    <option key={c} value={c}>{CAT_LABELS[c]}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Concepto *</label>
                <input type="text" value={form.concepto} onChange={e => setForm({...form, concepto: e.target.value})} required placeholder="Descripción del movimiento"
                  className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Monto (Bs) *</label>
                  <input type="number" value={form.monto} onChange={e => setForm({...form, monto: e.target.value})} required placeholder="0"
                    className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Fecha *</label>
                  <input type="date" value={form.fecha} onChange={e => setForm({...form, fecha: e.target.value})} required
                    className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500" />
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Show relacionado (opcional)</label>
                <select value={form.show_id} onChange={e => {
                  const s = shows.find(s => s.id === e.target.value);
                  setForm({...form, show_id: e.target.value, show_nombre: s ? s.lugar : ""});
                }} className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500">
                  <option value="">Sin show relacionado</option>
                  {shows.map(s => <option key={s.id} value={s.id}>{s.fecha} - {s.lugar}</option>)}
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 bg-gray-800 hover:bg-gray-700 text-gray-300 py-2.5 rounded-xl font-medium text-sm transition">Cancelar</button>
                <button type="submit" disabled={saving} className={`flex-1 py-2.5 rounded-xl font-bold text-sm transition disabled:opacity-50 ${form.tipo === "Ingreso" ? "bg-green-600 hover:bg-green-500 text-white" : "bg-red-600 hover:bg-red-500 text-white"}`}>
                  {saving ? "Guardando..." : editingId ? "Actualizar" : "Registrar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}