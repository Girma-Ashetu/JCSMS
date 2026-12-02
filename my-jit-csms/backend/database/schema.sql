-- ================================================================
-- JIT Class Scheduler - Complete Database Schema & Seed Data
-- Run this file against your MySQL server:
--   mysql -u root -p < schema.sql
-- ================================================================

CREATE DATABASE IF NOT EXISTS jit_scheduler CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE jit_scheduler;

-- ----------------------------------------------------------------
-- DEPARTMENTS
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS departments (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(150) NOT NULL UNIQUE,
  college       VARCHAR(150) NOT NULL,
  head          VARCHAR(150),
  programs      INT DEFAULT 1,
  students      INT DEFAULT 0,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ----------------------------------------------------------------
-- USERS
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(150) NOT NULL,
  username      VARCHAR(80)  NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('Scheduler','Department','Instructor','Student') NOT NULL DEFAULT 'Student',
  email         VARCHAR(200) NOT NULL UNIQUE,
  status        ENUM('Active','Inactive') NOT NULL DEFAULT 'Active',
  last_login    DATETIME,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ----------------------------------------------------------------
-- INSTRUCTORS
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS instructors (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(150) NOT NULL,
  dept          VARCHAR(150) NOT NULL,
  email         VARCHAR(200) NOT NULL UNIQUE,
  `rank`        ENUM('Ass. Lecturer','Lecturer','Assistant Professor','Associate Professor','Professor') NOT NULL DEFAULT 'Lecturer',
  phone         VARCHAR(30),
  status        ENUM('Active','On Leave','Inactive') NOT NULL DEFAULT 'Active',
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ----------------------------------------------------------------
-- ROOMS
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS rooms (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(80)  NOT NULL UNIQUE,
  type          ENUM('Lecture Hall','Lab','Seminar Room','Auditorium') NOT NULL DEFAULT 'Lecture Hall',
  capacity      INT NOT NULL DEFAULT 40,
  building      VARCHAR(100),
  floor         VARCHAR(20),
  has_projector TINYINT(1) DEFAULT 1,
  has_ac        TINYINT(1) DEFAULT 0,
  status        ENUM('Available','Under Maintenance','Reserved') NOT NULL DEFAULT 'Available',
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ----------------------------------------------------------------
-- COURSES
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS courses (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  code            VARCHAR(30)  NOT NULL UNIQUE,
  name            VARCHAR(200) NOT NULL,
  dept            VARCHAR(150) NOT NULL,
  year            INT NOT NULL DEFAULT 1,
  credit_hours    INT NOT NULL DEFAULT 3,
  lecture_hours   INT NOT NULL DEFAULT 3,
  lab_hours       INT NOT NULL DEFAULT 0,
  semester        INT NOT NULL DEFAULT 1,
  mode            ENUM('Regular','Extension','Weekend') NOT NULL DEFAULT 'Regular',
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ----------------------------------------------------------------
-- SCHEDULES
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS schedules (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  dept            VARCHAR(150) NOT NULL,
  year            VARCHAR(5)   NOT NULL,
  section         VARCHAR(5)   NOT NULL,
  course_id       INT,
  course_code     VARCHAR(30)  NOT NULL,
  course_name     VARCHAR(200) NOT NULL,
  instructor_id   INT,
  instructor_name VARCHAR(150) NOT NULL,
  room_id         INT,
  room_name       VARCHAR(80)  NOT NULL,
  day             ENUM('Monday','Tuesday','Wednesday','Thursday','Friday','Saturday') NOT NULL,
  start_time      TIME NOT NULL,
  end_time        TIME NOT NULL,
  semester        VARCHAR(5)   NOT NULL DEFAULT '1',
  academic_year   VARCHAR(20)  NOT NULL DEFAULT '2025-2026',
  status          ENUM('Draft','Published','Conflicted') NOT NULL DEFAULT 'Draft',
  created_by      INT,
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (course_id)     REFERENCES courses(id)     ON DELETE SET NULL,
  FOREIGN KEY (instructor_id) REFERENCES instructors(id) ON DELETE SET NULL,
  FOREIGN KEY (room_id)       REFERENCES rooms(id)       ON DELETE SET NULL,
  FOREIGN KEY (created_by)    REFERENCES users(id)       ON DELETE SET NULL,

  -- Prevent exact duplicate entries
  UNIQUE KEY uq_schedule (dept, year, section, course_code, day, start_time, academic_year, semester)
);

-- ================================================================
-- SEED DATA
-- ================================================================

-- Departments
INSERT IGNORE INTO departments (name, college, head, programs, students) VALUES
  ('Software Engineering',   'Computing & Informatics', 'Dr. Kebede Wolde',  2, 480),
  ('Computer Science',       'Computing & Informatics', 'Dr. Tigist Alemu',  2, 310),
  ('Electrical Engineering', 'Engineering',             'Prof. Haile Gebre', 3, 520),
  ('Civil Engineering',      'Engineering',             'Dr. Sara Mamo',     2, 440);

-- Users. Passwords are unique bcrypt hashes. The matching passwords are written
-- once to backend/INITIAL-ACCOUNTS.txt when accounts are issued. Do not use pass123.
INSERT IGNORE INTO users (name, username, password_hash, role, email, status) VALUES
  ('Abebe Tadesse',    'scheduler',   '$2a$10$aCMmrNJxOWixBgX1t9PjFuyihsHeNpiUxecbfuH3t1604P3hFB5p6', 'Scheduler',   'abebe.t@jit.edu',   'Active'),
  ('Dr. Tigist Alemu', 'dept_head',   '$2a$10$hvUrREP2DuDfwQlZ7E9XdO8WzkTfpk42OLdZo.euSXc58krkSKKh6', 'Department',  'tigist.a@jit.edu',  'Active'),
  ('Selam Bekele',     'student01',   '$2a$10$aeQUIyiEb/Q3Z2i7B/XGOOQOwBndo2pWLRfJ/Dhz1rmZKqAP6a0c2', 'Student',     'selam.b@jit.edu',   'Active'),
  ('Mr. Kuma Girma',   'instructor',  '$2a$10$B6IH..RA6V2OxA1l7dPRy.bKzPkmu8UGyXXyZhXxC7GEYdCBW07vC', 'Instructor',  'kuma.g@jit.edu',    'Active'),
  ('Dawit Haile',      'dawit_h',     '$2a$10$Oo7WbvD1g9X8W0rppoTp7.rPNOX6TiIjmVEwm19I9hxWGbk549LUm', 'Instructor',  'dawit.h@jit.edu',   'Inactive');

-- Instructors
INSERT IGNORE INTO instructors (name, dept, email, `rank`, phone, status) VALUES
  ('Mr. Kuma Girma',    'Software Engineering', 'kuma.girma@jit.edu',  'Lecturer',            '0912345678', 'Active'),
  ('Mr. Abebe Tadesse', 'Software Engineering', 'abebe.tad@jit.edu',   'Ass. Lecturer',       '0923456789', 'Active'),
  ('Dr. Tigist Alemu',  'Software Engineering', 'tigist.alemu@jit.edu','Assistant Professor',  '0934567890', 'Active'),
  ('Ms. Sara Kebede',   'Computer Science',     'sara.k@jit.edu',      'Lecturer',            '0945678901', 'On Leave'),
  ('Mr. Dawit Haile',   'Computer Science',     'dawit.hai@jit.edu',   'Ass. Lecturer',       '0956789012', 'Active'),
  ('Dr. Kebede Wolde',  'Software Engineering', 'kebede.w@jit.edu',    'Associate Professor', '0967890123', 'Active');

-- Rooms
INSERT IGNORE INTO rooms (name, type, capacity, building, floor, has_projector, has_ac, status) VALUES
  ('CR6304',   'Lecture Hall', 60,  'Block C', '6th',  1, 0, 'Available'),
  ('CR6303',   'Lecture Hall', 60,  'Block C', '6th',  1, 0, 'Available'),
  ('CR4204',   'Lecture Hall', 50,  'Block C', '4th',  1, 1, 'Available'),
  ('Lab CR5',  'Lab',          40,  'Block C', '5th',  1, 1, 'Available'),
  ('CR5201',   'Lecture Hall', 55,  'Block C', '5th',  1, 0, 'Available'),
  ('CR7101',   'Seminar Room', 30,  'Block C', '7th',  1, 1, 'Under Maintenance');

-- Courses
INSERT IGNORE INTO courses (code, name, dept, year, credit_hours, lecture_hours, lab_hours, semester, mode) VALUES
  ('SENG 3051', 'Requirement Engineering',      'Software Engineering', 3, 3, 2, 2, 1, 'Regular'),
  ('SENG 3072', 'Software Architecture',        'Software Engineering', 3, 3, 3, 0, 1, 'Regular'),
  ('SENG 3041', 'Database Systems',             'Software Engineering', 3, 4, 3, 2, 1, 'Regular'),
  ('SENG 2011', 'Data Structures & Algorithms', 'Software Engineering', 2, 4, 3, 2, 1, 'Regular'),
  ('PVFP 4211', 'Final Year Project I',         'Software Engineering', 4, 4, 0, 8, 2, 'Regular'),
  ('CS 1001',   'Introduction to Computer Science', 'Computer Science', 1, 3, 2, 2, 1, 'Regular'),
  ('SENG 3055', 'Cloud Computing & IoT',        'Software Engineering', 3, 3, 2, 2, 1, 'Regular');

-- Schedules (using subqueries to get IDs)
INSERT IGNORE INTO schedules
  (dept, year, section, course_id, course_code, course_name, instructor_id, instructor_name, room_id, room_name, day, start_time, end_time, semester, academic_year, status)
VALUES
  ('Software Engineering', '3', '01',
    (SELECT id FROM courses WHERE code='SENG 3051'),
    'SENG 3051', 'Requirement Engineering',
    (SELECT id FROM instructors WHERE email='kuma.girma@jit.edu'),
    'Mr. Kuma Girma',
    (SELECT id FROM rooms WHERE name='CR6304'), 'CR6304',
    'Monday', '08:00', '10:50', '1', '2025-2026', 'Published'),

  ('Software Engineering', '3', '01',
    (SELECT id FROM courses WHERE code='SENG 3072'),
    'SENG 3072', 'Software Architecture',
    (SELECT id FROM instructors WHERE email='abebe.tad@jit.edu'),
    'Mr. Abebe Tadesse',
    (SELECT id FROM rooms WHERE name='CR6303'), 'CR6303',
    'Tuesday', '09:00', '11:50', '1', '2025-2026', 'Published'),

  ('Software Engineering', '3', '02',
    (SELECT id FROM courses WHERE code='SENG 3041'),
    'SENG 3041', 'Database Systems',
    (SELECT id FROM instructors WHERE email='tigist.alemu@jit.edu'),
    'Dr. Tigist Alemu',
    (SELECT id FROM rooms WHERE name='Lab CR5'), 'Lab CR5',
    'Wednesday', '14:00', '16:50', '1', '2025-2026', 'Draft'),

  ('Software Engineering', '2', '01',
    (SELECT id FROM courses WHERE code='SENG 2011'),
    'SENG 2011', 'Data Structures & Algorithms',
    (SELECT id FROM instructors WHERE email='sara.k@jit.edu'),
    'Ms. Sara Kebede',
    (SELECT id FROM rooms WHERE name='CR4204'), 'CR4204',
    'Thursday', '08:00', '10:50', '1', '2025-2026', 'Published'),

  ('Computer Science', '1', '01',
    (SELECT id FROM courses WHERE code='CS 1001'),
    'CS 1001', 'Introduction to Computer Science',
    (SELECT id FROM instructors WHERE email='dawit.hai@jit.edu'),
    'Mr. Dawit Haile',
    (SELECT id FROM rooms WHERE name='CR5201'), 'CR5201',
    'Friday', '10:00', '12:50', '1', '2025-2026', 'Published');