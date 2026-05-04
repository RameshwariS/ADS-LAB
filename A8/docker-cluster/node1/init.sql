-- ============================================================
-- NODE 1 | Port 5431  |  Database: student_mis
-- University schema (Korth book) — Assignment 3 data
-- FDW link to Node 2 so Node 1 can CRUD mcq_system tables
-- ============================================================

CREATE DATABASE student_mis;
\connect student_mis

-- ── Extension ──────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS postgres_fdw;

-- ── Local Tables ───────────────────────────────────────────

CREATE TABLE classroom (
    building    varchar(15),
    room_number varchar(7),
    capacity    numeric(4,0),
    PRIMARY KEY (building, room_number)
);

CREATE TABLE department (
    dept_name varchar(20),
    building  varchar(15),
    budget    numeric(12,2) CHECK (budget > 0),
    PRIMARY KEY (dept_name)
);

CREATE TABLE course (
    course_id varchar(8),
    title     varchar(50),
    dept_name varchar(20),
    credits   numeric(2,0) CHECK (credits > 0),
    PRIMARY KEY (course_id),
    FOREIGN KEY (dept_name) REFERENCES department(dept_name) ON DELETE SET NULL
);

CREATE TABLE instructor (
    ID        varchar(5),
    name      varchar(20) NOT NULL,
    dept_name varchar(20),
    salary    numeric(8,2) CHECK (salary > 29000),
    PRIMARY KEY (ID),
    FOREIGN KEY (dept_name) REFERENCES department(dept_name) ON DELETE SET NULL
);

CREATE TABLE time_slot (
    time_slot_id varchar(4),
    day          varchar(1),
    start_hr     numeric(2) CHECK (start_hr  >= 0 AND start_hr  < 24),
    start_min    numeric(2) CHECK (start_min >= 0 AND start_min < 60),
    end_hr       numeric(2) CHECK (end_hr    >= 0 AND end_hr    < 24),
    end_min      numeric(2) CHECK (end_min   >= 0 AND end_min   < 60),
    PRIMARY KEY  (time_slot_id, day, start_hr, start_min)
);

CREATE TABLE section (
    course_id    varchar(8),
    sec_id       varchar(8),
    semester     varchar(6) CHECK (semester IN ('Fall','Winter','Spring','Summer')),
    year         numeric(4,0) CHECK (year > 1701 AND year < 2100),
    building     varchar(15),
    room_number  varchar(7),
    time_slot_id varchar(4),
    PRIMARY KEY  (course_id, sec_id, semester, year),
    FOREIGN KEY  (course_id) REFERENCES course(course_id) ON DELETE CASCADE,
    FOREIGN KEY  (building, room_number) REFERENCES classroom(building, room_number) ON DELETE SET NULL
);

CREATE TABLE student (
    ID        varchar(5),
    name      varchar(20) NOT NULL,
    dept_name varchar(20),
    tot_cred  numeric(3,0) CHECK (tot_cred >= 0),
    PRIMARY KEY (ID),
    FOREIGN KEY (dept_name) REFERENCES department(dept_name) ON DELETE SET NULL
);

CREATE TABLE teaches (
    ID        varchar(5),
    course_id varchar(8),
    sec_id    varchar(8),
    semester  varchar(6),
    year      numeric(4,0),
    PRIMARY KEY (ID, course_id, sec_id, semester, year),
    FOREIGN KEY (course_id, sec_id, semester, year)
        REFERENCES section(course_id, sec_id, semester, year) ON DELETE CASCADE,
    FOREIGN KEY (ID) REFERENCES instructor(ID) ON DELETE CASCADE
);

CREATE TABLE takes (
    ID        varchar(5),
    course_id varchar(8),
    sec_id    varchar(8),
    semester  varchar(6),
    year      numeric(4,0),
    grade     varchar(2),
    PRIMARY KEY (ID, course_id, sec_id, semester, year),
    FOREIGN KEY (course_id, sec_id, semester, year)
        REFERENCES section(course_id, sec_id, semester, year) ON DELETE CASCADE,
    FOREIGN KEY (ID) REFERENCES student(ID) ON DELETE CASCADE
);

CREATE TABLE advisor (
    s_id varchar(5),
    i_id varchar(5),
    PRIMARY KEY (s_id),
    FOREIGN KEY (i_id) REFERENCES instructor(ID) ON DELETE SET NULL,
    FOREIGN KEY (s_id) REFERENCES student(ID) ON DELETE CASCADE
);

CREATE TABLE prereq (
    course_id varchar(8),
    prereq_id varchar(8),
    PRIMARY KEY (course_id, prereq_id),
    FOREIGN KEY (course_id) REFERENCES course(course_id) ON DELETE CASCADE,
    FOREIGN KEY (prereq_id) REFERENCES course(course_id)
);

CREATE TABLE users (
    user_id       SERIAL PRIMARY KEY,
    username      VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role          VARCHAR(20) NOT NULL CHECK (role IN ('Admin','Instructor','Student')),
    entity_id     VARCHAR(5),
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ── Seed Data ──────────────────────────────────────────────

INSERT INTO department VALUES
    ('Computer Science', 'Watson',   100000),
    ('Physics',          'LaPierre', 70000),
    ('Electrical Eng',   'Taylor',   85000);

INSERT INTO classroom VALUES
    ('Watson',   '120', 50),
    ('Watson',   '100', 30),
    ('LaPierre', '200', 40);

INSERT INTO time_slot VALUES
    ('A', 'M', 8, 0, 8, 50),
    ('B', 'T', 9, 0, 9, 50),
    ('C', 'W', 10, 0, 10, 50);

INSERT INTO course VALUES
    ('CS-101', 'Intro to CS',        'Computer Science',  4),
    ('CS-315', 'Intro to Databases', 'Computer Science',  3),
    ('PHY-101','Physics 1',          'Physics',           4),
    ('EE-101', 'Basic Electronics',  'Electrical Eng',    3);

INSERT INTO instructor VALUES
    ('10101', 'Srinivasan', 'Computer Science', 65000),
    ('12121', 'Wu',         'Computer Science', 90000),
    ('45565', 'Katz',       'Computer Science', 75000),
    ('22222', 'Einstein',   'Physics',          95000);

INSERT INTO section VALUES
    ('CS-101', '1', 'Fall',   2024, 'Watson',   '120', 'A'),
    ('CS-315', '1', 'Spring', 2024, 'Watson',   '100', 'B'),
    ('PHY-101','1', 'Fall',   2024, 'LaPierre', '200', 'C');

INSERT INTO student VALUES
    ('00128', 'Zhang',   'Computer Science', 102),
    ('12345', 'Shankar', 'Computer Science',  32),
    ('44553', 'Peltier', 'Physics',           56),
    ('45678', 'Levy',    'Physics',           46),
    ('19991', 'Brandt',  'Electrical Eng',    80);

INSERT INTO teaches VALUES
    ('10101', 'CS-101', '1', 'Fall',   2024),
    ('12121', 'CS-315', '1', 'Spring', 2024),
    ('22222', 'PHY-101','1', 'Fall',   2024);

INSERT INTO takes VALUES
    ('00128', 'CS-101', '1', 'Fall',   2024, 'A'),
    ('12345', 'CS-101', '1', 'Fall',   2024, 'B+'),
    ('44553', 'PHY-101','1', 'Fall',   2024, 'A'),
    ('00128', 'CS-315', '1', 'Spring', 2024, NULL);

INSERT INTO advisor VALUES ('00128','10101'), ('12345','12121');

INSERT INTO users (username, password_hash, role, entity_id) VALUES
    ('admin',      '$2b$10$placeholder_admin_hash',  'Admin',      NULL),
    ('srinivasan', '$2b$10$placeholder_instr_hash',  'Instructor', '10101'),
    ('zhang',      '$2b$10$placeholder_stud_hash',   'Student',    '00128');

-- FDW wiring is done AFTER all nodes are healthy.
-- Run setup-fdw.ps1 once all containers are up.
-- (postgres_fdw extension is pre-installed here so the post-init script works instantly)
CREATE EXTENSION IF NOT EXISTS postgres_fdw;
