import { useState, useEffect, useMemo } from "react";
import { schedApi, courseApi, instrApi, roomApi, deptApi } from "./api";

const DAYS = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const TIME_SLOTS = [
  { label: "Morning 08:00–10:50", start: "08:00", end: "10:50" },
  { label: "Midday 11:00–13:50", start: "11:00", end: "13:50" },
  { label: "Afternoon 14:00–16:50", start: "14:00", end: "16:50" },
];
const EMPTY = {
  dept:"", year:"", section:"01",
  course_id:"", course_code:"", course_name:"",
  instructor_id:"", instructor_name:"",
  room_id:"", room_name:"",
  day:"", start_time:"", end_time:"",
  semester:"1", academic_year:"2025-2026", status:"Draft"
};

// Fallback departments in case API returns empty
const FALLBACK_DEPTS = [
  { id: 1, name: "Software Engineering" },
  { id: 2, name: "Computer Science" },
  { id: 3, name: "Electrical Engineering" },
  { id: 4, name: "Civil Engineering" },
  { id: 5, name: "Mechanical Engineering" },
  { id: 6, name: "Information Technology" },
  { id: 7, name: "Architecture" },
  { id: 8, name: "Environmental Engineering" },
];

// ── tiny shared icons ──────────────────────────────────────────────────────
const Ico = ({ d }) => (
  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"
    strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
    <path d={d} />
  </svg>
);
const SearchIco = () => <Ico d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />;
const PlusIco   = () => <Ico d="M12 5v14M5 12h14" />;
const EditIco   = () => <Ico d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4z" />;
const TrashIco  = () => <Ico d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />;

function statusBadge(s) {
  if (s === "Published") return "badge-green";
  if (s === "Draft")     return "badge-yellow";
  return "badge-red";
}

export default function Schedules({ user }) {
  const [rows, setRows]         = useState([]);
  const [courses, setCourses]   = useState([]);
  const [instrs, setInstrs]     = useState([]);
  const [roomList, setRoomList] = useState([]);
  const [depts, setDepts]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [modal, setModal]       = useState(false);
  const [editId, setEditId]     = useState(null);
  const [form, setForm]         = useState(EMPTY);
  const [conflicts, setConflicts] = useState([]);
  const [apiError, setApiError] = useState("");
  const [delId, setDelId]       = useState(null);
  const [search, setSearch]     = useState("");
  const [deptF, setDeptF]       = useState("All");
  const [yearF, setYearF]       = useState("All");
  const [statusF, setStatusF]   = useState("All");
  const [toast, setToast]       = useState("");
  const [loadError, setLoadError] = useState("");

  const canEdit = ["Scheduler"].includes(user?.role);

  // ── Load data ──────────────────────────────────────────────────────────────
  useEffect(() => {
    Promise.allSettled([
      schedApi.list(),
      courseApi.list(),
      instrApi.list(),
      roomApi.list(),
      deptApi.list(),
    ]).then(([sc, co, ins, rm, dp]) => {
      if (sc.status === "fulfilled") setRows(Array.isArray(sc.value) ? sc.value : []);
      else setLoadError(sc.reason?.message || "Could not load schedules");
      if (co.status === "fulfilled") setCourses(Array.isArray(co.value) ? co.value : []);
      if (ins.status === "fulfilled") setInstrs(Array.isArray(ins.value) ? ins.value : []);
      if (rm.status === "fulfilled") setRoomList(Array.isArray(rm.value) ? rm.value : []);
      const apiDepts = dp.status === "fulfilled" && Array.isArray(dp.value) ? dp.value : [];
      setDepts(apiDepts.length > 0 ? apiDepts : FALLBACK_DEPTS);
    }).finally(() => setLoading(false));
  }, []);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(""), 3000); };

  // ── Filtered list ──────────────────────────────────────────────────────────
  const filtered = useMemo(() => rows.filter(s => {
    const q = search.toLowerCase();
    const matchQ = !q || [s.dept, s.course_code, s.course_name, s.instructor_name, s.room_name, s.day]
      .some(v => v?.toLowerCase().includes(q));
    const matchD = deptF   === "All" || s.dept   === deptF;
    const matchY = yearF   === "All" || s.year   === yearF;
    const matchS = statusF === "All" || s.status === statusF;
    return matchQ && matchD && matchY && matchS;
  }), [rows, search, deptF, yearF, statusF]);

  // ── Form helpers ───────────────────────────────────────────────────────────
  const fld = (k, v) => { setForm(p => ({ ...p, [k]: v })); setConflicts([]); setApiError(""); };

  const openAdd = () => {
    setForm(EMPTY); setEditId(null);
    setConflicts([]); setApiError(""); setModal(true);
  };
  const openEdit = (s) => {
    setForm({
      dept: s.dept, year: s.year, section: s.section,
      course_id: s.course_id ?? "", course_code: s.course_code, course_name: s.course_name,
      instructor_id: s.instructor_id ?? "", instructor_name: s.instructor_name,
      room_id: s.room_id ?? "", room_name: s.room_name,
      day: s.day, start_time: String(s.start_time).slice(0,5),
      end_time: String(s.end_time).slice(0,5),
      semester: s.semester, academic_year: s.academic_year, status: s.status,
    });
    setEditId(s.id); setConflicts([]); setApiError(""); setModal(true);
  };

  // ── Save ───────────────────────────────────────────────────────────────────
  const handleSave = async (e) => {
    e.preventDefault();
    if (form.start_time >= form.end_time) {
      setApiError("End time must be after start time");
      return;
    }
    setSaving(true); setConflicts([]); setApiError("");
    try {
      if (editId) {
        const updated = await schedApi.update(editId, form);
        setRows(p => p.map(r => r.id === editId ? updated : r));
        showToast("Schedule updated successfully");
      } else {
        const created = await schedApi.create(form);
        setRows(p => [created, ...p]);
        showToast("Schedule added successfully");
      }
      setModal(false);
    } catch (err) {
      if (err.data?.conflicts) setConflicts(err.data.conflicts);
      else setApiError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // ── Delete ─────────────────────────────────────────────────────────────────
  const handleDelete = async () => {
    try {
      await schedApi.remove(delId);
      setRows(p => p.filter(r => r.id !== delId));
      showToast("Schedule deleted");
    } catch (err) {
      showToast("Error: " + err.message);
    } finally {
      setDelId(null);
    }
  };

  // ── Course select helper ───────────────────────────────────────────────────
  const onCourseChange = (id) => {
    const c = courses.find(c => String(c.id) === String(id));
    if (c) fld("course_id", c.id), fld("course_code", c.code), fld("course_name", c.name);
    else fld("course_id", ""), fld("course_code", ""), fld("course_name", "");
  };
  const onInstrChange = (id) => {
    const i = instrs.find(i => String(i.id) === String(id));
    if (i) fld("instructor_id", i.id), fld("instructor_name", i.name);
    else fld("instructor_id", ""), fld("instructor_name", "");
  };
  const onRoomChange = (id) => {
    const r = roomList.find(r => String(r.id) === String(id));
    if (r) fld("room_id", r.id), fld("room_name", r.name);
    else fld("room_id", ""), fld("room_name", "");
  };

  if (loading) return <div style={{ textAlign:"center", padding:60, color:"var(--jit-muted)" }}>Loading schedules…</div>;

  return (
    <div>
      {/* Toast */}
      {toast && (
        <div style={{ position:"fixed", bottom:24, right:24, background:"#181820", color:"#00e676",
          border:"1px solid #00e676", borderRadius:10, padding:"12px 20px", zIndex:9999,
          fontWeight:600, fontSize:14, boxShadow:"0 8px 32px rgba(0,0,0,0.4)" }}>
          ✓ {toast}
        </div>
      )}

      {loadError && <div className="alert alert-error" style={{ marginBottom: 16 }}>{loadError}</div>}
      <div className="page-header">
        <div>
          <div className="page-title">Class Schedules</div>
          <div className="page-desc">{filtered.length} of {rows.length} schedule(s)</div>
        </div>
        {canEdit && (
          <button className="btn btn-primary" onClick={openAdd}><PlusIco /> Add Schedule</button>
        )}
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom:20, padding:"16px 20px" }}>
        <div style={{ display:"flex", gap:12, flexWrap:"wrap", alignItems:"center" }}>
          <div className="search-box" style={{ flex:1, minWidth:220 }}>
            <span className="search-icon"><SearchIco /></span>
            <input placeholder="Search course, instructor, room…"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="form-control" style={{ width:200 }} value={deptF} onChange={e => setDeptF(e.target.value)}>
            <option value="All">All Departments</option>
            {depts.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
          </select>
          <select className="form-control" style={{ width:120 }} value={yearF} onChange={e => setYearF(e.target.value)}>
            <option value="All">All Years</option>
            {[1,2,3,4,5].map(y => <option key={y} value={String(y)}>Year {y}</option>)}
          </select>
          <select className="form-control" style={{ width:140 }} value={statusF} onChange={e => setStatusF(e.target.value)}>
            <option value="All">All Status</option>
            <option>Published</option><option>Draft</option><option>Conflicted</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ padding:0 }}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Department / Cohort</th>
                <th>Course</th>
                <th>Instructor</th>
                <th>Room</th>
                <th>Day & Time</th>
                <th>Sem / Year</th>
                <th>Status</th>
                {canEdit && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={canEdit ? 8 : 7}>
                  <div className="empty-state">
                    <div className="empty-state-icon">📅</div>
                    <h3>No schedules found</h3>
                    <p>Adjust filters or add a new schedule.</p>
                  </div>
                </td></tr>
              ) : filtered.map(s => (
                <tr key={s.id}>
                  <td>
                    <div style={{ fontWeight:600 }}>{s.dept}</div>
                    <span className="badge badge-purple" style={{ marginTop:4 }}>
                      Year {s.year} · Sec {s.section}
                    </span>
                  </td>
                  <td>
                    <div style={{ fontWeight:600 }}>{s.course_code}</div>
                    <div style={{ fontSize:12, color:"var(--jit-muted)" }}>{s.course_name}</div>
                  </td>
                  <td>{s.instructor_name}</td>
                  <td><span className="badge badge-gray">{s.room_name}</span></td>
                  <td>
                    <div style={{ fontWeight:600 }}>{s.day}</div>
                    <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:12, color:"var(--jit-muted)" }}>
                      {String(s.start_time).slice(0,5)} – {String(s.end_time).slice(0,5)}
                    </div>
                  </td>
                  <td style={{ fontSize:12, color:"var(--jit-muted)" }}>
                    Sem {s.semester}<br />{s.academic_year}
                  </td>
                  <td><span className={`badge ${statusBadge(s.status)}`}>{s.status}</span></td>
                  {canEdit && (
                    <td>
                      <div className="action-btns">
                        <button className="btn btn-outline btn-sm" onClick={() => openEdit(s)} title="Edit"><EditIco /></button>
                        <button className="btn btn-danger btn-sm" onClick={() => setDelId(s.id)} title="Delete"><TrashIco /></button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal modal-lg">
            <div className="modal-header">
              <div className="modal-title">{editId ? "Edit Schedule" : "Add New Class Schedule"}</div>
              <button className="modal-close" onClick={() => setModal(false)}>×</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                {conflicts.length > 0 && (
                  <div className="alert alert-error" style={{ marginBottom:16 }}>
                    <strong>⚠️ Conflict Detected:</strong>
                    <ul style={{ margin:"6px 0 0 16px", padding:0 }}>
                      {conflicts.map((c, i) => <li key={i}>{c}</li>)}
                    </ul>
                  </div>
                )}
                {apiError && <div className="alert alert-error">{apiError}</div>}

                <div style={{ fontWeight:700, marginBottom:12, color:"var(--jit-accent)", fontSize:13 }}>COHORT & COURSE</div>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Department <span>*</span></label>
                    <select required className="form-control" value={form.dept} onChange={e => fld("dept", e.target.value)}>
                      <option value="" disabled>Select Department</option>
                      {depts.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Course <span>*</span></label>
                    <select required className="form-control" value={form.course_id}
                      onChange={e => onCourseChange(e.target.value)}>
                      <option value="" disabled>Select Course</option>
                      {courses.map(c => <option key={c.id} value={c.id}>{c.code} – {c.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Year <span>*</span></label>
                    <select required className="form-control" value={form.year} onChange={e => fld("year", e.target.value)}>
                      <option value="" disabled>Select Year</option>
                      {[1,2,3,4,5].map(y => <option key={y} value={String(y)}>Year {y}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Section <span>*</span></label>
                    <select required className="form-control" value={form.section} onChange={e => fld("section", e.target.value)}>
                      {["01","02","03","04"].map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Semester</label>
                    <select className="form-control" value={form.semester} onChange={e => fld("semester", e.target.value)}>
                      <option value="1">Semester I</option>
                      <option value="2">Semester II</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Academic Year</label>
                    <select className="form-control" value={form.academic_year} onChange={e => fld("academic_year", e.target.value)}>
                      <option>2025-2026</option>
                      <option>2024-2025</option>
                    </select>
                  </div>
                </div>

                <div style={{ fontWeight:700, margin:"20px 0 12px", color:"var(--jit-accent)", fontSize:13 }}>TIME & PLACEMENT</div>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">Instructor <span>*</span></label>
                    <select required className="form-control" value={form.instructor_id}
                      onChange={e => onInstrChange(e.target.value)}>
                      <option value="" disabled>Select Instructor</option>
                      {instrs.filter(i => i.status === "Active").map(i => (
                        <option key={i.id} value={i.id}>{i.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Room <span>*</span></label>
                    <select required className="form-control" value={form.room_id}
                      onChange={e => onRoomChange(e.target.value)}>
                      <option value="" disabled>Select Room</option>
                      {roomList.filter(r => r.status === "Available" || String(r.id) === String(form.room_id)).map(r => (
                        <option key={r.id} value={r.id}>{r.name} ({r.type}, cap {r.capacity}){r.status !== "Available" ? ` · ${r.status}` : ""}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Day <span>*</span></label>
                    <select required className="form-control" value={form.day} onChange={e => fld("day", e.target.value)}>
                      <option value="" disabled>Select Day</option>
                      {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Status</label>
                    <select className="form-control" value={form.status} onChange={e => fld("status", e.target.value)}>
                      <option>Draft</option>
                      <option>Published</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">JiT time block</label>
                    <select className="form-control" value="" onChange={(e) => {
                      const slot = TIME_SLOTS.find((s) => s.start === e.target.value);
                      if (!slot) return;
                      setForm((p) => ({ ...p, start_time: slot.start, end_time: slot.end }));
                      setConflicts([]); setApiError("");
                    }}>
                      <option value="">Choose a standard block…</option>
                      {TIME_SLOTS.map((s) => <option key={s.start} value={s.start}>{s.label}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Start Time <span>*</span></label>
                    <input required type="time" className="form-control" value={form.start_time}
                      onChange={e => fld("start_time", e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">End Time <span>*</span></label>
                    <input required type="time" className="form-control" value={form.end_time}
                      onChange={e => fld("end_time", e.target.value)} />
                  </div>
                </div>
                <div className="alert alert-info" style={{ marginTop:12 }}>
                  💡 The system automatically checks for instructor, room, and cohort time conflicts before saving.
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? "Saving…" : editId ? "Save Changes" : "Add Schedule"}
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
              <div className="modal-title">Confirm Deletion</div>
              <button className="modal-close" onClick={() => setDelId(null)}>×</button>
            </div>
            <div className="modal-body">
              <p style={{ color:"var(--jit-muted)", lineHeight:1.6 }}>
                Are you sure you want to permanently delete this schedule? This will free up the room and instructor slot.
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
