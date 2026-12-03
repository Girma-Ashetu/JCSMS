import { useState } from "react";
import { authApi } from "./api";
import "./AuthPages.css";

export default function Login({ onLogin, onBack, onRegister }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await authApi.login({ username, password });
      localStorage.setItem("jit_token", data.token);
      onLogin(data.user);
    } catch (err) {
      setError(err.message || "Invalid username or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-panel-brand">
        <div className="auth-brand-inner">
          <div className="auth-logo">🎓</div>
          <h1>JIT Class Schedule</h1>
          <p>Jimma Institute of Technology class schedules for staff and students.</p>
        </div>
      </div>

      <div className="auth-panel-form">
        <div className="auth-form-wrap">
          <div className="auth-top-nav">
            {onBack && (
              <button type="button" className="auth-back-link" onClick={onBack}>← Back to home</button>
            )}
          </div>

          <div className="auth-tabs">
            <span className="auth-tab active" aria-current="page">Sign in</span>
            <button type="button" className="auth-tab" onClick={onRegister}>Register</button>
          </div>

          <h2>Welcome back</h2>
          <p className="auth-sub">Enter your credentials to access JIT CSMS</p>

          {error && <div className="auth-error" role="alert">{error}</div>}

          <form onSubmit={handleSubmit} aria-busy={loading}>
            <div className="form-group">
              <label className="form-label" htmlFor="login-username">Username</label>
              <input id="login-username" name="username" className="form-control" value={username} onChange={(e) => setUsername(e.target.value)} required autoComplete="username" autoCapitalize="none" spellCheck={false} />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="login-password">Password</label>
              <div className="auth-password-field">
                <input id="login-password" name="password" type={showPassword ? "text" : "password"} className="form-control" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
                <button type="button" aria-controls="login-password" onClick={() => setShowPassword((visible) => !visible)}>
                  {showPassword ? "Hide password" : "Show password"}
                </button>
              </div>
            </div>
            <button type="submit" className="auth-submit" disabled={loading}>
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <p className="auth-footer-link">
            New here? <button type="button" onClick={onRegister}>Create an account</button>
          </p>
        </div>
      </div>
    </div>
  );
}
