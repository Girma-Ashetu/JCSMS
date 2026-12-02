-- JiT organizational structure — run: npm run seed:org
USE jit_scheduler;

ALTER TABLE faculties
  ADD COLUMN unit_type ENUM('Faculty','School','Academy') NOT NULL DEFAULT 'Faculty';

ALTER TABLE departments
  ADD COLUMN faculty_id INT NULL;
