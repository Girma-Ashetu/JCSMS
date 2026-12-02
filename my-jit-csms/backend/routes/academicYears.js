const router = require("express").Router();
const { pool } = require("../config/db");
const { authenticate, authorize } = require("../middleware/auth");

router.get("/", authenticate, async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM academic_years ORDER BY start_date DESC");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/current", authenticate, async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM academic_years WHERE is_current = 1 LIMIT 1");
    res.json(rows[0] || null);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/", authenticate, authorize("Scheduler"), async (req, res) => {
  try {
    const { label, start_date, end_date, is_current = 0 } = req.body;
    if (!label || !start_date || !end_date) {
      return res.status(400).json({ error: "label, start_date, end_date required" });
    }
    if (is_current) await pool.query("UPDATE academic_years SET is_current = 0");
    const [r] = await pool.query(
      "INSERT INTO academic_years (label, start_date, end_date, is_current) VALUES (?,?,?,?)",
      [label, start_date, end_date, is_current ? 1 : 0]
    );
    const [rows] = await pool.query("SELECT * FROM academic_years WHERE id = ?", [r.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put("/:id", authenticate, authorize("Scheduler"), async (req, res) => {
  try {
    const { label, start_date, end_date, is_current } = req.body;
    if (is_current) await pool.query("UPDATE academic_years SET is_current = 0");
    await pool.query(
      "UPDATE academic_years SET label=?, start_date=?, end_date=?, is_current=? WHERE id=?",
      [label, start_date, end_date, is_current ? 1 : 0, req.params.id]
    );
    const [rows] = await pool.query("SELECT * FROM academic_years WHERE id = ?", [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: "Not found" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete("/:id", authenticate, authorize("Scheduler"), async (req, res) => {
  try {
    const [r] = await pool.query("DELETE FROM academic_years WHERE id = ?", [req.params.id]);
    if (!r.affectedRows) return res.status(404).json({ error: "Not found" });
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
