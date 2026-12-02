const router = require("express").Router();
const { pool } = require("../config/db");
const { authenticate, authorize } = require("../middleware/auth");

router.get("/", authenticate, async (req, res) => {
  try {
    const { dept, status } = req.query;
    let sql = "SELECT * FROM course_offerings WHERE 1=1";
    const params = [];
    if (dept) { sql += " AND dept = ?"; params.push(dept); }
    if (status) { sql += " AND status = ?"; params.push(status); }
    if (req.user.role === "Department") {
      sql += " AND submitted_by = ?";
      params.push(req.user.id);
    }
    sql += " ORDER BY created_at DESC";
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/", authenticate, authorize("Department", "Scheduler"), async (req, res) => {
  try {
    const {
      course_id, course_code, course_name, dept, study_year, semester,
      academic_year, instructor_id, instructor_name,
      lecture_hours, lab_hours, credit_hours, mode, notes,
    } = req.body;
    if (!course_code || !course_name || !dept) {
      return res.status(400).json({ error: "course_code, course_name, dept required" });
    }
    const [r] = await pool.query(
      `INSERT INTO course_offerings
        (course_id, course_code, course_name, dept, study_year, semester, academic_year,
         instructor_id, instructor_name, lecture_hours, lab_hours, credit_hours, mode, notes, submitted_by)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        course_id || null, course_code, course_name, dept, study_year || 1, semester || 1,
        academic_year || "2025-2026", instructor_id || null, instructor_name || "",
        lecture_hours ?? 3, lab_hours ?? 0, credit_hours ?? 3, mode || "Regular", notes || "",
        req.user.id,
      ]
    );
    const [rows] = await pool.query("SELECT * FROM course_offerings WHERE id = ?", [r.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch("/:id/status", authenticate, authorize("Scheduler"), async (req, res) => {
  try {
    const { status } = req.body;
    if (!["Approved", "Rejected", "Pending"].includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }
    await pool.query("UPDATE course_offerings SET status = ? WHERE id = ?", [status, req.params.id]);
    const [rows] = await pool.query("SELECT * FROM course_offerings WHERE id = ?", [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: "Not found" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete("/:id", authenticate, authorize("Scheduler", "Department"), async (req, res) => {
  try {
    let sql = "DELETE FROM course_offerings WHERE id = ?";
    const params = [req.params.id];
    if (req.user.role === "Department") {
      sql += " AND submitted_by = ?";
      params.push(req.user.id);
    }
    const [r] = await pool.query(sql, params);
    if (!r.affectedRows) return res.status(404).json({ error: "Not found" });
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
