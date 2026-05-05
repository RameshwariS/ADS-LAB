-- Online MCQ Examination System Schema (from Assignment4)

-- 1. Users Table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) CHECK (role IN ('Admin', 'Teacher', 'TA', 'Student')) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Courses Table
CREATE TABLE courses (
    course_id SERIAL PRIMARY KEY,
    course_name VARCHAR(100) NOT NULL,
    instructor_id INTEGER REFERENCES users(id) ON DELETE SET NULL
);

-- 3. Questions Table
CREATE TABLE questions (
    question_id SERIAL PRIMARY KEY,
    course_id INTEGER REFERENCES courses(course_id) ON DELETE CASCADE,
    created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    question_text TEXT NOT NULL,
    question_type VARCHAR(50) DEFAULT 'MCQ',
    image_url TEXT,
    difficulty_level VARCHAR(20) CHECK (difficulty_level IN ('Easy', 'Medium', 'Hard')),
    status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'approved', 'rejected')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Options Table
CREATE TABLE options (
    option_id SERIAL PRIMARY KEY,
    question_id INTEGER REFERENCES questions(question_id) ON DELETE CASCADE,
    option_text TEXT NOT NULL,
    is_correct BOOLEAN DEFAULT FALSE
);

-- 5. Exams Table
CREATE TABLE exams (
    exam_id SERIAL PRIMARY KEY,
    course_id INTEGER REFERENCES courses(course_id) ON DELETE CASCADE,
    created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    title VARCHAR(150) NOT NULL,
    total_marks INTEGER NOT NULL,
    duration_minutes INTEGER NOT NULL,
    start_time TIMESTAMP,
    end_time TIMESTAMP,
    exam_mode VARCHAR(20) CHECK (exam_mode IN ('fixed_time', 'flexible')),
    status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'completed')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. Exam Questions Table (Junction)
CREATE TABLE exam_questions (
    exam_id INTEGER REFERENCES exams(exam_id) ON DELETE CASCADE,
    question_id INTEGER REFERENCES questions(question_id) ON DELETE CASCADE,
    marks INTEGER NOT NULL,
    PRIMARY KEY (exam_id, question_id)
);

-- 7. Student Exam (Attempts)
CREATE TABLE student_exam (
    attempt_id SERIAL PRIMARY KEY,
    exam_id INTEGER REFERENCES exams(exam_id) ON DELETE CASCADE,
    student_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    start_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    end_time TIMESTAMP,
    status VARCHAR(20) DEFAULT 'ongoing' CHECK (status IN ('ongoing', 'completed', 'terminated')),
    score NUMERIC(5, 2) DEFAULT 0,
    UNIQUE (exam_id, student_id) -- Only one attempt per student per exam
);

-- 8. Student Answers Table
CREATE TABLE student_answers (
    attempt_id INTEGER REFERENCES student_exam(attempt_id) ON DELETE CASCADE,
    question_id INTEGER REFERENCES questions(question_id) ON DELETE CASCADE,
    selected_option_id INTEGER REFERENCES options(option_id) ON DELETE CASCADE,
    PRIMARY KEY (attempt_id, question_id)
);

-- Indexes for performance
CREATE INDEX idx_questions_course ON questions(course_id);
CREATE INDEX idx_options_question ON options(question_id);
CREATE INDEX idx_exams_course ON exams(course_id);
CREATE INDEX idx_student_exam_exam ON student_exam(exam_id);
CREATE INDEX idx_student_exam_student ON student_exam(student_id);
