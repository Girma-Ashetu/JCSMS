/**
 * Full database backup, encrypted with AES-256-GCM.
 * Run: npm run backup
 * The API also calls this every day at 02:00 while it is running.
 */
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");

require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

function backupKey() {
  const raw = process.env.BACKUP_KEY || process.env.JWT_SECRET;
  if (!raw || raw.length < 16) {
    throw new Error("Set BACKUP_KEY or JWT_SECRET in .env (at least 16 characters)");
  }
  return crypto.createHash("sha256").update(raw).digest();
}

function dumpSql() {
  const mysqldump = process.env.MYSQLDUMP_PATH || "C:\\xampp\\mysql\\bin\\mysqldump.exe";
  const args = [
    "-h", process.env.DB_HOST || "localhost",
    "-P", String(process.env.DB_PORT || 3306),
    "-u", process.env.DB_USER || "root",
    "--single-transaction",
    "--routines",
    process.env.DB_NAME || "jit_scheduler",
  ];
  if (process.env.DB_PASSWORD) {
    args.splice(args.length - 1, 0, `-p${process.env.DB_PASSWORD}`);
  }

  return new Promise((resolve, reject) => {
    const child = spawn(mysqldump, args, { windowsHide: true });
    const out = [];
    const err = [];
    child.stdout.on("data", (chunk) => out.push(chunk));
    child.stderr.on("data", (chunk) => err.push(chunk));
    child.on("error", reject);
    child.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(Buffer.concat(err).toString() || `mysqldump exited ${code}`));
        return;
      }
      resolve(Buffer.concat(out));
    });
  });
}

async function createBackup() {
  const sql = await dumpSql();
  if (!sql.length) throw new Error("mysqldump returned an empty file");

  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", backupKey(), iv);
  const encrypted = Buffer.concat([cipher.update(sql), cipher.final()]);
  const tag = cipher.getAuthTag();
  const body = Buffer.concat([Buffer.from("JIT1"), iv, tag, encrypted]);

  const dir = path.join(__dirname, "..", "backups");
  fs.mkdirSync(dir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const file = path.join(dir, `jit_scheduler-${stamp}.sql.enc`);
  fs.writeFileSync(file, body, { mode: 0o600 });

  const kept = fs.readdirSync(dir).filter((name) => name.endsWith(".sql.enc")).sort();
  while (kept.length > 14) {
    fs.unlinkSync(path.join(dir, kept.shift()));
  }
  return file;
}

function scheduleDailyBackup() {
  const arm = () => {
    const now = new Date();
    const next = new Date(now);
    next.setHours(2, 0, 0, 0);
    if (next <= now) next.setDate(next.getDate() + 1);
    setTimeout(async () => {
      try {
        const file = await createBackup();
        console.log(`Backup saved ${file}`);
      } catch (err) {
        console.error("Backup failed:", err.message);
      }
      arm();
    }, next.getTime() - now.getTime());
  };
  arm();
}

module.exports = { createBackup, scheduleDailyBackup };

if (require.main === module) {
  createBackup()
    .then((file) => {
      console.log(file);
      process.exit(0);
    })
    .catch((err) => {
      console.error(err.message);
      process.exit(1);
    });
}
