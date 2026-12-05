# JIT CSMS

Class Schedule Management System for Jimma Institute of Technology (JiT), Jimma University. Staff publish timetables for the Kito-Furdisa campus. Students and instructors look up published classes.

The React app is in `frontend`. The API is in `my-jit-csms/backend`. In production the API serves the built site, so one process is enough.

## Requirements

- Node.js 24 LTS recommended (minimum 20.19, or 22.12 on Node 22)
- MySQL or MariaDB (XAMPP is fine)
- A modern browser: Chrome, Firefox, or Edge

## First-time setup

1. Start MySQL.
2. Create the database and seed data:

```bash
mysql -u root < "my-jit-csms/backend/database/schema.sql"
```

3. Apply later schema changes and the official JiT faculties and programs:

```bash
cd my-jit-csms/backend
npm install
npm run migrate
npm run seed:org
```

4. Confirm `my-jit-csms/backend/.env`:

```env
PORT=3001
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=jit_scheduler
JWT_SECRET=replace-with-a-long-random-string
CLIENT_ORIGIN=
```

`CLIENT_ORIGIN` is only needed when the site is opened from a host other than the API. Separate several origins with commas.

5. Install the frontend:

```bash
cd frontend
npm install
```

The API development command uses Node's built-in watch mode; no separate watcher dependency is required.

## Run for development

Use two terminals.

```bash
cd my-jit-csms/backend
npm run dev
```

```bash
cd frontend
npm run dev
```

Open http://localhost:5173. The dev server proxies `/api/` to http://localhost:3001.

## Run for users

```bash
cd frontend
npm run build

cd ../my-jit-csms/backend
npm start
```

Open http://localhost:3001. The API serves `frontend/dist` and the `/api` routes from the same origin.

## Sign in

Seeded accounts no longer share `pass123`. Each one has its own password in `my-jit-csms/backend/INITIAL-ACCOUNTS.txt`. That file stays on this computer. Do not commit it or send it out.

| Username    | Role        | What they can do                                      |
|-------------|-------------|--------------------------------------------------------|
| scheduler   | Scheduler   | Full setup, timetables, users, announcements           |
| dept_head   | Department  | Courses, instructors, and course offerings             |
| instructor  | Instructor  | Published schedules, own classes, rooms, feedback      |
| student01   | Student     | Published schedules, announcements, and feedback       |

Anyone who is signed in can change their own password from the account button in the header. Students and instructors can also register. Phone and ID may be left empty. The scheduler creates other department-head and scheduler accounts under User Accounts.

To set one new password on all seeded accounts:

```bash
cd my-jit-csms/backend
set NEW_PASSWORD=a-long-unique-password
npm run fix-passwords
```

## What the system does

- Public pages: home, about, and contact for Kito-Furdisa, including Varnero and Rama.
- Role-based access for Scheduler, Department, Instructor, and Student.
- Session ends after 15 minutes without activity.
- Setup for faculties, schools, the Aviation Academy, departments, year and section, buildings, rooms, academic years, instructors, and courses.
- Department course offerings, with scheduler approval.
- Timetables for Monday–Saturday. Standard blocks are 08:00–10:50, 11:00–13:50, and 14:00–16:50.
- A save is rejected when the same room, instructor, or year/section already has a class at that time, or when the room is under maintenance.
- Search by class, instructor, room, day, semester, and academic year, with sort, pages, and print.
- Announcements limited to the signed-in role, and feedback to the scheduler.

Students see published schedules only.

## Project layout

```
JIT CSMS/
├── frontend/                  React + Vite
│   ├── public/images/         Campus photos
│   └── dist/                  Production build, served by the API
└── my-jit-csms/backend/
    ├── server.js              API and static site
    ├── routes/                Auth, data, schedules, announcements, feedback
    ├── database/schema.sql    Database and initial records
    ├── scripts/migrate.js     Later tables and user profile columns
    └── scripts/seed-jit-org.js  JiT faculties and programs
```

## Scripts

From `my-jit-csms/backend`:

| Command            | Purpose                                      |
|--------------------|----------------------------------------------|
| `npm run dev`      | API with restart on file changes             |
| `npm start`        | API for users, including the built site      |
| `npm run migrate`  | Apply `migrate-v2.sql` and `migrate-v3`      |
| `npm run seed:org` | Insert or update the JiT academic structure  |
| `npm run backup` | Encrypted database backup in `backend/backups` |
| `npm run fix-passwords` | Reset seeded passwords when `NEW_PASSWORD` is set |

From `frontend`: `npm run dev`, `npm run build`, `npm run preview`.

## Notes

- Class days are Monday through Saturday. Sunday is closed.
- JiT organization data is 7 academic units and 16 programs. Re-run `npm run seed:org` if departments are missing.
- Keep `.env` and `INITIAL-ACCOUNTS.txt` on the server only. `JWT_SECRET` must be at least 32 random characters.
- While the API is running it writes an AES-256-GCM backup of the database every day at 02:00. Run `npm run backup` to create one immediately. The database files on disk are not encrypted by MySQL; the backup file is. Turning on MariaDB disk encryption on XAMPP can lock the data directory, so that is left to the host.
- The API keeps up to 50 database connections queued. A few hundred people can use it on this machine. A public host with more memory is what you need if the campus all signs in at once.
