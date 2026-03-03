import { useState, useEffect } from "react";
import { Show } from "@/entities/Show";
import User from "@/entities/User";

const ESTADOS = ["Pendiente", "Confirmado", "Realizado", "Cancelado"];
const ESTADO_COLORS = {
  Pendiente: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  Confirmado: "bg-green-500/20 text-green-400 border-green-500/30",
  Realizado: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  Cancelado: "bg-red-500/20 text-red-400 border-red-500/30",
};

const EMPTY_SHOW = {
  fecha: "", hora: "", lugar: "", ciudad: "", direccion: "",
  contratante: "", telefono_contratante: "", monto_total: "",
  adelanto_pagado: 0, pago_final: 0, estado: "Pendiente",
  musicos_asistentes: [], gastos_show: 0, notas: "", es_publico: true,
};

export default function Shows() {
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingShow, setEditingShow] = useState(null);
  const [form, setForm] = useState(EMPTY_SHOW);
  const [filtroEstado, setFiltroEstado] = useState("Todos");
  const [saving, setSaving] = useState(false);
  const [detalle, setDetalle] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    const [s, u] = await Promise.all([Show.list("-fecha", 100), User.me().catch(() => null)]);
    setShows(s);
    setUser(u);
    setLoading(false);
  }

  function openNew() {
    setForm(EMPTY_SHOW);
    setEditingShow(null);
    setShowForm(true);
  }

  function openEdit(show) {
    setForm({ ...show });
    setEditingShow(show.id);
    setShowForm(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    const data = {
      ...form,
      monto_total: parseFloat(form.monto_total) || 0,
      adelanto_pagado: parseFloat(form.adelanto_pagado) || 0,
      pago_final: parseFloat(form.pago_final) || 0,
      gastos_show: parseFloat(form.gastos_show) || 0,
    };
    if (editingShow) {
      await Show.update(editingShow, data);
    } else {
      await Show.create(data);
    }
    setSaving(false);
    setShowForm(false);
    loadData();
  }

  async function handleDelete(id) {
    if (!confirm("¿Eliminar este show?")) return;
    await Show.delete(id);
    loadData();
  }

  async function cambiarEstado(id, estado) {
    await Show.update(id, { estado });
    loadData();
  }

  const filtered = filtroEstado === "Todos" ? shows : shows.filter(s => s.estado === filtroEstado);

  const totalMonto = filtered.reduce((s, sh) => s + (sh.monto_total || 0), 0);
  const totalCobrado = filtered.reduce((s, sh) => s + (sh.adelanto_pagado || 0) + (sh.pago_final || 0), 0);

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">🎤 Gestión de Shows</h1>
          <p className="text-gray-400 text-sm">{shows.length} shows registrados</p>
        </div>
        <button onClick={openNew} className="bg-orange-500 hover:bg-orange-400 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition flex items-center gap-2">
          + Nuevo Show
        </button>
      </div>

      {/* Stats rápidas */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {ESTADOS.map(e => (
          <button key={e} onClick={() => setFiltroEstado(e === filtroEstado ? "Todos" : e)}
            className={`p-3 rounded-xl border text-center transition ${filtroEstado === e ? ESTADO_COLORS[e] + " border" : "bg-gray-900 border-white/10 text-gray-400 hover:border-white/20"}`}>
            <div className="text-xl font-black">{shows.filter(s => s.estado === e).length}</div>
            <div className="text-xs mt-0.5">{e}</div>
          </button>
        ))}
      </div>

      {/* Filtros */}
      <div className="flex gap-2 flex-wrap">
        {["Todos", ...ESTADOS].map(e => (
          <button key={e} onClick={() => setFiltroEstado(e)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${filtroEstado === e ? "bg-orange-500 text-white" : "bg-gray-800 text-gray-400 hover:bg-gray-700"}`}>
            {e}
          </button>
        ))}
        <div className="ml-auto text-xs text-gray-500 self-center">
          Total: Bs {totalMonto.toLocaleString()} | Cobrado: Bs {totalCobrado.toLocaleString()}
        </div>
      </div>

      {/* Lista */}
      {loading ? (
        <div className="text-center py-12 text-gray-400">Cargando shows...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 bg-gray-900 rounded-2xl border border-white/10">
          <div className="text-4xl mb-3">🎤</div>
          <div className="text-gray-400">No hay shows {filtroEstado !== "Todos" ? `con estado "${filtroEstado}"` : "registrados"}</div>
          <button onClick={openNew} className="mt-4 text-orange-400 hover:underline text-sm">+ Agregar primer show</button>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(show => (
            <div key={show.id} className="bg-gray-900 border border-white/10 rounded-2xl p-4 hover:border-white/20 transition">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                {/* Fecha */}
                <div className="text-center bg-orange-500/10 border border-orange-500/20 rounded-xl p-3 min-w-[64px]">
                  <div className="text-xl font-black text-orange-400">
                    {show.fecha ? new Date(show.fecha + "T00:00:00").getDate() : "?"}
                  </div>
                  <div className="text-xs text-gray-400 uppercase">
                    {show.fecha ? new Date(show.fecha + "T00:00:00").toLocaleDateString("es-BO", { month: "short" }) : ""}
                  </div>
                  <div className="text-xs text-gray-500">
                    {show.fecha ? new Date(show.fecha + "T00:00:00").getFullYear() : ""}
                  </div>
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-white">{show.lugar}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${ESTADO_COLORS[show.estado]}`}>{show.estado}</span>
                    {show.es_publico && <span className="text-xs bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2 py-0.5 rounded-full">Público</span>}
                  </div>
                  <div className="text-sm text-gray-400 mt-1">📍 {show.ciudad} {show.hora && `· 🕐 ${show.hora}`}</div>
                  {show.contratante && <div className="text-xs text-gray-500 mt-0.5">👤 {show.contratante} {show.telefono_contratante && `· 📞 ${show.telefono_contratante}`}</div>}
                </div>

                {/* Financiero */}
                <div className="text-right">
                  <div className="text-lg font-black text-white">Bs {(show.monto_total || 0).toLocaleString()}</div>
                  <div className="text-xs text-green-400">Cobrado: Bs {((show.adelanto_pagado || 0) + (show.pago_final || 0)).toLocaleString()}</div>
                  {show.gastos_show > 0 && <div className="text-xs text-red-400">Gastos: Bs {show.gastos_show.toLocaleString()}</div>}
                </div>

                {/* Acciones */}
                <div className="flex gap-2">
                  <button onClick={() => setDetalle(show)} className="p-2 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 rounded-lg text-sm transition" title="Ver detalle">👁️</button>
                  <button onClick={() => openEdit(show)} className="p-2 bg-white/5 hover:bg-white/10 text-gray-300 rounded-lg text-sm transition" title="Editar">✏️</button>
                  {user?.role === "admin" && (
                    <button onClick={() => handleDelete(show.id)} className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg text-sm transition" title="Eliminar">🗑️</button>
                  )}
                </div>
              </div>

              {/* Cambio rápido de estado */}
              <div className="mt-3 pt-3 border-t border-white/5 flex gap-2 flex-wrap">
                <span className="text-xs text-gray-500 self-center">Cambiar estado:</span>
                {ESTADOS.filter(e => e !== show.estado).map(e => (
                  <button key={e} onClick={() => cambiarEstado(show.id, e)}
                    className={`text-xs px-2 py-1 rounded-lg border transition ${ESTADO_COLORS[e]} hover:opacity-80`}>
                    → {e}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Formulario */}
      {showForm && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-white/10 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b border-white/10 flex justify-between items-center sticky top-0 bg-gray-900">
              <h2 className="font-black text-white">{editingShow ? "✏️ Editar Show" : "🎤 Nuevo Show"}</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-white text-xl">✕</button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Fecha *</label>
                  <input type="date" value={form.fecha} onChange={e => setForm({...form, fecha: e.target.value})} required
                    className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Hora</label>
                  <input type="time" value={form.hora} onChange={e => setForm({...form, hora: e.target.value})}
                    className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Lugar / Evento *</label>
                  <input type="text" value={form.lugar} onChange={e => setForm({...form, lugar: e.target.value})} required placeholder="Ej: Teatro Municipal"
                    className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Ciudad *</label>
                  <input type="text" value={form.ciudad} onChange={e => setForm({...form, ciudad: e.target.value})} required placeholder="Ej: Santa Cruz"
                    className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500" />
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Dirección</label>
                <input type="text" value={form.direccion} onChange={e => setForm({...form, direccion: e.target.value})} placeholder="Dirección exacta"
                  className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Contratante</label>
                  <input type="text" value={form.contratante} onChange={e => setForm({...form, contratante: e.target.value})} placeholder="Nombre del contratante"
                    className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Teléfono</label>
                  <input type="text" value={form.telefono_contratante} onChange={e => setForm({...form, telefono_contratante: e.target.value})} placeholder="+591..."
                    className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Monto Total (Bs)</label>
                  <input type="number" value={form.monto_total} onChange={e => setForm({...form, monto_total: e.target.value})} placeholder="0"
                    className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Adelanto (Bs)</label>
                  <input type="number" value={form.adelanto_pagado} onChange={e => setForm({...form, adelanto_pagado: e.target.value})} placeholder="0"
                    className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Pago Final (Bs)</label>
                  <input type="number" value={form.pago_final} onChange={e => setForm({...form, pago_final: e.target.value})} placeholder="0"
                    className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Gastos del Show (Bs)</label>
                  <input type="number" value={form.gastos_show} onChange={e => setForm({...form, gastos_show: e.target.value})} placeholder="0"
                    className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Estado</label>
                  <select value={form.estado} onChange={e => setForm({...form, estado: e.target.value})}
                    className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500">
                    {ESTADOS.map(e => <option key={e} value={e}>{e}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Notas</label>
                <textarea value={form.notas} onChange={e => setForm({...form, notas: e.target.value})} rows={2} placeholder="Notas adicionales..."
                  className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500 resize-none" />
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="es_publico" checked={form.es_publico} onChange={e => setForm({...form, es_publico: e.target.checked})}
                  className="w-4 h-4 accent-orange-500" />
                <label htmlFor="es_publico" className="text-sm text-gray-300">Mostrar en sitio web público</label>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 bg-gray-800 hover:bg-gray-700 text-gray-300 py-2.5 rounded-xl font-medium text-sm transition">
                  Cancelar
                </button>
                <button type="submit" disabled={saving} className="flex-1 bg-orange-500 hover:bg-orange-400 text-white py-2.5 rounded-xl font-bold text-sm transition disabled:opacity-50">
                  {saving ? "Guardando..." : editingShow ? "Actualizar" : "Crear Show"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Detalle */}
      {detalle && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-white/10 rounded-2xl w-full max-w-lg">
            <div className="p-5 border-b border-white/10 flex justify-between items-center">
              <h2 className="font-black text-white">🎤 {detalle.lugar}</h2>
              <button onClick={() => setDetalle(null)} className="text-gray-400 hover:text-white text-xl">✕</button>
            </div>
            <div className="p-5 space-y-3">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-white/5 rounded-xl p-3"><div className="text-gray-400 text-xs">Fecha</div><div className="text-white font-semibold">{detalle.fecha}</div></div>
                <div className="bg-white/5 rounded-xl p-3"><div className="text-gray-400 text-xs">Hora</div><div className="text-white font-semibold">{detalle.hora || "TBD"}</div></div>
                <div className="bg-white/5 rounded-xl p-3"><div className="text-gray-400 text-xs">Ciudad</div><div className="text-white font-semibold">{detalle.ciudad}</div></div>
                <div className="bg-white/5 rounded-xl p-3"><div className="text-gray-400 text-xs">Estado</div><span className={`text-xs px-2 py-0.5 rounded-full border ${ESTADO_COLORS[detalle.estado]}`}>{detalle.estado}</span></div>
                <div className="bg-white/5 rounded-xl p-3"><div className="text-gray-400 text-xs">Monto Total</div><div className="text-white font-black text-lg">Bs {(detalle.monto_total || 0).toLocaleString()}</div></div>
                <div className="bg-white/5 rounded-xl p-3"><div className="text-gray-400 text-xs">Total Cobrado</div><div className="text-green-400 font-black text-lg">Bs {((detalle.adelanto_pagado || 0) + (detalle.pago_final || 0)).toLocaleString()}</div></div>
                <div className="bg-white/5 rounded-xl p-3"><div className="text-gray-400 text-xs">Adelanto</div><div className="text-yellow-400 font-semibold">Bs {(detalle.adelanto_pagado || 0).toLocaleString()}</div></div>
                <div className="bg-white/5 rounded-xl p-3"><div className="text-gray-400 text-xs">Pago Final</div><div className="text-cyan-400 font-semibold">Bs {(detalle.pago_final || 0).toLocaleString()}</div></div>
              </div>
              {detalle.contratante && <div className="bg-white/5 rounded-xl p-3 text-sm"><div className="text-gray-400 text-xs mb-1">Contratante</div><div className="text-white">{detalle.contratante} {detalle.telefono_contratante && `· ${detalle.telefono_contratante}`}</div></div>}
              {detalle.notas && <div className="bg-white/5 rounded-xl p-3 text-sm"><div className="text-gray-400 text-xs mb-1">Notas</div><div className="text-white">{detalle.notas}</div></div>}
              <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-3">
                <div className="text-xs text-gray-400 mb-1">Ganancia Estimada</div>
                <div className="text-2xl font-black text-orange-400">
                  Bs {((detalle.adelanto_pagado || 0) + (detalle.pago_final || 0) - (detalle.gastos_show || 0)).toLocaleString()}
                </div>
                <div className="text-xs text-gray-500">Cobrado - Gastos del show</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}