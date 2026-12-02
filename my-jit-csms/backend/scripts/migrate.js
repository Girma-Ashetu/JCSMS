require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");

function statementsFrom(sql) {
  const stripped = sql
    .split(/\r?\n/)
    .filter((line) => !line.trim().startsWith("--"))
    .join("\n");
  return stripped
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);
}

async function main() {
  const sqlPath = path.join(__dirname, "..", "database", "migrate-v2.sql");
  const sql = fs.readFileSync(sqlPath, "utf8");
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    multipleStatements: true,
  });
  const statements = statementsFrom(sql);
  for (const stmt of statements) {
    try {
      await conn.query(stmt);
    } catch (err) {
      if (err.code === "ER_DUP_FIELDNAME" || err.code === "ER_TABLE_EXISTS_ERROR") continue;
      console.warn("Skip/warn:", err.message);
    }
  }
  const alters = [
    "ALTER TABLE users ADD COLUMN phone VARCHAR(30)",
    "ALTER TABLE users ADD COLUMN department VARCHAR(150)",
    "ALTER TABLE users ADD COLUMN student_id VARCHAR(30)",
  ];
  for (const a of alters) {
    try { await conn.query(a); } catch (e) { /* column exists */ }
  }
  const v3Path = path.join(__dirname, "..", "database", "migrate-v3-jit-org.sql");
  if (fs.existsSync(v3Path)) {
    const v3 = fs.readFileSync(v3Path, "utf8");
    for (const stmt of statementsFrom(v3)) {
      try {
        await conn.query(stmt);
      } catch (err) {
        if (err.code === "ER_DUP_FIELDNAME" || err.code === "ER_DUP_KEYNAME") continue;
        console.warn("v3 skip:", err.message);
      }
    }
  }

  await conn.end();
  console.log("Migration v2 + v3 applied. Run: npm run seed:org");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
