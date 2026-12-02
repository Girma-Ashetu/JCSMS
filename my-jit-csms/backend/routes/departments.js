const router = require("express").Router();
const { pool } = require("../config/db");
const { authenticate, authorize } = require("../middleware/auth");

const DEPT_SELECT = `
  SELECT d.*,
         f.name AS faculty_name,
         f.code AS faculty_code,
         f.unit_type AS faculty_type
  FROM departments d
  LEFT JOIN faculties f ON f.id = d.faculty_id
`;

// Public list for registration (no auth)
router.get("/public/list", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `${DEPT_SELECT} ORDER BY f.unit_type, f.name, d.name`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Grouped by faculty/school/academy
router.get("/grouped", authenticate, async (req, res) => {
  try {
    const [faculties] = await pool.query(
      "SELECT * FROM faculties ORDER BY FIELD(unit_type,'Faculty','School','Academy'), name"
    );
    const [departments] = await pool.query(`${DEPT_SELECT} ORDER BY d.name`);

    const grouped = faculties.map((f) => ({
      ...f,
      departments: departments.filter((d) => d.faculty_id === f.id),
    }));

    const unassigned = departments.filter((d) => !d.faculty_id);
    if (unassigned.length) {
      grouped.push({
        id: 0,
        name: "Other / Legacy",
        code: "OTH",
        unit_type: "Faculty",
        departments: unassigned,
      });
    }

    res.json({ faculties: grouped, totalDepartments: departments.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET all departments
router.get("/", authenticate, async (req, res) => {
  try {
    const { faculty_id } = req.query;
    let sql = `${DEPT_SELECT} WHERE 1=1`;
    const params = [];
    if (faculty_id) {
      sql += " AND d.faculty_id = ?";
      params.push(faculty_id);
    }
    sql += " ORDER BY f.name, d.name";
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single department
router.get("/:id", authenticate, async (req, res) => {
  try {
    const [rows] = await pool.query(`${DEPT_SELECT} WHERE d.id = ?`, [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: "Department not found" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create department (Scheduler only)
router.post("/", authenticate, authorize("Scheduler"), async (req, res) => {
  try {
    const { name, college, head, programs = 1, students = 0, faculty_id } = req.body;
    if (!name) return res.status(400).json({ error: "Department name is required" });

    let collegeName = college;
    if (faculty_id) {
      const [[f]] = await pool.query("SELECT name FROM faculties WHERE id = ?", [faculty_id]);
      if (f) collegeName = f.name;
    }
    if (!collegeName) return res.status(400).json({ error: "Faculty or college is required" });

    const [result] = await pool.query(
      "INSERT INTO departments (name, college, head, programs, students, faculty_id) VALUES (?, ?, ?, ?, ?, ?)",
      [name, collegeName, head || null, programs, students, faculty_id || null]
    );
    const [rows] = await pool.query(`${DEPT_SELECT} WHERE d.id = ?`, [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") return res.status(409).json({ error: "Department name already exists" });
    res.status(500).json({ error: err.message });
  }
});

// PUT update department
router.put("/:id", authenticate, authorize("Scheduler"), async (req, res) => {
  try {
    const { name, college, head, programs, students, faculty_id } = req.body;
    let collegeName = college;
    if (faculty_id) {
      const [[f]] = await pool.query("SELECT name FROM faculties WHERE id = ?", [faculty_id]);
      if (f) collegeName = f.name;
    }

    await pool.query(
      "UPDATE departments SET name=?, college=?, head=?, programs=?, students=?, faculty_id=? WHERE id=?",
      [name, collegeName, head, programs, students, faculty_id || null, req.params.id]
    );
    const [rows] = await pool.query(`${DEPT_SELECT} WHERE d.id = ?`, [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: "Not found" });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE department
router.delete("/:id", authenticate, authorize("Scheduler"), async (req, res) => {
  try {
    const [result] = await pool.query("DELETE FROM departments WHERE id = ?", [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: "Not found" });
    res.json({ message: "Deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
