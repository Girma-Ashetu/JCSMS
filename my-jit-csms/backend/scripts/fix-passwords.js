/**
 * Set a new password for the original seeded accounts.
 * Usage (from backend): NEW_PASSWORD="a-long-password" npm run fix-passwords
 * Refuses the old shared password pass123.
 */
require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const bcrypt = require("bcryptjs");
const { pool } = require("../config/db");

const SEEDED_USERS = ["scheduler", "dept_head", "student01", "instructor", "dawit_h"];

async function main() {
  const password = process.env.NEW_PASSWORD || "";
  if (password.length < 12) {
    console.error("Set NEW_PASSWORD to at least 12 characters.");
    process.exit(1);
  }
  if (password === "pass123") {
    console.error("pass123 is not allowed.");
    process.exit(1);
  }

  const hash = await bcrypt.hash(password, 10);
  const [result] = await pool.query(
    `UPDATE users SET password_hash = ? WHERE username IN (${SEEDED_USERS.map(() => "?").join(",")})`,
    [hash, ...SEEDED_USERS]
  );
  console.log(`Updated ${result.affectedRows} seeded account(s).`);
  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
