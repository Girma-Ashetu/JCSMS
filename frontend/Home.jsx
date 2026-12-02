import { useEffect, useRef, useState } from "react";
import { JIT_ORG_UNITS } from "./constants/jitOrg";
import { JIT_CAMPUS } from "./constants/jitCampus";
import "./Home.css";

/* ── Data ── */
const FEATURES = [
  { icon: "⚡", title: "Conflict Detection", desc: "Room, instructor, and section clashes caught before publication — zero double-booked Varnero wings." },
  { icon: "📅", title: "Live Timetables", desc: "Draft, publish, and search schedules the way JiT registrars release them — in real time." },
  { icon: "🔐", title: "Four Roles, One Platform", desc: "Scheduler, department, instructor, and student — each sees exactly what they need." },
  { icon: "📊", title: "Registrar Dashboard", desc: "Weekly overview, status bars, and quick actions — replace spreadsheets with a single source of truth." },
];

const STATS = [
  { value: "18", label: "Programs", icon: "📚", color: "#667eea" },
  { value: "7",  label: "Academic Units", icon: "🏛️", color: "#f093fb" },
  { value: "100%", label: "Conflict Checks", icon: "✓", color: "#43e97b" },
  { value: "24/7", label: "API Access", icon: "🔌", color: "#4facfe" },
];

const ROLES = [
  { icon: "🗂️", name: "Scheduler",   desc: "Full control over courses, rooms, and published timetables.", color: "#667eea" },
  { icon: "🏛️", name: "Department",  desc: "Manage offerings and monitor department schedules.",          color: "#f093fb" },
  { icon: "👨‍🏫", name: "Instructor", desc: "View assigned classes across Varnero, Rama, and labs.",       color: "#43e97b" },
  { icon: "🎓", name: "Student",     desc: "Search and browse published schedules by program & year.",    color: "#4facfe" },
];

const BG_IMAGES = [
  "/images/kito-furdisa-campus.jpg",
  "/images/varnero-building.jpg",
  "/images/rama-building.jpg",
];

const MARQUEE_DEPTS = JIT_ORG_UNITS.flatMap((u) => u.departments);

/* ── Particle system ── */
function createParticles(count = 60) {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 3 + 1,
    speedX: (Math.random() - 0.5) * 0.15,
    speedY: (Math.random() - 0.5) * 0.15,
    opacity: Math.random() * 0.6 + 0.1,
    color: ["#667eea", "#f093fb", "#4facfe", "#43e97b", "#ffd700"][Math.floor(Math.random() * 5)],
  }));
}

/* ── Hooks ── */
function useScrollReveal() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add("hp-visible"); }),
      { threshold: 0.1, rootMargin: "0px 0px -60px 0px" }
    );
    el.querySelectorAll("[data-hp]").forEach((n) => obs.observe(n));
    return () => obs.disconnect();
  }, []);
  return ref;
}

function useMouseParallax() {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const handler = (e) => {
      setPos({
        x: (e.clientX / window.innerWidth - 0.5) * 30,
        y: (e.clientY / window.innerHeight - 0.5) * 20,
      });
    };
    window.addEventListener("mousemove", handler, { passive: true });
    return () => window.removeEventListener("mousemove", handler);
  }, []);
  return pos;
}

function useTypingEffect(words, speed = 100, pause = 2000) {
  const [display, setDisplay] = useState("");
  const [wordIdx, setWordIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = words[wordIdx];
    const timeout = setTimeout(() => {
      if (!deleting) {
        setDisplay(current.slice(0, charIdx + 1));
        if (charIdx + 1 === current.length) {
          setTimeout(() => setDeleting(true), pause);
        } else {
          setCharIdx((c) => c + 1);
        }
      } else {
        setDisplay(current.slice(0, charIdx - 1));
        if (charIdx - 1 === 0) {
          setDeleting(false);
          setWordIdx((w) => (w + 1) % words.length);
          setCharIdx(0);
        } else {
          setCharIdx((c) => c - 1);
        }
      }
    }, deleting ? speed / 2 : speed);
    return () => clearTimeout(timeout);
  }, [charIdx, deleting, wordIdx, words, speed, pause]);

  return display;
}

/* ── Main Component ── */
export default function Home({ onSignIn, onNavigate }) {
  const pageRef = useScrollReveal();
  const mouse = useMouseParallax();
  const canvasRef = useRef(null);
  const particlesRef = useRef(createParticles(70));
  const animFrameRef = useRef(null);
  const [bgIdx, setBgIdx] = useState(0);
  const [bgFade, setBgFade] = useState(true);

  const typedText = useTypingEffect(
    ["Class Scheduling", "Timetable Management", "Conflict Detection", "Academic Planning"],
    80, 2200
  );

  /* ── Canvas particle animation ── */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", resize);

    const particles = particlesRef.current;

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      particles.forEach((p) => {
        p.x += p.speedX;
        p.y += p.speedY;
        if (p.x < 0) p.x = 100;
        if (p.x > 100) p.x = 0;
        if (p.y < 0) p.y = 100;
        if (p.y > 100) p.y = 0;

        ctx.beginPath();
        ctx.arc((p.x / 100) * w, (p.y / 100) * h, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color + Math.floor(p.opacity * 255).toString(16).padStart(2, "0");
        ctx.fill();
      });

      /* draw connecting lines */
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = ((particles[i].x - particles[j].x) / 100) * w;
          const dy = ((particles[i].y - particles[j].y) / 100) * h;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo((particles[i].x / 100) * w, (particles[i].y / 100) * h);
            ctx.lineTo((particles[j].x / 100) * w, (particles[j].y / 100) * h);
            ctx.strokeStyle = `rgba(102,126,234,${0.15 * (1 - dist / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }

      animFrameRef.current = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  /* ── Background image slideshow ── */
  useEffect(() => {
    const interval = setInterval(() => {
      setBgFade(false);
      setTimeout(() => {
        setBgIdx((i) => (i + 1) % BG_IMAGES.length);
        setBgFade(true);
      }, 800);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  const marqueeItems = [...MARQUEE_DEPTS, ...MARQUEE_DEPTS];

  return (
    <div className="hp" ref={pageRef}>

      {/* ── LAYER 1: Campus photo slideshow ── */}
      <div className="hp-bg-photo" style={{ opacity: bgFade ? 1 : 0 }}>
        <img
          key={bgIdx}
          src={BG_IMAGES[bgIdx]}
          alt="JIT Campus"
          className="hp-bg-img"
        />
      </div>

      {/* ── LAYER 2: Gradient overlays ── */}
      <div className="hp-bg-overlay" />
      {/* ── LAYER 2c: Cinematic color tint ── */}
      <div className="hp-bg-tint" />
      <div
        className="hp-bg-parallax"
        style={{ transform: `translate(${mouse.x * 0.4}px, ${mouse.y * 0.4}px)` }}
      >
        <div className="hp-orb hp-orb-1" />
        <div className="hp-orb hp-orb-2" />
        <div className="hp-orb hp-orb-3" />
        <div className="hp-orb hp-orb-4" />
      </div>

      {/* ── LAYER 3: Particle canvas ── */}
      <canvas ref={canvasRef} className="hp-canvas" />

      {/* ── LAYER 4: Grid lines ── */}
      <div className="hp-grid-lines" />

      {/* ══════════════════════════════════════
          HERO
      ══════════════════════════════════════ */}
      <section className="hp-hero">
        <div
          className="hp-hero-inner"
          style={{ transform: `translate(${mouse.x * 0.15}px, ${mouse.y * 0.1}px)` }}
        >
          {/* Live badge */}
          <div className="hp-badge" data-hp>
            <span className="hp-badge-pulse" />
            <span className="hp-badge-text">🎓 {JIT_CAMPUS.institute} · Ethiopia</span>
          </div>

          {/* Headline */}
          <h1 className="hp-headline" data-hp>
            <span className="hp-headline-line1">Reimagined</span>
            <span className="hp-headline-typed">
              {typedText}
              <span className="hp-cursor">|</span>
            </span>
            <span className="hp-headline-line3">for JiT</span>
          </h1>

          {/* Sub */}
          <p className="hp-sub" data-hp>
            Plan every semester across <strong>Varnero &amp; Rama</strong> — from Software Engineering
            to Aviation. One beautiful system for the entire {JIT_CAMPUS.name}.
          </p>

          {/* CTAs */}
          <div className="hp-ctas" data-hp>
            <button className="hp-btn hp-btn-primary" onClick={() => onNavigate("register")}>
              <span className="hp-btn-shine" />
              Create an account
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </button>
            <button className="hp-btn hp-btn-glass" onClick={onSignIn}>
              Sign In to Dashboard
            </button>
          </div>

        </div>

        {/* Floating campus card */}
        <div
          className="hp-hero-card"
          data-hp
          style={{ transform: `translate(${-mouse.x * 0.2}px, ${-mouse.y * 0.15}px)` }}
        >
          <div className="hp-hero-card-inner">
            <div className="hp-hero-card-header">
              <span className="hp-hero-card-dot hp-dot-red" />
              <span className="hp-hero-card-dot hp-dot-yellow" />
              <span className="hp-hero-card-dot hp-dot-green" />
              <span className="hp-hero-card-title">Schedule · Live</span>
            </div>
            <div className="hp-schedule-preview">
              {[
                { time: "08:00", course: "SENG 3051", room: "CR6304", color: "#667eea" },
                { time: "11:00", course: "SENG 3042", room: "CR6303", color: "#f093fb" },
                { time: "14:00", course: "SENG 3060", room: "Lab L2",  color: "#43e97b" },
              ].map((s) => (
                <div key={s.time} className="hp-sched-row">
                  <span className="hp-sched-time">{s.time}</span>
                  <span className="hp-sched-bar" style={{ background: s.color }} />
                  <div>
                    <div className="hp-sched-course">{s.course}</div>
                    <div className="hp-sched-room">{s.room}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="hp-hero-card-footer">
              <span className="hp-status-dot" />
              <span>3 classes · No conflicts</span>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="hp-scroll-hint">
          <div className="hp-scroll-mouse">
            <div className="hp-scroll-wheel" />
          </div>
          <span>Scroll to explore</span>
        </div>
      </section>

      {/* ══════════════════════════════════════
          MARQUEE
      ══════════════════════════════════════ */}
      <div className="hp-marquee-wrap">
        <div className="hp-marquee-label">Departments at JiT</div>
        <div className="hp-marquee-track">
          {marqueeItems.map((d, i) => (
            <span key={i} className="hp-marquee-pill">{d}</span>
          ))}
        </div>
      </div>

      {/* ══════════════════════════════════════
          STATS
      ══════════════════════════════════════ */}
      <section className="hp-stats">
        {STATS.map((s, i) => (
          <div
            key={s.label}
            className="hp-stat"
            data-hp
            style={{ "--delay": `${i * 0.1}s`, "--accent": s.color }}
          >
            <div className="hp-stat-icon">{s.icon}</div>
            <div className="hp-stat-value">{s.value}</div>
            <div className="hp-stat-label">{s.label}</div>
            <div className="hp-stat-glow" />
          </div>
        ))}
      </section>

      {/* ══════════════════════════════════════
          FEATURES
      ══════════════════════════════════════ */}
      <section className="hp-section">
        <div className="hp-section-head" data-hp>
          <span className="hp-eyebrow">✦ Platform Features</span>
          <h2>Everything you need to run a semester</h2>
          <p>Built specifically for JiT's multi-building, multi-department scheduling reality.</p>
        </div>
        <div className="hp-features-grid">
          {FEATURES.map((f, i) => (
            <div
              key={f.title}
              className="hp-feature-card"
              data-hp
              style={{ "--delay": `${i * 0.12}s` }}
            >
              <div className="hp-feature-icon-wrap">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
              <div className="hp-feature-line" />
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════
          CAMPUS PHOTO STRIP
      ══════════════════════════════════════ */}
      <section className="hp-campus-strip" data-hp>
        <div className="hp-section-head">
          <span className="hp-eyebrow">✦ Our Campus</span>
          <h2>Kito-Furdisa Campus</h2>
          <p>Jimma Institute of Technology — dedicated engineering campus since 2011.</p>
        </div>
        <div className="hp-campus-photos">
          {BG_IMAGES.map((src, i) => (
            <div key={i} className="hp-campus-photo" data-hp style={{ "--delay": `${i * 0.15}s` }}>
              <img src={src} alt={`JIT Campus ${i + 1}`} />
              <div className="hp-campus-photo-overlay">
                <span>{["Kito-Furdisa Campus", "Varnero Building", "Rama Building"][i]}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════
          ROLES
      ══════════════════════════════════════ */}
      <section className="hp-section">
        <div className="hp-section-head" data-hp>
          <span className="hp-eyebrow">✦ Who It's For</span>
          <h2>Built for every role at JiT</h2>
          <p>Tailored views and permissions for every stakeholder in the scheduling process.</p>
        </div>
        <div className="hp-roles-grid">
          {ROLES.map((r, i) => (
            <div
              key={r.name}
              className="hp-role-card"
              data-hp
              style={{ "--delay": `${i * 0.1}s`, "--accent": r.color }}
            >
              <div className="hp-role-icon">{r.icon}</div>
              <h3>{r.name}</h3>
              <p>{r.desc}</p>
              <div className="hp-role-accent-bar" />
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════
          FINAL CTA
      ══════════════════════════════════════ */}
      <section className="hp-cta-section" data-hp>
        <div className="hp-cta-bg-img">
          <img src="/images/kito-furdisa-campus.jpg" alt="" />
        </div>
        <div className="hp-cta-overlay" />
        <div className="hp-cta-content">
          <span className="hp-eyebrow">✦ Get Started</span>
          <h2>Ready to transform scheduling at JiT?</h2>
          <p>Use JIT CSMS for published timetables across {JIT_CAMPUS.name}.</p>
          <div className="hp-ctas">
            <button className="hp-btn hp-btn-primary" onClick={() => onNavigate("register")}>
              <span className="hp-btn-shine" />
              Create an account
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </button>
            <button className="hp-btn hp-btn-glass" onClick={onSignIn}>
              Sign In
            </button>
          </div>
        </div>
      </section>

    </div>
  );
}
