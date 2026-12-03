import { useState, useEffect } from "react";
import Login from "./Login";
import Register from "./Register";
import useIdleLogout from "./hooks/useIdleLogout";
import Faculties from "./Faculties";
import Buildings from "./Buildings";
import AcademicYears from "./AcademicYears";
import Sections from "./Sections";
import Announcements from "./Announcements";
import Feedback from "./Feedback";
import Offerings from "./Offerings";
import PublicLayout from "./PublicLayout";
import Home from "./Home";
import About from "./About";
import Contact from "./Contact";
import Dashboard from "./Dashboard";
import Schedules from "./Schedules";
import Courses from "./Courses";
import Instructors from "./Instructors";
import Rooms from "./Rooms";
import Users from "./Users";
import Departments from "./Departments";
import SearchSchedule from "./Searchschedule";
import Sidebar from "./Sidebar";
import Header from "./Header";
import { authApi } from "./api";
import "./Globals.css";
import "./Marketing.css";
import "./AuthPages.css";

export default function App() {
  const [user, setUser]             = useState(null);
  const [publicPage, setPublicPage] = useState("home");
  const [activePage, setActivePage] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [bootstrapping, setBootstrapping] = useState(true);

  // Restore session from stored token on mount
  useEffect(() => {
    const token = localStorage.getItem("jit_token");
    if (token) {
      authApi.me()
        .then(u => setUser(u))
        .catch(() => localStorage.removeItem("jit_token"))
        .finally(() => setBootstrapping(false));
    } else {
      setBootstrapping(false);
    }
  }, []);

  const handleLogin = (u) => {
    setUser(u);
    setActivePage("dashboard");
  };

  const handleLogout = (reason) => {
    localStorage.removeItem("jit_token");
    setUser(null);
    setActivePage("dashboard");
    if (reason === "idle") {
      setPublicPage("login");
    }
  };

  useIdleLogout(() => handleLogout("idle"), !!user);

  useEffect(() => {
    if (!user) window.scrollTo(0, 0);
  }, [publicPage, user]);

  if (bootstrapping) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--jit-bg)", color: "var(--jit-muted)", fontSize: 16 }}>
        Loading…
      </div>
    );
  }

  if (!user) {
    if (publicPage === "login") {
      return (
        <Login
          onLogin={handleLogin}
          onBack={() => setPublicPage("home")}
          onRegister={() => setPublicPage("register")}
        />
      );
    }

    if (publicPage === "register") {
      return (
        <Register
          onLogin={handleLogin}
          onBack={() => setPublicPage("home")}
          onLoginPage={() => setPublicPage("login")}
        />
      );
    }

    const publicContent = {
      home:    <Home onSignIn={() => setPublicPage("login")} onNavigate={setPublicPage} />,
      about:   <About onSignIn={() => setPublicPage("login")} />,
      contact: <Contact />,
    }[publicPage] || <Home onSignIn={() => setPublicPage("login")} onNavigate={setPublicPage} />;

    return (
      <PublicLayout
        page={publicPage}
        onNavigate={setPublicPage}
        onSignIn={() => setPublicPage("login")}
      >
        {publicContent}
      </PublicLayout>
    );
  }

  const renderPage = () => {
    switch (activePage) {
      case "dashboard":    return <Dashboard user={user} setActivePage={setActivePage} />;
      case "schedules":    return <Schedules user={user} />;
      case "courses":      return <Courses user={user} />;
      case "instructors":  return <Instructors user={user} />;
      case "rooms":        return <Rooms user={user} />;
      case "users":        return <Users user={user} />;
      case "departments":  return <Departments user={user} />;
      case "search":       return <SearchSchedule user={user} />;
      case "faculties":    return <Faculties user={user} />;
      case "buildings":    return <Buildings user={user} />;
      case "academic-years": return <AcademicYears user={user} />;
      case "sections":     return <Sections user={user} />;
      case "announcements": return <Announcements user={user} />;
      case "feedback":     return <Feedback user={user} />;
      case "offerings":    return <Offerings user={user} />;
      default:             return <Dashboard user={user} setActivePage={setActivePage} />;
    }
  };

  return (
    <div className="app-shell">
      <Sidebar
        user={user}
        activePage={activePage}
        setActivePage={setActivePage}
        open={sidebarOpen}
        setOpen={setSidebarOpen}
      />
      <div className={`main-area ${sidebarOpen ? "sidebar-open" : "sidebar-closed"}`}>
        <Header
          user={user}
          onLogout={() => handleLogout()}
          toggleSidebar={() => setSidebarOpen(o => !o)}
          activePage={activePage}
          setActivePage={setActivePage}
        />
        <main className="page-content">
          {renderPage()}
        </main>
      </div>
    </div>
  );
}
