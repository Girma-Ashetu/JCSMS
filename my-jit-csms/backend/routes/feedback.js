const router = require("express").Router();
const { pool } = require("../config/db");
const { authenticate, authorize } = require("../middleware/auth");

router.get("/", authenticate, async (req, res) => {
  try {
    let sql = `SELECT f.*, u.name AS from_name, u.role AS from_role FROM feedback f
               JOIN users u ON u.id = f.from_user_id WHERE 1=1`;
    const params = [];
    if (req.user.role !== "Scheduler") {
      sql += " AND f.from_user_id = ?";
      params.push(req.user.id);
    }
    sql += " ORDER BY f.created_at DESC";
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/", authenticate, authorize("Department", "Instructor", "Student"), async (req, res) => {
  try {
    const { subject, message } = req.body;
    if (!subject || !message) return res.status(400).json({ error: "Subject and message required" });
    const [r] = await pool.query(
      "INSERT INTO feedback (from_user_id, subject, message) VALUES (?,?,?)",
      [req.user.id, subject, message]
    );
    const [rows] = await pool.query("SELECT * FROM feedback WHERE id = ?", [r.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch("/:id/status", authenticate, authorize("Scheduler"), async (req, res) => {
  try {
    const { status } = req.body;
    if (!["New", "Read", "Resolved"].includes(status)) {
      return res.status(400).json({ error: "Status must be New, Read, or Resolved" });
    }
    await pool.query("UPDATE feedback SET status = ? WHERE id = ?", [status, req.params.id]);
    const [rows] = await pool.query("SELECT * FROM feedback WHERE id = ?", [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: "Not found" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
