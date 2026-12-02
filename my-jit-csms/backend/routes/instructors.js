const router = require("express").Router();
const { pool } = require("../config/db");
const { authenticate, authorize } = require("../middleware/auth");

// GET all instructors (with optional search/filter)
router.get("/", authenticate, async (req, res) => {
  try {
    const { search = "", dept = "", status = "" } = req.query;
    let sql = "SELECT * FROM instructors WHERE 1=1";
    const params = [];

    if (search) {
      sql += " AND (name LIKE ? OR email LIKE ? OR `rank` LIKE ?)";
      const q = `%${search}%`;
      params.push(q, q, q);
    }
    if (dept) {
      sql += " AND dept = ?";
      params.push(dept);
    }
    if (status) {
      sql += " AND status = ?";
      params.push(status);
    }
    sql += " ORDER BY name";

    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single instructor
router.get("/:id", authenticate, async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM instructors WHERE id = ?", [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: "Instructor not found" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create instructor
router.post("/", authenticate, authorize("Scheduler", "Department"), async (req, res) => {
  try {
    const { name, dept, email, rank = "Lecturer", phone = "", status = "Active" } = req.body;
    if (!name || !dept || !email) {
      return res.status(400).json({ error: "name, dept, and email are required" });
    }
    const [result] = await pool.query(
      "INSERT INTO instructors (name, dept, email, `rank`, phone, status) VALUES (?, ?, ?, ?, ?, ?)",
      [name, dept, email, rank, phone, status]
    );
    const [rows] = await pool.query("SELECT * FROM instructors WHERE id = ?", [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") return res.status(409).json({ error: "Email already exists" });
    res.status(500).json({ error: err.message });
  }
});

// PUT update instructor
router.put("/:id", authenticate, authorize("Scheduler", "Department"), async (req, res) => {
  try {
    const { name, dept, email, rank, phone, status } = req.body;
    await pool.query(
      "UPDATE instructors SET name=?, dept=?, email=?, `rank`=?, phone=?, status=? WHERE id=?",
      [name, dept, email, rank, phone, status, req.params.id]
    );
    const [rows] = await pool.query("SELECT * FROM instructors WHERE id = ?", [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: "Not found" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE instructor
router.delete("/:id", authenticate, authorize("Scheduler"), async (req, res) => {
  try {
    const [result] = await pool.query("DELETE FROM instructors WHERE id = ?", [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: "Not found" });
    res.json({ message: "Deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;