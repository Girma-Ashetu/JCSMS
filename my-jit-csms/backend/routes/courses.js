const router = require("express").Router();
const { pool } = require("../config/db");
const { authenticate, authorize } = require("../middleware/auth");

// GET all courses (with optional search/filter)
router.get("/", authenticate, async (req, res) => {
  try {
    const { search = "", dept = "", year = "" } = req.query;
    let sql = "SELECT * FROM courses WHERE 1=1";
    const params = [];

    if (search) {
      sql += " AND (code LIKE ? OR name LIKE ? OR dept LIKE ?)";
      const q = `%${search}%`;
      params.push(q, q, q);
    }
    if (dept) { sql += " AND dept = ?"; params.push(dept); }
    if (year) { sql += " AND year = ?"; params.push(parseInt(year)); }
    sql += " ORDER BY dept, year, code";

    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single course
router.get("/:id", authenticate, async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM courses WHERE id = ?", [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: "Course not found" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create course
router.post("/", authenticate, authorize("Scheduler", "Department"), async (req, res) => {
  try {
    const {
      code, name, dept, year = 1,
      credit_hours = 3, lecture_hours = 3, lab_hours = 0,
      semester = 1, mode = "Regular"
    } = req.body;

    if (!code || !name || !dept) {
      return res.status(400).json({ error: "code, name, and dept are required" });
    }

    const [result] = await pool.query(
      `INSERT INTO courses (code, name, dept, year, credit_hours, lecture_hours, lab_hours, semester, mode)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [code, name, dept, year, credit_hours, lecture_hours, lab_hours, semester, mode]
    );
    const [rows] = await pool.query("SELECT * FROM courses WHERE id = ?", [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") return res.status(409).json({ error: "Course code already exists" });
    res.status(500).json({ error: err.message });
  }
});

// PUT update course
router.put("/:id", authenticate, authorize("Scheduler", "Department"), async (req, res) => {
  try {
    const { code, name, dept, year, credit_hours, lecture_hours, lab_hours, semester, mode } = req.body;
    await pool.query(
      `UPDATE courses SET code=?, name=?, dept=?, year=?, credit_hours=?, lecture_hours=?, lab_hours=?, semester=?, mode=?
       WHERE id=?`,
      [code, name, dept, year, credit_hours, lecture_hours, lab_hours, semester, mode, req.params.id]
    );
    const [rows] = await pool.query("SELECT * FROM courses WHERE id = ?", [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: "Not found" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE course
router.delete("/:id", authenticate, authorize("Scheduler"), async (req, res) => {
  try {
    const [result] = await pool.query("DELETE FROM courses WHERE id = ?", [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: "Not found" });
    res.json({ message: "Deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
