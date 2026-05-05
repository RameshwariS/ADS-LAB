-- ============================================================================
-- ADS LAB ALL ASSIGNMENTS - MASTER DATABASE RESTORATION SCRIPT
-- ============================================================================
-- Purpose: Recreate all assignment databases in one go
-- Run from: PostgreSQL client (psql) as superuser
-- ============================================================================

-- SETUP: Create all required databases
-- Adjust database names as needed in your application configuration files

CREATE DATABASE db23510007; -- Assignment01, A2 shared
CREATE DATABASE assignment3_db; -- Assignment3
CREATE DATABASE assignment4_db; -- Assignment4
CREATE DATABASE assignment6_db; -- Assignment06
CREATE DATABASE assignment7_db; -- Assignment07
CREATE DATABASE assignment8_db; -- Assignment08 (replication meta)

-- ============================================================================
-- DATABASE: db23510007 (Assignment01 & A2)
-- ============================================================================
\c db23510007;

-- Assignment01 tables
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100),
  email VARCHAR(150) UNIQUE,
  role VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
  productid SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  category VARCHAR(50),
  price NUMERIC(10,2),
  stock INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS notes (
  id SERIAL PRIMARY KEY,
  title VARCHAR(200),
  body TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seed A1
INSERT INTO users (name, email, role) VALUES
('Admin User', 'admin@example.com', 'Admin'),
('Alice Student', 'alice@example.com', 'Student');

INSERT INTO products (name, category, price, stock) VALUES
('Electric Kettle', 'ELC', 1500.00, 20),
('Mixer Grinder', 'ELC', 3000.00, 15);

-- Assignment02 tables (procedural, types)
CREATE TABLE test_table (
    recordnumber NUMERIC(3),
    currentdate DATE
);

CREATE OR REPLACE PROCEDURE insert_test_table()
LANGUAGE plpgsql
AS $$
DECLARE
    i INTEGER := 1;
BEGIN
    WHILE i <= 50 LOOP
        INSERT INTO test_table VALUES (i, CURRENT_DATE);
        i := i + 1;
    END LOOP;
END;
$$;

CALL insert_test_table();

CREATE TABLE product (
	productid NUMERIC(4) PRIMARY KEY,
	category CHAR(3),
	detail VARCHAR(50),
	price NUMERIC(10,2),
	stock NUMERIC(5)
);

INSERT INTO product VALUES 
(101, 'ELC', 'Electric Kettle', 1500, 20),
(102, 'ELC', 'Mixer Grinder', 3000, 15),
(103, 'FUR', 'Office Chair', 4500, 10),
(104, 'FUR', 'Study Table', 7000, 5);

CREATE OR REPLACE PROCEDURE increasePrice(x NUMERIC, y CHAR)
LANGUAGE plpgsql
AS $$
BEGIN
    UPDATE product
    SET price = price + (price * x / 100)
    WHERE category = y;
END;
$$;

CALL increasePrice(10, 'ELC');

CREATE TYPE name_type AS (name VARCHAR(50));
CREATE TYPE address_type AS (address TEXT, city TEXT, pincode TEXT, state TEXT);
CREATE TYPE course_type AS (course_id INTEGER, course_name TEXT);

CREATE TABLE name_table OF name_type;
CREATE TABLE address_table OF address_type;
CREATE TABLE course_table OF course_type;

INSERT INTO name_table VALUES ('Advanced Database Systems'), ('Postgresql ORM'), ('ADS LAB');
INSERT INTO address_table VALUES ('MG Road', 'Pune', '416416', 'Maharashtra'), ('vishram bag', 'sangli', '123453', 'Maharashtra');
INSERT INTO course_table VALUES (1, 'Machine learning'), (2, 'Cloud Computing'), (3, 'Database Management');

-- ============================================================================
-- DATABASE: assignment3_db (Assignment03 - University MIS)
-- ============================================================================
\c assignment3_db;

DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS prereq CASCADE;
DROP TABLE IF EXISTS advisor CASCADE;
DROP TABLE IF EXISTS takes CASCADE;
DROP TABLE IF EXISTS student CASCADE;
DROP TABLE IF EXISTS teaches CASCADE;
DROP TABLE IF EXISTS section CASCADE;
DROP TABLE IF EXISTS instructor CASCADE;
DROP TABLE IF EXISTS course CASCADE;
DROP TABLE IF EXISTS department CASCADE;
DROP TABLE IF EXISTS classroom CASCADE;
DROP TABLE IF EXISTS time_slot CASCADE;

CREATE TABLE classroom (
    building VARCHAR(15),
    room_number VARCHAR(7),
    capacity NUMERIC(4,0),
    PRIMARY KEY (building, room_number)
);

CREATE TABLE department (
    dept_name VARCHAR(20) PRIMARY KEY,
    building VARCHAR(15),
    budget NUMERIC(12,2) CHECK (budget > 0)
);

CREATE TABLE course (
    course_id VARCHAR(8) PRIMARY KEY,
    title VARCHAR(50),
    dept_name VARCHAR(20),
    credits NUMERIC(2,0) CHECK (credits > 0),
    FOREIGN KEY (dept_name) REFERENCES department(dept_name) ON DELETE SET NULL
);

CREATE TABLE instructor (
    ID VARCHAR(5) PRIMARY KEY,
    name VARCHAR(20) NOT NULL,
    dept_name VARCHAR(20),
    salary NUMERIC(8,2) CHECK (salary > 29000),
    FOREIGN KEY (dept_name) REFERENCES department(dept_name) ON DELETE SET NULL
);

CREATE TABLE section (
    course_id VARCHAR(8),
    sec_id VARCHAR(8),
    semester VARCHAR(6) CHECK (semester IN ('Fall', 'Winter', 'Spring', 'Summer')),
    year NUMERIC(4,0) CHECK (year > 1701 AND year < 2100),
    building VARCHAR(15),
    room_number VARCHAR(7),
    time_slot_id VARCHAR(4),
    PRIMARY KEY (course_id, sec_id, semester, year),
    FOREIGN KEY (course_id) REFERENCES course(course_id) ON DELETE CASCADE,
    FOREIGN KEY (building, room_number) REFERENCES classroom(building, room_number) ON DELETE SET NULL
);

CREATE TABLE teaches (
    ID VARCHAR(5),
    course_id VARCHAR(8),
    sec_id VARCHAR(8),
    semester VARCHAR(6),
    year NUMERIC(4,0),
    PRIMARY KEY (ID, course_id, sec_id, semester, year),
    FOREIGN KEY (course_id, sec_id, semester, year) REFERENCES section(course_id, sec_id, semester, year) ON DELETE CASCADE,
    FOREIGN KEY (ID) REFERENCES instructor(ID) ON DELETE CASCADE
);

CREATE TABLE student (
    ID VARCHAR(5) PRIMARY KEY,
    name VARCHAR(20) NOT NULL,
    dept_name VARCHAR(20),
    tot_cred NUMERIC(3,0) CHECK (tot_cred >= 0),
    FOREIGN KEY (dept_name) REFERENCES department(dept_name) ON DELETE SET NULL
);

CREATE TABLE takes (
    ID VARCHAR(5),
    course_id VARCHAR(8),
    sec_id VARCHAR(8),
    semester VARCHAR(6),
    year NUMERIC(4,0),
    grade VARCHAR(2),
    PRIMARY KEY (ID, course_id, sec_id, semester, year),
    FOREIGN KEY (course_id, sec_id, semester, year) REFERENCES section(course_id, sec_id, semester, year) ON DELETE CASCADE,
    FOREIGN KEY (ID) REFERENCES student(ID) ON DELETE CASCADE
);

CREATE TABLE advisor (
    s_id VARCHAR(5) PRIMARY KEY,
    i_id VARCHAR(5),
    FOREIGN KEY (s_id) REFERENCES student(ID) ON DELETE CASCADE,
    FOREIGN KEY (i_id) REFERENCES instructor(ID) ON DELETE SET NULL
);

CREATE TABLE time_slot (
    time_slot_id VARCHAR(4),
    day VARCHAR(1),
    start_hr NUMERIC(2) CHECK (start_hr >= 0 AND start_hr < 24),
    start_min NUMERIC(2) CHECK (start_min >= 0 AND start_min < 60),
    end_hr NUMERIC(2) CHECK (end_hr >= 0 AND end_hr < 24),
    end_min NUMERIC(2) CHECK (end_min >= 0 AND end_min < 60),
    PRIMARY KEY (time_slot_id, day, start_hr, start_min)
);

CREATE TABLE prereq (
    course_id VARCHAR(8),
    prereq_id VARCHAR(8),
    PRIMARY KEY (course_id, prereq_id),
    FOREIGN KEY (course_id) REFERENCES course(course_id) ON DELETE CASCADE,
    FOREIGN KEY (prereq_id) REFERENCES course(course_id)
);

CREATE TABLE users (
    user_id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('Admin', 'Instructor', 'Student')),
    entity_id VARCHAR(5),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seed Assignment03
INSERT INTO classroom VALUES ('Packard', '101', 500), ('Painter', '514', 10), ('Taylor', '3128', 70), ('Watson', '100', 30), ('Watson', '120', 50);
INSERT INTO department VALUES ('Biology', 'Watson', 90000), ('Comp. Sci.', 'Taylor', 100000), ('Elec. Eng.', 'Taylor', 85000), ('Finance', 'Painter', 120000), ('History', 'Painter', 50000), ('Music', 'Packard', 80000), ('Physics', 'Watson', 70000);
INSERT INTO course VALUES ('BIO-101', 'Intro. to Biology', 'Biology', 4), ('CS-101', 'Intro. to Computer Science', 'Comp. Sci.', 4), ('CS-190', 'Game Design', 'Comp. Sci.', 4), ('CS-315', 'Robotics', 'Comp. Sci.', 3), ('CS-347', 'Database System Concepts', 'Comp. Sci.', 3), ('PHY-101', 'Physical Principles', 'Physics', 4);
INSERT INTO instructor VALUES ('10101', 'Srinivasan', 'Comp. Sci.', 65000), ('12121', 'Wu', 'Finance', 90000), ('22222', 'Einstein', 'Physics', 95000);
INSERT INTO student VALUES ('00128', 'Zhang', 'Comp. Sci.', 102), ('12345', 'Shankar', 'Comp. Sci.', 32), ('54321', 'Williams', 'Comp. Sci.', 54);
INSERT INTO section VALUES ('CS-101', '1', 'Fall', 2024, 'Taylor', '3128', 'A'), ('CS-347', '1', 'Fall', 2024, 'Taylor', '3128', 'B'), ('PHY-101', '1', 'Fall', 2024, 'Watson', '100', 'C');
INSERT INTO teaches VALUES ('10101', 'CS-101', '1', 'Fall', 2024), ('10101', 'CS-347', '1', 'Fall', 2024), ('22222', 'PHY-101', '1', 'Fall', 2024);
INSERT INTO takes VALUES ('00128', 'CS-101', '1', 'Fall', 2024, 'A'), ('00128', 'CS-347', '1', 'Fall', 2024, 'A-'), ('54321', 'CS-101', '1', 'Fall', 2024, 'B+');
INSERT INTO users (username, password_hash, role) VALUES ('admin', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Admin');
INSERT INTO users (username, password_hash, role, entity_id) VALUES ('srinivasan', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Instructor', '10101');
INSERT INTO users (username, password_hash, role, entity_id) VALUES ('zhang', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Student', '00128');

-- ============================================================================
-- DATABASE: assignment4_db (Assignment04 - MCQ Examination System)
-- ============================================================================
\c assignment4_db;

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) CHECK (role IN ('Admin', 'Teacher', 'TA', 'Student')) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE courses (
    course_id SERIAL PRIMARY KEY,
    course_name VARCHAR(100) NOT NULL,
    instructor_id INTEGER REFERENCES users(id) ON DELETE SET NULL
);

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

CREATE TABLE options (
    option_id SERIAL PRIMARY KEY,
    question_id INTEGER REFERENCES questions(question_id) ON DELETE CASCADE,
    option_text TEXT NOT NULL,
    is_correct BOOLEAN DEFAULT FALSE
);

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

CREATE TABLE exam_questions (
    exam_id INTEGER REFERENCES exams(exam_id) ON DELETE CASCADE,
    question_id INTEGER REFERENCES questions(question_id) ON DELETE CASCADE,
    marks INTEGER NOT NULL,
    PRIMARY KEY (exam_id, question_id)
);

CREATE TABLE student_exam (
    attempt_id SERIAL PRIMARY KEY,
    exam_id INTEGER REFERENCES exams(exam_id) ON DELETE CASCADE,
    student_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    start_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    end_time TIMESTAMP,
    status VARCHAR(20) DEFAULT 'ongoing' CHECK (status IN ('ongoing', 'completed', 'terminated')),
    score NUMERIC(5, 2) DEFAULT 0,
    UNIQUE (exam_id, student_id)
);

CREATE TABLE student_answers (
    attempt_id INTEGER REFERENCES student_exam(attempt_id) ON DELETE CASCADE,
    question_id INTEGER REFERENCES questions(question_id) ON DELETE CASCADE,
    selected_option_id INTEGER REFERENCES options(option_id) ON DELETE CASCADE,
    PRIMARY KEY (attempt_id, question_id)
);

CREATE INDEX idx_questions_course ON questions(course_id);
CREATE INDEX idx_options_question ON options(question_id);
CREATE INDEX idx_exams_course ON exams(course_id);
CREATE INDEX idx_student_exam_exam ON student_exam(exam_id);
CREATE INDEX idx_student_exam_student ON student_exam(student_id);

-- Seed Assignment04
INSERT INTO users (name, email, password, role) VALUES
('Admin User', 'admin@example.com', '$2b$10$4ZvevxLFqO68/Dp9leYRZ.z6azj0ul1fe7jYh/z09aUDrfWFQG64G', 'Admin'),
('Dr. Smith', 'smith@example.com', '$2b$10$4ZvevxLFqO68/Dp9leYRZ.z6azj0ul1fe7jYh/z09aUDrfWFQG64G', 'Teacher'),
('TA John', 'john_ta@example.com', '$2b$10$4ZvevxLFqO68/Dp9leYRZ.z6azj0ul1fe7jYh/z09aUDrfWFQG64G', 'TA'),
('Student Alice', 'alice@example.com', '$2b$10$4ZvevxLFqO68/Dp9leYRZ.z6azj0ul1fe7jYh/z09aUDrfWFQG64G', 'Student');

INSERT INTO courses (course_name, instructor_id) VALUES ('Database Management Systems', 2), ('Algorithms & Data Structures', 2);

INSERT INTO questions (course_id, created_by, question_text, difficulty_level, status) VALUES
(1, 3, 'What does SQL stand for?', 'Easy', 'approved'),
(1, 3, 'Which of the following is NOT a NoSQL database?', 'Medium', 'approved');

INSERT INTO options (question_id, option_text, is_correct) VALUES
(1, 'Structured Query Language', TRUE), (1, 'Standard Query Language', FALSE), (1, 'Simple Query Language', FALSE), (1, 'Storage Query Language', FALSE),
(2, 'MongoDB', FALSE), (2, 'Cassandra', FALSE), (2, 'PostgreSQL', TRUE), (2, 'Redis', FALSE);

INSERT INTO exams (course_id, created_by, title, total_marks, duration_minutes, exam_mode, status) VALUES
(1, 2, 'Mid-Term DBMS Exam', 20, 30, 'flexible', 'published');

INSERT INTO exam_questions (exam_id, question_id, marks) VALUES (1, 1, 10), (1, 2, 10);

-- ============================================================================
-- DATABASE: assignment6_db (Assignment06 - Data Warehouse)
-- ============================================================================
\c assignment6_db;

CREATE TABLE dim_city(
	city_id INT PRIMARY KEY,
	city_name VARCHAR(20),
	state VARCHAR(20),
	hq_addr VARCHAR(100)
);

CREATE TABLE dim_customer(
	customer_id INT PRIMARY KEY,
	customer_name VARCHAR(20),
	customer_type VARCHAR(20),
	city_id INT,
	first_order_date DATE
);

CREATE TABLE dim_store (
	store_id INT PRIMARY KEY,
	city_id INT,
	phone VARCHAR(15)
);

CREATE TABLE dim_item (
	item_id INT PRIMARY KEY,
	description VARCHAR(100),
	size VARCHAR(20),
	weight NUMERIC,
	unit_price NUMERIC
);

CREATE TABLE dim_date(
	date_id SERIAL PRIMARY KEY,
	full_date DATE,
	day INT,
	month INT,
	quarter INT,
	year INT
);

CREATE TABLE fact_order(
	order_no INT,
	customer_id INT,
	store_id INT,
	item_id INT,
	date_id INT,
	quantity_ordered INT,
	ordered_price NUMERIC,
	FOREIGN KEY (customer_id) REFERENCES dim_customer(customer_id),
	FOREIGN KEY (store_id) REFERENCES dim_store(store_id),
	FOREIGN KEY (item_id) REFERENCES dim_item(item_id),
	FOREIGN KEY (date_id) REFERENCES dim_date(date_id)
);

-- Seed Assignment06
INSERT INTO dim_city VALUES
(1,'Pune','Maharashtra','MG Road HQ'),
(2,'Mumbai','Maharashtra','Bandra HQ'),
(3,'Delhi','Delhi','Connaught HQ');

INSERT INTO dim_store VALUES
(101,1,'7875743747'),
(102,2,'9123456780'),
(103,3,'9988776655');

INSERT INTO dim_customer VALUES
(1,'Rahul','Walk-in',1,'2024-01-10'),
(2,'Sneha','Mail-order',2,'2024-02-12'),
(3,'Amit','Dual',1,'2024-03-15');

INSERT INTO dim_item VALUES
(1,'Laptop','15 inch',2.5,60000),
(2,'Mobile','6 inch',0.3,20000),
(3,'Tablet','10 inch',0.8,30000);

INSERT INTO dim_date(full_date,day,month,quarter,year) VALUES
('2025-01-10',10,1,1,2025),
('2025-01-15',15,1,1,2025);

INSERT INTO fact_order VALUES
(1001,1,101,1,1,2,120000),
(1002,2,102,2,2,1,20000),
(1003,3,101,3,1,1,30000);

-- ============================================================================
-- DATABASE: assignment7_db (Assignment07 - Data Warehouse Sales)
-- ============================================================================
\c assignment7_db;

CREATE TABLE dimproduct (
	productkey SERIAL PRIMARY KEY,
	productaltkey VARCHAR(50),
	productname VARCHAR(100),
	productcost NUMERIC(10,2)
);

CREATE TABLE dimcustomer (
	customerid SERIAL PRIMARY KEY,
	customeraltid VARCHAR(50),
	customername VARCHAR(100),
	gender VARCHAR(10)
);

CREATE TABLE dimstores (
	storeid SERIAL PRIMARY KEY,
	storealtid VARCHAR(50),
	storename VARCHAR(100),
	storelocation VARCHAR(100),
	city VARCHAR(100),
	state VARCHAR(100),
	country VARCHAR(100)
);

CREATE TABLE dimdate (
	datekey SERIAL PRIMARY KEY,
	date DATE,
	dayofmonth INT,
	dayname VARCHAR(20),
	month INT,
	monthname VARCHAR(20),
	quarter INT,
	year INT,
	isweekday BOOLEAN,
	isholiday BOOLEAN
);

CREATE TABLE dimtime (
	timekey SERIAL PRIMARY KEY,
	timealtkey VARCHAR(50),
	hour30 INT,
	minutenumber INT,
	secondnumber INT,
	daytimebucket VARCHAR(20)
);

CREATE TABLE dimsalesperson (
	salespersonid SERIAL PRIMARY KEY,
	salespersonaltid VARCHAR(50),
	salespersonname VARCHAR(100),
	storeid INT REFERENCES dimstores(storeid),
	city VARCHAR(100),
	state VARCHAR(100),
	country VARCHAR(100)
);

CREATE TABLE factproductsales (
	transactionid SERIAL PRIMARY KEY,
	salesinvoicenumber VARCHAR(50),
	salesdatekey INT REFERENCES dimdate(datekey),
	salestimekey INT REFERENCES dimtime(timekey),
	storeid INT REFERENCES dimstores(storeid),
	customerid INT REFERENCES dimcustomer(customerid),
	productid INT REFERENCES dimproduct(productkey),
	salespersonid INT REFERENCES dimsalesperson(salespersonid),
	quantity INT,
	totalamount NUMERIC(10,2)
);

-- Seed Assignment07
INSERT INTO dimstores (storealtid, storename, storelocation, city, state, country) VALUES
('s1', 'xmart mumbai', 'mall road', 'mumbai', 'maharashtra', 'india'),
('s2', 'xmart pune', 'mg road', 'pune', 'maharashtra', 'india');

INSERT INTO dimproduct (productaltkey, productname, productcost) VALUES
('p1', 'laptop', 50000),
('p2', 'mobile', 20000),
('p3', 'shoes', 3000);

INSERT INTO dimcustomer (customeraltid, customername, gender) VALUES
('c1', 'amit', 'male'),
('c2', 'sneha', 'female'),
('c3', 'raj', 'male');

INSERT INTO dimdate (date, dayofmonth, dayname, month, monthname, quarter, year, isweekday, isholiday) VALUES
('2026-02-22', 22, 'sunday', 2, 'february', 1, 2026, false, false),
('2026-02-23', 23, 'monday', 2, 'february', 1, 2026, true, false);

INSERT INTO dimtime (timealtkey, hour30, minutenumber, secondnumber, daytimebucket) VALUES
('t1', 10, 30, 0, 'morning'),
('t2', 15, 45, 0, 'afternoon');

INSERT INTO dimsalesperson (salespersonaltid, salespersonname, storeid, city, state, country) VALUES
('sp1', 'rohit', 1, 'mumbai', 'maharashtra', 'india'),
('sp2', 'neha', 2, 'pune', 'maharashtra', 'india');

INSERT INTO factproductsales
(salesinvoicenumber, salesdatekey, salestimekey, storeid, customerid, productid, salespersonid, quantity, totalamount)
VALUES
('inv001', 1, 1, 1, 1, 1, 1, 1, 55000),
('inv002', 2, 2, 2, 2, 2, 2, 2, 45000),
('inv003', 1, 2, 1, 3, 3, 1, 3, 9000);

-- ============================================================================
-- DATABASE: assignment8_db (Assignment08 - Replication Setup)
-- ============================================================================
\c assignment8_db;

-- Meta table for replication status tracking
CREATE TABLE IF NOT EXISTS replication_status (
    node_id INT PRIMARY KEY,
    node_name VARCHAR(50),
    role VARCHAR(20),
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO replication_status (node_id, node_name, role) VALUES
(1, 'PRIMARY', 'primary'),
(2, 'REPLICA_NODE2', 'replica'),
(3, 'REPLICA_NODE3', 'replica');

-- ============================================================================
-- RESTORATION COMPLETE
-- ============================================================================
-- All databases have been created and seeded successfully!
-- 
-- Connection strings for backends:
-- - A1/A2: psql -U postgres -d db23510007
-- - A3:    psql -U postgres -d assignment3_db
-- - A4:    psql -U postgres -d assignment4_db
-- - A6:    psql -U postgres -d assignment6_db
-- - A7:    psql -U postgres -d assignment7_db
-- - A8:    psql -U postgres -d assignment8_db
-- ============================================================================
