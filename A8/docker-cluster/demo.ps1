# Assignment 8 - Demo Script (PowerShell)
# 3-Node PostgreSQL Cluster via Docker + postgres_fdw

Write-Host ""
Write-Host "=== ASSIGNMENT 8 | PostgreSQL 3-Node Cluster Demo ===" -ForegroundColor Cyan

# --- STEP 1: Verify all nodes are running ---
Write-Host ""
Write-Host "[Step 1] Verifying all nodes are running..." -ForegroundColor Yellow

Write-Host "  Node 1 (student_mis | port 5431):"
docker exec pg_node1 psql -U postgres -d student_mis -c "SELECT current_database() AS db, inet_server_port() AS port;"

Write-Host "  Node 2 (mcq_system | port 5432):"
docker exec pg_node2 psql -U postgres -d mcq_system -c "SELECT current_database() AS db, inet_server_port() AS port;"

Write-Host "  Node 3 (distributed_db | port 5433):"
docker exec pg_node3 psql -U postgres -d distributed_db -c "SELECT current_database() AS db, inet_server_port() AS port;"

# --- STEP 2: Show local tables per node ---
Write-Host ""
Write-Host "[Step 2] Local tables per node..." -ForegroundColor Yellow

Write-Host "  Node 1 tables:"
docker exec pg_node1 psql -U postgres -d student_mis -c "\dt"

Write-Host "  Node 2 tables:"
docker exec pg_node2 psql -U postgres -d mcq_system -c "\dt"

Write-Host "  Node 3 foreign servers:"
docker exec pg_node3 psql -U postgres -d distributed_db -c "\des+"

Write-Host "  Node 3 foreign tables:"
docker exec pg_node3 psql -U postgres -d distributed_db -c "\det+"

# --- STEP 3: READ - Node 3 reads from Node 1 ---
Write-Host ""
Write-Host "[Step 3] READ -- Node 3 reads students from Node 1..." -ForegroundColor Yellow
docker exec pg_node3 psql -U postgres -d distributed_db -c "SELECT * FROM a3_fdw.student;"

# --- STEP 4: READ - Node 3 reads from Node 2 ---
Write-Host ""
Write-Host "[Step 4] READ -- Node 3 reads questions from Node 2..." -ForegroundColor Yellow
docker exec pg_node3 psql -U postgres -d distributed_db -c "SELECT question_id, question_text, difficulty_level, status FROM a4_fdw.questions;"

# --- STEP 5: Cross-node JOIN on Node 3 ---
Write-Host ""
Write-Host "[Step 5] CROSS-NODE JOIN -- Students + MCQ users via Node 3..." -ForegroundColor Yellow
docker exec pg_node3 psql -U postgres -d distributed_db -c "SELECT * FROM distributed_student_overview;"

# --- STEP 6: INSERT via Node 3 into Node 1 ---
Write-Host ""
Write-Host "[Step 6] INSERT -- Node 3 inserts a student into Node 1..." -ForegroundColor Yellow
$sql6 = "INSERT INTO a3_fdw.student (ID, name, dept_name, tot_cred) VALUES ('DIST1', 'Dist Student', 'Computer Science', 0);"
docker exec pg_node3 psql -U postgres -d distributed_db -c $sql6

Write-Host "  Verify on Node 1 directly:"
docker exec pg_node1 psql -U postgres -d student_mis -c "SELECT * FROM student WHERE ID = 'DIST1';"

# --- STEP 7: INSERT via Node 3 into Node 2 ---
Write-Host ""
Write-Host "[Step 7] INSERT -- Node 3 inserts a question into Node 2..." -ForegroundColor Yellow
$sql7 = "INSERT INTO a4_fdw.questions (question_id, course_id, created_by, question_text, difficulty_level, status) VALUES ((SELECT max(question_id)+1 FROM a4_fdw.questions), 3, 2, 'What is distributed database?', 'Hard', 'approved');"
docker exec pg_node3 psql -U postgres -d distributed_db -c $sql7

Write-Host "  Verify on Node 2 directly:"
docker exec pg_node2 psql -U postgres -d mcq_system -c "SELECT question_id, question_text, status FROM questions ORDER BY question_id DESC LIMIT 3;"

# --- STEP 8: UPDATE via Node 3 on Node 1 ---
Write-Host ""
Write-Host "[Step 8] UPDATE -- Node 3 updates student credits on Node 1..." -ForegroundColor Yellow
docker exec pg_node3 psql -U postgres -d distributed_db -c "UPDATE a3_fdw.student SET tot_cred = 15 WHERE ID = 'DIST1';"

Write-Host "  Verify update on Node 1:"
docker exec pg_node1 psql -U postgres -d student_mis -c "SELECT ID, name, tot_cred FROM student WHERE ID = 'DIST1';"

# --- STEP 9: Node 1 directly reads from Node 2 ---
Write-Host ""
Write-Host "[Step 9] READ -- Node 1 reads MCQ questions directly from Node 2..." -ForegroundColor Yellow
docker exec pg_node1 psql -U postgres -d student_mis -c "SELECT question_id, question_text FROM a4_fdw.questions LIMIT 5;"

# --- STEP 10: Node 2 directly reads from Node 1 ---
Write-Host ""
Write-Host "[Step 10] READ -- Node 2 reads students directly from Node 1..." -ForegroundColor Yellow
docker exec pg_node2 psql -U postgres -d mcq_system -c "SELECT ID, name, dept_name FROM a3_fdw.student;"

# --- STEP 11: INSERT -- Node 1 writes to Node 2 ---
Write-Host ""
Write-Host "[Step 11] INSERT -- Node 1 inserts a question into Node 2..." -ForegroundColor Yellow
$sql11 = "INSERT INTO a4_fdw.questions (question_id, course_id, created_by, question_text, difficulty_level, status) VALUES ((SELECT max(question_id)+1 FROM a4_fdw.questions), 1, 1, 'Question from Node1', 'Easy', 'approved');"
docker exec pg_node1 psql -U postgres -d student_mis -c $sql11

Write-Host "  Verify on Node 2 directly:"
docker exec pg_node2 psql -U postgres -d mcq_system -c "SELECT question_id, question_text, status FROM questions ORDER BY question_id DESC LIMIT 3;"

# --- STEP 12: INSERT -- Node 2 writes to Node 1 ---
Write-Host ""
Write-Host "[Step 12] INSERT -- Node 2 inserts a student into Node 1..." -ForegroundColor Yellow
$sql12 = "INSERT INTO a3_fdw.student (ID, name, dept_name, tot_cred) VALUES ('N2S1', 'Node2 Student', 'Physics', 10);"
docker exec pg_node2 psql -U postgres -d mcq_system -c $sql12

Write-Host "  Verify on Node 1 directly:"
docker exec pg_node1 psql -U postgres -d student_mis -c "SELECT * FROM student WHERE ID = 'N2S1';"

# --- STEP 13: DELETE -- Node 1 deletes from Node 2 ---
Write-Host ""
Write-Host "[Step 13] DELETE -- Node 1 deletes the question it inserted on Node 2..." -ForegroundColor Yellow
docker exec pg_node1 psql -U postgres -d student_mis -c "DELETE FROM a4_fdw.questions WHERE question_text = 'Question from Node1';"

Write-Host "  Confirm deletion on Node 2 (row should be gone):"
docker exec pg_node2 psql -U postgres -d mcq_system -c "SELECT question_id, question_text FROM questions WHERE question_text = 'Question from Node1';"

# --- STEP 14: DELETE -- Node 2 deletes from Node 1 ---
Write-Host ""
Write-Host "[Step 14] DELETE -- Node 2 deletes the student it inserted on Node 1..." -ForegroundColor Yellow
docker exec pg_node2 psql -U postgres -d mcq_system -c "DELETE FROM a3_fdw.student WHERE ID = 'N2S1';"

Write-Host "  Confirm deletion on Node 1 (should return 0 rows):"
docker exec pg_node1 psql -U postgres -d student_mis -c "SELECT * FROM student WHERE ID = 'N2S1';"

# --- STEP 15: DELETE via Node 3 (cleanup) ---
Write-Host ""
Write-Host "[Step 15] DELETE -- Node 3 deletes the inserted student from Node 1..." -ForegroundColor Yellow
docker exec pg_node3 psql -U postgres -d distributed_db -c "DELETE FROM a3_fdw.student WHERE ID = 'DIST1';"

Write-Host "  Confirm deletion (should return 0 rows):"
docker exec pg_node1 psql -U postgres -d student_mis -c "SELECT * FROM student WHERE ID = 'DIST1';"

Write-Host ""
Write-Host "=== DEMO COMPLETE ===" -ForegroundColor Green
Write-Host "All 3 nodes demonstrated full CRUD across each other via postgres_fdw." -ForegroundColor Green
