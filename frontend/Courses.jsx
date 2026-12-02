import { useState, useEffect, useMemo } from "react";
import { courseApi } from "./api";
import { useJitDepartments } from "./hooks/useJitDepartments";
import DeptSelectOptions from "./components/DeptSelectOptions";

const EMPTY = { code:"", name:"", dept:"", year:1, credit_hours:3, lecture_hours:3, lab_hours:0, semester:1, mode:"Regular" };

export default function Courses({ user }) {
  const [rows, setRows]     = useState([]);
  const { grouped, names: deptNames, loading: deptsLoading } = useJitDepartments();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [modal, setModal]     = useState(false);
  const [editId, setEditId]   = useState(null);
  const [form, setForm]       = useState(EMPTY);
  const [delId, setDelId]     = useState(null);
  const [search, setSearch]   = useState("");
  const [deptF, setDeptF]     = useState("All");
  const [yearF, setYearF]     = useState("All");
  const [apiError, setApiError] = useState("");
  const [toast, setToast]     = useState("");

  const canEdit = ["Scheduler","Department"].includes(user?.role);

  useEffect(() => {
    courseApi.list()
      .then(setRows)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  const filtered = useMemo(() => rows.filter(c => {
    const q = search.toLowerCase();
    const matchQ = !q || [c.code, c.name, c.dept].some(v => v?.toLowerCase().includes(q));
    const matchD = deptF === "All" || c.dept === deptF;
    const matchY = yearF === "All" || c.year === parseInt(yearF);
    return matchQ && matchD && matchY;
  }), [rows, search, deptF, yearF]);

  const f = (k, v) => { setForm(p => ({ ...p, [k]: v })); setApiError(""); };

  const openAdd  = () => { setForm(EMPTY); setEditId(null); setApiError(""); setModal(true); };
  const openEdit = (c) => {
    setForm({ code:c.code, name:c.name, dept:c.dept, year:c.year,
      credit_hours:c.credit_hours, lecture_hours:c.lecture_hours,
      lab_hours:c.lab_hours, semester:c.semester, mode:c.mode });
    setEditId(c.id); setApiError(""); setModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true); setApiError("");
    try {
      if (editId) {
        const updated = await courseApi.update(editId, form);
        setRows(p => p.map(r => r.id === editId ? updated : r));
        showToast("Course updated");
      } else {
        const created = await courseApi.create(form);
        setRows(p => [created, ...p]);
        showToast("Course created");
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
      await courseApi.remove(delId);
      setRows(p => p.filter(r => r.id !== delId));
      showToast("Course deleted");
    } catch (err) {
      showToast("Error: " + err.message);
    } finally {
      setDelId(null);
    }
  };

  if (loading || deptsLoading) return <div style={{ textAlign:"center", padding:60, color:"var(--jit-muted)" }}>Loading courses…</div>;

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
          <div className="page-title">Course Catalog</div>
          <div className="page-desc">{filtered.length} of {rows.length} course(s)</div>
        </div>
        {canEdit && <button className="btn btn-primary" onClick={openAdd}>➕ Add Course</button>}
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom:20, padding:"16px 20px" }}>
        <div style={{ display:"flex", gap:12, flexWrap:"wrap", alignItems:"center" }}>
          <div className="search-box" style={{ flex:1, minWidth:220 }}>
            <span className="search-icon">🔍</span>
            <input placeholder="Search by code, title, or dept…"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="form-control" style={{ width:240 }} value={deptF} onChange={e => setDeptF(e.target.value)}>
            <option value="All">All JiT programs</option>
            {deptNames.map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>
          <select className="form-control" style={{ width:130 }} value={yearF} onChange={e => setYearF(e.target.value)}>
            <option value="All">All Years</option>
            {[1,2,3,4,5].map(y => <option key={y} value={y}>Year {y}</option>)}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ padding:0 }}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Course</th><th>Department</th><th>Year / Sem</th>
                <th style={{ textAlign:"center" }}>Credits</th>
                <th style={{ textAlign:"center" }}>Lec / Lab hrs</th>
                <th>Mode</th>
                {canEdit && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={canEdit ? 7 : 6}>
                  <div className="empty-state">
                    <div className="empty-state-icon">📚</div>
                    <h3>No courses found</h3>
                    <p>Adjust filters or add a new course.</p>
                  </div>
                </td></tr>
              ) : filtered.map(c => (
                <tr key={c.id}>
                  <td>
                    <div style={{ fontWeight:700 }}>{c.name}</div>
                    <span style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:12, color:"var(--jit-accent)" }}>{c.code}</span>
                  </td>
                  <td style={{ color:"var(--jit-muted)", fontSize:13 }}>{c.dept}</td>
                  <td>
                    <span className="badge badge-purple">Year {c.year}</span>
                    <span style={{ color:"var(--jit-muted)", fontSize:12, marginLeft:8 }}>Sem {c.semester}</span>
                  </td>
                  <td style={{ textAlign:"center", fontWeight:700 }}>{c.credit_hours}</td>
                  <td style={{ textAlign:"center" }}>
                    <span style={{ fontWeight:600 }}>{c.lecture_hours}</span>
                    <span style={{ color:"var(--jit-muted)" }}> L</span>
                    <span style={{ margin:"0 6px", color:"var(--jit-border)" }}>|</span>
                    <span style={{ fontWeight:600, color: c.lab_hours > 0 ? "var(--jit-green)" : "var(--jit-muted)" }}>
                      {c.lab_hours}
                    </span>
                    <span style={{ color:"var(--jit-muted)" }}> P</span>
                  </td>
                  <td>
                    <span className={`badge ${c.mode === "Regular" ? "badge-blue" : "badge-yellow"}`}>{c.mode}</span>
                  </td>
                  {canEdit && (
                    <td>
                      <div className="action-btns">
                        <button className="btn btn-outline btn-sm" onClick={() => openEdit(c)}>✏️</button>
                        <button className="btn btn-danger btn-sm" onClick={() => setDelId(c.id)}>🗑️</button>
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
              <div className="modal-title">{editId ? "Edit Course" : "Add New Course"}</div>
              <button className="modal-close" onClick={() => setModal(false)}>×</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                {apiError && <div className="alert alert-error">{apiError}</div>}
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Course Code <span>*</span></label>
                    <input required className="form-control" placeholder="e.g. SENG 3051"
                      value={form.code} onChange={e => f("code", e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Department <span>*</span></label>
                    <select required className="form-control" value={form.dept} onChange={e => f("dept", e.target.value)}>
                      <DeptSelectOptions grouped={grouped} placeholder="Select JiT program" />
                    </select>
                  </div>
                  <div className="form-group form-full">
                    <label className="form-label">Course Title <span>*</span></label>
                    <input required className="form-control" placeholder="Full course title"
                      value={form.name} onChange={e => f("name", e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Year <span>*</span></label>
                    <select required className="form-control" value={form.year} onChange={e => f("year", parseInt(e.target.value))}>
                      {[1,2,3,4,5].map(y => <option key={y} value={y}>Year {y}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Semester <span>*</span></label>
                    <select required className="form-control" value={form.semester} onChange={e => f("semester", parseInt(e.target.value))}>
                      <option value={1}>Semester I</option>
                      <option value={2}>Semester II</option>
                    </select>
                  </div>
                  <div className="form-group form-full">
                    <label className="form-label">Study Mode</label>
                    <select className="form-control" value={form.mode} onChange={e => f("mode", e.target.value)}>
                      <option>Regular</option><option>Extension</option><option>Weekend</option>
                    </select>
                  </div>
                </div>
                <div style={{ fontWeight:700, margin:"16px 0 12px", color:"var(--jit-accent)", fontSize:13 }}>CREDIT BREAKDOWN</div>
                <div className="form-grid-3">
                  <div className="form-group">
                    <label className="form-label">Credit Hours</label>
                    <input type="number" min={1} max={6} className="form-control"
                      value={form.credit_hours} onChange={e => f("credit_hours", parseInt(e.target.value)||0)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Lecture Hrs</label>
                    <input type="number" min={0} max={6} className="form-control"
                      value={form.lecture_hours} onChange={e => f("lecture_hours", parseInt(e.target.value)||0)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Lab Hrs</label>
                    <input type="number" min={0} max={8} className="form-control"
                      value={form.lab_hours} onChange={e => f("lab_hours", parseInt(e.target.value)||0)} />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? "Saving…" : editId ? "Save Changes" : "Create Course"}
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
              <div className="modal-title">Delete Course</div>
              <button className="modal-close" onClick={() => setDelId(null)}>×</button>
            </div>
            <div className="modal-body">
              <p style={{ color:"var(--jit-muted)", lineHeight:1.6 }}>
                Remove this course? It will be removed from all schedule references.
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
