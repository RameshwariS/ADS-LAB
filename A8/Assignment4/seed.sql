-- Seed Data for MCQ Examination System

-- 1. Insert Users ($2b$10$YourHashedPassword - using plain password 'password123' for demonstration, bcrypt hash will be used in app)
-- Note: In real scenarios, passwords MUST be hashed.
INSERT INTO users (name, email, password, role) VALUES
('Admin User', 'admin@example.com', '$2b$10$4ZvevxLFqO68/Dp9leYRZ.z6azj0ul1fe7jYh/z09aUDrfWFQG64G', 'Admin'),
('Dr. Smith', 'smith@example.com', '$2b$10$4ZvevxLFqO68/Dp9leYRZ.z6azj0ul1fe7jYh/z09aUDrfWFQG64G', 'Teacher'),
('TA John', 'john_ta@example.com', '$2b$10$4ZvevxLFqO68/Dp9leYRZ.z6azj0ul1fe7jYh/z09aUDrfWFQG64G', 'TA'),
('Student Alice', 'alice@example.com', '$2b$10$4ZvevxLFqO68/Dp9leYRZ.z6azj0ul1fe7jYh/z09aUDrfWFQG64G', 'Student');

-- 2. Insert Courses
INSERT INTO courses (course_name, instructor_id) VALUES
('Database Management Systems', 2),
('Algorithms & Data Structures', 2);

-- 3. Insert Questions (Drafts by TA)
INSERT INTO questions (course_id, created_by, question_text, difficulty_level, status) VALUES
(1, 3, 'What does SQL stand for?', 'Easy', 'approved'),
(1, 3, 'Which of the following is NOT a NoSQL database?', 'Medium', 'approved');

-- 4. Insert Options for SQL question
INSERT INTO options (question_id, option_text, is_correct) VALUES
(1, 'Structured Query Language', TRUE),
(1, 'Standard Query Language', FALSE),
(1, 'Simple Query Language', FALSE),
(1, 'Storage Query Language', FALSE);

-- 5. Insert Options for NoSQL question
INSERT INTO options (question_id, option_text, is_correct) VALUES
(2, 'MongoDB', FALSE),
(2, 'Cassandra', FALSE),
(2, 'PostgreSQL', TRUE),
(2, 'Redis', FALSE);

-- 6. Insert Exams
INSERT INTO exams (course_id, created_by, title, total_marks, duration_minutes, exam_mode, status) VALUES
(1, 2, 'Mid-Term DBMS Exam', 20, 30, 'flexible', 'published');

-- 7. Assign Questions to Exam
INSERT INTO exam_questions (exam_id, question_id, marks) VALUES
(1, 1, 10),
(1, 2, 10);
