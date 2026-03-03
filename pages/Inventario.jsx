import { useState, useEffect } from "react";
import { Inventario } from "@/entities/Inventario";
import User from "@/entities/User";

const CATEGORIAS = ["Equipo", "Instrumento", "Vestuario", "Merch", "Otro"];
const ESTADOS = ["Bueno", "Regular", "Malo", "En_Reparacion"];
const CAT_ICONS = { Equipo: "🔊", Instrumento: "🎸", Vestuario: "👔", Merch: "🛍️", Otro: "📦" };
const ESTADO_COLORS = {
  Bueno: "bg-green-500/20 text-green-400 border-green-500/30",
  Regular: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  Malo: "bg-red-500/20 text-red-400 border-red-500/30",
  En_Reparacion: "bg-orange-500/20 text-orange-400 border-orange-500/30",
};

const EMPTY = { nombre: "", categoria: "Equipo", descripcion: "", cantidad: 1, estado: "Bueno", valor_estimado: "", responsable: "", notas: "" };

export default function InventarioPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [filtroCategoria, setFiltroCategoria] = useState("Todos");
  const [filtroEstado, setFiltroEstado] = useState("Todos");
  const [user, setUser] = useState(null);

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    setLoading(true);
    const [inv, u] = await Promise.all([Inventario.list("nombre", 200), User.me().catch(() => null)]);
    setItems(inv);
    setUser(u);
    setLoading(false);
  }

  function openNew() { setForm(EMPTY); setEditingId(null); setShowForm(true); }
  function openEdit(item) { setForm({ ...item }); setEditingId(item.id); setShowForm(true); }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    const data = { ...form, cantidad: parseInt(form.cantidad) || 1, valor_estimado: parseFloat(form.valor_estimado) || 0 };
    if (editingId) await Inventario.update(editingId, data);
    else await Inventario.create(data);
    setSaving(false);
    setShowForm(false);
    loadData();
  }

  async function handleDelete(id) {
    if (!confirm("¿Eliminar este ítem?")) return;
    await Inventario.delete(id);
    loadData();
  }

  let filtered = items;
  if (filtroCategoria !== "Todos") filtered = filtered.filter(i => i.categoria === filtroCategoria);
  if (filtroEstado !== "Todos") filtered = filtered.filter(i => i.estado === filtroEstado);

  const valorTotal = items.reduce((s, i) => s + ((i.valor_estimado || 0) * (i.cantidad || 1)), 0);

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">📦 Inventario</h1>
          <p className="text-gray-400 text-sm">{items.length} ítems · Valor estimado: Bs {valorTotal.toLocaleString()}</p>
        </div>
        <button onClick={openNew} className="bg-orange-500 hover:bg-orange-400 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition">
          + Agregar Ítem
        </button>
      </div>

      {/* Stats por categoría */}
      <div className="grid grid-cols-3 md:grid-cols-5 gap-3">
        {CATEGORIAS.map(cat => (
          <button key={cat} onClick={() => setFiltroCategoria(filtroCategoria === cat ? "Todos" : cat)}
            className={`p-3 rounded-xl border text-center transition ${filtroCategoria === cat ? "border-orange-500 bg-orange-500/10" : "bg-gray-900 border-white/10 hover:border-white/20"}`}>
            <div className="text-2xl">{CAT_ICONS[cat]}</div>
            <div className="text-lg font-black text-white">{items.filter(i => i.categoria === cat).length}</div>
            <div className="text-xs text-gray-400">{cat}</div>
          </button>
        ))}
      </div>

      {/* Filtros */}
      <div className="flex gap-2 flex-wrap items-center">
        <span className="text-xs text-gray-500">Estado:</span>
        {["Todos", ...ESTADOS].map(e => (
          <button key={e} onClick={() => setFiltroEstado(e)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${filtroEstado === e ? "bg-orange-500 text-white" : "bg-gray-800 text-gray-400 hover:bg-gray-700"}`}>
            {e.replace("_", " ")}
          </button>
        ))}
      </div>

      {/* Lista */}
      {loading ? (
        <div className="text-center py-8 text-gray-400">Cargando...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 bg-gray-900 rounded-2xl border border-white/10">
          <div className="text-4xl mb-3">📦</div>
          <div className="text-gray-400">Sin ítems en inventario</div>
          <button onClick={openNew} className="mt-4 text-orange-400 hover:underline text-sm">+ Agregar primer ítem</button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(item => (
            <div key={item.id} className="bg-gray-900 border border-white/10 rounded-2xl p-4 hover:border-white/20 transition">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{CAT_ICONS[item.categoria]}</span>
                  <div>
                    <div className="font-bold text-white text-sm">{item.nombre}</div>
                    <div className="text-xs text-gray-400">{item.categoria}</div>
                  </div>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full border ${ESTADO_COLORS[item.estado]}`}>
                  {item.estado?.replace("_", " ")}
                </span>
              </div>
              {item.descripcion && <p className="text-xs text-gray-400 mb-3 line-clamp-2">{item.descripcion}</p>}
              <div className="flex justify-between text-xs text-gray-500 mb-3">
                <span>Cantidad: <span className="text-white font-semibold">{item.cantidad}</span></span>
                {item.valor_estimado > 0 && <span>Valor: <span className="text-orange-400 font-semibold">Bs {(item.valor_estimado * item.cantidad).toLocaleString()}</span></span>}
              </div>
              {item.responsable && <div className="text-xs text-gray-500 mb-3">👤 {item.responsable}</div>}
              <div className="flex gap-2 pt-2 border-t border-white/5">
                <button onClick={() => openEdit(item)} className="flex-1 py-1.5 bg-white/5 hover:bg-white/10 text-gray-300 rounded-lg text-xs transition">✏️ Editar</button>
                {user?.role === "admin" && (
                  <button onClick={() => handleDelete(item.id)} className="py-1.5 px-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg text-xs transition">🗑️</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-white/10 rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b border-white/10 flex justify-between items-center sticky top-0 bg-gray-900">
              <h2 className="font-black text-white">{editingId ? "✏️ Editar Ítem" : "📦 Nuevo Ítem"}</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-white text-xl">✕</button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-4">
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Nombre *</label>
                <input type="text" value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} required placeholder="Nombre del ítem"
                  className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Categoría</label>
                  <select value={form.categoria} onChange={e => setForm({...form, categoria: e.target.value})}
                    className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500">
                    {CATEGORIAS.map(c => <option key={c} value={c}>{CAT_ICONS[c]} {c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Estado</label>
                  <select value={form.estado} onChange={e => setForm({...form, estado: e.target.value})}
                    className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500">
                    {ESTADOS.map(e => <option key={e} value={e}>{e.replace("_", " ")}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Descripción</label>
                <textarea value={form.descripcion} onChange={e => setForm({...form, descripcion: e.target.value})} rows={2} placeholder="Descripción del ítem..."
                  className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500 resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Cantidad</label>
                  <input type="number" min="1" value={form.cantidad} onChange={e => setForm({...form, cantidad: e.target.value})}
                    className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Valor Estimado (Bs)</label>
                  <input type="number" value={form.valor_estimado} onChange={e => setForm({...form, valor_estimado: e.target.value})} placeholder="0"
                    className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500" />
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Responsable</label>
                <input type="text" value={form.responsable} onChange={e => setForm({...form, responsable: e.target.value})} placeholder="Nombre del responsable"
                  className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500" />
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Notas</label>
                <textarea value={form.notas} onChange={e => setForm({...form, notas: e.target.value})} rows={2} placeholder="Notas adicionales..."
                  className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500 resize-none" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 bg-gray-800 hover:bg-gray-700 text-gray-300 py-2.5 rounded-xl font-medium text-sm transition">Cancelar</button>
                <button type="submit" disabled={saving} className="flex-1 bg-orange-500 hover:bg-orange-400 text-white py-2.5 rounded-xl font-bold text-sm transition disabled:opacity-50">
                  {saving ? "Guardando..." : editingId ? "Actualizar" : "Agregar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}