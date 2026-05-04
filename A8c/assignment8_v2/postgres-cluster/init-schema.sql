-- ============================================================
-- 01-schema.sql
-- Runs automatically inside every node on first start.
-- Creates the pglogical extension + all application tables.
-- ============================================================

-- Enable pglogical extension
CREATE EXTENSION IF NOT EXISTS pglogical;

-- ─────────────────────────────────────────────────────────────
-- ASSIGNMENT 3 — Student MIS Tables
-- ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS users (
    id         SERIAL PRIMARY KEY,
    name       VARCHAR(100)  NOT NULL,
    email      VARCHAR(100)  UNIQUE NOT NULL,
    password   VARCHAR(255)  NOT NULL,
    role       VARCHAR(20)   DEFAULT 'student'
                             CHECK (role IN ('student','teacher','admin')),
    created_at TIMESTAMP     DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS courses (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    code        VARCHAR(20)  UNIQUE NOT NULL,
    description TEXT,
    teacher_id  INT          REFERENCES users(id) ON DELETE SET NULL,
    created_at  TIMESTAMP    DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS enrollments (
    id          SERIAL PRIMARY KEY,
    student_id  INT REFERENCES users(id)    ON DELETE CASCADE,
    course_id   INT REFERENCES courses(id)  ON DELETE CASCADE,
    enrolled_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(student_id, course_id)
);

CREATE TABLE IF NOT EXISTS attendance (
    id         SERIAL PRIMARY KEY,
    student_id INT  REFERENCES users(id)   ON DELETE CASCADE,
    course_id  INT  REFERENCES courses(id) ON DELETE CASCADE,
    date       DATE NOT NULL,
    status     VARCHAR(10) DEFAULT 'present'
                           CHECK (status IN ('present','absent','late')),
    UNIQUE(student_id, course_id, date)
);

CREATE TABLE IF NOT EXISTS grades (
    id           SERIAL PRIMARY KEY,
    student_id   INT REFERENCES users(id)   ON DELETE CASCADE,
    course_id    INT REFERENCES courses(id) ON DELETE CASCADE,
    marks        NUMERIC(5,2),
    grade_letter VARCHAR(2),
    updated_at   TIMESTAMP DEFAULT NOW(),
    UNIQUE(student_id, course_id)
);

-- ─────────────────────────────────────────────────────────────
-- ASSIGNMENT 4 — MCQ / Exam System Tables
-- ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS mcq_users (
    id              SERIAL PRIMARY KEY,
    username        VARCHAR(50)  UNIQUE NOT NULL,
    email           VARCHAR(100) UNIQUE NOT NULL,
    password        VARCHAR(255) NOT NULL,
    role            VARCHAR(20)  DEFAULT 'student'
                                 CHECK (role IN ('student','teacher','admin')),
    profile_picture VARCHAR(255),
    created_at      TIMESTAMP    DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mcq_courses (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    description TEXT,
    teacher_id  INT REFERENCES mcq_users(id) ON DELETE SET NULL,
    created_at  TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS questions (
    id             SERIAL PRIMARY KEY,
    course_id      INT REFERENCES mcq_courses(id) ON DELETE CASCADE,
    question_text  TEXT NOT NULL,
    option_a       VARCHAR(255) NOT NULL,
    option_b       VARCHAR(255) NOT NULL,
    option_c       VARCHAR(255),
    option_d       VARCHAR(255),
    correct_answer CHAR(1) NOT NULL CHECK (correct_answer IN ('A','B','C','D')),
    marks          INT DEFAULT 1,
    created_at     TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS exams (
    id               SERIAL PRIMARY KEY,
    title            VARCHAR(150) NOT NULL,
    course_id        INT  REFERENCES mcq_courses(id) ON DELETE CASCADE,
    created_by       INT  REFERENCES mcq_users(id)   ON DELETE SET NULL,
    duration_minutes INT  DEFAULT 60,
    total_marks      INT  DEFAULT 100,
    start_time       TIMESTAMP,
    end_time         TIMESTAMP,
    status           VARCHAR(20) DEFAULT 'draft'
                                 CHECK (status IN ('draft','published','closed')),
    created_at       TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS exam_questions (
    exam_id     INT REFERENCES exams(id)     ON DELETE CASCADE,
    question_id INT REFERENCES questions(id) ON DELETE CASCADE,
    PRIMARY KEY (exam_id, question_id)
);

CREATE TABLE IF NOT EXISTS student_exams (
    id           SERIAL PRIMARY KEY,
    student_id   INT REFERENCES mcq_users(id) ON DELETE CASCADE,
    exam_id      INT REFERENCES exams(id)     ON DELETE CASCADE,
    score        NUMERIC(5,2),
    submitted_at TIMESTAMP,
    status       VARCHAR(20) DEFAULT 'not_started'
                             CHECK (status IN ('not_started','in_progress','submitted')),
    UNIQUE(student_id, exam_id)
);

CREATE TABLE IF NOT EXISTS student_answers (
    id              SERIAL PRIMARY KEY,
    student_exam_id INT REFERENCES student_exams(id) ON DELETE CASCADE,
    question_id     INT REFERENCES questions(id)     ON DELETE CASCADE,
    selected_answer CHAR(1) CHECK (selected_answer IN ('A','B','C','D')),
    is_correct      BOOLEAN,
    UNIQUE(student_exam_id, question_id)
);

-- ─────────────────────────────────────────────────────────────
-- Seed demo data  (password hash = '123123')
-- ─────────────────────────────────────────────────────────────

INSERT INTO users (name, email, password, role) VALUES
('Admin',        'admin@mis.com',   '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'admin'),
('Dr. Smith',    'teacher@mis.com', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'teacher'),
('Alice Student','alice@mis.com',   '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'student')
ON CONFLICT (email) DO NOTHING;

INSERT INTO courses (name, code, description, teacher_id) VALUES
('Database Systems', 'CS301', 'Relational databases and SQL', 2),
('Web Technologies', 'CS302', 'HTML, CSS, JavaScript',       2)
ON CONFLICT (code) DO NOTHING;

INSERT INTO mcq_users (username, email, password, role) VALUES
('admin_mcq',   'admin@mcq.com',   '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'admin'),
('teacher_mcq', 'teacher@mcq.com', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'teacher'),
('student_mcq', 'student@mcq.com', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'student')
ON CONFLICT (email) DO NOTHING;

INSERT INTO mcq_courses (name, description, teacher_id) VALUES
('Data Structures', 'Stacks, Queues, Trees', 2),
('OS Fundamentals', 'Processes and Memory',  2)
ON CONFLICT DO NOTHING;
