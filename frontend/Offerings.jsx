import { useState, useEffect } from "react";
import { offeringApi, courseApi, instrApi, deptApi } from "./api";

const EMPTY = {
  course_id: "", course_code: "", course_name: "", dept: "",
  study_year: 1, semester: 1, academic_year: "2025-2026",
  instructor_id: "", instructor_name: "",
  lecture_hours: 3, lab_hours: 0, credit_hours: 3,
  mode: "Regular", notes: "",
};

export default function Offerings({ user }) {
  const [rows, setRows] = useState([]);
  const [courses, setCourses] = useState([]);
  const [instrs, setInstrs] = useState([]);
  const [depts, setDepts] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [modal, setModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitError, setSubmitError] = useState("");
  const [toast, setToast] = useState("");

  const canSubmit = ["Department", "Scheduler"].includes(user?.role);
  const isScheduler = user?.role === "Scheduler";

  const load = () => {
    offeringApi.list().then(setRows).finally(() => setLoading(false));
  };

  useEffect(() => {
    Promise.all([courseApi.list(), instrApi.list(), deptApi.list()])
      .then(([c, i, d]) => { setCourses(c); setInstrs(i); setDepts(d); })
      .catch(console.error);
    load();
  }, []);

  const onCourse = (id) => {
    const c = courses.find((x) => String(x.id) === String(id));
    if (c) setForm((p) => ({ ...p, course_id: c.id, course_code: c.code, course_name: c.name, dept: c.dept, study_year: c.year }));
  };

  const onInstr = (id) => {
    const i = instrs.find((x) => String(x.id) === String(id));
    if (i) setForm((p) => ({ ...p, instructor_id: i.id, instructor_name: i.name }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setSubmitError("");
    try {
      await offeringApi.create(form);
      setModal(false);
      setForm(EMPTY);
      setToast("Offering submitted successfully");
      setTimeout(() => setToast(""), 3000);
      load();
    } catch (err) {
      setSubmitError(err.message || "Failed to submit offering");
    }
  };

  if (loading) return <div className="page-loading">Loading…</div>;

  return (
    <div>
      {toast && <div className="toast-success">✓ {toast}</div>}
      <div className="page-header">
        <div>
          <div className="page-title">Course Offerings</div>
          <div className="page-desc">Department heads submit courses for the semester</div>
        </div>
        {canSubmit && <button type="button" className="btn btn-primary" onClick={() => setModal(true)}>➕ Submit offering</button>}
      </div>

      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>Course</th><th>Dept</th><th>Year</th><th>Instructor</th><th>Status</th>
              {isScheduler && <th>Review</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td><strong>{r.course_code}</strong><div style={{ fontSize: 11, color: "var(--jit-muted)" }}>{r.course_name}</div></td>
                <td>{r.dept}</td>
                <td>Y{r.study_year} · Sem {r.semester}</td>
                <td>{r.instructor_name || "—"}</td>
                <td><span className={`badge ${r.status === "Approved" ? "badge-green" : r.status === "Rejected" ? "badge-red" : "badge-yellow"}`}>{r.status}</span></td>
                {isScheduler && r.status === "Pending" && (
                  <td>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => offeringApi.setStatus(r.id, "Approved").then(load)}>Approve</button>
                    {" "}
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => offeringApi.setStatus(r.id, "Rejected").then(load)}>Reject</button>
                  </td>
                )}
                {isScheduler && r.status !== "Pending" && <td>—</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={() => { setModal(false); setSubmitError(""); }}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Submit course offering</div>
              <button type="button" className="modal-close" onClick={() => { setModal(false); setSubmitError(""); }}>×</button>
            </div>
            <form onSubmit={submit}>
              <div className="modal-body">
                {submitError && <div className="alert alert-error" style={{ marginBottom: 16 }}>{submitError}</div>}
              <div className="form-group">
                <label className="form-label">Course</label>
                <select className="form-control" onChange={(e) => onCourse(e.target.value)} required>
                  <option value="">Select course</option>
                  {courses.map((c) => <option key={c.id} value={c.id}>{c.code} — {c.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Department</label>
                <select className="form-control" value={form.dept} onChange={(e) => setForm((p) => ({ ...p, dept: e.target.value }))} required>
                  {depts.map((d) => <option key={d.id} value={d.name}>{d.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Instructor</label>
                <select className="form-control" onChange={(e) => onInstr(e.target.value)}>
                  <option value="">Select instructor</option>
                  {instrs.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
                </select>
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Study year</label>
                  <select className="form-control" value={form.study_year} onChange={(e) => setForm((p) => ({ ...p, study_year: Number(e.target.value) }))}>
                    {[1, 2, 3, 4, 5].map((y) => <option key={y} value={y}>Year {y}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Semester</label>
                  <select className="form-control" value={form.semester} onChange={(e) => setForm((p) => ({ ...p, semester: Number(e.target.value) }))}>
                    <option value={1}>Semester I</option>
                    <option value={2}>Semester II</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Academic year</label>
                  <select className="form-control" value={form.academic_year} onChange={(e) => setForm((p) => ({ ...p, academic_year: e.target.value }))}>
                    <option>2025-2026</option>
                    <option>2024-2025</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Delivery mode</label>
                  <select className="form-control" value={form.mode} onChange={(e) => setForm((p) => ({ ...p, mode: e.target.value }))}>
                    <option>Regular</option>
                    <option>Extension</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Lecture hours</label>
                  <input className="form-control" type="number" min="0" max="12" value={form.lecture_hours} onChange={(e) => setForm((p) => ({ ...p, lecture_hours: Number(e.target.value) }))} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Lab hours</label>
                  <input className="form-control" type="number" min="0" max="12" value={form.lab_hours} onChange={(e) => setForm((p) => ({ ...p, lab_hours: Number(e.target.value) }))} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Credit hours</label>
                  <input className="form-control" type="number" min="1" max="12" value={form.credit_hours} onChange={(e) => setForm((p) => ({ ...p, credit_hours: Number(e.target.value) }))} required />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Notes</label>
                <textarea className="form-control" rows={3} value={form.notes} onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))} />
              </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => { setModal(false); setSubmitError(""); }}>Cancel</button>
                <button type="submit" className="btn btn-primary">Submit</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
