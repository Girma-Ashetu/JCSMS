const router = require("express").Router();
const bcrypt = require("bcryptjs");
const { pool } = require("../config/db");
const { authenticate, authorize } = require("../middleware/auth");

// GET all users (Scheduler only)
router.get("/", authenticate, authorize("Scheduler"), async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, name, username, role, email, status, last_login, created_at FROM users ORDER BY name"
    );
    // Format last_login for display
    const formatted = rows.map(u => ({
      ...u,
      lastLogin: u.last_login
        ? new Date(u.last_login).toLocaleString("en-US", { dateStyle: "short", timeStyle: "short" })
        : "Never",
    }));
    res.json(formatted);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single user
router.get("/:id", authenticate, authorize("Scheduler"), async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, name, username, role, email, status, last_login FROM users WHERE id = ?",
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: "User not found" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create user
router.post("/", authenticate, authorize("Scheduler"), async (req, res) => {
  try {
    const { name, username, password, role, email, status = "Active" } = req.body;
    if (!name || !username || !email || !role || !password) {
      return res.status(400).json({ error: "name, username, email, role, and password are required" });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" });
    }

    const hash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      "INSERT INTO users (name, username, password_hash, role, email, status) VALUES (?, ?, ?, ?, ?, ?)",
      [name, username, hash, role, email, status]
    );
    const [rows] = await pool.query(
      "SELECT id, name, username, role, email, status FROM users WHERE id = ?",
      [result.insertId]
    );
    res.status(201).json({ ...rows[0], lastLogin: "Never" });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      const field = err.message.includes("username") ? "Username" : "Email";
      return res.status(409).json({ error: `${field} already exists` });
    }
    res.status(500).json({ error: err.message });
  }
});

// PUT update user
router.put("/:id", authenticate, authorize("Scheduler"), async (req, res) => {
  try {
    const { name, username, role, email, status, password } = req.body;
    if (password) {
      const hash = await bcrypt.hash(password, 10);
      await pool.query(
        "UPDATE users SET name=?, username=?, role=?, email=?, status=?, password_hash=? WHERE id=?",
        [name, username, role, email, status, hash, req.params.id]
      );
    } else {
      await pool.query(
        "UPDATE users SET name=?, username=?, role=?, email=?, status=? WHERE id=?",
        [name, username, role, email, status, req.params.id]
      );
    }
    const [rows] = await pool.query(
      "SELECT id, name, username, role, email, status, last_login FROM users WHERE id = ?",
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: "Not found" });
    res.json({
      ...rows[0],
      lastLogin: rows[0].last_login
        ? new Date(rows[0].last_login).toLocaleString("en-US", { dateStyle: "short", timeStyle: "short" })
        : "Never",
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE user
router.delete("/:id", authenticate, authorize("Scheduler"), async (req, res) => {
  try {
    // Prevent deleting yourself
    if (parseInt(req.params.id) === req.user.id) {
      return res.status(400).json({ error: "Cannot delete your own account" });
    }
    const [result] = await pool.query("DELETE FROM users WHERE id = ?", [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: "Not found" });
    res.json({ message: "Deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;