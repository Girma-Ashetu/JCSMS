import { useState, useEffect, useMemo } from "react";
import { authApi, deptApi } from "./api";
import { JIT_ORG_UNITS, JIT_DEPARTMENT_NAMES } from "./constants/jitOrg";
import "./AuthPages.css";

const EMPTY = {
  name: "",
  username: "",
  email: "",
  password: "",
  confirm: "",
  role: "Student",
  phone: "",
  department: JIT_DEPARTMENT_NAMES[0] || "",
  student_id: "",
};

export default function Register({ onLogin, onBack, onLoginPage }) {
  const [form, setForm] = useState(EMPTY);
  const [deptRows, setDeptRows] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    deptApi
      .listPublic()
      .then((list) => {
        const rows = Array.isArray(list) ? list : [];
        setDeptRows(rows);
        setForm((p) => ({ ...p, department: p.department || rows[0]?.name || JIT_DEPARTMENT_NAMES[0] }));
      })
      .catch(() => {
        setDeptRows([]);
        setForm((p) => ({ ...p, department: JIT_DEPARTMENT_NAMES[0] }));
      });
  }, []);

  const deptGroups = useMemo(() => {
    if (deptRows.length) {
      const map = new Map();
      for (const d of deptRows) {
        const key = d.faculty_name || d.college || "JiT Programs";
        if (!map.has(key)) map.set(key, []);
        map.get(key).push(d.name);
      }
      return [...map.entries()].map(([label, departments]) => ({ label, departments }));
    }
    return JIT_ORG_UNITS.map((u) => ({ label: u.name, departments: u.departments }));
  }, [deptRows]);

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirm) {
      setError("Passwords do not match");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    setLoading(true);
    try {
      const data = await authApi.register({
        name: form.name,
        username: form.username,
        email: form.email,
        password: form.password,
        role: form.role,
        phone: form.phone,
        department: form.department,
        student_id: form.student_id,
      });
      localStorage.setItem("jit_token", data.token);
      onLogin(data.user);
    } catch (err) {
      setError(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-panel-brand">
        <div className="auth-brand-inner">
          <div className="auth-logo">📝</div>
          <h1>Join JIT CSMS</h1>
          <p>Students and instructors create their own accounts. The registrar adds scheduler and department-head accounts.</p>
          <ul className="auth-info-list">
            <li>Required: full name, username, email, password, and department.</li>
            <li>Phone and student or staff ID can be left empty.</li>
            <li>Classes run Monday–Saturday, 08:00–16:50, on Kito-Furdisa Campus.</li>
            <li>Registrar: csms@jit.edu.et · +251 (0) 47 111 2345</li>
          </ul>
        </div>
      </div>

      <div className="auth-panel-form">
        <div className="auth-form-wrap">
          <div className="auth-top-nav">
            {onBack && (
              <button type="button" className="auth-back-link" onClick={onBack}>
                ← Back to home
              </button>
            )}
          </div>

          <div className="auth-tabs">
            <button type="button" className="auth-tab" onClick={onLoginPage}>Sign in</button>
            <button type="button" className="auth-tab active">Register</button>
          </div>

          <h2>Create account</h2>
          <p className="auth-sub">Fill in your details to get started</p>

          {error && <div className="auth-error" role="alert">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="auth-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="register-name">Full name *</label>
                <input id="register-name" name="name" autoComplete="name" className="form-control" value={form.name} onChange={(e) => set("name", e.target.value)} required placeholder="Abebe Tadesse" />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="register-username">Username *</label>
                <input id="register-username" name="username" autoComplete="username" className="form-control" value={form.username} onChange={(e) => set("username", e.target.value)} required placeholder="abebe_t" />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="register-email">Email *</label>
              <input id="register-email" name="email" autoComplete="email" type="email" className="form-control" value={form.email} onChange={(e) => set("email", e.target.value)} required placeholder="you@jit.edu" />
            </div>

            <div className="auth-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="register-password">Password *</label>
                <input id="register-password" name="password" autoComplete="new-password" type="password" className="form-control" value={form.password} onChange={(e) => set("password", e.target.value)} required minLength={6} />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="register-confirm">Confirm password *</label>
                <input id="register-confirm" name="confirm" autoComplete="new-password" type="password" className="form-control" value={form.confirm} onChange={(e) => set("confirm", e.target.value)} required />
              </div>
            </div>

            <div className="auth-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="register-role">Role *</label>
                <select id="register-role" name="role" className="form-control" value={form.role} onChange={(e) => set("role", e.target.value)}>
                  <option value="Student">Student</option>
                  <option value="Instructor">Instructor</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="register-phone">Phone (optional)</label>
                <input id="register-phone" name="phone" autoComplete="tel" className="form-control" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+251 9xx xxx xxx" />
              </div>
            </div>

            <div className="auth-grid-2">
              <div className="form-group">
                <label className="form-label" htmlFor="register-department">Department *</label>
                <select id="register-department" name="department" className="form-control" value={form.department} onChange={(e) => set("department", e.target.value)} required>
                  {deptGroups.map((g) => (
                    <optgroup key={g.label} label={g.label}>
                      {g.departments.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="register-student_id">{form.role === "Student" ? "Student ID (optional)" : "Staff ID (optional)"}</label>
                <input id="register-student_id" name="student_id" className="form-control" value={form.student_id} onChange={(e) => set("student_id", e.target.value)} placeholder="e.g. SE/1234/15" />
              </div>
            </div>

            <button type="submit" className="auth-submit" disabled={loading}>
              {loading ? "Creating account…" : "Create account →"}
            </button>
          </form>

          <p className="auth-footer-link">
            Already have an account? <button type="button" onClick={onLoginPage}>Sign in</button>
          </p>
        </div>
      </div>
    </div>
  );
}
