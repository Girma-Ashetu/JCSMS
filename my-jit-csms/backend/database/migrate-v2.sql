-- JIT CSMS v2 migration — run: npm run migrate
USE jit_scheduler;

CREATE TABLE IF NOT EXISTS faculties (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL UNIQUE,
  code VARCHAR(20),
  dean VARCHAR(150),
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS buildings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  code VARCHAR(20),
  address VARCHAR(255),
  floors INT DEFAULT 1,
  status ENUM('Active','Inactive') NOT NULL DEFAULT 'Active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS academic_years (
  id INT AUTO_INCREMENT PRIMARY KEY,
  label VARCHAR(20) NOT NULL UNIQUE,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_current TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sections (
  id INT AUTO_INCREMENT PRIMARY KEY,
  department_id INT NOT NULL,
  study_year TINYINT NOT NULL,
  section_code VARCHAR(5) NOT NULL DEFAULT '01',
  capacity INT DEFAULT 50,
  UNIQUE KEY uq_section (department_id, study_year, section_code),
  FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS announcements (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  body TEXT NOT NULL,
  author_id INT,
  audience ENUM('All','Students','Instructors','Department','Scheduler') DEFAULT 'All',
  published_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  expires_at DATETIME,
  FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS feedback (
  id INT AUTO_INCREMENT PRIMARY KEY,
  from_user_id INT NOT NULL,
  subject VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  status ENUM('New','Read','Resolved') DEFAULT 'New',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (from_user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS course_offerings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  course_id INT,
  course_code VARCHAR(30) NOT NULL,
  course_name VARCHAR(200) NOT NULL,
  dept VARCHAR(150) NOT NULL,
  study_year TINYINT NOT NULL DEFAULT 1,
  semester TINYINT NOT NULL DEFAULT 1,
  academic_year VARCHAR(20) NOT NULL DEFAULT '2025-2026',
  instructor_id INT,
  instructor_name VARCHAR(150),
  lecture_hours INT DEFAULT 3,
  lab_hours INT DEFAULT 0,
  credit_hours INT DEFAULT 3,
  mode ENUM('Regular','Extension','Weekend') DEFAULT 'Regular',
  notes TEXT,
  status ENUM('Pending','Approved','Rejected') DEFAULT 'Pending',
  submitted_by INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE SET NULL,
  FOREIGN KEY (instructor_id) REFERENCES instructors(id) ON DELETE SET NULL,
  FOREIGN KEY (submitted_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Optional user profile columns (ignore errors if already exist)
-- ALTER TABLE users ADD COLUMN phone VARCHAR(30);
-- ALTER TABLE users ADD COLUMN department VARCHAR(150);
-- ALTER TABLE users ADD COLUMN student_id VARCHAR(30);

INSERT IGNORE INTO faculties (name, code, dean) VALUES
  ('Faculty of Computing and Informatics', 'FCI', 'Dr. Abebe Kebede'),
  ('Faculty of Engineering', 'FE', 'Prof. Haile Gebre');

INSERT IGNORE INTO buildings (name, code, address, floors) VALUES
  ('Block C', 'BC', 'JIT Main Campus', 7),
  ('Block A', 'BA', 'JIT Main Campus', 5),
  ('Engineering Block', 'EB', 'JIT Campus East', 4);

INSERT IGNORE INTO academic_years (label, start_date, end_date, is_current) VALUES
  ('2024-2025', '2024-09-01', '2025-08-31', 0),
  ('2025-2026', '2025-09-01', '2026-08-31', 1);

INSERT IGNORE INTO sections (department_id, study_year, section_code, capacity)
SELECT d.id, y.study_year, y.section_code, 50
FROM departments d
CROSS JOIN (
  SELECT 1 AS study_year, '01' AS section_code UNION
  SELECT 1, '02' UNION SELECT 2, '01' UNION SELECT 3, '01' UNION SELECT 3, '02'
) y
WHERE d.name = 'Software Engineering';

INSERT IGNORE INTO announcements (title, body, author_id, audience) VALUES
  ('Semester I scheduling open', 'Department heads may submit course offerings. Schedulers will publish timetables by Sep 22.', 1, 'All'),
  ('Room CR7101 maintenance', 'CR7101 is under maintenance until further notice. Use alternate rooms for Friday labs.', 1, 'Department');
