const NAV_ITEMS = [
  { id: "dashboard",     label: "Dashboard",          icon: "📊", section: "Overview" },
  { id: "announcements", label: "Announcements",      icon: "📢", section: "Overview" },
  { id: "schedules",     label: "Schedules",          icon: "📅", section: "Scheduling", roles: ["Scheduler", "Department", "Instructor"] },
  { id: "search",        label: "Search Schedule",    icon: "🔍", section: "Scheduling" },
  { id: "offerings",     label: "Course Offerings",   icon: "📋", section: "Scheduling", roles: ["Department", "Scheduler"] },
  { id: "courses",       label: "Courses",            icon: "📚", section: "Data Setup", roles: ["Scheduler", "Department"] },
  { id: "instructors",   label: "Instructors",        icon: "👨‍🏫", section: "Data Setup", roles: ["Scheduler", "Department"] },
  { id: "faculties",     label: "Faculties",          icon: "🏫", section: "Data Setup", roles: ["Scheduler"] },
  { id: "departments",   label: "Departments",        icon: "🏢", section: "Data Setup", roles: ["Scheduler"] },
  { id: "sections",      label: "Year & Section",     icon: "👥", section: "Data Setup", roles: ["Scheduler"] },
  { id: "buildings",     label: "Buildings",          icon: "🏬", section: "Facilities", roles: ["Scheduler"] },
  { id: "rooms",         label: "Rooms",              icon: "🏛️", section: "Facilities", roles: ["Scheduler", "Instructor"] },
  { id: "academic-years",label: "Academic Years",     icon: "📆", section: "Facilities", roles: ["Scheduler"] },
  { id: "feedback",      label: "Feedback",           icon: "💬", section: "Communication" },
  { id: "users",         label: "User Accounts",        icon: "👤", section: "Admin", roles: ["Scheduler"] },
];

export default function Sidebar({ user, activePage, setActivePage, open }) {
  const sections = [...new Set(NAV_ITEMS.map((i) => i.section))];
  const initials = user?.name?.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase() || "U";

  return (
    <nav className={`sidebar ${open ? "" : "closed"}`}>
      <div className="sidebar-brand">
        <div className="brand-logo">🎓</div>
        <div className="brand-text">
          <div className="brand-name">JIT Schedule</div>
          <div className="brand-sub">Management System</div>
        </div>
      </div>

      <div className="sidebar-nav">
        {sections.map((section) => {
          const items = NAV_ITEMS.filter(
            (i) => i.section === section && (!i.roles || i.roles.includes(user?.role))
          );
          if (!items.length) return null;
          return (
            <div key={section}>
              <div className="nav-section-label">{section}</div>
              {items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-item ${activePage === item.id ? "active" : ""}`}
                  onClick={() => setActivePage(item.id)}
                >
                  <span className="nav-icon">{item.icon}</span>
                  {item.label}
                </button>
              ))}
            </div>
          );
        })}
      </div>

      <div className="sidebar-footer">
        <div className="user-chip">
          <div className="user-avatar">{initials}</div>
          <div className="user-info">
            <div className="user-name">{user?.name || "User"}</div>
            <div className="user-role">{user?.role}</div>
          </div>
        </div>
      </div>
    </nav>
  );
}
