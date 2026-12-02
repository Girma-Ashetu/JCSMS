const router = require("express").Router();
const { pool } = require("../config/db");
const { authenticate, authorize } = require("../middleware/auth");

const CLASS_DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function padSection(value) {
  const text = String(value ?? "").trim();
  return /^\d+$/.test(text) ? text.padStart(2, "0") : text;
}

function hhmm(value) {
  return String(value ?? "").slice(0, 5);
}

/** JiT timetable rules: Mon–Sat, year 1–5, semester I/II, end after start. */
function validateSchedule(f) {
  const errors = [];
  if (!f.dept || !f.year || !f.section || !f.course_code || !f.course_name || !f.instructor_name || !f.room_name || !f.day || !f.start_time || !f.end_time) {
    errors.push("Department, year, section, course, instructor, room, day, and times are required");
  }
  if (f.day && !CLASS_DAYS.includes(f.day)) {
    errors.push("Day must be Monday through Saturday");
  }
  const year = Number(f.year);
  if (f.year && (!Number.isInteger(year) || year < 1 || year > 5)) {
    errors.push("Study year must be between 1 and 5");
  }
  if (f.semester && !["1", "2"].includes(String(f.semester))) {
    errors.push("Semester must be 1 (Semester I) or 2 (Semester II)");
  }
  if (f.start_time && f.end_time && hhmm(f.start_time) >= hhmm(f.end_time)) {
    errors.push("End time must be after start time");
  }
  return errors;
}

// ── Conflict detection helper ──────────────────────────────────────────────
async function detectConflicts(f, excludeId = null) {
  const conflicts = [];
  const section = padSection(f.section);
  let sql = `SELECT * FROM schedules
             WHERE day = ? AND semester = ? AND academic_year = ?
             AND start_time < ? AND end_time > ?`;
  const params = [f.day, String(f.semester), f.academic_year, f.end_time, f.start_time];
  if (excludeId) { sql += " AND id != ?"; params.push(excludeId); }

  const [rows] = await pool.query(sql, params);

  for (const s of rows) {
    const sameRoom = (f.room_id && s.room_id && s.room_id === parseInt(f.room_id, 10))
      || (f.room_name && s.room_name === f.room_name);
    const sameInstructor = (f.instructor_id && s.instructor_id && s.instructor_id === parseInt(f.instructor_id, 10))
      || (f.instructor_name && s.instructor_name === f.instructor_name);
    const sameCohort = s.dept === f.dept
      && String(s.year) === String(f.year)
      && padSection(s.section) === section;

    if (sameRoom) {
      conflicts.push(`Room ${s.room_name} is already reserved on ${f.day} ${hhmm(s.start_time)}–${hhmm(s.end_time)} (${s.course_code})`);
    }
    if (sameInstructor) {
      conflicts.push(`${s.instructor_name} is teaching another class on ${f.day} ${hhmm(s.start_time)}–${hhmm(s.end_time)} (${s.course_code})`);
    }
    if (sameCohort) {
      conflicts.push(`${f.dept} Year ${f.year} Sec ${section} already has a class at this time (${s.course_code})`);
    }
  }
  return conflicts;
}

async function roomBlocked(roomId) {
  if (!roomId) return null;
  const [rows] = await pool.query("SELECT name, status FROM rooms WHERE id = ?", [roomId]);
  if (!rows[0]) return "Selected room does not exist";
  if (rows[0].status === "Under Maintenance") return `Room ${rows[0].name} is under maintenance`;
  return null;
}

// GET all schedules (with filters)
router.get("/", authenticate, async (req, res) => {
  try {
    const { search = "", dept = "", year = "", status = "", semester = "", academic_year = "" } = req.query;
    let sql = "SELECT * FROM schedules WHERE 1=1";
    const params = [];

    if (search) {
      sql += " AND (course_code LIKE ? OR course_name LIKE ? OR instructor_name LIKE ? OR room_name LIKE ? OR dept LIKE ?)";
      const q = `%${search}%`;
      params.push(q, q, q, q, q);
    }
    if (dept)          { sql += " AND dept = ?";          params.push(dept); }
    if (year)          { sql += " AND year = ?";          params.push(year); }
    if (status)        { sql += " AND status = ?";        params.push(status); }
    if (semester)      { sql += " AND semester = ?";      params.push(semester); }
    if (academic_year) { sql += " AND academic_year = ?"; params.push(academic_year); }

    // Unpublished rows stay with the scheduler and department head.
    if (req.user.role === "Student") {
      sql += " AND status = 'Published'";
    } else if (req.user.role === "Instructor") {
      sql += " AND (status = 'Published' OR instructor_name = ?)";
      params.push(req.user.name);
    }

    sql += " ORDER BY dept, year, section, day, start_time";
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET dashboard stats (must be before /:id)
router.get("/stats/summary", authenticate, async (req, res) => {
  try {
    const [[schedStats]] = await pool.query(
      `SELECT
        COUNT(*) AS total,
        SUM(status='Published') AS published,
        SUM(status='Draft') AS draft,
        SUM(status='Conflicted') AS conflicted
       FROM schedules`
    );
    const [[courseCount]]     = await pool.query("SELECT COUNT(*) AS total FROM courses");
    const [[instructorCount]] = await pool.query("SELECT COUNT(*) AS total, SUM(status='On Leave') AS on_leave FROM instructors");
    const [[roomCount]]       = await pool.query("SELECT COUNT(*) AS total, SUM(status='Under Maintenance') AS maintenance FROM rooms");

    const schedules = req.user.role === "Scheduler" || req.user.role === "Department"
      ? schedStats
      : { total: schedStats.published, published: schedStats.published, draft: 0, conflicted: 0 };

    res.json({
      schedules,
      courses:     courseCount,
      instructors: instructorCount,
      rooms:       roomCount,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single schedule
router.get("/:id", authenticate, async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM schedules WHERE id = ?", [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: "Schedule not found" });
    const row = rows[0];
    if (req.user.role === "Student" && row.status !== "Published") {
      return res.status(403).json({ error: "This schedule is not published" });
    }
    if (req.user.role === "Instructor" && row.status !== "Published" && row.instructor_name !== req.user.name) {
      return res.status(403).json({ error: "This schedule is not published" });
    }
    res.json(row);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create schedule (with conflict detection)
router.post("/", authenticate, authorize("Scheduler"), async (req, res) => {
  try {
    const {
      dept, year, section,
      course_id, course_code, course_name,
      instructor_id, instructor_name,
      room_id, room_name,
      day, start_time, end_time,
      semester = "1", academic_year = "2025-2026",
      status = "Draft"
    } = req.body;

    const problems = validateSchedule(req.body);
    if (problems.length) return res.status(400).json({ error: problems[0], conflicts: problems });

    const blocked = await roomBlocked(room_id);
    if (blocked) return res.status(400).json({ error: blocked });

    const payload = { ...req.body, section: padSection(section), year: String(year), semester: String(semester) };
    const conflicts = await detectConflicts(payload);
    if (conflicts.length > 0) {
      return res.status(409).json({ error: "Scheduling conflict detected", conflicts });
    }

    const [result] = await pool.query(
      `INSERT INTO schedules
        (dept, year, section, course_id, course_code, course_name,
         instructor_id, instructor_name, room_id, room_name,
         day, start_time, end_time, semester, academic_year, status, created_by)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [dept, String(year), padSection(section), course_id || null, course_code, course_name,
       instructor_id || null, instructor_name, room_id || null, room_name,
       day, start_time, end_time, semester, academic_year, status, req.user.id]
    );
    const [rows] = await pool.query("SELECT * FROM schedules WHERE id = ?", [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") return res.status(409).json({ error: "Duplicate schedule entry" });
    res.status(500).json({ error: err.message });
  }
});

// PUT update schedule
router.put("/:id", authenticate, authorize("Scheduler"), async (req, res) => {
  try {
    const {
      dept, year, section,
      course_id, course_code, course_name,
      instructor_id, instructor_name,
      room_id, room_name,
      day, start_time, end_time,
      semester, academic_year, status
    } = req.body;

    const problems = validateSchedule(req.body);
    if (problems.length) return res.status(400).json({ error: problems[0], conflicts: problems });

    const blocked = await roomBlocked(room_id);
    if (blocked) return res.status(400).json({ error: blocked });

    const payload = { ...req.body, section: padSection(section), year: String(year), semester: String(semester) };
    const conflicts = await detectConflicts(payload, parseInt(req.params.id, 10));
    if (conflicts.length > 0) {
      return res.status(409).json({ error: "Scheduling conflict detected", conflicts });
    }

    await pool.query(
      `UPDATE schedules SET
        dept=?, year=?, section=?,
        course_id=?, course_code=?, course_name=?,
        instructor_id=?, instructor_name=?,
        room_id=?, room_name=?,
        day=?, start_time=?, end_time=?,
        semester=?, academic_year=?, status=?
       WHERE id=?`,
      [dept, String(year), padSection(section),
       course_id || null, course_code, course_name,
       instructor_id || null, instructor_name,
       room_id || null, room_name,
       day, start_time, end_time,
       semester, academic_year, status,
       req.params.id]
    );
    const [rows] = await pool.query("SELECT * FROM schedules WHERE id = ?", [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: "Not found" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE schedule
router.delete("/:id", authenticate, authorize("Scheduler"), async (req, res) => {
  try {
    const [result] = await pool.query("DELETE FROM schedules WHERE id = ?", [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: "Not found" });
    res.json({ message: "Deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
