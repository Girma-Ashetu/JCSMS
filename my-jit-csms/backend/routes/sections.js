const router = require("express").Router();
const { pool } = require("../config/db");
const { authenticate, authorize } = require("../middleware/auth");

router.get("/", authenticate, async (req, res) => {
  try {
    const { department_id } = req.query;
    let sql = `SELECT s.*, d.name AS department_name FROM sections s
               JOIN departments d ON d.id = s.department_id WHERE 1=1`;
    const params = [];
    if (department_id) { sql += " AND s.department_id = ?"; params.push(department_id); }
    sql += " ORDER BY d.name, s.study_year, s.section_code";
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/", authenticate, authorize("Scheduler"), async (req, res) => {
  try {
    const { department_id, study_year, section_code = "01", capacity = 50 } = req.body;
    if (!department_id || !study_year) {
      return res.status(400).json({ error: "department_id and study_year required" });
    }
    const [r] = await pool.query(
      "INSERT INTO sections (department_id, study_year, section_code, capacity) VALUES (?,?,?,?)",
      [department_id, study_year, section_code, capacity]
    );
    const [rows] = await pool.query(
      `SELECT s.*, d.name AS department_name FROM sections s
       JOIN departments d ON d.id = s.department_id WHERE s.id = ?`,
      [r.insertId]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") return res.status(409).json({ error: "Section already exists" });
    res.status(500).json({ error: err.message });
  }
});

router.put("/:id", authenticate, authorize("Scheduler"), async (req, res) => {
  try {
    const { department_id, study_year, section_code, capacity } = req.body;
    await pool.query(
      "UPDATE sections SET department_id=?, study_year=?, section_code=?, capacity=? WHERE id=?",
      [department_id, study_year, section_code, capacity, req.params.id]
    );
    const [rows] = await pool.query(
      `SELECT s.*, d.name AS department_name FROM sections s
       JOIN departments d ON d.id = s.department_id WHERE s.id = ?`,
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: "Not found" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete("/:id", authenticate, authorize("Scheduler"), async (req, res) => {
  try {
    const [r] = await pool.query("DELETE FROM sections WHERE id = ?", [req.params.id]);
    if (!r.affectedRows) return res.status(404).json({ error: "Not found" });
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
