import { useState, useEffect, useMemo } from "react";
import { schedApi } from "./api";
import { useJitDepartments } from "./hooks/useJitDepartments";
import Pagination from "./components/Pagination";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function SearchSchedulePage({ user }) {
  const [rows, setRows] = useState([]);
  const { names: deptNames } = useJitDepartments();
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("general");
  const [filters, setFilters] = useState({
    search: "", dept: "", year: "", section: "",
    instructor: "", room: "", semester: "", academic_year: "",
    day: "", status: "",
  });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortKey, setSortKey] = useState("day");
  const [sortDir, setSortDir] = useState("asc");

  const setF = (k, v) => setFilters((p) => ({ ...p, [k]: v }));

  useEffect(() => {
    schedApi.list()
      .then((sc) => setRows(Array.isArray(sc) ? sc : []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    let list = [...rows];
    const q = filters.search.toLowerCase();
    if (q) {
      list = list.filter((s) =>
        [s.course_code, s.course_name, s.instructor_name, s.room_name, s.dept, s.day]
          .some((v) => v?.toLowerCase().includes(q))
      );
    }
    if (filters.dept) list = list.filter((s) => s.dept === filters.dept);
    if (filters.year) list = list.filter((s) => String(s.year) === filters.year);
    if (filters.section) list = list.filter((s) => s.section === filters.section);
    if (filters.instructor) list = list.filter((s) => s.instructor_name?.toLowerCase().includes(filters.instructor.toLowerCase()));
    if (filters.room) list = list.filter((s) => s.room_name?.toLowerCase().includes(filters.room.toLowerCase()));
    if (filters.semester) list = list.filter((s) => String(s.semester) === filters.semester);
    if (filters.academic_year) list = list.filter((s) => s.academic_year === filters.academic_year);
    if (filters.day) list = list.filter((s) => s.day === filters.day);
    if (user?.role === "Student") list = list.filter((s) => s.status === "Published");
    else if (filters.status) list = list.filter((s) => s.status === filters.status);

    if (view === "instructor" && filters.instructor) {
      list = list.filter((s) => s.instructor_name?.toLowerCase().includes(filters.instructor.toLowerCase()));
    }
    if (view === "room" && filters.room) {
      list = list.filter((s) => s.room_name?.toLowerCase().includes(filters.room.toLowerCase()));
    }
    if (view === "class" && filters.year) {
      list = list.filter((s) => String(s.year) === filters.year && (!filters.section || s.section === filters.section));
    }

    list.sort((a, b) => {
      const av = a[sortKey] ?? "";
      const bv = b[sortKey] ?? "";
      const c = String(av).localeCompare(String(bv), undefined, { numeric: true });
      return sortDir === "asc" ? c : -c;
    });
    return list;
  }, [rows, filters, view, sortKey, sortDir, user?.role]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const printSchedule = () => window.print();

  if (loading) return <div className="page-loading">Loading schedules…</div>;

  return (
    <div className="printable-area">
      <div className="page-header no-print">
        <div>
          <div className="page-title">Search Schedule</div>
          <div className="page-desc">Filter by class, instructor, room, or day, then print</div>
        </div>
        <button type="button" className="btn btn-primary" onClick={printSchedule}>🖨 Print / Export</button>
      </div>

      <div className="card no-print" style={{ padding: 16, marginBottom: 16 }}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
          {[
            { id: "general", label: "General search" },
            { id: "class", label: "By year & section" },
            { id: "instructor", label: "By instructor" },
            { id: "room", label: "By room" },
          ].map((v) => (
            <button key={v.id} type="button" className={`btn ${view === v.id ? "btn-primary" : "btn-outline"} btn-sm`} onClick={() => setView(v.id)}>
              {v.label}
            </button>
          ))}
        </div>
        <div className="filter-grid">
          <input className="form-control" placeholder="Search course, instructor, room…" value={filters.search} onChange={(e) => setF("search", e.target.value)} />
          <select className="form-control" value={filters.dept} onChange={(e) => setF("dept", e.target.value)}>
            <option value="">All JiT programs</option>
            {deptNames.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
          <select className="form-control" value={filters.year} onChange={(e) => setF("year", e.target.value)}>
            <option value="">All years</option>
            {[1, 2, 3, 4, 5].map((y) => <option key={y} value={String(y)}>Year {y}</option>)}
          </select>
          <input className="form-control" placeholder="Section" value={filters.section} onChange={(e) => setF("section", e.target.value)} />
          <input className="form-control" placeholder="Instructor" value={filters.instructor} onChange={(e) => setF("instructor", e.target.value)} />
          <input className="form-control" placeholder="Room" value={filters.room} onChange={(e) => setF("room", e.target.value)} />
          <select className="form-control" value={filters.semester} onChange={(e) => setF("semester", e.target.value)}>
            <option value="">All semesters</option>
            <option value="1">Semester 1</option>
            <option value="2">Semester 2</option>
          </select>
          <select className="form-control" value={filters.academic_year} onChange={(e) => setF("academic_year", e.target.value)}>
            <option value="">All academic years</option>
            <option value="2024-2025">2024-2025</option>
            <option value="2025-2026">2025-2026</option>
          </select>
          <select className="form-control" value={filters.day} onChange={(e) => setF("day", e.target.value)}>
            <option value="">All days</option>
            {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <select className="form-control" value={filters.status} onChange={(e) => setF("status", e.target.value)}>
            <option value="">All status</option>
            <option value="Published">Published</option>
            <option value="Draft">Draft</option>
          </select>
        </div>
      </div>

      <div className="card table-wrap">
        <div className="print-only print-header">
          <h1>JIT Class Schedule</h1>
          <p>{user?.name} · {new Date().toLocaleDateString()}</p>
        </div>
        <table>
          <thead>
            <tr>
              {[
                { k: "dept", l: "Department" },
                { k: "year", l: "Year/Sec" },
                { k: "course_code", l: "Course" },
                { k: "instructor_name", l: "Instructor" },
                { k: "room_name", l: "Room" },
                { k: "day", l: "Day" },
                { k: "start_time", l: "Time" },
                { k: "status", l: "Status" },
              ].map((c) => (
                <th key={c.k}>
                  <button type="button" className="th-sort no-print" onClick={() => {
                    if (sortKey === c.k) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
                    else { setSortKey(c.k); setSortDir("asc"); }
                  }}>
                    {c.l} {sortKey === c.k ? (sortDir === "asc" ? "↑" : "↓") : ""}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paged.length === 0 ? (
              <tr><td colSpan={8} className="empty-cell">No schedules match your filters</td></tr>
            ) : paged.map((s) => (
              <tr key={s.id}>
                <td>{s.dept}</td>
                <td>Y{s.year} S{s.section}</td>
                <td><strong>{s.course_code}</strong><div style={{ fontSize: 11 }}>{s.course_name}</div></td>
                <td>{s.instructor_name}</td>
                <td>{s.room_name}</td>
                <td>{s.day}</td>
                <td style={{ fontFamily: "monospace", fontSize: 12 }}>{String(s.start_time).slice(0, 5)}–{String(s.end_time).slice(0, 5)}</td>
                <td><span className={`badge ${s.status === "Published" ? "badge-green" : "badge-yellow"}`}>{s.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="no-print">
          <Pagination page={page} totalPages={totalPages} pageSize={pageSize} total={filtered.length} onPageChange={setPage} onPageSizeChange={(n) => { setPageSize(n); setPage(1); }} />
        </div>
      </div>
    </div>
  );
}
