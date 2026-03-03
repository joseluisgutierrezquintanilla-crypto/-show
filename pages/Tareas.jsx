import { useState, useEffect } from "react";
import { Tarea } from "@/entities/Tarea";
import User from "@/entities/User";

const ESTADOS = ["Pendiente", "En_Progreso", "Completada", "Cancelada"];
const PRIORIDADES = ["Alta", "Media", "Baja"];
const ESTADO_COLORS = {
  Pendiente: "border-yellow-500/30 bg-yellow-500/5",
  En_Progreso: "border-blue-500/30 bg-blue-500/5",
  Completada: "border-green-500/30 bg-green-500/5",
  Cancelada: "border-gray-500/30 bg-gray-500/5",
};
const PRIORIDAD_COLORS = { Alta: "bg-red-500/20 text-red-400", Media: "bg-yellow-500/20 text-yellow-400", Baja: "bg-green-500/20 text-green-400" };
const ESTADO_ICONS = { Pendiente: "⏳", En_Progreso: "🔄", Completada: "✅", Cancelada: "❌" };

const EMPTY = { titulo: "", descripcion: "", asignado_a: "", asignado_a_nombre: "", prioridad: "Media", estado: "Pendiente", fecha_limite: "", notas: "" };

export default function Tareas() {
  const [tareas, setTareas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [filtroPrioridad, setFiltroPrioridad] = useState("Todos");
  const [vista, setVista] = useState("kanban");
  const [user, setUser] = useState(null);

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    setLoading(true);
    const [t, u] = await Promise.all([Tarea.list("-createdAt", 100), User.me().catch(() => null)]);
    setTareas(t);
    setUser(u);
    setLoading(false);
  }

  function openNew() {
    setForm({ ...EMPTY, asignado_por: user?.email || "" });
    setEditingId(null);
    setShowForm(true);
  }

  function openEdit(t) { setForm({ ...t }); setEditingId(t.id); setShowForm(true); }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    const data = { ...form, asignado_por: form.asignado_por || user?.email || "" };
    if (editingId) await Tarea.update(editingId, data);
    else await Tarea.create(data);
    setSaving(false);
    setShowForm(false);
    loadData();
  }

  async function cambiarEstado(id, estado) {
    const updates = { estado };
    if (estado === "Completada") updates.fecha_completada = new Date().toISOString().split("T")[0];
    await Tarea.update(id, updates);
    loadData();
  }

  async function handleDelete(id) {
    if (!confirm("¿Eliminar esta tarea?")) return;
    await Tarea.delete(id);
    loadData();
  }

  let filtered = tareas;
  if (filtroPrioridad !== "Todos") filtered = filtered.filter(t => t.prioridad === filtroPrioridad);

  const pendientes = filtered.filter(t => t.estado === "Pendiente");
  const enProgreso = filtered.filter(t => t.estado === "En_Progreso");
  const completadas = filtered.filter(t => t.estado === "Completada");

  function TareaCard({ tarea }) {
    const diasRestantes = tarea.fecha_limite ? Math.ceil((new Date(tarea.fecha_limite) - new Date()) / (1000 * 60 * 60 * 24)) : null;
    return (
      <div className="bg-gray-900 border border-white/10 rounded-xl p-4 hover:border-white/20 transition">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="text-sm font-semibold text-white leading-tight">{tarea.titulo}</h3>
          <span className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 ${PRIORIDAD_COLORS[tarea.prioridad]}`}>{tarea.prioridad}</span>
        </div>
        {tarea.descripcion && <p className="text-xs text-gray-400 mb-2 line-clamp-2">{tarea.descripcion}</p>}
        <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
          <span>👤 {tarea.asignado_a_nombre || tarea.asignado_a}</span>
          {diasRestantes !== null && (
            <span className={diasRestantes < 0 ? "text-red-400" : diasRestantes <= 2 ? "text-yellow-400" : "text-gray-500"}>
              {diasRestantes < 0 ? `⚠️ ${Math.abs(diasRestantes)}d vencida` : `📅 ${diasRestantes}d`}
            </span>
          )}
        </div>
        <div className="flex gap-1 flex-wrap">
          {ESTADOS.filter(e => e !== tarea.estado && e !== "Cancelada").map(e => (
            <button key={e} onClick={() => cambiarEstado(tarea.id, e)}
              className="text-xs px-2 py-1 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white rounded-lg transition">
              → {e.replace("_", " ")}
            </button>
          ))}
          <button onClick={() => openEdit(tarea)} className="text-xs px-2 py-1 bg-white/5 hover:bg-white/10 text-gray-400 rounded-lg transition ml-auto">✏️</button>
          <button onClick={() => handleDelete(tarea.id)} className="text-xs px-2 py-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition">🗑️</button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">✅ Gestión de Tareas</h1>
          <p className="text-gray-400 text-sm">{tareas.filter(t => t.estado !== "Completada" && t.estado !== "Cancelada").length} tareas activas</p>
        </div>
        <div className="flex gap-2">
          <div className="flex bg-gray-800 rounded-xl p-1">
            <button onClick={() => setVista("kanban")} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${vista === "kanban" ? "bg-orange-500 text-white" : "text-gray-400"}`}>Kanban</button>
            <button onClick={() => setVista("lista")} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${vista === "lista" ? "bg-orange-500 text-white" : "text-gray-400"}`}>Lista</button>
          </div>
          <button onClick={openNew} className="bg-orange-500 hover:bg-orange-400 text-white px-4 py-2 rounded-xl font-bold text-sm transition">
            + Nueva Tarea
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "Pendientes", count: tareas.filter(t => t.estado === "Pendiente").length, color: "text-yellow-400" },
          { label: "En Progreso", count: tareas.filter(t => t.estado === "En_Progreso").length, color: "text-blue-400" },
          { label: "Completadas", count: tareas.filter(t => t.estado === "Completada").length, color: "text-green-400" },
          { label: "Alta Prioridad", count: tareas.filter(t => t.prioridad === "Alta" && t.estado !== "Completada").length, color: "text-red-400" },
        ].map((s, i) => (
          <div key={i} className="bg-gray-900 border border-white/10 rounded-xl p-3 text-center">
            <div className={`text-2xl font-black ${s.color}`}>{s.count}</div>
            <div className="text-xs text-gray-400 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filtros */}
      <div className="flex gap-2 flex-wrap items-center">
        <span className="text-xs text-gray-500">Prioridad:</span>
        {["Todos", ...PRIORIDADES].map(p => (
          <button key={p} onClick={() => setFiltroPrioridad(p)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${filtroPrioridad === p ? "bg-orange-500 text-white" : "bg-gray-800 text-gray-400 hover:bg-gray-700"}`}>
            {p}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-8 text-gray-400">Cargando...</div>
      ) : vista === "kanban" ? (
        /* Kanban */
        <div className="grid md:grid-cols-3 gap-4">
          {[
            { estado: "Pendiente", tareas: pendientes },
            { estado: "En_Progreso", tareas: enProgreso },
            { estado: "Completada", tareas: completadas },
          ].map(col => (
            <div key={col.estado} className={`rounded-2xl border p-4 ${ESTADO_COLORS[col.estado]}`}>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-lg">{ESTADO_ICONS[col.estado]}</span>
                <h2 className="font-bold text-white text-sm">{col.estado.replace("_", " ")}</h2>
                <span className="ml-auto bg-white/10 text-gray-300 text-xs px-2 py-0.5 rounded-full">{col.tareas.length}</span>
              </div>
              <div className="space-y-3">
                {col.tareas.length === 0 ? (
                  <div className="text-center py-6 text-gray-600 text-xs">Sin tareas</div>
                ) : (
                  col.tareas.map(t => <TareaCard key={t.id} tarea={t} />)
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Lista */
        <div className="space-y-2">
          {filtered.length === 0 ? (
            <div className="text-center py-12 bg-gray-900 rounded-2xl border border-white/10">
              <div className="text-4xl mb-3">✅</div>
              <div className="text-gray-400">Sin tareas registradas</div>
            </div>
          ) : (
            filtered.map(t => (
              <div key={t.id} className="bg-gray-900 border border-white/10 rounded-xl p-4 flex items-center gap-3 hover:border-white/20 transition">
                <span className="text-xl">{ESTADO_ICONS[t.estado]}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-white">{t.titulo}</div>
                  <div className="text-xs text-gray-400">{t.asignado_a_nombre || t.asignado_a} {t.fecha_limite && `· 📅 ${t.fecha_limite}`}</div>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full ${PRIORIDAD_COLORS[t.prioridad]}`}>{t.prioridad}</span>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(t)} className="p-1.5 bg-white/5 hover:bg-white/10 text-gray-400 rounded-lg text-xs transition">✏️</button>
                  <button onClick={() => handleDelete(t.id)} className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg text-xs transition">🗑️</button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-white/10 rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b border-white/10 flex justify-between items-center sticky top-0 bg-gray-900">
              <h2 className="font-black text-white">{editingId ? "✏️ Editar Tarea" : "✅ Nueva Tarea"}</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-white text-xl">✕</button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-4">
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Título *</label>
                <input type="text" value={form.titulo} onChange={e => setForm({...form, titulo: e.target.value})} required placeholder="Título de la tarea"
                  className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500" />
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Descripción</label>
                <textarea value={form.descripcion} onChange={e => setForm({...form, descripcion: e.target.value})} rows={3} placeholder="Descripción detallada..."
                  className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500 resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Asignado a (Nombre)</label>
                  <input type="text" value={form.asignado_a_nombre} onChange={e => setForm({...form, asignado_a_nombre: e.target.value})} placeholder="Nombre"
                    className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500" />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Email *</label>
                  <input type="text" value={form.asignado_a} onChange={e => setForm({...form, asignado_a: e.target.value})} required placeholder="email@..."
                    className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Prioridad</label>
                  <select value={form.prioridad} onChange={e => setForm({...form, prioridad: e.target.value})}
                    className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500">
                    {PRIORIDADES.map(p => <option key={p} value={p}>{p}</option>)}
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
                <label className="text-xs text-gray-400 mb-1 block">Fecha Límite</label>
                <input type="date" value={form.fecha_limite} onChange={e => setForm({...form, fecha_limite: e.target.value})}
                  className="w-full bg-gray-800 border border-white/10 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 bg-gray-800 hover:bg-gray-700 text-gray-300 py-2.5 rounded-xl font-medium text-sm transition">Cancelar</button>
                <button type="submit" disabled={saving} className="flex-1 bg-orange-500 hover:bg-orange-400 text-white py-2.5 rounded-xl font-bold text-sm transition disabled:opacity-50">
                  {saving ? "Guardando..." : editingId ? "Actualizar" : "Crear Tarea"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}