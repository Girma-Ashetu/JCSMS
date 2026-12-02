import { useState, useEffect, useMemo } from "react";
import { schedApi, academicYearApi } from "./api";
import "./Dashboard.css";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const TIMES = ["8:00", "9:00", "10:00", "11:00", "14:00", "15:00", "16:00"];
const TIME_VALS = [800, 900, 1000, 1100, 1400, 1500, 1600];

const SLOT_ACCENTS = ["#00f2fe", "#00e676", "#e8a020", "#b388ff", "#4facfe", "#f97316", "#ec4899"];
const DAY_MAP = { Monday: 0, Tuesday: 1, Wednesday: 2, Thursday: 3, Friday: 4, Saturday: 5 };

function timeToInt(t) {
  if (!t) return 0;
  const [h, m] = String(t).replace(/:\d\d$/, "").split(":").map(Number);
  return h * 100 + (m || 0);
}

const QUICK_ACTIONS = [
  { label: "Add class schedule", desc: "Create a new timetable entry", icon: "📅", page: "schedules", primary: true, roles: ["Scheduler"] },
  { label: "Search schedule", desc: "Filter by room, instructor, class", icon: "🔍", page: "search", roles: null },
  { label: "Manage courses", desc: "Update course catalog", icon: "📚", page: "courses", roles: ["Scheduler", "Department"] },
  { label: "View announcements", desc: "Latest system notices", icon: "📢", page: "announcements", roles: null },
  { label: "Course offerings", desc: "Submit department offerings", icon: "📋", page: "offerings", roles: ["Department", "Scheduler"] },
];

export default function Dashboard({ user, setActivePage }) {
  const [stats, setStats] = useState(null);
  const [schedules, setSchedules] = useState([]);
  const [greeting, setGreeting] = useState("");
  const [loading, setLoading] = useState(true);
  const [year, setYear] = useState(null);

  const firstName = user?.name?.split(" ")[0] || "there";

  useEffect(() => {
    const h = new Date().getHours();
    setGreeting(h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening");

    Promise.all([
      schedApi.stats().catch(() => null),
      schedApi.list({ status: "Published" }).catch(() => []),
      academicYearApi.current().catch(() => null),
    ]).then(([s, sc, currentYear]) => {
      setStats(s);
      setSchedules(Array.isArray(sc) ? sc : []);
      setYear(currentYear);
    }).finally(() => setLoading(false));
  }, []);

  const slotAt = (dayIdx, timeIdx) => {
    const t = TIME_VALS[timeIdx];
    return schedules.find((s) => {
      const d = DAY_MAP[s.day];
      const ss = timeToInt(s.start_time);
      const se = timeToInt(s.end_time);
      return d === dayIdx && ss <= t && t < se;
    });
  };

  const recent = schedules.slice(0, 6);

  const totalSched = Number(stats?.schedules?.total) || 0;
  const published = Number(stats?.schedules?.published) || 0;
  const draft = Number(stats?.schedules?.draft) || 0;
  const conflicted = Number(stats?.schedules?.conflicted) || 0;

  const statusMax = Math.max(published, draft, conflicted, 1);

  const statCards = stats
    ? [
        {
          key: "schedules",
          label: "Total schedules",
          value: stats.schedules?.total ?? 0,
          icon: "📅",
          foot: <><em>{published}</em> published this term</>,
          trend: null,
        },
        {
          key: "courses",
          label: "Active courses",
          value: stats.courses?.total ?? 0,
          icon: "📚",
          foot: <>Catalog for semester I</>,
          trend: "Live",
        },
        {
          key: "instructors",
          label: "Instructors",
          value: stats.instructors?.total ?? 0,
          icon: "👨‍🏫",
          foot: <><em>{stats.instructors?.on_leave ?? 0}</em> on leave</>,
          trend: null,
        },
        {
          key: "rooms",
          label: "Classrooms",
          value: stats.rooms?.total ?? 0,
          icon: "🏛️",
          foot: <><em>{stats.rooms?.maintenance ?? 0}</em> under maintenance</>,
          trend: null,
        },
      ]
    : [];

  const actions = useMemo(
    () =>
      QUICK_ACTIONS.filter(
        (a) => !a.roles || a.roles.includes(user?.role)
      ),
    [user?.role]
  );

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-inner">
          <div className="dash-loading">
            <div className="dash-loading-spinner" />
            <p className="dash-loading-text">Loading your dashboard…</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-inner">
        {/* Hero */}
        <header className="dash-hero">
          <div className="dash-hero-glow dash-hero-glow--gold" aria-hidden="true" />
          <div className="dash-hero-glow dash-hero-glow--cyan" aria-hidden="true" />
          <div className="dash-hero-left">
            <p className="dash-hero-eyebrow">
              <span className="dash-hero-eyebrow-dot" />
              JIT Class Schedule · Dashboard
            </p>
            <h1 className="dash-hero-title">
              {greeting}, <span>{firstName}</span>
            </h1>
            <div className="dash-hero-meta">
              <span className="dash-hero-chip dash-hero-chip--role">{user?.role}</span>
              <span className="dash-hero-chip">{year?.label ? `Academic Year ${year.label}` : "Academic year"}</span>
              <span className="dash-hero-chip">Semester I & II</span>
            </div>
          </div>
          <div className="dash-hero-right">
            <div className="dash-hero-date-label">Year starts</div>
            <div className="dash-hero-date">
              {year?.start_date ? new Date(year.start_date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "Set by registrar"}
            </div>
            <div className="dash-hero-status">
              <span className="dash-hero-status-dot" />
              System active
            </div>
          </div>
        </header>

        {user?.role === "Scheduler" && conflicted > 0 && (
          <div className="dash-alert" role="alert">
            <span aria-hidden="true">⚠️</span>
            <div>
              <strong>{conflicted} conflicted schedule{conflicted > 1 ? "s" : ""}</strong>
              {" "}detected — review and resolve before publishing to avoid timetable clashes.
            </div>
          </div>
        )}

        {/* Stats */}
        <section className="dash-stats" aria-label="Statistics">
          {statCards.map((s) => (
            <article key={s.key} className={`dash-stat dash-stat--${s.key}`}>
              <div className="dash-stat-top">
                <div className="dash-stat-icon">{s.icon}</div>
                {s.trend && <span className="dash-stat-trend">{s.trend}</span>}
              </div>
              <p className="dash-stat-label">{s.label}</p>
              <p className="dash-stat-value">{s.value}</p>
              <p className="dash-stat-foot">{s.foot}</p>
            </article>
          ))}
        </section>

        <div className="dash-grid">
          {/* Timetable */}
          <section className="dash-panel">
            <div className="dash-panel-head">
              <div>
                <h2 className="dash-panel-title">Weekly schedule overview</h2>
                <p className="dash-panel-sub">Published classes across all departments</p>
              </div>
              <button type="button" className="dash-panel-btn" onClick={() => setActivePage("schedules")}>
                View all →
              </button>
            </div>
            <div className="dash-timetable-wrap">
              <table className="dash-timetable">
                <thead>
                  <tr>
                    <th>Time</th>
                    {DAYS.map((d) => (
                      <th key={d}>{d}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {TIMES.map((t, ti) => (
                    <tr key={ti}>
                      <td className="time-col">{t}</td>
                      {DAYS.map((_, di) => {
                        const slot = slotAt(di, ti);
                        const ci = slot ? schedules.indexOf(slot) % SLOT_ACCENTS.length : 0;
                        return (
                          <td key={di}>
                            {slot && (
                              <div
                                className="dash-slot"
                                style={{ "--slot-accent": SLOT_ACCENTS[ci] }}
                              >
                                <div className="dash-slot-code">{slot.course_code}</div>
                                <div className="dash-slot-room">{slot.room_name}</div>
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <aside className="dash-side">
            <section className="dash-panel">
              <h2 className="dash-panel-title" style={{ marginBottom: 16 }}>Quick actions</h2>
              <div className="dash-actions">
                {actions.map((a) => (
                  <button
                    key={a.page}
                    type="button"
                    className={`dash-action ${a.primary ? "dash-action--primary" : ""}`}
                    onClick={() => setActivePage(a.page)}
                  >
                    <span className="dash-action-icon">{a.icon}</span>
                    <span className="dash-action-text">
                      {a.label}
                      <div style={{ fontSize: 11, fontWeight: 500, color: "#9ca3af", marginTop: 2 }}>
                        {a.desc}
                      </div>
                    </span>
                    <span className="dash-action-arrow">→</span>
                  </button>
                ))}
              </div>
            </section>

            <section className="dash-panel">
              <h2 className="dash-panel-title" style={{ marginBottom: 18 }}>Schedule status</h2>
              <div className="dash-status-list">
                {[
                  { label: "Published", count: published, color: "#00e676" },
                  { label: "Draft", count: draft, color: "#ffd600" },
                  { label: "Conflicted", count: conflicted, color: "#ff5252" },
                ].map((s) => (
                  <div key={s.label} className="dash-status-row">
                    <div className="dash-status-head">
                      <span className="dash-status-label">
                        <span className="dash-status-dot" style={{ background: s.color }} />
                        {s.label}
                      </span>
                      <span className="dash-status-count">{s.count}</span>
                    </div>
                    <div className="dash-status-bar">
                      <div
                        className="dash-status-fill"
                        style={{
                          width: `${(s.count / statusMax) * 100}%`,
                          background: s.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </aside>
        </div>

        {/* Recent */}
        <section className="dash-recent">
          <article className="dash-panel">
            <div className="dash-panel-head">
              <div>
                <h2 className="dash-panel-title">Recent schedules</h2>
                <p className="dash-panel-sub">Latest published timetable entries</p>
              </div>
              <button type="button" className="dash-panel-btn" onClick={() => setActivePage("schedules")}>
                View all →
              </button>
            </div>
            {recent.length === 0 ? (
              <div className="dash-empty">
                <div className="dash-empty-icon">📅</div>
                <h3>No schedules yet</h3>
                <p>Create your first class schedule to see it here.</p>
              </div>
            ) : (
              <div className="table-wrap dash-recent-table">
                <table>
                  <thead>
                    <tr>
                      <th>Department</th>
                      <th>Year / Sec</th>
                      <th>Course</th>
                      <th>Instructor</th>
                      <th>Room</th>
                      <th>When</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recent.map((r) => (
                      <tr key={r.id}>
                        <td style={{ fontWeight: 600 }}>{r.dept}</td>
                        <td>
                          <span className="badge badge-blue">Y{r.year} · S{r.section}</span>
                        </td>
                        <td className="dash-course-cell">
                          <strong>{r.course_code}</strong>
                          <span>{r.course_name}</span>
                        </td>
                        <td>{r.instructor_name}</td>
                        <td>
                          <span className="badge badge-gray">{r.room_name}</span>
                        </td>
                        <td className="dash-time-cell">
                          {r.day} {String(r.start_time).slice(0, 5)}–{String(r.end_time).slice(0, 5)}
                        </td>
                        <td>
                          <span
                            className={`badge ${
                              r.status === "Published"
                                ? "badge-green"
                                : r.status === "Draft"
                                  ? "badge-yellow"
                                  : "badge-red"
                            }`}
                          >
                            {r.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </article>
        </section>
      </div>
    </div>
  );
}
