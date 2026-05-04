// ============================================================
// Assignment 11 - Neo4j Schema: Constraints & Indexes
// 7CS371 Advanced Database System Lab
// ============================================================

// --- Constraints (ensure uniqueness) ---

CREATE CONSTRAINT paper_id IF NOT EXISTS
FOR (p:Paper) REQUIRE p.paperId IS UNIQUE;

CREATE CONSTRAINT author_id IF NOT EXISTS
FOR (a:Author) REQUIRE a.authorId IS UNIQUE;

CREATE CONSTRAINT classification_name IF NOT EXISTS
FOR (c:Classification) REQUIRE c.name IS UNIQUE;

// --- Indexes (speed up lookups) ---

CREATE INDEX paper_title IF NOT EXISTS
FOR (p:Paper) ON (p.title);

CREATE INDEX author_name IF NOT EXISTS
FOR (a:Author) ON (a.name);

// --- Verify ---
SHOW CONSTRAINTS;
SHOW INDEXES;
