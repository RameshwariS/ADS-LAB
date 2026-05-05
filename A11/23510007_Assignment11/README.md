# Assignment 11 – Neo4j Graph Database: Research Papers Database

**Course:** 7CS371 – Advanced Database System Lab  
**Student:** Rameshwari Satpute
**PRN:** 23510007 
**Deadline:** 12/04/2026  

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [Prerequisites & Installation](#prerequisites--installation)
5. [Step 1: Neo4j Setup](#step-1-neo4j-setup)
6. [Step 2: Load Cora Dataset](#step-2-load-cora-dataset)
7. [Step 3: Run Neo4j Queries (Cypher)](#step-3-run-neo4j-queries-cypher)
8. [Step 4: Angular Frontend Setup](#step-4-angular-frontend-setup)
9. [Step 5: Run the Full Application](#step-5-run-the-full-application)
10. [Query Descriptions](#query-descriptions)
11. [Screenshots Guide](#screenshots-guide)

---

## Project Overview

This assignment models a **Research Papers Graph Database** using **Neo4j**, a leading graph database. The scenario involves:

- **Papers** referencing (citing) other papers
- **Authors** writing papers (many-to-many)
- **Classifications** forming a hierarchy (e.g., Databases → Relational)

The dataset used is the **Cora Research Paper Classification dataset** (~25,000 authors, ~37,000 papers, ~220,000 relationships).

An **Angular** frontend allows interactive querying of this graph.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Graph Database | Neo4j 5.x (Community Edition) |
| Query Language | Cypher |
| Backend API | Python (FastAPI) + neo4j-driver |
| Frontend | Angular 17 + Angular Material |
| Data Loading | Python scripts |

---

## Project Structure

```
assignment11/
├── README.md                          ← You are here
├── neo4j-scripts/
│   ├── 01_schema_constraints.cypher   ← Indexes and constraints
│   ├── 02_load_cora_data.cypher       ← Bulk data loading
│   ├── 03_queries.cypher              ← All assignment queries (a, b, c)
│   └── 04_sample_data.cypher          ← Small sample dataset for testing
├── data-scripts/
│   ├── requirements.txt
│   ├── download_cora.py               ← Download & parse Cora dataset
│   └── load_to_neo4j.py               ← Load parsed data into Neo4j
├── angular-app/                       ← Full Angular frontend
│   ├── src/app/
│   │   ├── services/neo4j.service.ts  ← HTTP calls to FastAPI
│   │   ├── models/                    ← TypeScript interfaces
│   │   └── components/
│   │       ├── search/                ← Main search form
│   │       ├── citation/              ← Citation path finder
│   │       └── classification/        ← Classification browser
│   └── ...
└── docs/
    ├── graph-model.md                 ← Graph data model explanation
    └── dfd.md                         ← Functional block diagram description
```

---

## Prerequisites & Installation

### Required Software

```bash
# 1. Java 17+ (required by Neo4j)
java -version  # Should show 17+

# 2. Neo4j 5.x Community Edition
# Download from: https://neo4j.com/download-center/#community

# 3. Python 3.10+
python3 --version

# 4. Node.js 18+ and npm
node --version
npm --version

# 5. Angular CLI
npm install -g @angular/cli@17
```

### Python Dependencies

```bash
cd data-scripts/
pip install -r requirements.txt
```

---

## Step 1: Neo4j Setup

### 1.1 Start Neo4j

```bash
# If installed via Neo4j Desktop: just click "Start"
# If installed manually:
./bin/neo4j start

# Default URL: http://localhost:7474
# Default credentials: neo4j / neo4j  (you'll be asked to change on first login)
```

### 1.2 Apply Schema (Constraints & Indexes)

Open Neo4j Browser at `http://localhost:7474`, then run:

```bash
# Copy-paste contents of:
neo4j-scripts/01_schema_constraints.cypher
```

Or use cypher-shell:
```bash
cypher-shell -u neo4j -p <your-password> < neo4j-scripts/01_schema_constraints.cypher
```

---

## Step 2: Load Cora Dataset

### Option A: Use Sample Data (Recommended for Demo)

```bash
# Run in Neo4j Browser — loads ~50 papers for fast demo
# File: neo4j-scripts/04_sample_data.cypher
```

### Option B: Full Cora Dataset

```bash
# Step 1: Download and parse Cora
cd data-scripts/
python3 download_cora.py

# This creates:
#   cora_parsed/papers.csv
#   cora_parsed/citations.csv
#   cora_parsed/authors.csv

# Step 2: Load into Neo4j
python load_to_neo4j.py --uri bolt://localhost:7687 --user neo4j --password 12345678

# Expected output:
# [INFO] Loaded 37,000 papers
# [INFO] Loaded 25,000 authors
# [INFO] Loaded 220,000 relationships
```

---

## Step 3: Run Neo4j Queries (Cypher)

Open **Neo4j Browser** → paste contents of `neo4j-scripts/03_queries.cypher`

See [Query Descriptions](#query-descriptions) below for what each query does.

---

## Step 4: Angular Frontend Setup

```bash
cd angular-app/

# Install dependencies
npm install

# Configure Neo4j connection
# Edit: src/environments/environment.ts
# Set your Neo4j Bolt URL and credentials

# Start dev server
ng serve

# App runs at: http://localhost:4200
```

---

## Step 5: Run the Full Application

1. Start Neo4j (Step 1)
2. Ensure data is loaded (Step 2)
3. Start Angular: `ng serve` inside `angular-app/`
4. Open browser: `http://localhost:4200`
5. Use the search forms to run queries (a), (b), (c)

---

## Query Descriptions

### Query (a) – Citation Path (Direct & Indirect)
> "Does paper A cite paper B? If not, does A cite a paper which cites B? And so on."

Uses Neo4j's **variable-length path** query:
```cypher
MATCH path = (a:Paper {paperId: $paperA})-[:CITES*1..5]->(b:Paper {paperId: $paperB})
RETURN path, length(path) AS depth
ORDER BY depth ASC LIMIT 1
```
This finds the **shortest citation chain** up to 5 hops deep.

### Query (b) – Full Classification Hierarchy
> "Show the full classification of a paper (e.g., Databases / Relational)"

```cypher
MATCH (p:Paper {paperId: $paperId})-[:CLASSIFIED_AS]->(c:Classification)
MATCH path = (root:Classification)-[:HAS_SUBCLASS*0..]->(c)
WHERE NOT ()-[:HAS_SUBCLASS]->(root)
RETURN [node in nodes(path) | node.name] AS classificationPath
```

### Query (c) – Miscellaneous / User-Defined
- **Top cited papers:** Most cited papers in the dataset
- **Co-author network:** Find all co-authors of an author
- **Papers by classification:** List all papers under a classification subtree
- **Prolific authors:** Authors with most papers

---

## Screenshots Guide

Take screenshots at each of these steps for your journal:

1. Neo4j Browser showing the schema constraints applied
2. Node/relationship count after loading data (`MATCH (n) RETURN count(n)`)
3. Graph visualization of a small subgraph (citation chain)
4. Angular app — Search form home page
5. Angular app — Citation path result (Query a)
6. Angular app — Classification hierarchy result (Query b)
7. Angular app — Custom query results (Query c)
