const router = require("express").Router();
const { pool } = require("../config/db");
const { authenticate, authorize } = require("../middleware/auth");

router.get("/", authenticate, async (req, res) => {
  try {
    const audienceByRole = {
      Scheduler: ["All", "Scheduler", "Students", "Instructors", "Department"],
      Student: ["All", "Students"],
      Instructor: ["All", "Instructors"],
      Department: ["All", "Department"],
    };
    const allowed = audienceByRole[req.user.role] || ["All"];
    const [rows] = await pool.query(
      `SELECT a.*, u.name AS author_name FROM announcements a
       LEFT JOIN users u ON u.id = a.author_id
       WHERE a.audience IN (${allowed.map(() => "?").join(",")})
         AND (a.expires_at IS NULL OR a.expires_at > NOW())
       ORDER BY a.published_at DESC`,
      allowed
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/", authenticate, authorize("Scheduler"), async (req, res) => {
  try {
    const { title, body, audience = "All", expires_at } = req.body;
    if (!title || !body) return res.status(400).json({ error: "Title and body required" });
    const [r] = await pool.query(
      "INSERT INTO announcements (title, body, author_id, audience, expires_at) VALUES (?,?,?,?,?)",
      [title, body, req.user.id, audience, expires_at || null]
    );
    const [rows] = await pool.query("SELECT * FROM announcements WHERE id = ?", [r.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put("/:id", authenticate, authorize("Scheduler"), async (req, res) => {
  try {
    const { title, body, audience, expires_at } = req.body;
    await pool.query(
      "UPDATE announcements SET title=?, body=?, audience=?, expires_at=? WHERE id=?",
      [title, body, audience, expires_at, req.params.id]
    );
    const [rows] = await pool.query("SELECT * FROM announcements WHERE id = ?", [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: "Not found" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete("/:id", authenticate, authorize("Scheduler"), async (req, res) => {
  try {
    const [r] = await pool.query("DELETE FROM announcements WHERE id = ?", [req.params.id]);
    if (!r.affectedRows) return res.status(404).json({ error: "Not found" });
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
