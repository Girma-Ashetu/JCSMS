/**
 * Seeds JiT faculties & departments. Safe to re-run (upserts by name).
 * Usage: npm run seed:org
 */
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const mysql = require("mysql2/promise");
const JIT_ORG = require("../data/jit-organization");

async function main() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "jit_scheduler",
  });

  try {
    await conn.query(`
      ALTER TABLE faculties
      ADD COLUMN unit_type ENUM('Faculty','School','Academy') NOT NULL DEFAULT 'Faculty'
    `);
  } catch (e) {
    /* column exists */
  }

  try {
    await conn.query("ALTER TABLE departments ADD COLUMN faculty_id INT NULL");
  } catch (e) {
    /* column exists */
  }

  let facultyCount = 0;
  let deptCount = 0;

  for (const unit of JIT_ORG) {
    await conn.query(
      `INSERT INTO faculties (name, code, dean, description, unit_type)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         code = VALUES(code),
         dean = VALUES(dean),
         unit_type = VALUES(unit_type),
         description = VALUES(description)`,
      [
        unit.name,
        unit.code,
        unit.dean,
        `${unit.unit_type} at Jimma Institute of Technology, Jimma University`,
        unit.unit_type,
      ]
    );

    const [[fac]] = await conn.query("SELECT id FROM faculties WHERE name = ?", [unit.name]);
    facultyCount += 1;

    for (const dept of unit.departments) {
      await conn.query(
        `INSERT INTO departments (name, college, head, programs, students, faculty_id)
         VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           college = VALUES(college),
           faculty_id = VALUES(faculty_id),
           programs = VALUES(programs),
           students = VALUES(students)`,
        [
          dept.name,
          unit.name,
          null,
          dept.programs ?? 1,
          dept.students ?? 0,
          fac.id,
        ]
      );
      deptCount += 1;
    }
  }

  await conn.end();
  console.log(`JiT organization seeded: ${facultyCount} units, ${deptCount} departments.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
