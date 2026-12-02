import { useState, useEffect } from "react";
import { feedbackApi } from "./api";

export default function Feedback({ user }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  const canSend = ["Department", "Instructor", "Student"].includes(user?.role);
  const isScheduler = user?.role === "Scheduler";

  const load = () => {
    feedbackApi.list().then(setRows).catch((e) => setError(e.message)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const send = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await feedbackApi.create({ subject, message });
      setSubject("");
      setMessage("");
      setToast("Feedback sent to scheduler");
      setTimeout(() => setToast(""), 3000);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const markRead = async (id, status) => {
    await feedbackApi.setStatus(id, status);
    load();
  };

  if (loading) return <div className="page-loading">Loading…</div>;

  return (
    <div>
      {toast && <div className="toast-success">✓ {toast}</div>}
      <div className="page-header">
        <div>
          <div className="page-title">Feedback</div>
          <div className="page-desc">Send a message to the scheduler</div>
        </div>
      </div>

      {canSend && (
        <div className="card" style={{ marginBottom: 20, padding: 24 }}>
          <h3 style={{ marginBottom: 16 }}>Send feedback</h3>
          {error && <div className="auth-error">{error}</div>}
          <form onSubmit={send}>
            <div className="form-group">
              <label className="form-label">Subject</label>
              <input className="form-control" value={subject} onChange={(e) => setSubject(e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Message</label>
              <textarea className="form-control" rows={4} value={message} onChange={(e) => setMessage(e.target.value)} required />
            </div>
            <button type="submit" className="btn btn-primary">Send to scheduler</button>
          </form>
        </div>
      )}

      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>From</th>
              <th>Subject</th>
              <th>Status</th>
              <th>Date</th>
              {isScheduler && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr><td colSpan={5} className="empty-cell">No feedback yet</td></tr>
            ) : rows.map((r) => (
              <tr key={r.id}>
                <td>{r.from_name} <span className="badge badge-gray">{r.from_role}</span></td>
                <td>
                  <strong>{r.subject}</strong>
                  <div style={{ fontSize: 12, color: "var(--jit-muted)", marginTop: 4 }}>{r.message}</div>
                </td>
                <td><span className={`badge ${r.status === "New" ? "badge-yellow" : r.status === "Resolved" ? "badge-green" : "badge-blue"}`}>{r.status}</span></td>
                <td>{new Date(r.created_at).toLocaleString()}</td>
                {isScheduler && (
                  <td>
                    {r.status === "New" && <button type="button" className="btn btn-outline btn-sm" onClick={() => markRead(r.id, "Read")}>Mark read</button>}
                    {r.status !== "Resolved" && <button type="button" className="btn btn-outline btn-sm" onClick={() => markRead(r.id, "Resolved")}>Resolve</button>}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
