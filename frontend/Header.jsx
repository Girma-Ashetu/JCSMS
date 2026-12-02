import { useState, useEffect } from "react";
import { announcementApi, authApi } from "./api";

const PAGE_META = {
  dashboard:      { title: "Dashboard",          sub: "Overview of scheduling activity" },
  announcements:  { title: "Announcements",      sub: "System-wide notices" },
  schedules:      { title: "Class Schedules",    sub: "Manage and view all class schedules" },
  search:         { title: "Search Schedule",    sub: "Find schedules by multiple criteria" },
  offerings:      { title: "Course Offerings",   sub: "Department course submissions" },
  courses:        { title: "Courses",            sub: "Manage offered courses" },
  instructors:    { title: "Instructors",        sub: "Manage instructor information" },
  faculties:      { title: "Faculties",          sub: "College / faculty setup" },
  departments:    { title: "JiT Departments",    sub: "Faculties, schools & programs" },
  sections:       { title: "Year & Section",     sub: "Student cohort setup" },
  buildings:      { title: "Buildings",          sub: "Campus buildings" },
  rooms:          { title: "Rooms",              sub: "Classrooms and labs" },
  "academic-years": { title: "Academic Years",   sub: "Academic calendar years" },
  feedback:       { title: "Feedback",           sub: "Communication with scheduler" },
  users:          { title: "User Accounts",      sub: "Manage system user access" },
};

export default function Header({ user, onLogout, toggleSidebar, activePage, setActivePage }) {
  const meta = PAGE_META[activePage] || { title: "JIT Scheduler", sub: "" };
  const now = new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
  const [annCount, setAnnCount] = useState(0);
  const [showAnn, setShowAnn] = useState(false);
  const [announcements, setAnnouncements] = useState([]);
  const [accountOpen, setAccountOpen] = useState(false);
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwMsg, setPwMsg] = useState("");
  const [pwError, setPwError] = useState("");
  const [pwSaving, setPwSaving] = useState(false);

  useEffect(() => {
    announcementApi.list()
      .then((list) => {
        setAnnouncements(list.slice(0, 5));
        setAnnCount(list.length);
      })
      .catch(() => {});
  }, []);

  return (
    <header className="header">
      <button type="button" className="header-toggle" onClick={toggleSidebar} title="Toggle sidebar">☰</button>
      <div className="header-breadcrumb">
        <div className="header-page-title">{meta.title}</div>
        <div className="header-page-sub">{meta.sub} · {now}</div>
      </div>
      <div className="header-actions">
        <div style={{ position: "relative" }}>
          <button type="button" className="btn-icon" title="Announcements" onClick={() => setShowAnn(!showAnn)}>
            🔔
            {annCount > 0 && <span className="notif-dot" />}
          </button>
          {showAnn && (
            <div className="ann-dropdown">
              <div className="ann-dropdown-head">Announcements</div>
              {announcements.length === 0 ? (
                <p className="ann-empty">No announcements</p>
              ) : announcements.map((a) => (
                <div key={a.id} className="ann-item">
                  <strong>{a.title}</strong>
                  <p>{a.body?.slice(0, 80)}…</p>
                </div>
              ))}
              <button type="button" className="ann-view-all" onClick={() => { setShowAnn(false); setActivePage?.("announcements"); }}>
                View all
              </button>
            </div>
          )}
        </div>
        <button type="button" className="btn-icon" title="Account" onClick={() => { setAccountOpen(true); setPwMsg(""); setPwError(""); }}>
          {user?.name?.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase() || "ME"}
        </button>
        <button type="button" className="logout-btn" onClick={onLogout}>Sign out</button>
      </div>
      {accountOpen && (
        <div className="modal-overlay" onClick={() => setAccountOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 440 }}>
            <div className="modal-header">
              <div className="modal-title">Your account</div>
              <button type="button" className="modal-close" onClick={() => setAccountOpen(false)}>×</button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setPwError("");
                setPwMsg("");
                if (pw.next !== pw.confirm) {
                  setPwError("New passwords do not match");
                  return;
                }
                setPwSaving(true);
                try {
                  await authApi.changePassword({ currentPassword: pw.current, newPassword: pw.next });
                  setPw({ current: "", next: "", confirm: "" });
                  setPwMsg("Password updated. Use it the next time you sign in.");
                } catch (err) {
                  setPwError(err.message || "Could not update password");
                } finally {
                  setPwSaving(false);
                }
              }}
            >
              <div className="modal-body">
                <p style={{ marginTop: 0, color: "var(--jit-muted)" }}>
                  {user?.name} · {user?.role}{user?.email ? ` · ${user.email}` : ""}
                </p>
                {pwError && <div className="alert alert-error" style={{ marginBottom: 12 }}>{pwError}</div>}
                {pwMsg && <div className="alert alert-info" style={{ marginBottom: 12 }}>{pwMsg}</div>}
                <div className="form-group">
                  <label className="form-label">Current password</label>
                  <input type="password" className="form-control" value={pw.current} onChange={(e) => setPw((p) => ({ ...p, current: e.target.value }))} required autoComplete="current-password" />
                </div>
                <div className="form-group">
                  <label className="form-label">New password</label>
                  <input type="password" className="form-control" value={pw.next} onChange={(e) => setPw((p) => ({ ...p, next: e.target.value }))} required minLength={6} autoComplete="new-password" />
                </div>
                <div className="form-group">
                  <label className="form-label">Confirm new password</label>
                  <input type="password" className="form-control" value={pw.confirm} onChange={(e) => setPw((p) => ({ ...p, confirm: e.target.value }))} required minLength={6} autoComplete="new-password" />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setAccountOpen(false)}>Close</button>
                <button type="submit" className="btn btn-primary" disabled={pwSaving}>{pwSaving ? "Saving…" : "Update password"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </header>
  );
}
