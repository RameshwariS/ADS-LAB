# Assignment 8 – PostgreSQL 3-Node Cluster via Docker

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                    Docker Network: pg_cluster_net             │
│                                                              │
│  ┌─────────────┐   FDW ←→  ┌─────────────┐                  │
│  │  pg_node1   │           │  pg_node2   │                  │
│  │ student_mis │           │  mcq_system │                  │
│  │  port 5431  │           │  port 5432  │                  │
│  └──────┬──────┘           └──────┬──────┘                  │
│         │        FDW ↓ ↓          │                          │
│         └──────────┬──────────────┘                          │
│                    │                                          │
│             ┌──────┴──────┐                                  │
│             │  pg_node3   │                                  │
│             │distributed_db│                                 │
│             │  port 5433  │ ← Coordinator (no local data)   │
│             └─────────────┘                                  │
└──────────────────────────────────────────────────────────────┘
```

| Node | Container | Host Port | Database | Role |
|------|-----------|-----------|----------|------|
| 1 | `pg_node1` | **5431** | `student_mis` | University data (A3 schema) |
| 2 | `pg_node2` | **5432** | `mcq_system` | MCQ exam data (A4 schema) |
| 3 | `pg_node3` | **5433** | `distributed_db` | Coordinator (FDW only) |

**All 3 nodes can CRUD each other** via `postgres_fdw`:
- Node 1 → Node 2 (schema `a4_fdw`)
- Node 2 → Node 1 (schema `a3_fdw`)
- Node 3 → Node 1 (schema `a3_fdw`) + Node 2 (schema `a4_fdw`)

---

## Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running

---

## Setup (One-Time)

```powershell
# 1. Navigate to the cluster folder
cd "D:\ADS Lab\A8\docker-cluster"

# 2. Start all 3 containers
docker compose up -d

# 3. Wait ~15 seconds for init scripts to run, then verify
docker ps
```

---

## Connecting to Each Node

### Via psql inside Docker
```powershell
# Node 1
docker exec -it pg_node1 psql -U postgres -d student_mis

# Node 2
docker exec -it pg_node2 psql -U postgres -d mcq_system

# Node 3 (coordinator)
docker exec -it pg_node3 psql -U postgres -d distributed_db
```

### Via pgAdmin / DBeaver (host connection)
| Node | Host | Port | Database | User | Password |
|------|------|------|----------|------|----------|
| 1 | localhost | 5431 | student_mis | postgres | postgres |
| 2 | localhost | 5432 | mcq_system  | postgres | postgres |
| 3 | localhost | 5433 | distributed_db | postgres | postgres |

---

## Running the Full Demo

```powershell
cd "D:\ADS Lab\A8\docker-cluster"
.\demo.ps1
```

This script demonstrates **all CRUD operations across all 3 nodes**:

| Step | Operation | From | To |
|------|-----------|------|----|
| 4 | READ | Node 3 | Node 1 and Node 2 |
| 5 | Cross-node JOIN | Node 3 | Node 1 + Node 2 |
| 6 | INSERT | Node 3 | Node 1 |
| 7 | INSERT | Node 3 | Node 2 |
| 8 | UPDATE | Node 3 | Node 1 |
| 9 | READ | Node 1 | Node 2 (direct) |
| 10 | READ | Node 2 | Node 1 (direct) |
| 11 | INSERT | Node 1 | Node 2 (direct) |
| 12 | INSERT | Node 2 | Node 1 (direct) |
| 13 | DELETE | Node 1 | Node 2 (direct) |
| 14 | DELETE | Node 2 | Node 1 (direct) |
| 15 | DELETE | Node 3 | Node 1 |

---

## Key SQL Queries (run manually in psql)

### Node 3 – Read distributed data
```sql
-- Read students from Node 1
SELECT * FROM a3_fdw.student;

-- Read questions from Node 2
SELECT question_id, question_text, status FROM a4_fdw.questions;

-- Cross-node distributed view
SELECT * FROM distributed_student_overview;
```

### Node 3 – Write across nodes
```sql
-- Insert a student on Node 1
INSERT INTO a3_fdw.student (ID, name, dept_name, tot_cred)
VALUES ('T0001', 'Test User', 'Computer Science', 0);

-- Insert a question on Node 2 (must supply question_id — FDW can't trigger remote sequences)
INSERT INTO a4_fdw.questions (question_id, course_id, created_by, question_text, difficulty_level, status)
VALUES ((SELECT max(question_id)+1 FROM a4_fdw.questions), 1, 2, 'What is postgres_fdw?', 'Medium', 'approved');

-- Update on Node 1
UPDATE a3_fdw.student SET tot_cred = 30 WHERE ID = 'T0001';

-- Delete from Node 1
DELETE FROM a3_fdw.student WHERE ID = 'T0001';
```

### Node 1 – Write & delete directly on Node 2
```sql
-- Connect to Node 1 first:
-- docker exec -it pg_node1 psql -U postgres -d student_mis

-- Insert a question on Node 2 (must supply question_id — FDW can't trigger remote sequences)
INSERT INTO a4_fdw.questions (question_id, course_id, created_by, question_text, difficulty_level, status)
VALUES ((SELECT max(question_id)+1 FROM a4_fdw.questions), 1, 1, 'Question from Node1', 'Easy', 'approved');

-- Delete from Node 2
DELETE FROM a4_fdw.questions WHERE question_text = 'Question from Node1';
```

### Node 2 – Write & delete directly on Node 1
```sql
-- Connect to Node 2 first:
-- docker exec -it pg_node2 psql -U postgres -d mcq_system

-- Insert a student on Node 1
INSERT INTO a3_fdw.student (ID, name, dept_name, tot_cred)
VALUES ('N2S1', 'Node2 Student', 'Physics', 10);

-- Delete from Node 1
DELETE FROM a3_fdw.student WHERE ID = 'N2S1';
```

### Verify foreign servers
```sql
-- Inside Node 3:
\des+          -- List foreign servers
\det+          -- List foreign tables
\dn            -- List schemas
SELECT * FROM information_schema.foreign_servers;
```

---

## Stop / Cleanup

```powershell
# Stop containers (keeps data)
docker compose down

# Stop and DELETE all data (full reset)
docker compose down -v
```

---

## Viva Explanation

> "This experiment implements a distributed PostgreSQL database system using three Docker containers connected over a shared bridge network. Node 1 stores the university database (`student_mis`) from Assignment 3. Node 2 stores the MCQ examination database (`mcq_system`) from Assignment 4. Node 3 acts as a coordinator node using `postgres_fdw` — it has no local tables but can perform full CRUD operations on tables stored in both Node 1 and Node 2. Additionally, Node 1 and Node 2 are directly linked to each other using foreign data wrappers. This proves that all three nodes interact with each other and can read and write data across node boundaries."

### Short viva lines
- *"All 3 nodes run as Docker containers on a shared bridge network (`pg_cluster_net`)."*
- *"Node 3 has no local tables — it uses `postgres_fdw` to access data on Node 1 and Node 2."*
- *"A record inserted through Node 3 is physically stored on the target node and immediately visible there."*
- *"Node 1 and Node 2 also have direct FDW links to each other, not just through Node 3."*
- *"`docker compose up -d` starts the entire cluster. Init SQL scripts run automatically on first boot."*
