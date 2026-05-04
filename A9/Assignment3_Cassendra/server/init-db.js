const cassandra = require('cassandra-driver');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const host = process.env.CASSANDRA_HOST || '127.0.0.1';
const port = Number(process.env.CASSANDRA_PORT || 9042);
const datacenter = process.env.CASSANDRA_DATACENTER || 'datacenter1';
const username = process.env.CASSANDRA_USER || 'cassandra';
const password = process.env.CASSANDRA_PASSWORD || 'cassandra';

const clientWithoutKeyspace = new cassandra.Client({
    contactPoints: [host],
    localDataCenter: datacenter,
    protocolOptions: {
        port
    },
    credentials: { username, password }
});

const schemaQueries = [
    `CREATE KEYSPACE IF NOT EXISTS university_db WITH replication = {'class': 'SimpleStrategy', 'replication_factor': 1};`,
    `USE university_db;`,
    `DROP TABLE IF EXISTS users;`,
    `DROP TABLE IF EXISTS prereq;`,
    `DROP TABLE IF EXISTS advisor;`,
    `DROP TABLE IF EXISTS takes;`,
    `DROP TABLE IF EXISTS teaches;`,
    `DROP TABLE IF EXISTS section;`,
    `DROP TABLE IF EXISTS student;`,
    `DROP TABLE IF EXISTS instructor;`,
    `DROP TABLE IF EXISTS course;`,
    `DROP TABLE IF EXISTS department;`,
    `DROP TABLE IF EXISTS classroom;`,
    `DROP TABLE IF EXISTS time_slot;`,
    
    `CREATE TABLE classroom (building text, room_number text, capacity int, primary key ((building, room_number)));`,
    `CREATE TABLE department (dept_name text primary key, building text, budget decimal);`,
    `CREATE TABLE course (course_id text primary key, title text, dept_name text, credits int);`,
    `CREATE TABLE instructor (ID text primary key, name text, dept_name text, salary decimal);`,
    `CREATE TABLE student (ID text primary key, name text, dept_name text, tot_cred int);`,
    `CREATE TABLE section (course_id text, sec_id text, semester text, year int, building text, room_number text, time_slot_id text, primary key ((course_id, sec_id, semester, year)));`,
    `CREATE TABLE teaches (ID text, course_id text, sec_id text, semester text, year int, primary key ((ID, course_id, sec_id, semester, year)));`,
    `CREATE TABLE takes (ID text, course_id text, sec_id text, semester text, year int, grade text, primary key ((ID, course_id, sec_id, semester, year)));`,
    `CREATE TABLE advisor (s_id text primary key, i_id text);`,
    `CREATE TABLE time_slot (time_slot_id text, day text, start_hr int, start_min int, end_hr int, end_min int, primary key ((time_slot_id, day, start_hr, start_min)));`,
    `CREATE TABLE prereq (course_id text, prereq_id text, primary key ((course_id, prereq_id)));`,
    `CREATE TABLE users (username text primary key, password_hash text, role text, entity_id text, created_at timestamp);`,
    
    // Index creation to help with ALLOW FILTERING / basic queries
    `CREATE INDEX IF NOT EXISTS takes_id_idx ON takes (ID);`,
    `CREATE INDEX IF NOT EXISTS teaches_id_idx ON teaches (ID);`,
    `CREATE INDEX IF NOT EXISTS course_dept_idx ON course (dept_name);`,
    `CREATE INDEX IF NOT EXISTS student_dept_idx ON student (dept_name);`
];

const seedQueries = [
    `INSERT INTO classroom (building, room_number, capacity) VALUES ('Packard', '101', 500);`,
    `INSERT INTO classroom (building, room_number, capacity) VALUES ('Painter', '514', 10);`,
    `INSERT INTO classroom (building, room_number, capacity) VALUES ('Taylor', '3128', 70);`,
    `INSERT INTO classroom (building, room_number, capacity) VALUES ('Watson', '100', 30);`,
    `INSERT INTO classroom (building, room_number, capacity) VALUES ('Watson', '120', 50);`,
    
    `INSERT INTO department (dept_name, building, budget) VALUES ('Biology', 'Watson', 90000);`,
    `INSERT INTO department (dept_name, building, budget) VALUES ('Comp. Sci.', 'Taylor', 100000);`,
    `INSERT INTO department (dept_name, building, budget) VALUES ('Elec. Eng.', 'Taylor', 85000);`,
    `INSERT INTO department (dept_name, building, budget) VALUES ('Finance', 'Painter', 120000);`,
    `INSERT INTO department (dept_name, building, budget) VALUES ('History', 'Painter', 50000);`,
    `INSERT INTO department (dept_name, building, budget) VALUES ('Music', 'Packard', 80000);`,
    `INSERT INTO department (dept_name, building, budget) VALUES ('Physics', 'Watson', 70000);`,
    
    `INSERT INTO course (course_id, title, dept_name, credits) VALUES ('BIO-101', 'Intro. to Biology', 'Biology', 4);`,
    `INSERT INTO course (course_id, title, dept_name, credits) VALUES ('BIO-301', 'Genetics', 'Biology', 4);`,
    `INSERT INTO course (course_id, title, dept_name, credits) VALUES ('BIO-399', 'Computational Biology', 'Biology', 3);`,
    `INSERT INTO course (course_id, title, dept_name, credits) VALUES ('CS-101', 'Intro. to Computer Science', 'Comp. Sci.', 4);`,
    `INSERT INTO course (course_id, title, dept_name, credits) VALUES ('CS-190', 'Game Design', 'Comp. Sci.', 4);`,
    `INSERT INTO course (course_id, title, dept_name, credits) VALUES ('CS-315', 'Robotics', 'Comp. Sci.', 3);`,
    `INSERT INTO course (course_id, title, dept_name, credits) VALUES ('CS-319', 'Image Processing', 'Comp. Sci.', 3);`,
    `INSERT INTO course (course_id, title, dept_name, credits) VALUES ('CS-347', 'Database System Concepts', 'Comp. Sci.', 3);`,
    `INSERT INTO course (course_id, title, dept_name, credits) VALUES ('EE-181', 'Intro. to Digital Systems', 'Elec. Eng.', 3);`,
    `INSERT INTO course (course_id, title, dept_name, credits) VALUES ('FIN-201', 'Investment Banking', 'Finance', 3);`,
    `INSERT INTO course (course_id, title, dept_name, credits) VALUES ('HIS-351', 'World History', 'History', 3);`,
    `INSERT INTO course (course_id, title, dept_name, credits) VALUES ('MU-199', 'Music Video Production', 'Music', 3);`,
    `INSERT INTO course (course_id, title, dept_name, credits) VALUES ('PHY-101', 'Physical Principles', 'Physics', 4);`,

    `INSERT INTO instructor (ID, name, dept_name, salary) VALUES ('10101', 'Srinivasan', 'Comp. Sci.', 65000);`,
    `INSERT INTO instructor (ID, name, dept_name, salary) VALUES ('12121', 'Wu', 'Finance', 90000);`,
    `INSERT INTO instructor (ID, name, dept_name, salary) VALUES ('15151', 'Mozart', 'Music', 40000);`,
    `INSERT INTO instructor (ID, name, dept_name, salary) VALUES ('22222', 'Einstein', 'Physics', 95000);`,
    `INSERT INTO instructor (ID, name, dept_name, salary) VALUES ('32343', 'El Said', 'History', 60000);`,
    `INSERT INTO instructor (ID, name, dept_name, salary) VALUES ('33456', 'Gold', 'Physics', 87000);`,
    `INSERT INTO instructor (ID, name, dept_name, salary) VALUES ('45565', 'Katz', 'Comp. Sci.', 75000);`,
    `INSERT INTO instructor (ID, name, dept_name, salary) VALUES ('58583', 'Califieri', 'History', 62000);`,
    `INSERT INTO instructor (ID, name, dept_name, salary) VALUES ('76543', 'Singh', 'Comp. Sci.', 80000);`,
    `INSERT INTO instructor (ID, name, dept_name, salary) VALUES ('76766', 'Crick', 'Biology', 72000);`,
    `INSERT INTO instructor (ID, name, dept_name, salary) VALUES ('83821', 'Brandt', 'Comp. Sci.', 92000);`,
    `INSERT INTO instructor (ID, name, dept_name, salary) VALUES ('98345', 'Kim', 'Elec. Eng.', 80000);`,
    
    `INSERT INTO student (ID, name, dept_name, tot_cred) VALUES ('00128', 'Zhang', 'Comp. Sci.', 102);`,
    `INSERT INTO student (ID, name, dept_name, tot_cred) VALUES ('12345', 'Shankar', 'Comp. Sci.', 32);`,
    `INSERT INTO student (ID, name, dept_name, tot_cred) VALUES ('19991', 'Brandt', 'History', 80);`,
    `INSERT INTO student (ID, name, dept_name, tot_cred) VALUES ('23121', 'Chavez', 'Finance', 110);`,
    `INSERT INTO student (ID, name, dept_name, tot_cred) VALUES ('44553', 'Peltier', 'Physics', 56);`,
    `INSERT INTO student (ID, name, dept_name, tot_cred) VALUES ('45678', 'Levy', 'Physics', 46);`,
    `INSERT INTO student (ID, name, dept_name, tot_cred) VALUES ('54321', 'Williams', 'Comp. Sci.', 54);`,
    `INSERT INTO student (ID, name, dept_name, tot_cred) VALUES ('55739', 'Sanchez', 'Music', 38);`,
    `INSERT INTO student (ID, name, dept_name, tot_cred) VALUES ('70557', 'Snow', 'Physics', 0);`,
    `INSERT INTO student (ID, name, dept_name, tot_cred) VALUES ('76543', 'Brown', 'Comp. Sci.', 58);`,
    `INSERT INTO student (ID, name, dept_name, tot_cred) VALUES ('76653', 'Aoi', 'Elec. Eng.', 60);`,
    `INSERT INTO student (ID, name, dept_name, tot_cred) VALUES ('98765', 'Bourier', 'Comp. Sci.', 98);`,
    `INSERT INTO student (ID, name, dept_name, tot_cred) VALUES ('98988', 'Tanaka', 'Biology', 120);`,

    `INSERT INTO section (course_id, sec_id, semester, year, building, room_number, time_slot_id) VALUES ('CS-101', '1', 'Fall', 2024, 'Taylor', '3128', 'A');`,
    `INSERT INTO section (course_id, sec_id, semester, year, building, room_number, time_slot_id) VALUES ('CS-347', '1', 'Fall', 2024, 'Taylor', '3128', 'B');`,
    `INSERT INTO section (course_id, sec_id, semester, year, building, room_number, time_slot_id) VALUES ('PHY-101', '1', 'Fall', 2024, 'Watson', '100', 'C');`,
    
    `INSERT INTO teaches (ID, course_id, sec_id, semester, year) VALUES ('10101', 'CS-101', '1', 'Fall', 2024);`,
    `INSERT INTO teaches (ID, course_id, sec_id, semester, year) VALUES ('10101', 'CS-347', '1', 'Fall', 2024);`,
    `INSERT INTO teaches (ID, course_id, sec_id, semester, year) VALUES ('22222', 'PHY-101', '1', 'Fall', 2024);`,
    
    `INSERT INTO takes (ID, course_id, sec_id, semester, year, grade) VALUES ('00128', 'CS-101', '1', 'Fall', 2024, 'A');`,
    `INSERT INTO takes (ID, course_id, sec_id, semester, year, grade) VALUES ('00128', 'CS-347', '1', 'Fall', 2024, 'A-');`,
    `INSERT INTO takes (ID, course_id, sec_id, semester, year, grade) VALUES ('54321', 'CS-101', '1', 'Fall', 2024, 'B+');`,
    
    `INSERT INTO users (username, password_hash, role, entity_id, created_at) VALUES ('admin', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Admin', null, toTimestamp(now()));`,
    
    `INSERT INTO users (username, password_hash, role, entity_id, created_at) VALUES ('srinivasan', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Instructor', '10101', toTimestamp(now()));`,
    `INSERT INTO users (username, password_hash, role, entity_id, created_at) VALUES ('wu', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Instructor', '12121', toTimestamp(now()));`,
    `INSERT INTO users (username, password_hash, role, entity_id, created_at) VALUES ('mozart', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Instructor', '15151', toTimestamp(now()));`,
    `INSERT INTO users (username, password_hash, role, entity_id, created_at) VALUES ('einstein', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Instructor', '22222', toTimestamp(now()));`,
    `INSERT INTO users (username, password_hash, role, entity_id, created_at) VALUES ('elsaid', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Instructor', '32343', toTimestamp(now()));`,
    `INSERT INTO users (username, password_hash, role, entity_id, created_at) VALUES ('gold', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Instructor', '33456', toTimestamp(now()));`,
    `INSERT INTO users (username, password_hash, role, entity_id, created_at) VALUES ('katz', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Instructor', '45565', toTimestamp(now()));`,
    `INSERT INTO users (username, password_hash, role, entity_id, created_at) VALUES ('califieri', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Instructor', '58583', toTimestamp(now()));`,
    `INSERT INTO users (username, password_hash, role, entity_id, created_at) VALUES ('singh', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Instructor', '76543', toTimestamp(now()));`,
    `INSERT INTO users (username, password_hash, role, entity_id, created_at) VALUES ('crick', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Instructor', '76766', toTimestamp(now()));`,
    `INSERT INTO users (username, password_hash, role, entity_id, created_at) VALUES ('brandt_i', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Instructor', '83821', toTimestamp(now()));`,
    `INSERT INTO users (username, password_hash, role, entity_id, created_at) VALUES ('kim', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Instructor', '98345', toTimestamp(now()));`,

    `INSERT INTO users (username, password_hash, role, entity_id, created_at) VALUES ('zhang', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Student', '00128', toTimestamp(now()));`,
    `INSERT INTO users (username, password_hash, role, entity_id, created_at) VALUES ('shankar', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Student', '12345', toTimestamp(now()));`,
    `INSERT INTO users (username, password_hash, role, entity_id, created_at) VALUES ('brandt_s', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Student', '19991', toTimestamp(now()));`,
    `INSERT INTO users (username, password_hash, role, entity_id, created_at) VALUES ('chavez', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Student', '23121', toTimestamp(now()));`,
    `INSERT INTO users (username, password_hash, role, entity_id, created_at) VALUES ('peltier', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Student', '44553', toTimestamp(now()));`,
    `INSERT INTO users (username, password_hash, role, entity_id, created_at) VALUES ('levy', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Student', '45678', toTimestamp(now()));`,
    `INSERT INTO users (username, password_hash, role, entity_id, created_at) VALUES ('williams', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Student', '54321', toTimestamp(now()));`,
    `INSERT INTO users (username, password_hash, role, entity_id, created_at) VALUES ('sanchez', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Student', '55739', toTimestamp(now()));`,
    `INSERT INTO users (username, password_hash, role, entity_id, created_at) VALUES ('snow', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Student', '70557', toTimestamp(now()));`,
    `INSERT INTO users (username, password_hash, role, entity_id, created_at) VALUES ('brown', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Student', '76543', toTimestamp(now()));`,
    `INSERT INTO users (username, password_hash, role, entity_id, created_at) VALUES ('aoi', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Student', '76653', toTimestamp(now()));`,
    `INSERT INTO users (username, password_hash, role, entity_id, created_at) VALUES ('bourier', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Student', '98765', toTimestamp(now()));`,
    `INSERT INTO users (username, password_hash, role, entity_id, created_at) VALUES ('tanaka', '$2b$10$MUrTU3J1GVLO9nozLSfOK.cYa9dokL1E6XFMMOS.ekBUyCdbiss3y', 'Student', '98988', toTimestamp(now()));`
];

async function initDb() {
    try {
        await clientWithoutKeyspace.connect();
        
        console.log('Executing schema queries...');
        for (const query of schemaQueries) {
            await clientWithoutKeyspace.execute(query);
        }

        console.log('Executing seed queries...');
        for (const query of seedQueries) {
            await clientWithoutKeyspace.execute(query);
        }

        console.log('Cassandra database initialized successfully!');
        process.exit(0);
    } catch (err) {
        console.error('Error during init:', err);
        process.exit(1);
    }
}

initDb();
