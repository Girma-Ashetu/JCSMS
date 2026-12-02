import { useState } from "react";

export default function PublicLayout({ page, onNavigate, onSignIn, children }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const links = [
    { id: "home", label: "Home" },
    { id: "about", label: "About" },
    { id: "contact", label: "Contact" },
  ];

  const handleNav = (target) => {
    onNavigate(target);
    setIsMenuOpen(false);
  };

  return (
    <div className="marketing-site">
      <header className="mkt-header">
        <div className="mkt-header-inner">
          <button type="button" className="mkt-logo" onClick={() => handleNav("home")}>
            <span className="mkt-logo-icon">🎓</span>
            <span className="mkt-logo-text">
              <span className="mkt-logo-name">JIT Schedule</span>
              <span className="mkt-logo-tag">Class Management</span>
            </span>
          </button>

          <nav className="mkt-nav mkt-desktop-only" aria-label="Main">
            {links.map((l) => (
              <button
                key={l.id}
                type="button"
                className={`mkt-nav-link ${page === l.id ? "active" : ""}`}
                onClick={() => handleNav(l.id)}
              >
                {l.label}
              </button>
            ))}
          </nav>

          <div className="mkt-header-actions mkt-desktop-only">
            <button type="button" className="mkt-btn mkt-btn-ghost" onClick={onSignIn}>
              Sign in
            </button>
            <button type="button" className="mkt-btn mkt-btn-primary" onClick={() => handleNav("register")}>
              Register
            </button>
          </div>

          <button
            className="mkt-hamburger"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle menu"
          >
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="3" y1="12" x2="21" y2="12"></line>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
          </button>
        </div>

        {isMenuOpen && (
          <div className="mkt-mobile-menu">
            <nav className="mkt-mobile-nav">
              {links.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  className={`mkt-mobile-link ${page === l.id ? "active" : ""}`}
                  onClick={() => handleNav(l.id)}
                >
                  {l.label}
                </button>
              ))}
              <div className="mkt-mobile-actions">
                <button type="button" className="mkt-btn mkt-btn-ghost" onClick={() => { onSignIn(); setIsMenuOpen(false); }}>
                  Sign in
                </button>
                <button type="button" className="mkt-btn mkt-btn-primary" onClick={() => { handleNav("register"); }}>
                  Register
                </button>
              </div>
            </nav>
          </div>
        )}
      </header>

      <main className="mkt-main">{children}</main>

      <footer className="mkt-footer">
        <div className="mkt-footer-grid">
          <div className="mkt-footer-brand">
            <div className="mkt-logo mkt-logo-footer">
              <span className="mkt-logo-icon">🎓</span>
              <span className="mkt-logo-name">JIT Schedule</span>
            </div>
            <p>
              Smart class scheduling for Jimma Institute of Technology — built for
              schedulers, departments, instructors, and students.
            </p>
          </div>
          <div>
            <h4>Explore</h4>
            <ul>
              {links.map((l) => (
                <li key={l.id}>
                  <button type="button" onClick={() => onNavigate(l.id)}>{l.label}</button>
                </li>
              ))}
              <li><button type="button" onClick={onSignIn}>Sign in</button></li>
            </ul>
          </div>
          <div>
            <h4>Institution</h4>
            <ul>
              <li>Jimma Institute of Technology</li>
              <li>Kito-Furdisa Campus · Varnero & Rama</li>
              <li>
                <a href="https://ju.edu.et/jit/" target="_blank" rel="noopener noreferrer">
                  ju.edu.et/jit
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h4>Contact</h4>
            <ul>
              <li><a href="mailto:csms@jit.edu">csms@jit.edu</a></li>
              <li>+251 47 111 0000</li>
              <li><button type="button" onClick={() => onNavigate("contact")}>Send a message</button></li>
            </ul>
          </div>
        </div>
        <div className="mkt-footer-bottom">
          <span>© {new Date().getFullYear()} JIT CSMS · Software Engineering Project</span>
          <span className="mkt-footer-mono">scheduling.done.right()</span>
        </div>
      </footer>
    </div>
  );
}
