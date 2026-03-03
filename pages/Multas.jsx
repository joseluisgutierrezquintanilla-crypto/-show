import { useState, useEffect } from "react";
import { Multa } from "@/entities/Multa";
import { CajaChica } from "@/entities/CajaChica";
import { Show } from "@/entities/Show";
import User from "@/entities/User";

const TIPOS_MULTA = ["Retraso", "Falta_Uniforme", "Falta_Equipo", "Inasistencia", "Otro"];
const VALORES_DEFAULT = { Retraso: 50, Falta_Uniforme: 100, Falta_Equipo: 150, Inasistencia: 200, Otro: 50 };
const TIPO_LABELS = { Retraso: "⏰ Retraso", Falta_Uniforme: "👔 Falta Uniforme", Falta_Equipo: "🎸 Falta Equipo", Inasistencia: "🚫 Inasistencia", Otro: "❗ Otro" };

const EMPTY_MULTA = { musico_email: "", musico_nombre: "", tipo: "Retraso", monto: 50, show_id: "", show_nombre: "", descripcion: "", fecha: new Date().toISOString().split("T")[0], pagada: false };
const EMPTY_GASTO = { concepto: "", monto: "", fecha: new Date().toISOString().split("T")[0] };

export default function Multas() {
  const [multas, setMultas] = useState([]);
  const [cajaChica, setCajaChica] = useState([]);
  const [shows, setShows] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("multas");
  const [showMultaForm, setShowMultaForm] = useState(false);
  const [showGastoForm, setShowGastoForm] = useState(false);
  const [multaForm, setMultaForm] = useState(EMPTY_MULTA);
  const [gastoForm, setGastoForm] = useState(EMPTY_GASTO);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    setLoading(true);
    const [m, c, s, u] = await Promise.all([
      Multa.list("-fecha", 100),
      CajaChica.list("-fecha", 100),
      Show.list("-fecha", 50),
      User.me().catch(() => null),
    ]);
    setMultas(m);
    setCajaChica(c);
    setShows(s);
    setUser(u);
    setLoading(false);
  }

  const saldoCaja = cajaChica.reduce((s, c) => c.tipo === "Ingreso_Multa" ? s + c.monto : s - c.monto, 0);
  const totalMultas = multas.reduce((s, m) => s + m.monto, 0);
  const multasPendientes = multas.filter(m => !m.pagada).length;

  async function handleSaveMulta(e) {
    e.preventDefault();
    setSaving(true);
    const data = { ...multaForm, monto: parseFloat(multaForm.monto) || 0 };
    if (editingId) {
      await Multa.update(editingId, data);
    } else {
      const nuevaMulta = await Multa.create(data);
      // Automáticamente registrar en caja chica
      await CajaChica.create({
        tipo: "Ingreso_Multa",
        concepto: `Multa: ${TIPO_LABELS[data.tipo]} - ${data.musico_nombre}`,
        monto: data.monto,
        fecha: data.fecha,
        multa_id: nuevaMulta.id,
        aprobado_por: user?.email || "",
      });
    }
    setSaving(false);
    setShowMultaForm(false);
    setEditingId(null);
    loadData();
  }

  async function handleSaveGasto(e) {
    e.preventDefault();
    setSaving(true);
    await CajaChica.create({
      tipo: "Gasto",
      concepto: gastoForm.concepto,
      monto: parseFloat(gastoForm.monto) || 0,
      fecha: gastoForm.fecha,
      aprobado_por: user?.email || "",
    });
    setSaving(false);
    setShowGastoForm(false);
    setGastoForm(EMPTY_GASTO);
    loadData();
  }

  async function handleDeleteMulta(id) {
    if (!confirm("¿Eliminar esta multa?")) return;
    await Multa.delete(id);
    loadData();
  }

  function openEditMulta(m) {
    setMultaForm({ ...m });
    setEditingId(m.id);
    setShowMultaForm(true);
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">⚠️ Multas & Caja Chica</h1>
          <p className="text-gray-400 text-sm">Control de disciplina y fondo común</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => { setMultaForm(EMPTY_MULTA); setEditingId(null); setShowMultaForm(true); }}
            className="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-xl font-bold text-sm transition">
            + Multa
          </button>
          <button onClick={() => setShowGastoForm(true)}
            className="bg-yellow-600 hover:bg-yellow-500 text-white px-4 py-2 rounded-xl font-bold text-sm transition">
            + Gasto Caja
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-gray-900 border border-yellow-500/20 rounded-2xl p-4 text-center">
          <div className="text-xs text-gray-400 mb-1">Saldo Caja Chica</div>
          <div className="text-2xl font-black text-yellow-400">Bs {saldoCaja.toLocaleString()}</div>
          <div className="text-xs text-gray-500 mt-1">Fondo acumulado</div>
        </div>
        <div className="bg-gray-900 border border-red-500/20 rounded-2xl p-4 text-center">
          <div className="text-xs text-gray-400 mb-1">Total Multas</div>
          <div className="text-2xl font-black text-red-400">Bs {totalMultas.toLocaleString()}</div>
          <div className="text-xs text-gray-500 mt-1">{multas.length} multas</div>
        </div>
        <div className="bg-gray-900 border border-orange-500/20 rounded-2xl p-4 text-center">
          <div className="text-xs text-gray-400 mb-1">Sin Pagar</div>
          <div className="text-2xl font-black text-orange-400">{multasPendientes}</div>
          <div className="text-xs text-gray-500 mt-1">multas pendientes</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-white/10">
        {[["multas", "⚠️ Multas"], ["caja", "🏦 Caja Chica"]].map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)}
            className={`px-4 py-2 text-sm font-medium transition border-b-2 -mb-px ${tab === key ? "border-orange-500 text-white" : "border-transparent text-gray-400 hover:text-white"}`}>
            {label}
          </button>
        ))}
      </div>

      {/* Multas Tab */}
      {tab === "multas" && (
        <div className="space-y-3">
          {/* Valores de referencia */}
          <div className="bg-gray-900 border border-white/10 rounded-2xl p-4">
            <h3 className="text-xs font-bold text-gray-400 mb-3">📋 Valores de Multas (Referencia)</h3>
            <div className="flex flex-wrap gap-2">
              {TIPOS_MULTA.map(t => (
                <div key={t} className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs">
                  <span className="text-gray-300">{TIPO_LABELS[t]}</span>
                  <span className="text-orange-400 font-bold ml-2">Bs {VALORES_DEFAULT[t]}</span>
                </div>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="text-center py-8 text-gray-400">Cargando...</div>
          ) : multas.length === 0 ? (
            <div className="text-center py-12 bg-gray-900 rounded-2xl border border-white/10">
              <div className="text-4xl mb-3">✅</div>
              <div className="text-gray-400">Sin multas registradas</div>
            </div>
          ) : (
            multas.map(m => (
              <div key={m.id} className="bg-gray-900 border border-white/10 rounded-2xl p-4 flex items-center gap-3">
                <div className="w-10 h-10 bg-red-500/20 rounded-xl flex items-center justify-center text-lg flex-shrink-0">⚠️</div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-white">{m.musico_nombre}</div>
                  <div className="text-xs text-gray-400">{TIPO_LABELS[m.tipo]} · {m.fecha}</div>
                  {m.descripcion && <div className="text-xs text-gray-500 mt-0.5">{m.descripcion}</div>}
                  {m.show_nombre && <div className="text-xs text-gray-500">Show: {m.show_nombre}</div>}
                </div>
                <div className="text-right">
                  <div className="text-lg font-black text-red-400">-Bs {m.monto}</div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${m.pagada ? "bg-green-500/20 text-green-400" : "bg-yellow-500/20 text-yellow-400"}`}>
                    {m.pagada ? "Pagada" : "Pendiente"}
                  </span>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEditMulta(m)} className="p-1.5 bg-white/5 hover:bg-white/10 text-gray-400 rounded-lg text-xs transition">✏️</button>
                  {user?.role === "admin" && (
                    <button onClick={() => handleDeleteMulta(m.id)} className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg text-xs transition">🗑️</button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Caja Chica Tab */}
      {tab === "caja" && (
        <div className="space-y-3">
          <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-2xl p-4 flex items-center gap-3">
            <div className="text-3xl">🏦</div>
            <div>
              <div className="text-xs text-gray-400">Saldo actual de Caja Chica</div>
              <div className="text-3xl font-black text-yellow-400">Bs {saldoCaja.toLocaleString()}</div>
              <div className="text-xs text-gray-500">Fondo no distribuible - solo para gastos del grupo</div>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-8 text-gray-400">Cargando...</div>
          ) : cajaChica.length === 0 ? (
            <div className="text-center py-8 text-gray-500 text-sm">Sin movimientos en caja chica</div>
          ) : (
            cajaChica.map(c => (
              <div key={c.id} className="bg-gray-900 border border-white/10 rounded-xl p-4 flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0 ${c.tipo === "Ingreso_Multa" ? "bg-yellow-500/20" : "bg-red-500/20"}`}>
                  {c.tipo === "Ingreso_Multa" ? "⬆️" : "⬇️"}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-white truncate">{c.concepto}</div>
                  <div className="text-xs text-gray-500">{c.fecha} {c.aprobado_por && `· Por: ${c.aprobado_por}`}</div>
                </div>
                <div className={`text-lg font-black ${c.tipo === "Ingreso_Multa" ? "text-yellow-400" : "text-red-400"}`}>
                  {c.tipo === "Ingreso_Multa" ? "+" : "-"}Bs {c.monto}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Modal Multa */}
      {showMultaForm && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-white/10 rounded-2xl w-full max-w-md">
            <div className="p-5 border-b border-white/10 flex justify-between items-center">
              <h2 className="font-black text-white">{editingId ? "✏️ Editar Multa" : "⚠️ Nueva Multa"}</h2>
              <button onClick={() => setShowMultaForm(false)} className="text-gray-400 hover:text-white text-xl">✕</button>
            </div>
            <form onSubmit={handleSaveMulta} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Nombre del Músico *</label>
                  <input type="text" value={multaForm.musico_nombre} onChange={e => setMultaForm({...multaForm, musico_nombre: e.target.value})} required placeholder="Nombre completo"
                    className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Email</label>
                  <input type="email" value={multaForm.musico_email} onChange={e => setMultaForm({...multaForm, musico_email: e.target.value})} placeholder="email@..."
                    className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500" />
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Tipo de Multa</label>
                <select value={multaForm.tipo} onChange={e => setMultaForm({...multaForm, tipo: e.target.value, monto: VALORES_DEFAULT[e.target.value]})}
                  className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500">
                  {TIPOS_MULTA.map(t => <option key={t} value={t}>{TIPO_LABELS[t]}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Monto (Bs) *</label>
                  <input type="number" value={multaForm.monto} onChange={e => setMultaForm({...multaForm, monto: e.target.value})} required
                    className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Fecha *</label>
                  <input type="date" value={multaForm.fecha} onChange={e => setMultaForm({...multaForm, fecha: e.target.value})} required
                    className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500" />
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Show relacionado</label>
                <select value={multaForm.show_id} onChange={e => {
                  const s = shows.find(s => s.id === e.target.value);
                  setMultaForm({...multaForm, show_id: e.target.value, show_nombre: s ? s.lugar : ""});
                }} className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500">
                  <option value="">Sin show relacionado</option>
                  {shows.map(s => <option key={s.id} value={s.id}>{s.fecha} - {s.lugar}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Descripción</label>
                <textarea value={multaForm.descripcion} onChange={e => setMultaForm({...multaForm, descripcion: e.target.value})} rows={2} placeholder="Detalles de la multa..."
                  className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500 resize-none" />
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="pagada" checked={multaForm.pagada} onChange={e => setMultaForm({...multaForm, pagada: e.target.checked})} className="w-4 h-4 accent-orange-500" />
                <label htmlFor="pagada" className="text-sm text-gray-300">Multa ya pagada a caja chica</label>
              </div>
              {!editingId && <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-3 text-xs text-yellow-400">
                ℹ️ Al crear la multa, se registrará automáticamente en Caja Chica
              </div>}
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowMultaForm(false)} className="flex-1 bg-gray-800 hover:bg-gray-700 text-gray-300 py-2.5 rounded-xl font-medium text-sm transition">Cancelar</button>
                <button type="submit" disabled={saving} className="flex-1 bg-red-600 hover:bg-red-500 text-white py-2.5 rounded-xl font-bold text-sm transition disabled:opacity-50">
                  {saving ? "Guardando..." : editingId ? "Actualizar" : "Registrar Multa"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Gasto Caja */}
      {showGastoForm && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-white/10 rounded-2xl w-full max-w-md">
            <div className="p-5 border-b border-white/10 flex justify-between items-center">
              <h2 className="font-black text-white">🏦 Gasto de Caja Chica</h2>
              <button onClick={() => setShowGastoForm(false)} className="text-gray-400 hover:text-white text-xl">✕</button>
            </div>
            <form onSubmit={handleSaveGasto} className="p-5 space-y-4">
              <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-3 text-sm">
                <span className="text-yellow-400 font-bold">Saldo disponible: Bs {saldoCaja.toLocaleString()}</span>
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Concepto *</label>
                <input type="text" value={gastoForm.concepto} onChange={e => setGastoForm({...gastoForm, concepto: e.target.value})} required placeholder="¿En qué se gastó?"
                  className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Monto (Bs) *</label>
                  <input type="number" value={gastoForm.monto} onChange={e => setGastoForm({...gastoForm, monto: e.target.value})} required max={saldoCaja}
                    className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Fecha *</label>
                  <input type="date" value={gastoForm.fecha} onChange={e => setGastoForm({...gastoForm, fecha: e.target.value})} required
                    className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowGastoForm(false)} className="flex-1 bg-gray-800 hover:bg-gray-700 text-gray-300 py-2.5 rounded-xl font-medium text-sm transition">Cancelar</button>
                <button type="submit" disabled={saving} className="flex-1 bg-yellow-600 hover:bg-yellow-500 text-white py-2.5 rounded-xl font-bold text-sm transition disabled:opacity-50">
                  {saving ? "Guardando..." : "Registrar Gasto"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}