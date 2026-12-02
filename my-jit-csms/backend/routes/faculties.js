const router = require("express").Router();
const { pool } = require("../config/db");
const { authenticate, authorize } = require("../middleware/auth");

router.get("/", authenticate, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT f.*,
        (SELECT COUNT(*) FROM departments d WHERE d.faculty_id = f.id) AS department_count
       FROM faculties f
       ORDER BY FIELD(f.unit_type,'Faculty','School','Academy'), f.name`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/", authenticate, authorize("Scheduler"), async (req, res) => {
  try {
    const { name, code, dean, description, unit_type } = req.body;
    if (!name) return res.status(400).json({ error: "Name is required" });
    const [r] = await pool.query(
      "INSERT INTO faculties (name, code, dean, description, unit_type) VALUES (?,?,?,?,?)",
      [name, code || null, dean || null, description || null, unit_type || "Faculty"]
    );
    const [rows] = await pool.query("SELECT * FROM faculties WHERE id = ?", [r.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") return res.status(409).json({ error: "Faculty already exists" });
    res.status(500).json({ error: err.message });
  }
});

router.put("/:id", authenticate, authorize("Scheduler"), async (req, res) => {
  try {
    const { name, code, dean, description, unit_type } = req.body;
    await pool.query(
      "UPDATE faculties SET name=?, code=?, dean=?, description=?, unit_type=? WHERE id=?",
      [name, code, dean, description, unit_type || "Faculty", req.params.id]
    );
    const [rows] = await pool.query("SELECT * FROM faculties WHERE id = ?", [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: "Not found" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete("/:id", authenticate, authorize("Scheduler"), async (req, res) => {
  try {
    const [r] = await pool.query("DELETE FROM faculties WHERE id = ?", [req.params.id]);
    if (!r.affectedRows) return res.status(404).json({ error: "Not found" });
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
