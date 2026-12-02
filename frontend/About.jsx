import { useEffect, useRef, useState } from "react";
import { JIT_CAMPUS, JIT_BUILDINGS } from "./constants/jitCampus";
import { JIT_ORG_UNITS } from "./constants/jitOrg";
import "./About.css";

const ABOUT_SECTIONS = [
  {
    icon: "🎓",
    title: "Our Mission",
    content: "Empower Jimma Institute of Technology with intelligent class scheduling that eliminates conflicts, saves time, and enables better academic planning.",
  },
  {
    icon: "🚀",
    title: "Our Vision",
    content: "Be the leading scheduling platform for engineering institutions across Africa, trusted by thousands of students, instructors, and administrators.",
  },
  {
    icon: "💡",
    title: "Our Values",
    content: "Simplicity, reliability, and user-centric design. We believe technology should serve people, not the other way around.",
  },
];

const TEAM_MEMBERS = [
  { name: "Registrar Office", role: "System Oversight", icon: "📋" },
  { name: "IT Department", role: "Technical Support", icon: "💻" },
  { name: "Faculty Heads", role: "Academic Guidance", icon: "🏛️" },
  { name: "Student Representatives", role: "User Feedback", icon: "🎓" },
];

const TIMELINE = [
  { year: "2024", event: "Project Initiated", desc: "JIT CSMS development begins" },
  { year: "2025", event: "Beta Launch", desc: "First semester scheduling goes live" },
  { year: "2026", event: "Full Deployment", desc: "System adopted across all departments" },
  { year: "2027", event: "Expansion", desc: "Integration with other institutions" },
];

function useScrollReveal() {
  const ref = useRef(null);
  const [visibleItems, setVisibleItems] = useState(new Set());

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = Array.from(el.querySelectorAll("[data-reveal]")).indexOf(entry.target);
            setVisibleItems((prev) => new Set([...prev, index]));
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -50px 0px" }
    );

    el.querySelectorAll("[data-reveal]").forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return { ref, visibleItems };
}

export default function About() {
  const { ref } = useScrollReveal();

  return (
    <div className="about-page" ref={ref}>
      {/* Background Animation */}
      <div className="about-bg-container">
        <div className="about-bg-orb about-bg-orb-1" />
        <div className="about-bg-orb about-bg-orb-2" />
        <div className="about-bg-orb about-bg-orb-3" />
      </div>

      {/* Content */}
      <div className="about-content">
        {/* Hero Section */}
        <section className="about-hero">
          <div className="about-hero-content" data-reveal>
            <h1 className="about-title">About JIT CSMS</h1>
            <p className="about-subtitle">
              Transforming class scheduling at {JIT_CAMPUS.name}
            </p>
          </div>
        </section>

        {/* Mission, Vision, Values */}
        <section className="about-mvv-section">
          <div className="about-mvv-grid">
            {ABOUT_SECTIONS.map((section, i) => (
              <div
                key={section.title}
                className="about-mvv-card"
                data-reveal
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div className="about-mvv-icon">{section.icon}</div>
                <h3>{section.title}</h3>
                <p>{section.content}</p>
              </div>
            ))}
          </div>
        </section>

        {/* About JIT */}
        <section className="about-jit-section">
          <div className="about-jit-content">
            <div className="about-jit-text" data-reveal>
              <h2>About Jimma Institute of Technology</h2>
              <p>
                Jimma Institute of Technology (JiT) is a leading engineering and technology institution
                established in 1997 and dedicated to the Kito-Furdisa campus since 2011. With seven academic
                units spanning computing, civil engineering, electrical engineering, materials science, chemical
                engineering, biomedical engineering, and aviation science, JiT serves thousands of students
                across multiple programs and study modes.
              </p>
              <p>
                The institute operates across two main buildings — Varnero and Rama — each with eight wings
                housing classrooms, laboratories, and faculty offices. Managing schedules across this complex
                infrastructure requires precision, coordination, and intelligent conflict detection.
              </p>
            </div>
            <div className="about-jit-stats" data-reveal>
              <div className="about-stat">
                <div className="about-stat-value">7</div>
                <div className="about-stat-label">Academic Units</div>
              </div>
              <div className="about-stat">
                <div className="about-stat-value">18+</div>
                <div className="about-stat-label">Programs</div>
              </div>
              <div className="about-stat">
                <div className="about-stat-value">2</div>
                <div className="about-stat-label">Main Buildings</div>
              </div>
              <div className="about-stat">
                <div className="about-stat-value">100%</div>
                <div className="about-stat-label">Conflict Detection</div>
              </div>
            </div>
          </div>
        </section>

        {/* Team Section */}
        <section className="about-team-section">
          <div className="about-section-header" data-reveal>
            <h2>Our Team</h2>
            <p>Collaborative effort across JIT departments</p>
          </div>
          <div className="about-team-grid">
            {TEAM_MEMBERS.map((member, i) => (
              <div
                key={member.name}
                className="about-team-card"
                data-reveal
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div className="about-team-icon">{member.icon}</div>
                <h3>{member.name}</h3>
                <p>{member.role}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Timeline Section */}
        <section className="about-timeline-section">
          <div className="about-section-header" data-reveal>
            <h2>Our Journey</h2>
            <p>From concept to production</p>
          </div>
          <div className="about-timeline">
            {TIMELINE.map((item, i) => (
              <div
                key={item.year}
                className="about-timeline-item"
                data-reveal
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div className="about-timeline-marker" />
                <div className="about-timeline-content">
                  <div className="about-timeline-year">{item.year}</div>
                  <h3>{item.event}</h3>
                  <p>{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Technology Section */}
        <section className="about-tech-section" data-reveal>
          <h2>Built with Modern Technology</h2>
          <div className="about-tech-grid">
            <div className="about-tech-card">
              <div className="about-tech-icon">⚛️</div>
              <h3>React</h3>
              <p>Modern UI framework for responsive interfaces</p>
            </div>
            <div className="about-tech-card">
              <div className="about-tech-icon">🟢</div>
              <h3>Node.js</h3>
              <p>Scalable backend for reliable API services</p>
            </div>
            <div className="about-tech-card">
              <div className="about-tech-icon">🗄️</div>
              <h3>PostgreSQL</h3>
              <p>Robust database for data integrity</p>
            </div>
            <div className="about-tech-card">
              <div className="about-tech-icon">🔒</div>
              <h3>Security First</h3>
              <p>JWT authentication and role-based access control</p>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="about-cta" data-reveal>
          <h2>Ready to Experience Better Scheduling?</h2>
          <p>Join us in transforming academic planning at JIT</p>
          <button className="about-cta-btn">Get Started Today →</button>
        </section>
      </div>

      {/* Inline Styles */}
      <style>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideInLeft {
          from {
            opacity: 0;
            transform: translateX(-30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes slideInRight {
          from {
            opacity: 0;
            transform: translateX(30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes scaleIn {
          from {
            opacity: 0;
            transform: scale(0.95);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes float {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-20px);
          }
        }

        [data-reveal] {
          animation: fadeInUp 0.8s ease-out forwards;
          opacity: 0;
        }
      `}</style>
    </div>
  );
}
