-- ============================================================
-- NODE 2 | Port 5432  |  Database: mcq_system
-- Online MCQ Examination System — Assignment 4 data
-- FDW link to Node 1 so Node 2 can CRUD student_mis tables
-- ============================================================

CREATE DATABASE mcq_system;
\connect mcq_system

-- ── Extension ──────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS postgres_fdw;

-- ── Local Tables ───────────────────────────────────────────

CREATE TABLE users (
    id         SERIAL PRIMARY KEY,
    name       VARCHAR(100) NOT NULL,
    email      VARCHAR(100) UNIQUE NOT NULL,
    password   VARCHAR(255) NOT NULL,
    role       VARCHAR(20) CHECK (role IN ('Admin','Teacher','TA','Student')) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE courses (
    course_id     SERIAL PRIMARY KEY,
    course_name   VARCHAR(100) NOT NULL,
    instructor_id INTEGER REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE questions (
    question_id      SERIAL PRIMARY KEY,
    course_id        INTEGER REFERENCES courses(course_id) ON DELETE CASCADE,
    created_by       INTEGER REFERENCES users(id) ON DELETE SET NULL,
    question_text    TEXT NOT NULL,
    question_type    VARCHAR(50) DEFAULT 'MCQ',
    image_url        TEXT,
    difficulty_level VARCHAR(20) CHECK (difficulty_level IN ('Easy','Medium','Hard')),
    status           VARCHAR(20) DEFAULT 'draft'
                        CHECK (status IN ('draft','approved','rejected')),
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE options (
    option_id   SERIAL PRIMARY KEY,
    question_id INTEGER REFERENCES questions(question_id) ON DELETE CASCADE,
    option_text TEXT NOT NULL,
    is_correct  BOOLEAN DEFAULT FALSE
);

CREATE TABLE exams (
    exam_id          SERIAL PRIMARY KEY,
    course_id        INTEGER REFERENCES courses(course_id) ON DELETE CASCADE,
    created_by       INTEGER REFERENCES users(id) ON DELETE SET NULL,
    title            VARCHAR(150) NOT NULL,
    total_marks      INTEGER NOT NULL,
    duration_minutes INTEGER NOT NULL,
    start_time       TIMESTAMP,
    end_time         TIMESTAMP,
    exam_mode        VARCHAR(20) CHECK (exam_mode IN ('fixed_time','flexible')),
    status           VARCHAR(20) DEFAULT 'draft'
                        CHECK (status IN ('draft','published','completed')),
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE exam_questions (
    exam_id     INTEGER REFERENCES exams(exam_id) ON DELETE CASCADE,
    question_id INTEGER REFERENCES questions(question_id) ON DELETE CASCADE,
    marks       INTEGER NOT NULL,
    PRIMARY KEY (exam_id, question_id)
);

CREATE TABLE student_exam (
    attempt_id SERIAL PRIMARY KEY,
    exam_id    INTEGER REFERENCES exams(exam_id) ON DELETE CASCADE,
    student_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    start_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    end_time   TIMESTAMP,
    status     VARCHAR(20) DEFAULT 'ongoing'
                  CHECK (status IN ('ongoing','completed','terminated')),
    score      NUMERIC(5,2) DEFAULT 0,
    UNIQUE (exam_id, student_id)
);

CREATE TABLE student_answers (
    attempt_id         INTEGER REFERENCES student_exam(attempt_id) ON DELETE CASCADE,
    question_id        INTEGER REFERENCES questions(question_id) ON DELETE CASCADE,
    selected_option_id INTEGER REFERENCES options(option_id) ON DELETE CASCADE,
    PRIMARY KEY (attempt_id, question_id)
);

CREATE INDEX idx_questions_course  ON questions(course_id);
CREATE INDEX idx_options_question  ON options(question_id);
CREATE INDEX idx_exams_course      ON exams(course_id);
CREATE INDEX idx_student_exam_exam ON student_exam(exam_id);
CREATE INDEX idx_student_exam_stud ON student_exam(student_id);

-- ── Seed Data ──────────────────────────────────────────────

INSERT INTO users (name, email, password, role) VALUES
    ('Admin User',    'admin@mis.edu',    '$2b$10$placeholder_admin',  'Admin'),
    ('Dr. Srinivasan','srinivasn@mis.edu','$2b$10$placeholder_teach1', 'Teacher'),
    ('Zhang Wei',     'zhang@mis.edu',    '$2b$10$placeholder_stud1',  'Student'),
    ('Shankar P',     'shankar@mis.edu',  '$2b$10$placeholder_stud2',  'Student');

INSERT INTO courses (course_name, instructor_id) VALUES
    ('Introduction to Databases', 2),
    ('Data Structures',           2),
    ('Distributed Systems',       2);

INSERT INTO questions (course_id, created_by, question_text, difficulty_level, status) VALUES
    (1, 2, 'What is a primary key?',                'Easy',   'approved'),
    (1, 2, 'What is normalization?',                'Medium', 'approved'),
    (1, 2, 'What is a foreign key?',                'Easy',   'approved'),
    (1, 2, 'Explain ACID properties.',              'Hard',   'approved'),
    (2, 2, 'What is a hash table?',                 'Easy',   'approved'),
    (2, 2, 'Difference between stack and queue?',   'Easy',   'approved'),
    (3, 2, 'What is horizontal fragmentation?',     'Medium', 'approved'),
    (3, 2, 'What is postgres_fdw?',                 'Medium', 'approved');

INSERT INTO options (question_id, option_text, is_correct) VALUES
    (1, 'Unique identifier for each row',    TRUE),
    (1, 'A foreign reference column',        FALSE),
    (1, 'An index on a table',               FALSE),
    (2, 'Removing data redundancy',          TRUE),
    (2, 'Adding more columns',               FALSE),
    (7, 'Splitting rows across nodes',       TRUE),
    (7, 'Splitting columns across nodes',    FALSE),
    (8, 'Extension for remote table access', TRUE),
    (8, 'A full replication tool',           FALSE);

-- FDW wiring is done AFTER all nodes are healthy.
-- Run setup-fdw.ps1 once all containers are up.
CREATE EXTENSION IF NOT EXISTS postgres_fdw;
