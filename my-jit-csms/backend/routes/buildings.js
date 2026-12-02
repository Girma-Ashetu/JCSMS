const router = require("express").Router();
const { pool } = require("../config/db");
const { authenticate, authorize } = require("../middleware/auth");

router.get("/", authenticate, async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM buildings ORDER BY name");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/", authenticate, authorize("Scheduler"), async (req, res) => {
  try {
    const { name, code, address, floors = 1, status = "Active" } = req.body;
    if (!name) return res.status(400).json({ error: "Name is required" });
    const [r] = await pool.query(
      "INSERT INTO buildings (name, code, address, floors, status) VALUES (?,?,?,?,?)",
      [name, code, address, floors, status]
    );
    const [rows] = await pool.query("SELECT * FROM buildings WHERE id = ?", [r.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") return res.status(409).json({ error: "Building exists" });
    res.status(500).json({ error: err.message });
  }
});

router.put("/:id", authenticate, authorize("Scheduler"), async (req, res) => {
  try {
    const { name, code, address, floors, status } = req.body;
    await pool.query(
      "UPDATE buildings SET name=?, code=?, address=?, floors=?, status=? WHERE id=?",
      [name, code, address, floors, status, req.params.id]
    );
    const [rows] = await pool.query("SELECT * FROM buildings WHERE id = ?", [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: "Not found" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete("/:id", authenticate, authorize("Scheduler"), async (req, res) => {
  try {
    const [r] = await pool.query("DELETE FROM buildings WHERE id = ?", [req.params.id]);
    if (!r.affectedRows) return res.status(404).json({ error: "Not found" });
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
