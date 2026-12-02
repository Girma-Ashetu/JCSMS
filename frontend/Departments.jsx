import { useState, useEffect, useMemo } from "react";
import { deptApi, facultyApi } from "./api";
import { JIT_SUMMARY, JIT_ORG_UNITS } from "./constants/jitOrg";
import "./Departments.css";

const EMPTY = { name: "", faculty_id: "", head: "", programs: 1, students: 0 };

const UNIT_CLASS = { Faculty: "faculty", School: "school", Academy: "academy" };

function unitBadgeClass(type) {
  return UNIT_CLASS[type] || "faculty";
}

export default function Departments({ user }) {
  const [rows, setRows] = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [delId, setDelId] = useState(null);
  const [search, setSearch] = useState("");
  const [unitFilter, setUnitFilter] = useState("All");
  const [facultyFilter, setFacultyFilter] = useState("All");
  const [view, setView] = useState("grouped");
  const [apiError, setApiError] = useState("");
  const [toast, setToast] = useState("");
  const [usingFallback, setUsingFallback] = useState(false);

  const canEdit = user?.role === "Scheduler";

  const load = () => {
    setLoading(true);
    Promise.all([deptApi.list(), facultyApi.list()])
      .then(([depts, facs]) => {
        const d = Array.isArray(depts) ? depts : [];
        const f = Array.isArray(facs) ? facs : [];
        setRows(d);
        setFaculties(f);
        setUsingFallback(d.length === 0);
      })
      .catch(() => {
        setRows([]);
        setFaculties([]);
        setUsingFallback(true);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const fallbackGrouped = useMemo(
    () =>
      JIT_ORG_UNITS.map((u) => ({
        id: u.code,
        name: u.name,
        code: u.code,
        unit_type: u.unit_type,
        departments: u.departments.map((name) => ({
          id: name,
          name,
          college: u.name,
          faculty_name: u.name,
          faculty_type: u.unit_type,
          programs: 1,
          students: 0,
          head: null,
        })),
      })),
    []
  );

  const grouped = useMemo(() => {
    if (usingFallback && !rows.length) return fallbackGrouped;

    const byFaculty = new Map();

    for (const f of faculties) {
      byFaculty.set(f.id, { ...f, departments: [] });
    }

    for (const d of rows) {
      const fid = d.faculty_id;
      if (fid && byFaculty.has(fid)) {
        byFaculty.get(fid).departments.push(d);
      } else {
        const key = d.faculty_name || d.college || "Unassigned";
        if (!byFaculty.has(key)) {
          byFaculty.set(key, {
            id: key,
            name: key,
            unit_type: d.faculty_type || "Faculty",
            code: d.faculty_code || "",
            departments: [],
          });
        }
        byFaculty.get(key).departments.push(d);
      }
    }

    return [...byFaculty.values()]
      .filter((g) => g.departments.length > 0)
      .sort((a, b) => {
        const order = { Faculty: 0, School: 1, Academy: 2 };
        return (order[a.unit_type] ?? 9) - (order[b.unit_type] ?? 9) || a.name.localeCompare(b.name);
      });
  }, [rows, faculties, usingFallback, fallbackGrouped]);

  const filteredGrouped = useMemo(() => {
    const q = search.toLowerCase().trim();
    return grouped
      .filter((g) => unitFilter === "All" || g.unit_type === unitFilter)
      .filter((g) => facultyFilter === "All" || g.name === facultyFilter)
      .map((g) => ({
        ...g,
        departments: g.departments.filter((d) => {
          if (!q) return true;
          return [d.name, g.name, d.head, d.college].some((v) => v?.toLowerCase().includes(q));
        }),
      }))
      .filter((g) => g.departments.length > 0);
  }, [grouped, search, unitFilter, facultyFilter]);

  const flatFiltered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return rows.filter((d) => {
      if (unitFilter !== "All" && d.faculty_type !== unitFilter) return false;
      if (facultyFilter !== "All" && (d.faculty_name || d.college) !== facultyFilter) return false;
      if (!q) return true;
      return [d.name, d.faculty_name, d.college, d.head].some((v) => v?.toLowerCase().includes(q));
    });
  }, [rows, search, unitFilter, facultyFilter]);

  const stats = useMemo(() => {
    const list = rows.length ? rows : fallbackGrouped.flatMap((g) => g.departments);
    const units = grouped.length || JIT_ORG_UNITS.length;
    return {
      departments: list.length,
      units,
      programs: list.reduce((a, d) => a + (d.programs || 0), 0),
      students: list.reduce((a, d) => a + (d.students || 0), 0),
    };
  }, [rows, grouped, fallbackGrouped]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const f = (k, v) => {
    setForm((p) => ({ ...p, [k]: v }));
    setApiError("");
  };

  const openAdd = () => {
    setForm({
      ...EMPTY,
      faculty_id: faculties[0]?.id ?? "",
    });
    setEditId(null);
    setApiError("");
    setModal(true);
  };

  const openEdit = (d) => {
    setForm({
      name: d.name,
      faculty_id: d.faculty_id || "",
      head: d.head || "",
      programs: d.programs ?? 1,
      students: d.students ?? 0,
    });
    setEditId(d.id);
    setApiError("");
    setModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (usingFallback && !rows.length) {
      setApiError("Departments could not be saved. Check that the server is running.");
      return;
    }
    setSaving(true);
    setApiError("");
    try {
      const body = {
        name: form.name,
        head: form.head,
        programs: form.programs,
        students: form.students,
        faculty_id: form.faculty_id ? parseInt(form.faculty_id, 10) : null,
      };
      if (editId) {
        await deptApi.update(editId, body);
        showToast("Department updated");
      } else {
        await deptApi.create(body);
        showToast("Department added");
      }
      setModal(false);
      load();
    } catch (err) {
      setApiError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deptApi.remove(delId);
      showToast("Department deleted");
      load();
    } catch (err) {
      showToast("Error: " + err.message);
    } finally {
      setDelId(null);
    }
  };

  const facultyOptions =
    faculties.length > 0
      ? faculties
      : JIT_ORG_UNITS.map((u) => ({ id: u.code, name: u.name, unit_type: u.unit_type }));

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: 60, color: "var(--jit-muted)" }}>
        Loading JiT departments…
      </div>
    );
  }

  return (
    <div>
      {toast && (
        <div
          style={{
            position: "fixed",
            bottom: 24,
            right: 24,
            background: "#181820",
            color: "#00e676",
            border: "1px solid #00e676",
            borderRadius: 10,
            padding: "12px 20px",
            zIndex: 9999,
            fontWeight: 600,
            fontSize: 14,
            boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
          }}
        >
          ✓ {toast}
        </div>
      )}

      <div className="page-header">
        <div>
          <div className="page-title">JiT Departments & Programs</div>
          <div className="page-desc">
            {stats.departments} programs across {stats.units} faculties, schools & academy
          </div>
        </div>
        {canEdit && (
          <button type="button" className="btn btn-primary" onClick={openAdd}>
            ➕ Add Program
          </button>
        )}
      </div>

      <article className="dept-jit-banner card">
        <h2>Jimma Institute of Technology (JiT)</h2>
        <p>{JIT_SUMMARY}</p>
        <div className="dept-jit-tags">
          <span className="dept-jit-tag">5 Faculties</span>
          <span className="dept-jit-tag">2 Schools</span>
          <span className="dept-jit-tag">Aviation Academy</span>
          <span className="dept-jit-tag">Jimma, Ethiopia</span>
        </div>
        {usingFallback && (
          <p className="dept-offline-hint">
            Department records are not available from the server right now.
          </p>
        )}
      </article>

      <div className="stats-grid" style={{ marginBottom: 20 }}>
        {[
          { label: "Academic units", value: stats.units, icon: "🎓", bg: "#dcfce7", ic: "#15803d" },
          { label: "Departments / programs", value: stats.departments, icon: "🏢", bg: "#dbeafe", ic: "#1d4ed8" },
          { label: "Programs (tracks)", value: stats.programs, icon: "📚", bg: "#fef9c3", ic: "#a16207" },
          { label: "Students (est.)", value: stats.students, icon: "👥", bg: "#f3e8ff", ic: "#7c3aed" },
        ].map((s) => (
          <div className="stat-card" key={s.label}>
            <div className="stat-icon" style={{ background: s.bg, color: s.ic }}>
              {s.icon}
            </div>
            <div className="stat-content">
              <div className="stat-label">{s.label}</div>
              <div className="stat-value">{s.value.toLocaleString()}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginBottom: 20, padding: "16px 20px" }}>
        <div className="dept-toolbar">
          <div className="search-box">
            <span className="search-icon">🔍</span>
            <input
              placeholder="Search program, faculty, or head…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="form-control"
            style={{ width: 140 }}
            value={unitFilter}
            onChange={(e) => setUnitFilter(e.target.value)}
          >
            <option value="All">All unit types</option>
            <option value="Faculty">Faculties</option>
            <option value="School">Schools</option>
            <option value="Academy">Academy</option>
          </select>
          <select
            className="form-control"
            style={{ width: 260 }}
            value={facultyFilter}
            onChange={(e) => setFacultyFilter(e.target.value)}
          >
            <option value="All">All academic units</option>
            {grouped.map((g) => (
              <option key={g.id ?? g.name} value={g.name}>
                {g.name}
              </option>
            ))}
          </select>
          <div className="dept-view-tabs">
            <button type="button" className={view === "grouped" ? "active" : ""} onClick={() => setView("grouped")}>
              By faculty
            </button>
            <button type="button" className={view === "grid" ? "active" : ""} onClick={() => setView("grid")}>
              All cards
            </button>
          </div>
        </div>
      </div>

      {view === "grouped" ? (
        filteredGrouped.length === 0 ? (
          <div className="empty-state card">
            <div className="empty-state-icon">🏢</div>
            <h3>No programs match your filters</h3>
            <p>Try a different search or reset filters.</p>
          </div>
        ) : (
          filteredGrouped.map((g) => (
            <section key={g.id ?? g.name} className="dept-faculty-block">
              <header className="dept-faculty-head">
                <div>
                  <h3>{g.name}</h3>
                  <p className="dept-faculty-meta">
                    {g.code ? `${g.code} · ` : ""}
                    {g.departments.length} program{g.departments.length !== 1 ? "s" : ""}
                  </p>
                </div>
                <span className={`dept-unit-badge ${unitBadgeClass(g.unit_type)}`}>{g.unit_type}</span>
              </header>
              <div className="dept-program-grid">
                {g.departments.map((d) => (
                  <ProgramCard key={d.id ?? d.name} d={d} canEdit={canEdit} onEdit={openEdit} onDelete={setDelId} />
                ))}
              </div>
            </section>
          ))
        )
      ) : flatFiltered.length === 0 ? (
        <div className="empty-state card">
          <div className="empty-state-icon">🏢</div>
          <h3>No programs found</h3>
        </div>
      ) : (
        <div className="dept-program-grid">
          {flatFiltered.map((d) => (
            <ProgramCard key={d.id} d={d} canEdit={canEdit} onEdit={openEdit} onDelete={setDelId} />
          ))}
        </div>
      )}

      {modal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">{editId ? "Edit Program" : "Add Program"}</div>
              <button type="button" className="modal-close" onClick={() => setModal(false)}>
                ×
              </button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                {apiError && <div className="alert alert-error">{apiError}</div>}
                <div className="form-grid">
                  <div className="form-group form-full">
                    <label className="form-label">
                      Program / department name <span>*</span>
                    </label>
                    <input
                      required
                      className="form-control"
                      placeholder="e.g. Software Engineering"
                      value={form.name}
                      onChange={(e) => f("name", e.target.value)}
                    />
                  </div>
                  <div className="form-group form-full">
                    <label className="form-label">
                      Faculty / school / academy <span>*</span>
                    </label>
                    <select
                      required
                      className="form-control"
                      value={form.faculty_id}
                      onChange={(e) => f("faculty_id", e.target.value)}
                    >
                      <option value="" disabled>
                        Select academic unit
                      </option>
                      {facultyOptions.map((fac) => (
                        <option key={fac.id} value={typeof fac.id === "number" ? fac.id : ""} disabled={typeof fac.id !== "number"}>
                          [{fac.unit_type}] {fac.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group form-full">
                    <label className="form-label">Department head</label>
                    <input
                      className="form-control"
                      placeholder="e.g. Dr. Kebede Wolde"
                      value={form.head}
                      onChange={(e) => f("head", e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Programs</label>
                    <input
                      type="number"
                      min={1}
                      className="form-control"
                      value={form.programs}
                      onChange={(e) => f("programs", parseInt(e.target.value, 10) || 1)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Students (est.)</label>
                    <input
                      type="number"
                      min={0}
                      className="form-control"
                      value={form.students}
                      onChange={(e) => f("students", parseInt(e.target.value, 10) || 0)}
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? "Saving…" : editId ? "Save changes" : "Add program"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {delId && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setDelId(null)}>
          <div className="modal" style={{ maxWidth: 400 }}>
            <div className="modal-header">
              <div className="modal-title">Delete program</div>
              <button type="button" className="modal-close" onClick={() => setDelId(null)}>
                ×
              </button>
            </div>
            <div className="modal-body">
              <p style={{ color: "var(--jit-muted)", lineHeight: 1.6 }}>
                Remove this department from the catalog? Linked sections may be affected.
              </p>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-outline" onClick={() => setDelId(null)}>
                Cancel
              </button>
              <button type="button" className="btn btn-danger" onClick={handleDelete}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ProgramCard({ d, canEdit, onEdit, onDelete }) {
  const unit = d.faculty_name || d.college || "JiT";
  return (
    <div className="card dept-program-card">
      <div className="dept-card-accent" />
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: 12 }}>
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: 10,
            background: "linear-gradient(135deg, #181820, #262631)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 18,
            border: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          🏛️
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 800, fontSize: 15 }}>{d.name}</div>
          <div style={{ fontSize: 12, color: "var(--jit-muted)", marginTop: 2 }}>{unit}</div>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 13 }}>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span style={{ color: "var(--jit-muted)" }}>Head</span>
          <span style={{ fontWeight: 600 }}>{d.head || "—"}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span style={{ color: "var(--jit-muted)" }}>Programs</span>
          <span className="badge badge-blue">{d.programs ?? 1}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span style={{ color: "var(--jit-muted)" }}>Students</span>
          <span style={{ fontWeight: 700 }}>{(d.students || 0).toLocaleString()}</span>
        </div>
      </div>
      {canEdit && typeof d.id === "number" && (
        <div style={{ marginTop: 14, display: "flex", gap: 8 }}>
          <button type="button" className="btn btn-outline btn-sm" style={{ flex: 1 }} onClick={() => onEdit(d)}>
            ✏️ Edit
          </button>
          <button type="button" className="btn btn-danger btn-sm" onClick={() => onDelete(d.id)}>
            🗑️
          </button>
        </div>
      )}
    </div>
  );
}
