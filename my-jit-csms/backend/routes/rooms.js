const router = require("express").Router();
const { pool } = require("../config/db");
const { authenticate, authorize } = require("../middleware/auth");

// GET all rooms
router.get("/", authenticate, async (req, res) => {
  try {
    const { search = "", type = "", status = "" } = req.query;
    let sql = "SELECT * FROM rooms WHERE 1=1";
    const params = [];

    if (search) {
      sql += " AND (name LIKE ? OR building LIKE ?)";
      const q = `%${search}%`;
      params.push(q, q);
    }
    if (type) { sql += " AND type = ?"; params.push(type); }
    if (status) { sql += " AND status = ?"; params.push(status); }
    sql += " ORDER BY name";

    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single room
router.get("/:id", authenticate, async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM rooms WHERE id = ?", [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: "Room not found" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create room
router.post("/", authenticate, authorize("Scheduler"), async (req, res) => {
  try {
    const { name, type = "Lecture Hall", capacity = 40, building = "", floor = "", has_projector = 1, has_ac = 0, status = "Available" } = req.body;
    if (!name) return res.status(400).json({ error: "Room name is required" });

    const [result] = await pool.query(
      "INSERT INTO rooms (name, type, capacity, building, floor, has_projector, has_ac, status) VALUES (?,?,?,?,?,?,?,?)",
      [name, type, capacity, building, floor, has_projector, has_ac, status]
    );
    const [rows] = await pool.query("SELECT * FROM rooms WHERE id = ?", [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") return res.status(409).json({ error: "Room name already exists" });
    res.status(500).json({ error: err.message });
  }
});

// PUT update room
router.put("/:id", authenticate, authorize("Scheduler"), async (req, res) => {
  try {
    const { name, type, capacity, building, floor, has_projector, has_ac, status } = req.body;
    await pool.query(
      "UPDATE rooms SET name=?, type=?, capacity=?, building=?, floor=?, has_projector=?, has_ac=?, status=? WHERE id=?",
      [name, type, capacity, building, floor, has_projector, has_ac, status, req.params.id]
    );
    const [rows] = await pool.query("SELECT * FROM rooms WHERE id = ?", [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: "Not found" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE room
router.delete("/:id", authenticate, authorize("Scheduler"), async (req, res) => {
  try {
    const [result] = await pool.query("DELETE FROM rooms WHERE id = ?", [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: "Not found" });
    res.json({ message: "Deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET room availability check
router.get("/:id/availability", authenticate, async (req, res) => {
  try {
    const { day, start_time, end_time, exclude_schedule_id } = req.query;
    const [room] = await pool.query("SELECT name FROM rooms WHERE id = ?", [req.params.id]);
    if (!room[0]) return res.status(404).json({ error: "Room not found" });

    let sql = `SELECT id, course_code, course_name, start_time, end_time FROM schedules
               WHERE room_id = ? AND day = ?
               AND start_time < ? AND end_time > ?`;
    const params = [req.params.id, day, end_time, start_time];

    if (exclude_schedule_id) {
      sql += " AND id != ?";
      params.push(exclude_schedule_id);
    }

    const [conflicts] = await pool.query(sql, params);
    res.json({ available: conflicts.length === 0, conflicts });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;