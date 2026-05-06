# setup-fdw.ps1
# Run after: docker compose up -d

Write-Host "Setting up FDW connections..."

# Node 1 -> Node 2
docker exec pg_node1 psql -U postgres -d student_mis -c @"
CREATE SERVER IF NOT EXISTS node2_server
FOREIGN DATA WRAPPER postgres_fdw
OPTIONS (host 'pg_node2', port '5432', dbname 'mcq_system');

CREATE USER MAPPING IF NOT EXISTS FOR postgres
SERVER node2_server
OPTIONS (user 'postgres', password 'postgres');

CREATE SCHEMA IF NOT EXISTS a4_fdw;
"@

docker exec pg_node1 psql -U postgres -d student_mis -c `
"IMPORT FOREIGN SCHEMA public
LIMIT TO (users, courses, questions, options, exams, student_exam)
FROM SERVER node2_server INTO a4_fdw;"

# Node 2 -> Node 1
docker exec pg_node2 psql -U postgres -d mcq_system -c @"
CREATE SERVER IF NOT EXISTS node1_server
FOREIGN DATA WRAPPER postgres_fdw
OPTIONS (host 'pg_node1', port '5432', dbname 'student_mis');

CREATE USER MAPPING IF NOT EXISTS FOR postgres
SERVER node1_server
OPTIONS (user 'postgres', password 'postgres');

CREATE SCHEMA IF NOT EXISTS a3_fdw;
"@

docker exec pg_node2 psql -U postgres -d mcq_system -c `
"IMPORT FOREIGN SCHEMA public
LIMIT TO (student, instructor, course, department, takes, teaches, users)
FROM SERVER node1_server INTO a3_fdw;"

# Node 3 -> Node 1 & Node 2
docker exec pg_node3 psql -U postgres -d distributed_db -c @"
CREATE SERVER IF NOT EXISTS node1_server
FOREIGN DATA WRAPPER postgres_fdw
OPTIONS (host 'pg_node1', port '5432', dbname 'student_mis');

CREATE USER MAPPING IF NOT EXISTS FOR postgres
SERVER node1_server
OPTIONS (user 'postgres', password 'postgres');

CREATE SERVER IF NOT EXISTS node2_server
FOREIGN DATA WRAPPER postgres_fdw
OPTIONS (host 'pg_node2', port '5432', dbname 'mcq_system');

CREATE USER MAPPING IF NOT EXISTS FOR postgres
SERVER node2_server
OPTIONS (user 'postgres', password 'postgres');

CREATE SCHEMA IF NOT EXISTS a3_fdw;
CREATE SCHEMA IF NOT EXISTS a4_fdw;
"@

docker exec pg_node3 psql -U postgres -d distributed_db -c `
"IMPORT FOREIGN SCHEMA public
LIMIT TO (classroom, department, course, instructor, section, student, takes, teaches, advisor, prereq, time_slot, users)
FROM SERVER node1_server INTO a3_fdw;"

docker exec pg_node3 psql -U postgres -d distributed_db -c `
"IMPORT FOREIGN SCHEMA public
LIMIT TO (users, courses, questions, options, exams, exam_questions, student_exam, student_answers)
FROM SERVER node2_server INTO a4_fdw;"

# Distributed View
docker exec pg_node3 psql -U postgres -d distributed_db -c @"
CREATE OR REPLACE VIEW distributed_student_overview AS
SELECT
    s.ID AS student_id,
    s.name AS student_name,
    s.dept_name AS department,
    s.tot_cred AS total_credits,
    u.email AS mcq_email,
    u.role AS mcq_role
FROM a3_fdw.student s
LEFT JOIN a4_fdw.users u
ON lower(s.name) = split_part(lower(u.email), '@', 1);
"@

# Verification
docker exec pg_node3 psql -U postgres -d distributed_db `
-c "SELECT ID, name FROM a3_fdw.student LIMIT 5;"

docker exec pg_node3 psql -U postgres -d distributed_db `
-c "SELECT question_id, question_text FROM a4_fdw.questions LIMIT 5;"

Write-Host "FDW setup complete."