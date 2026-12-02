import { useState, useEffect, useMemo } from "react";
import { roomApi } from "./api";

const TYPES    = ["Lecture Hall","Lab","Seminar Room","Auditorium"];
const STATUSES = ["Available","Under Maintenance","Reserved"];
const BUILDINGS = ["Block C","Block A","Block B","Main Hall","Wing 4","Wing 5","Wing 6","Wing 7"];
const EMPTY = { name:"", type:"Lecture Hall", capacity:40, building:"Block C", floor:"", has_projector:1, has_ac:0, status:"Available" };

export default function Rooms({ user }) {
  const [rows, setRows]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [modal, setModal]     = useState(false);
  const [editId, setEditId]   = useState(null);
  const [form, setForm]       = useState(EMPTY);
  const [delId, setDelId]     = useState(null);
  const [search, setSearch]   = useState("");
  const [typeF, setTypeF]     = useState("All");
  const [statusF, setStatusF] = useState("All");
  const [apiError, setApiError] = useState("");
  const [toast, setToast]     = useState("");

  const canEdit = ["Scheduler"].includes(user?.role);

  useEffect(() => {
    roomApi.list()
      .then(r => setRows(r))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  const filtered = useMemo(() => rows.filter(r => {
    const q = search.toLowerCase();
    const matchQ = !q || [r.name, r.building, r.type].some(v => v?.toLowerCase().includes(q));
    const matchT = typeF   === "All" || r.type   === typeF;
    const matchS = statusF === "All" || r.status === statusF;
    return matchQ && matchT && matchS;
  }), [rows, search, typeF, statusF]);

  const f = (k, v) => { setForm(p => ({ ...p, [k]: v })); setApiError(""); };

  const openAdd  = () => { setForm(EMPTY); setEditId(null); setApiError(""); setModal(true); };
  const openEdit = (r) => {
    setForm({ name:r.name, type:r.type, capacity:r.capacity, building:r.building||"",
      floor:r.floor||"", has_projector:r.has_projector, has_ac:r.has_ac, status:r.status });
    setEditId(r.id); setApiError(""); setModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true); setApiError("");
    try {
      if (editId) {
        const updated = await roomApi.update(editId, form);
        setRows(p => p.map(r => r.id === editId ? updated : r));
        showToast("Room updated");
      } else {
        const created = await roomApi.create(form);
        setRows(p => [created, ...p]);
        showToast("Room added");
      }
      setModal(false);
    } catch (err) {
      setApiError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await roomApi.remove(delId);
      setRows(p => p.filter(r => r.id !== delId));
      showToast("Room deleted");
    } catch (err) {
      showToast("Error: " + err.message);
    } finally {
      setDelId(null);
    }
  };

  const statusColor = (s) => s === "Available" ? "badge-green" : s === "Under Maintenance" ? "badge-red" : "badge-yellow";

  // Summary counts
  const total       = rows.length;
  const available   = rows.filter(r => r.status === "Available").length;
  const labs        = rows.filter(r => r.type === "Lab").length;
  const maintenance = rows.filter(r => r.status === "Under Maintenance").length;

  if (loading) return <div style={{ textAlign:"center", padding:60, color:"var(--jit-muted)" }}>Loading rooms…</div>;

  return (
    <div>
      {toast && (
        <div style={{ position:"fixed", bottom:24, right:24, background:"#181820", color:"#00e676",
          border:"1px solid #00e676", borderRadius:10, padding:"12px 20px", zIndex:9999,
          fontWeight:600, fontSize:14, boxShadow:"0 8px 32px rgba(0,0,0,0.4)" }}>
          ✓ {toast}
        </div>
      )}

      <div className="page-header">
        <div>
          <div className="page-title">Rooms & Facilities</div>
          <div className="page-desc">Manage campus classrooms and labs</div>
        </div>
        {canEdit && <button className="btn btn-primary" onClick={openAdd}>➕ Add Room</button>}
      </div>

      {/* Summary cards */}
      <div className="stats-grid" style={{ marginBottom:20 }}>
        {[
          { label:"Total Spaces",      value:total,       icon:"🏛️", bg:"#dbeafe", ic:"#1d4ed8" },
          { label:"Available",         value:available,   icon:"✅", bg:"#dcfce7", ic:"#15803d" },
          { label:"Lab Facilities",    value:labs,        icon:"🔬", bg:"#f3e8ff", ic:"#7c3aed" },
          { label:"Under Maintenance", value:maintenance, icon:"🔧", bg:"#fee2e2", ic:"#b91c1c" },
        ].map((s, i) => (
          <div className="stat-card" key={i}>
            <div className="stat-icon" style={{ background:s.bg, color:s.ic }}>{s.icon}</div>
            <div className="stat-content">
              <div className="stat-label">{s.label}</div>
              <div className="stat-value">{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom:20, padding:"16px 20px" }}>
        <div style={{ display:"flex", gap:12, flexWrap:"wrap", alignItems:"center" }}>
          <div className="search-box" style={{ flex:1, minWidth:220 }}>
            <span className="search-icon">🔍</span>
            <input placeholder="Search rooms…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="form-control" style={{ width:160 }} value={typeF} onChange={e => setTypeF(e.target.value)}>
            <option value="All">All Types</option>
            {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <select className="form-control" style={{ width:180 }} value={statusF} onChange={e => setStatusF(e.target.value)}>
            <option value="All">All Status</option>
            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ padding:0 }}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Room</th><th>Building / Floor</th><th>Type</th>
                <th>Capacity</th><th>Amenities</th><th>Status</th>
                {canEdit && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={canEdit ? 7 : 6}>
                  <div className="empty-state">
                    <div className="empty-state-icon">🏛️</div>
                    <h3>No rooms found</h3>
                    <p>Adjust filters or add a new room.</p>
                  </div>
                </td></tr>
              ) : filtered.map(r => (
                <tr key={r.id}>
                  <td>
                    <span style={{ fontFamily:"'JetBrains Mono',monospace", fontWeight:700,
                      color:"var(--jit-accent)", fontSize:14 }}>
                      {r.name}
                    </span>
                  </td>
                  <td style={{ color:"var(--jit-muted)", fontSize:13 }}>
                    {r.building}{r.floor ? ` · ${r.floor} floor` : ""}
                  </td>
                  <td>
                    <span className={`badge ${r.type === "Lab" ? "badge-purple" : "badge-blue"}`}>{r.type}</span>
                  </td>
                  <td>
                    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                      <div style={{ flex:1, height:6, background:"rgba(255,255,255,0.1)", borderRadius:4, overflow:"hidden" }}>
                        <div style={{ height:"100%", width:`${Math.min(100,(r.capacity/300)*100)}%`,
                          background:"linear-gradient(90deg,#4facfe,#00f2fe)", borderRadius:4 }} />
                      </div>
                      <span style={{ fontSize:12, fontWeight:600, minWidth:50 }}>{r.capacity} seats</span>
                    </div>
                  </td>
                  <td>
                    {r.has_projector ? <span className="badge badge-teal" style={{ marginRight:4 }}>📽 Projector</span> : null}
                    {r.has_ac        ? <span className="badge badge-blue">❄️ AC</span> : null}
                    {!r.has_projector && !r.has_ac ? <span style={{ color:"var(--jit-muted)", fontSize:12 }}>—</span> : null}
                  </td>
                  <td><span className={`badge ${statusColor(r.status)}`}>{r.status}</span></td>
                  {canEdit && (
                    <td>
                      <div className="action-btns">
                        <button className="btn btn-outline btn-sm" onClick={() => openEdit(r)}>✏️</button>
                        <button className="btn btn-danger btn-sm" onClick={() => setDelId(r.id)}>🗑️</button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">{editId ? "Edit Room" : "Add New Room"}</div>
              <button className="modal-close" onClick={() => setModal(false)}>×</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                {apiError && <div className="alert alert-error">{apiError}</div>}
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Room Name / ID <span>*</span></label>
                    <input required className="form-control" placeholder="e.g. CR6304"
                      value={form.name} onChange={e => f("name", e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Building <span>*</span></label>
                    <select required className="form-control" value={form.building} onChange={e => f("building", e.target.value)}>
                      <option value="" disabled>Select Building</option>
                      {BUILDINGS.map(b => <option key={b} value={b}>{b}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Floor</label>
                    <input className="form-control" placeholder="e.g. 6th"
                      value={form.floor} onChange={e => f("floor", e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Room Type <span>*</span></label>
                    <select required className="form-control" value={form.type} onChange={e => f("type", e.target.value)}>
                      {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Capacity <span>*</span></label>
                    <input required type="number" min={5} max={500} className="form-control"
                      value={form.capacity} onChange={e => f("capacity", parseInt(e.target.value)||0)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Status</label>
                    <select className="form-control" value={form.status} onChange={e => f("status", e.target.value)}>
                      {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="form-group form-full" style={{ display:"flex", gap:24 }}>
                    <label style={{ display:"flex", alignItems:"center", gap:8, cursor:"pointer", fontSize:14 }}>
                      <input type="checkbox" checked={!!form.has_projector}
                        onChange={e => f("has_projector", e.target.checked ? 1 : 0)} />
                      Has Projector
                    </label>
                    <label style={{ display:"flex", alignItems:"center", gap:8, cursor:"pointer", fontSize:14 }}>
                      <input type="checkbox" checked={!!form.has_ac}
                        onChange={e => f("has_ac", e.target.checked ? 1 : 0)} />
                      Has Air Conditioning
                    </label>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? "Saving…" : editId ? "Save Changes" : "Add Room"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {delId && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setDelId(null)}>
          <div className="modal" style={{ maxWidth:400 }}>
            <div className="modal-header">
              <div className="modal-title">Delete Room</div>
              <button className="modal-close" onClick={() => setDelId(null)}>×</button>
            </div>
            <div className="modal-body">
              <p style={{ color:"var(--jit-muted)", lineHeight:1.6 }}>
                Remove this room? Existing schedule references may break.
              </p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setDelId(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={handleDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
