require("dotenv").config();
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error("JWT_SECRET must be set in .env to a random value of at least 32 characters");
  process.exit(1);
}
const express = require("express");
const cors    = require("cors");
const path    = require("path");
const fs      = require("fs");
const { testConnection } = require("./config/db");
const { scheduleDailyBackup } = require("./scripts/backup");

const app = express();
const frontendDist = path.join(__dirname, "..", "..", "frontend", "dist");
const hasFrontendBuild = fs.existsSync(path.join(frontendDist, "index.html"));

// ── Middleware ──────────────────────────────────────────────────────────────
const extraOrigins = (process.env.CLIENT_ORIGIN || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

app.use(cors({
  origin: [
    "http://localhost:5173",
    "http://localhost:3001",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:3001",
    ...extraOrigins,
  ],
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Root route (API info when no built frontend) ────────────────────────────
if (!hasFrontendBuild) {
  app.get("/", (req, res) => {
    res.json({
      message: "🎓 JIT Class Scheduler Management System API",
      version: "1.0.0",
      status: "running",
      endpoints: {
        health: "/api/health",
        auth: "/api/auth",
        schedules: "/api/schedules",
        courses: "/api/courses",
        instructors: "/api/instructors",
        rooms: "/api/rooms",
        users: "/api/users",
        departments: "/api/departments",
      },
      frontend: "http://localhost:5173",
      documentation: "Run frontend with: cd frontend && npm run dev",
    });
  });
}

// ── Routes ──────────────────────────────────────────────────────────────────
app.use("/api/auth",        require("./routes/auth"));
app.use("/api/departments", require("./routes/departments"));
app.use("/api/instructors", require("./routes/instructors"));
app.use("/api/rooms",       require("./routes/rooms"));
app.use("/api/users",       require("./routes/users"));
app.use("/api/courses",     require("./routes/courses"));
app.use("/api/schedules",   require("./routes/schedules"));
app.use("/api/faculties",   require("./routes/faculties"));
app.use("/api/buildings",   require("./routes/buildings"));
app.use("/api/academic-years", require("./routes/academicYears"));
app.use("/api/sections",    require("./routes/sections"));
app.use("/api/announcements", require("./routes/announcements"));
app.use("/api/feedback",    require("./routes/feedback"));
app.use("/api/offerings",   require("./routes/offerings"));

// ── Health check ────────────────────────────────────────────────────────────
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ── Serve built frontend (frontend/dist) when present ───────────────────────
if (hasFrontendBuild) {
  app.use(express.static(frontendDist));
  app.get(/^\/(?!api).*/, (req, res) => {
    res.sendFile(path.join(frontendDist, "index.html"));
  });
}

// ── 404 handler ─────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found` });
});

// ── Global error handler ────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Internal server error" });
});

// ── Start ────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3001;
testConnection().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 JIT CSMS API running on http://localhost:${PORT}`);
    console.log(`   Environment: ${process.env.NODE_ENV || "development"}`);
    if (hasFrontendBuild) {
      console.log(`   UI: http://localhost:${PORT} (serving frontend/dist)`);
    }
    scheduleDailyBackup();
    console.log("   Database backup: every day at 02:00 (AES-256-GCM file)");
  });
});
