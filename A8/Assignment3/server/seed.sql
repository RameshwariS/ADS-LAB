-- Sample Seed Data for University MIS

-- Classrooms
INSERT INTO classroom VALUES ('Packard', '101', 500), ('Painter', '514', 10), ('Taylor', '3128', 70), ('Watson', '100', 30), ('Watson', '120', 50);

-- Departments
INSERT INTO department VALUES ('Biology', 'Watson', 90000), ('Comp. Sci.', 'Taylor', 100000), ('Elec. Eng.', 'Taylor', 85000), ('Finance', 'Painter', 120000), ('History', 'Painter', 50000), ('Music', 'Packard', 80000), ('Physics', 'Watson', 70000);

-- Courses
INSERT INTO course VALUES ('BIO-101', 'Intro. to Biology', 'Biology', 4), ('BIO-301', 'Genetics', 'Biology', 4), ('BIO-399', 'Computational Biology', 'Biology', 3), ('CS-101', 'Intro. to Computer Science', 'Comp. Sci.', 4), ('CS-190', 'Game Design', 'Comp. Sci.', 4), ('CS-315', 'Robotics', 'Comp. Sci.', 3), ('CS-319', 'Image Processing', 'Comp. Sci.', 3), ('CS-347', 'Database System Concepts', 'Comp. Sci.', 3), ('EE-181', 'Intro. to Digital Systems', 'Elec. Eng.', 3), ('FIN-201', 'Investment Banking', 'Finance', 3), ('HIS-351', 'World History', 'History', 3), ('MU-199', 'Music Video Production', 'Music', 3), ('PHY-101', 'Physical Principles', 'Physics', 4);

-- Instructors
INSERT INTO instructor VALUES ('10101', 'Srinivasan', 'Comp. Sci.', 65000), ('12121', 'Wu', 'Finance', 90000), ('15151', 'Mozart', 'Music', 40000), ('22222', 'Einstein', 'Physics', 95000), ('32343', 'El Said', 'History', 60000), ('33456', 'Gold', 'Physics', 87000), ('45565', 'Katz', 'Comp. Sci.', 75000), ('58583', 'Califieri', 'History', 62000), ('76543', 'Singh', 'Comp. Sci.', 80000), ('76766', 'Crick', 'Biology', 72000), ('83821', 'Brandt', 'Comp. Sci.', 92000), ('98345', 'Kim', 'Elec. Eng.', 80000);

-- Students
INSERT INTO student VALUES ('00128', 'Zhang', 'Comp. Sci.', 102), ('12345', 'Shankar', 'Comp. Sci.', 32), ('19991', 'Brandt', 'History', 80), ('23121', 'Chavez', 'Finance', 110), ('44553', 'Peltier', 'Physics', 56), ('45678', 'Levy', 'Physics', 46), ('54321', 'Williams', 'Comp. Sci.', 54), ('55739', 'Sanchez', 'Music', 38), ('70557', 'Snow', 'Physics', 0), ('76543', 'Brown', 'Comp. Sci.', 58), ('76653', 'Aoi', 'Elec. Eng.', 60), ('98765', 'Bourier', 'Comp. Sci.', 98), ('98988', 'Tanaka', 'Biology', 120);

-- Users (Password is 'password123' for all hashed using bcrypt)
-- Admin
INSERT INTO users (username, password_hash, role) VALUES ('admin', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Admin');

-- Instructors
INSERT INTO users (username, password_hash, role, entity_id) VALUES 
('srinivasan', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Instructor', '10101'),
('wu', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Instructor', '12121'),
('mozart', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Instructor', '15151'),
('einstein', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Instructor', '22222'),
('elsaid', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Instructor', '32343'),
('gold', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Instructor', '33456'),
('katz', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Instructor', '45565'),
('califieri', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Instructor', '58583'),
('singh', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Instructor', '76543'),
('crick', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Instructor', '76766'),
('brandt_i', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Instructor', '83821'),
('kim', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Instructor', '98345');

-- Students
INSERT INTO users (username, password_hash, role, entity_id) VALUES 
('zhang', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Student', '00128'),
('shankar', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Student', '12345'),
('brandt_s', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Student', '19991'),
('chavez', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Student', '23121'),
('peltier', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Student', '44553'),
('levy', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Student', '45678'),
('williams', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Student', '54321'),
('sanchez', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Student', '55739'),
('snow', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Student', '70557'),
('brown', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Student', '76543'),
('aoi', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Student', '76653'),
('bourier', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Student', '98765'),
('tanaka', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Student', '98988');

-- Sections
INSERT INTO section VALUES ('CS-101', '1', 'Fall', 2024, 'Taylor', '3128', 'A'), ('CS-347', '1', 'Fall', 2024, 'Taylor', '3128', 'B'), ('PHY-101', '1', 'Fall', 2024, 'Watson', '100', 'C');

-- Teaches
INSERT INTO teaches VALUES ('10101', 'CS-101', '1', 'Fall', 2024), ('10101', 'CS-347', '1', 'Fall', 2024), ('22222', 'PHY-101', '1', 'Fall', 2024);

-- Takes
INSERT INTO takes VALUES ('00128', 'CS-101', '1', 'Fall', 2024, 'A'), ('00128', 'CS-347', '1', 'Fall', 2024, 'A-'), ('54321', 'CS-101', '1', 'Fall', 2024, 'B+');
