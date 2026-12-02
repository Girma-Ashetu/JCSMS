import { useState, useRef, useEffect } from "react";
import { JIT_CAMPUS } from "./constants/jitCampus";
import "./Contact.css";

const CONTACT_INFO = [
  {
    icon: "📍",
    title: "Location",
    content: `${JIT_CAMPUS.name}\n${JIT_CAMPUS.city}, ${JIT_CAMPUS.university}`,
  },
  {
    icon: "📧",
    title: "Email",
    content: "csms@jit.edu.et\nsupport@jit.edu.et",
  },
  {
    icon: "📞",
    title: "Phone",
    content: "+251 (0) 47 111 2345\n+251 (0) 47 111 2346",
  },
  {
    icon: "🕐",
    title: "Hours",
    content: "Mon–Sat: 8:00 AM – 5:00 PM\nSunday: Closed",
  },
];

const FAQ_ITEMS = [
  {
    question: "How do I access the system?",
    answer: "You can access JIT CSMS through your web browser. Use your institutional credentials to log in. If you don't have an account, contact your department administrator.",
  },
  {
    question: "What if I encounter a scheduling conflict?",
    answer: "The system automatically detects conflicts. If a conflict is found, you'll receive a notification. Contact the Registrar Office for resolution.",
  },
  {
    question: "Can I export my schedule?",
    answer: "Open Search Schedule, set your filters, and use Print. Your browser can save the page as a PDF.",
  },
  {
    question: "How often is the system updated?",
    answer: "The system is updated regularly with new features and improvements. Major updates are announced via email and the announcement section.",
  },
  {
    question: "What browsers are supported?",
    answer: "JIT CSMS works best on modern browsers: Chrome, Firefox, Safari, and Edge. We recommend keeping your browser updated.",
  },
  {
    question: "How do I report a bug?",
    answer: "Use the feedback form in the system or email support@jit.edu.et with details about the issue. Our team will investigate and respond within 24 hours.",
  },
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

export default function Contact() {
  const { ref } = useScrollReveal();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [expandedFaq, setExpandedFaq] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Simulate form submission
    console.log("Form submitted:", formData);
    setSubmitted(true);
    setTimeout(() => {
      setFormData({ name: "", email: "", subject: "", message: "" });
      setSubmitted(false);
    }, 3000);
  };

  return (
    <div className="contact-page" ref={ref}>
      {/* Background Animation */}
      <div className="contact-bg-container">
        <div className="contact-bg-orb contact-bg-orb-1" />
        <div className="contact-bg-orb contact-bg-orb-2" />
        <div className="contact-bg-orb contact-bg-orb-3" />
      </div>

      {/* Content */}
      <div className="contact-content">
        {/* Hero Section */}
        <section className="contact-hero">
          <div className="contact-hero-content" data-reveal>
            <h1 className="contact-title">Get in Touch</h1>
            <p className="contact-subtitle">
              Have questions? We'd love to hear from you. Send us a message and we'll respond as soon as possible.
            </p>
          </div>
        </section>

        {/* Contact Info Cards */}
        <section className="contact-info-section">
          <div className="contact-info-grid">
            {CONTACT_INFO.map((info, i) => (
              <div
                key={info.title}
                className="contact-info-card"
                data-reveal
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div className="contact-info-icon">{info.icon}</div>
                <h3>{info.title}</h3>
                <p>{info.content}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Contact Form & Map */}
        <section className="contact-form-section">
          <div className="contact-form-container">
            <div className="contact-form-wrapper" data-reveal>
              <h2>Send us a Message</h2>
              <form onSubmit={handleSubmit} className="contact-form">
                <div className="contact-form-group">
                  <label htmlFor="name">Full Name</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Your name"
                    required
                  />
                </div>

                <div className="contact-form-group">
                  <label htmlFor="email">Email Address</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="your@email.com"
                    required
                  />
                </div>

                <div className="contact-form-group">
                  <label htmlFor="subject">Subject</label>
                  <input
                    type="text"
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleChange}
                    placeholder="What is this about?"
                    required
                  />
                </div>

                <div className="contact-form-group">
                  <label htmlFor="message">Message</label>
                  <textarea
                    id="message"
                    name="message"
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Your message here..."
                    rows="6"
                    required
                  />
                </div>

                <button type="submit" className="contact-form-btn">
                  {submitted ? "✓ Message Sent!" : "Send Message →"}
                </button>
              </form>
            </div>

            <div className="contact-form-side" data-reveal>
              <div className="contact-form-card">
                <h3>Quick Response</h3>
                <p>We typically respond to inquiries within 24 hours during business days.</p>
              </div>
              <div className="contact-form-card">
                <h3>Support Channels</h3>
                <p>For urgent issues, use the in-app feedback form or call our support line.</p>
              </div>
              <div className="contact-form-card">
                <h3>Office Location</h3>
                <p>Visit us at the Registrar Office, Varnero Building, Wing 1, Room 105.</p>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="contact-faq-section">
          <div className="contact-section-header" data-reveal>
            <h2>Frequently Asked Questions</h2>
            <p>Find answers to common questions about JIT CSMS</p>
          </div>

          <div className="contact-faq-grid">
            {FAQ_ITEMS.map((item, i) => (
              <div
                key={i}
                className="contact-faq-item"
                data-reveal
                style={{ animationDelay: `${(i % 3) * 0.1}s` }}
              >
                <button
                  className="contact-faq-question"
                  onClick={() => setExpandedFaq(expandedFaq === i ? null : i)}
                >
                  <span>{item.question}</span>
                  <span className="contact-faq-icon">{expandedFaq === i ? "−" : "+"}</span>
                </button>
                {expandedFaq === i && (
                  <div className="contact-faq-answer">
                    <p>{item.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* CTA Section */}
        <section className="contact-cta" data-reveal>
          <h2>Still Have Questions?</h2>
          <p>Our support team is here to help you succeed with JIT CSMS</p>
          <button className="contact-cta-btn">Contact Support →</button>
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
