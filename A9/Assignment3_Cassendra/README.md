# Student Management Information System (MIS) Portal

A complete web-enabled University MIS based on the Korth Database book schema.

## Features
- **JWT Authentication**: Secure login for Admin, Instructor, and Student.
- **RBAC**: Role-based access to dashboards and CRUD operations.
- **Dynamic Report Generator**: Filterable reports with CSV export.
- **Generic CRUD**: Manage all 11 university entities (classroom, department, course, etc.).
- **Dashboards**:
    - **Admin**: System-wide statistics and management.
    - **Instructor**: Assigned courses and section schedules.
    - **Student**: Academic records and enrolled courses.

## Tech Stack
- **Frontend**: Angular 19 (Vanilla CSS)
- **Backend**: Node.js + Express
- **Database**: Cassandra

## Setup Instructions

### Prerequisites
- Node.js (v18+)
- Docker Desktop installed and running
- Angular CLI (`npm install -g @angular/cli`)

### 1. Start Cassandra in Docker
```powershell
# Pull and start Cassandra (first time)
docker run -d --name cassandra -p 9042:9042 cassandra:latest

# Wait ~30 seconds for Cassandra to fully start, then verify
docker ps
```

> **Note:** If the container already exists, start it with `docker start cassandra`.

### 2. Backend Setup
1. Navigate to `server/` directory.
2. Install dependencies: `npm install`.
3. Initialize and seed the database: `node init-db.js`.
4. Start the server: `node index.js`.

---

## Connecting to Cassandra (cqlsh)

```powershell
# Open an interactive CQL shell inside the running container
docker exec -it cassandra cqlsh
```

Once inside `cqlsh`, use the `university_db` keyspace:
```sql
USE university_db;
```

---

## Useful CQL Commands

### Check cluster & keyspace
```sql
-- Show all keyspaces
DESCRIBE KEYSPACES;

-- Show keyspace details (replication strategy etc.)
DESCRIBE KEYSPACE university_db;

-- List all tables in the keyspace
DESCRIBE TABLES;
```

### View table schemas
```sql
DESCRIBE TABLE student;
DESCRIBE TABLE instructor;
DESCRIBE TABLE course;
DESCRIBE TABLE department;
DESCRIBE TABLE section;
DESCRIBE TABLE takes;
DESCRIBE TABLE teaches;
DESCRIBE TABLE users;
```

### Read data from tables
```sql
-- Students
SELECT * FROM student;

-- Instructors
SELECT * FROM instructor;

-- Courses
SELECT * FROM course;

-- Departments
SELECT * FROM department;

-- Sections
SELECT * FROM section;

-- Who teaches what
SELECT * FROM teaches;

-- Student enrollments & grades
SELECT * FROM takes;

-- Application users (login accounts)
SELECT * FROM users;

-- Classrooms
SELECT * FROM classroom;

-- Time slots
SELECT * FROM time_slot;

-- Advisors
SELECT * FROM advisor;

-- Prerequisites
SELECT * FROM prereq;
```

### Insert / Update / Delete examples
```sql
-- Insert a new student
INSERT INTO student (ID, name, dept_name, tot_cred)
VALUES ('99999', 'Test User', 'Comp. Sci.', 0);

-- Verify
SELECT * FROM student WHERE ID = '99999';

-- Update
UPDATE student SET tot_cred = 20 WHERE ID = '99999';

-- Delete
DELETE FROM student WHERE ID = '99999';
```

### Count rows in a table
```sql
SELECT COUNT(*) FROM student;
SELECT COUNT(*) FROM instructor;
SELECT COUNT(*) FROM course;
```

---

## Stop / Cleanup Cassandra

```powershell
# Stop the container (keeps data)
docker stop cassandra

# Remove container and data (full reset)
docker rm cassandra
```

---

### Frontend Setup
1. Navigate to `client/` directory.
2. Install dependencies: `npm install`.
3. Start the dev server: `ng serve`.
4. Open `http://localhost:4200` in your browser.

### Sample Credentials
- **Admin**: `admin` / `password123`
- **Instructor**: `srinivasan` / `password123`
- **Student**: `zhang` / `password123`
