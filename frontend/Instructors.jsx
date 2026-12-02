import { useState, useEffect, useMemo } from "react";
import { instrApi, deptApi } from "./api";

const RANKS    = ["Ass. Lecturer","Lecturer","Assistant Professor","Associate Professor","Professor"];
const STATUSES = ["Active","On Leave","Inactive"];
const EMPTY    = { name:"", dept:"", email:"", rank:"Lecturer", phone:"", status:"Active" };

function initials(name) {
  return name.replace(/^(Mr\.|Ms\.|Dr\.|Prof\.)\s*/i,"")
    .split(" ").map(n => n[0]).slice(0,2).join("").toUpperCase();
}
function rankColor(rank) {
  if (rank.includes("Professor")) return "#b388ff";
  if (rank.includes("Ass."))      return "#ff4081";
  return "#00f2fe";
}

export default function Instructors({ user }) {
  const [rows, setRows]     = useState([]);
  const [depts, setDepts]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [modal, setModal]     = useState(false);
  const [editId, setEditId]   = useState(null);
  const [form, setForm]       = useState(EMPTY);
  const [delId, setDelId]     = useState(null);
  const [search, setSearch]   = useState("");
  const [deptF, setDeptF]     = useState("All");
  const [apiError, setApiError] = useState("");
  const [toast, setToast]     = useState("");

  const canEdit = ["Scheduler","Department"].includes(user?.role);

  useEffect(() => {
    Promise.all([instrApi.list(), deptApi.list()])
      .then(([ins, dp]) => { setRows(ins); setDepts(dp); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  const filtered = useMemo(() => rows.filter(i => {
    const q = search.toLowerCase();
    const matchQ = !q || [i.name, i.dept, i.email, i.rank].some(v => v?.toLowerCase().includes(q));
    const matchD = deptF === "All" || i.dept === deptF;
    return matchQ && matchD;
  }), [rows, search, deptF]);

  const f = (k, v) => { setForm(p => ({ ...p, [k]: v })); setApiError(""); };

  const openAdd  = () => { setForm(EMPTY); setEditId(null); setApiError(""); setModal(true); };
  const openEdit = (i) => {
    setForm({ name:i.name, dept:i.dept, email:i.email, rank:i.rank, phone:i.phone||"", status:i.status });
    setEditId(i.id); setApiError(""); setModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true); setApiError("");
    try {
      if (editId) {
        const updated = await instrApi.update(editId, form);
        setRows(p => p.map(r => r.id === editId ? updated : r));
        showToast("Instructor updated");
      } else {
        const created = await instrApi.create(form);
        setRows(p => [created, ...p]);
        showToast("Instructor added");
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
      await instrApi.remove(delId);
      setRows(p => p.filter(r => r.id !== delId));
      showToast("Instructor deleted");
    } catch (err) {
      showToast("Error: " + err.message);
    } finally {
      setDelId(null);
    }
  };

  if (loading) return <div style={{ textAlign:"center", padding:60, color:"var(--jit-muted)" }}>Loading instructors…</div>;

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
          <div className="page-title">Instructors</div>
          <div className="page-desc">{filtered.length} of {rows.length} instructor(s)</div>
        </div>
        {canEdit && <button className="btn btn-primary" onClick={openAdd}>➕ Add Instructor</button>}
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom:20, padding:"16px 20px" }}>
        <div style={{ display:"flex", gap:12, flexWrap:"wrap", alignItems:"center" }}>
          <div className="search-box" style={{ flex:1, minWidth:220 }}>
            <span className="search-icon">🔍</span>
            <input placeholder="Search by name, email, or rank…"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="form-control" style={{ width:200 }} value={deptF} onChange={e => setDeptF(e.target.value)}>
            <option value="All">All Departments</option>
            {depts.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ padding:0 }}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Instructor</th><th>Department</th><th>Rank</th><th>Phone</th><th>Status</th>
                {canEdit && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={canEdit ? 6 : 5}>
                  <div className="empty-state">
                    <div className="empty-state-icon">👨‍🏫</div>
                    <h3>No instructors found</h3>
                    <p>Adjust filters or add a new instructor.</p>
                  </div>
                </td></tr>
              ) : filtered.map(i => (
                <tr key={i.id}>
                  <td>
                    <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                      <div style={{
                        width:38, height:38, borderRadius:10, display:"flex", alignItems:"center",
                        justifyContent:"center", fontWeight:700, fontSize:14,
                        background: rankColor(i.rank) + "20", color: rankColor(i.rank),
                        border: `1px solid ${rankColor(i.rank)}40`, flexShrink:0
                      }}>
                        {initials(i.name)}
                      </div>
                      <div>
                        <div style={{ fontWeight:600 }}>{i.name}</div>
                        <div style={{ fontSize:12, color:"var(--jit-muted)" }}>{i.email}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ color:"var(--jit-muted)", fontSize:13 }}>{i.dept}</td>
                  <td>
                    <span style={{ background: rankColor(i.rank)+"1A", color: rankColor(i.rank),
                      padding:"3px 10px", borderRadius:6, fontSize:12, fontWeight:600 }}>
                      {i.rank}
                    </span>
                  </td>
                  <td style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:12 }}>{i.phone || "—"}</td>
                  <td>
                    <span className={`badge ${i.status==="Active"?"badge-green":i.status==="On Leave"?"badge-yellow":"badge-red"}`}>
                      {i.status}
                    </span>
                  </td>
                  {canEdit && (
                    <td>
                      <div className="action-btns">
                        <button className="btn btn-outline btn-sm" onClick={() => openEdit(i)}>✏️</button>
                        <button className="btn btn-danger btn-sm" onClick={() => setDelId(i.id)}>🗑️</button>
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
              <div className="modal-title">{editId ? "Edit Instructor" : "Add New Instructor"}</div>
              <button className="modal-close" onClick={() => setModal(false)}>×</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                {apiError && <div className="alert alert-error">{apiError}</div>}
                <div className="form-grid">
                  <div className="form-group form-full">
                    <label className="form-label">Full Name <span>*</span></label>
                    <input required className="form-control" placeholder="e.g. Dr. Abebe Tadesse"
                      value={form.name} onChange={e => f("name", e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Department <span>*</span></label>
                    <select required className="form-control" value={form.dept} onChange={e => f("dept", e.target.value)}>
                      <option value="" disabled>Select Department</option>
                      {depts.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Academic Rank <span>*</span></label>
                    <select required className="form-control" value={form.rank} onChange={e => f("rank", e.target.value)}>
                      {RANKS.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email <span>*</span></label>
                    <input required type="email" className="form-control" placeholder="email@jit.edu"
                      value={form.email} onChange={e => f("email", e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone</label>
                    <input className="form-control" placeholder="09XXXXXXXX"
                      value={form.phone} onChange={e => f("phone", e.target.value)} />
                  </div>
                  <div className="form-group form-full">
                    <label className="form-label">Status</label>
                    <select className="form-control" value={form.status} onChange={e => f("status", e.target.value)}>
                      {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? "Saving…" : editId ? "Save Changes" : "Add Instructor"}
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
              <div className="modal-title">Delete Instructor</div>
              <button className="modal-close" onClick={() => setDelId(null)}>×</button>
            </div>
            <div className="modal-body">
              <p style={{ color:"var(--jit-muted)", lineHeight:1.6 }}>
                Remove this instructor? They will be unassigned from all courses.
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
