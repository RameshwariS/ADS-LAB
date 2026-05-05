# Assignment 8 Detailed Explanation and Working

## Title
Distributed PostgreSQL 3-Node Cluster using Docker and `postgres_fdw`

## What This Assignment Does
Assignment 8 demonstrates how a distributed database can be built by running multiple PostgreSQL instances as separate nodes and connecting them with Foreign Data Wrappers (FDW). Instead of storing all data in one database, the project keeps different application datasets on different nodes and then allows one node to access remote tables as if they were local.

In this folder, the data is split like this:

- Node 1 stores the University MIS database from the earlier assignment.
- Node 2 stores the Online MCQ Examination database from the earlier assignment.
- Node 3 acts as a coordinator node and accesses both of them remotely.

This shows a practical distributed database setup where data is physically distributed, but logically accessible from one place.

## Main Idea of the Design
The complete system is inside [`docker-cluster\docker-compose.yml`](./docker-cluster/docker-compose.yml).

Three PostgreSQL containers are started:

- `pg_node1` on host port `5431`
- `pg_node2` on host port `5432`
- `pg_node3` on host port `5433`

All three containers are connected to the same Docker bridge network `pg_cluster_net`. Because of this, each container can talk to the others using container names such as `pg_node1` and `pg_node2`.

## Role of Each Node

### Node 1
Defined by [`docker-cluster\node1\init.sql`](./docker-cluster/node1/init.sql).

Purpose:

- Creates the `student_mis` database.
- Creates all university tables such as `student`, `instructor`, `course`, `section`, `takes`, `teaches`, `advisor`, and `users`.
- Inserts seed data for the MIS system.
- Enables `postgres_fdw` so this node can later connect to remote tables.

This is the node that owns the academic relational data.

### Node 2
Defined by [`docker-cluster\node2\init.sql`](./docker-cluster/node2/init.sql).

Purpose:

- Creates the `mcq_system` database.
- Creates MCQ platform tables such as `users`, `courses`, `questions`, `options`, `exams`, `exam_questions`, `student_exam`, and `student_answers`.
- Inserts sample data for the examination system.
- Enables `postgres_fdw` for cross-node communication.

This is the node that owns the exam-related data.

### Node 3
Defined by [`docker-cluster\node3\init.sql`](./docker-cluster/node3/init.sql).

Purpose:

- Creates the `distributed_db` database.
- Installs `postgres_fdw`.
- Does not create major local business tables.
- Acts mainly as a coordinator layer over remote tables.

This is important: Node 3 is not storing the main data itself. It is used to query and manipulate data stored on Node 1 and Node 2.

## Why `postgres_fdw` Is Used
`postgres_fdw` allows one PostgreSQL database to connect to tables in another PostgreSQL database.

That means:

- remote tables can be imported as foreign tables,
- SQL can be written against those foreign tables,
- `SELECT`, `INSERT`, `UPDATE`, and `DELETE` can be executed remotely,
- distributed views can be created by combining data across nodes.

In this assignment, FDW is the core technology that makes the cluster behave like a distributed database.

## How the Nodes Are Connected
The actual FDW wiring is performed by [`docker-cluster\setup-fdw.ps1`](./docker-cluster/setup-fdw.ps1).

This script creates foreign servers and imports remote schemas in three directions.

### Node 1 to Node 2
Inside `student_mis`, the script:

- creates foreign server `node2_server`,
- creates user mapping for `postgres`,
- creates schema `a4_fdw`,
- imports remote tables from `mcq_system`.

Result:
Node 1 can directly read and write selected exam-system tables from Node 2.

### Node 2 to Node 1
Inside `mcq_system`, the script:

- creates foreign server `node1_server`,
- creates user mapping,
- creates schema `a3_fdw`,
- imports MIS tables from `student_mis`.

Result:
Node 2 can directly read and write university tables from Node 1.

### Node 3 to Node 1 and Node 2
Inside `distributed_db`, the script:

- creates foreign server `node1_server`,
- creates foreign server `node2_server`,
- creates schemas `a3_fdw` and `a4_fdw`,
- imports remote MIS tables from Node 1,
- imports remote MCQ tables from Node 2.

Result:
Node 3 becomes a distributed query coordinator across both systems.

## Distributed View Created on Node 3
One important part of the assignment is the distributed view created by `setup-fdw.ps1`:

- `distributed_student_overview`

This view joins:

- `a3_fdw.student` from Node 1
- `a4_fdw.users` from Node 2

The join is built using student names and email usernames. Conceptually, this view demonstrates that data from independent databases on separate nodes can be merged into one logical result.

That is the clearest proof of distributed querying in this assignment.

## End-to-End Working of the Assignment

### Step 1: Start the cluster
The cluster starts using Docker Compose:

```powershell
cd "D:\ADS Lab\A8\docker-cluster"
docker compose up -d
```

When the containers start for the first time:

- Node 1 runs `node1/init.sql`
- Node 2 runs `node2/init.sql`
- Node 3 runs `node3/init.sql`

This creates the databases and seed data.

### Step 2: Wire FDW links
After all nodes are healthy, run:

```powershell
.\setup-fdw.ps1
```

This is a separate step because FDW links depend on the other containers already being alive.

### Step 3: Access data from remote nodes
Once FDW is configured:

- Node 3 can run `SELECT * FROM a3_fdw.student;`
- Node 3 can run `SELECT * FROM a4_fdw.questions;`
- Node 1 can query Node 2 tables through `a4_fdw`
- Node 2 can query Node 1 tables through `a3_fdw`

### Step 4: Perform remote writes
The assignment does not stop at reading. It also proves remote write operations.

Examples from the implementation:

- insert a student into Node 1 from Node 3,
- insert a question into Node 2 from Node 3,
- update a student on Node 1 from Node 3,
- insert a question into Node 2 from Node 1,
- insert a student into Node 1 from Node 2,
- delete the remotely inserted records again.

This proves full CRUD across nodes.

## Demo Flow Implemented in the Project
The entire proof is automated in [`docker-cluster\demo.ps1`](./docker-cluster/demo.ps1).

The script performs the following sequence:

1. Verifies that all three nodes are up.
2. Shows local tables and foreign servers.
3. Reads student data from Node 1 using Node 3.
4. Reads question data from Node 2 using Node 3.
5. Executes a distributed join using `distributed_student_overview`.
6. Inserts a student into Node 1 from Node 3.
7. Inserts a question into Node 2 from Node 3.
8. Updates that student from Node 3.
9. Reads Node 2 data directly from Node 1.
10. Reads Node 1 data directly from Node 2.
11. Inserts into Node 2 from Node 1.
12. Inserts into Node 1 from Node 2.
13. Deletes the inserted Node 2 record from Node 1.
14. Deletes the inserted Node 1 record from Node 2.
15. Cleans up the Node 3 inserted student.

This step-by-step demo is the practical working proof for the assignment.

## Why This Is a Distributed Database
This assignment satisfies distributed database characteristics because:

- data is stored on multiple nodes,
- each node is an independent PostgreSQL database,
- remote data access happens transparently through FDW,
- one node can combine data from multiple remote nodes,
- CRUD can happen across database boundaries.

So the system behaves as a distributed relational database rather than a single centralized database.

## Important Technical Observations

### 1. Node 3 is a coordinator, not the primary data owner
This is a useful viva point. `distributed_db` mainly contains FDW mappings and views. The actual business records continue to live on Node 1 and Node 2.

### 2. Docker network is essential
Because all containers share the same Docker network, FDW can refer to hosts like `pg_node1` and `pg_node2` directly.

### 3. FDW imports only selected tables
The script uses `IMPORT FOREIGN SCHEMA ... LIMIT TO (...)` so only required tables are exposed as foreign tables.

### 4. Cross-node joins are possible
The distributed view is a direct example of joining records from two separate nodes.

### 5. Remote sequences need care
For some remote inserts into exam tables, the SQL manually computes `max(question_id)+1`. This is done because FDW inserts do not automatically behave like local sequence-driven inserts in all cases.

## Internal File Working Summary

- [`docker-cluster\docker-compose.yml`](./docker-cluster/docker-compose.yml): Starts the three PostgreSQL containers and attaches them to a shared network.
- [`docker-cluster\node1\init.sql`](./docker-cluster/node1/init.sql): Builds and seeds the University MIS database.
- [`docker-cluster\node2\init.sql`](./docker-cluster/node2/init.sql): Builds and seeds the MCQ Examination database.
- [`docker-cluster\node3\init.sql`](./docker-cluster/node3/init.sql): Creates the coordinator database and enables FDW.
- [`docker-cluster\setup-fdw.ps1`](./docker-cluster/setup-fdw.ps1): Connects all nodes using foreign servers and imported foreign schemas.
- [`docker-cluster\demo.ps1`](./docker-cluster/demo.ps1): Demonstrates full cross-node CRUD operations and distributed reading.

## Simple Working Explanation for Viva
“This assignment builds a distributed PostgreSQL environment using three Docker containers. Node 1 stores the university MIS schema, Node 2 stores the MCQ exam schema, and Node 3 works as a coordinator. Using `postgres_fdw`, each node can access remote tables. Node 3 can read from both nodes, perform distributed joins, and execute insert, update, and delete operations on remote tables. The setup shows how data can remain distributed physically but still be managed logically through SQL.”

## Conclusion
Assignment 8 successfully implements a distributed relational database using PostgreSQL, Docker, and FDW.

The strongest outcome of the assignment is that it proves all of the following in one setup:

- distribution of data across multiple nodes,
- transparent remote table access,
- cross-node querying,
- cross-node CRUD,
- centralized coordination through a third node.

So this assignment is not only about starting containers. It is a full demonstration of distributed database working in practice.
