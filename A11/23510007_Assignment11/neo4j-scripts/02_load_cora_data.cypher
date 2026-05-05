// ============================================================
// Assignment 11 - Load Cora Dataset into Neo4j
// 7CS371 Advanced Database System Lab
//
// Prerequisites:
//   1. Run download_cora.py first to produce CSVs
//   2. Copy CSVs to Neo4j import directory:
//      Linux: /var/lib/neo4j/import/
//      macOS: ~/Library/Application Support/Neo4j Desktop/.../import/
//      Windows: C:\Users\<user>\.Neo4jDesktop\...\import\
//
//   OR set in neo4j.conf:
//      dbms.security.allow_csv_import_from_file_urls=true
// ============================================================

// Step 1: Load Papers
:auto LOAD CSV WITH HEADERS FROM 'file:///papers.csv' AS row
CALL {
    WITH row
    MERGE (p:Paper {paperId: row.paper_id})
    SET p.title       = row.title,
        p.year        = toInteger(row.year),
        p.abstract    = row.abstract
} IN TRANSACTIONS OF 1000 ROWS;

// Step 2: Load Classifications
:auto LOAD CSV WITH HEADERS FROM 'file:///classifications.csv' AS row
CALL {
    WITH row
    MERGE (c:Classification {name: row.name})
    SET c.level = toInteger(row.level)
} IN TRANSACTIONS OF 500 ROWS;

// Step 3: Classification Hierarchy (parent -> child)
:auto LOAD CSV WITH HEADERS FROM 'file:///class_hierarchy.csv' AS row
CALL {
    WITH row
    MATCH (parent:Classification {name: row.parent_name})
    MATCH (child:Classification  {name: row.child_name})
    MERGE (parent)-[:HAS_SUBCLASS]->(child)
} IN TRANSACTIONS OF 500 ROWS;

// Step 4: Paper -> Classification
:auto LOAD CSV WITH HEADERS FROM 'file:///paper_classes.csv' AS row
CALL {
    WITH row
    MATCH (p:Paper          {paperId: row.paper_id})
    MATCH (c:Classification {name:    row.class_name})
    MERGE (p)-[:CLASSIFIED_AS]->(c)
} IN TRANSACTIONS OF 2000 ROWS;

// Step 5: Load Authors
:auto LOAD CSV WITH HEADERS FROM 'file:///authors.csv' AS row
CALL {
    WITH row
    MERGE (a:Author {authorId: row.author_id})
    SET a.name = row.name
} IN TRANSACTIONS OF 2000 ROWS;

// Step 6: Author -> Paper (WROTE relationship)
:auto LOAD CSV WITH HEADERS FROM 'file:///paper_authors.csv' AS row
CALL {
    WITH row
    MATCH (a:Author {authorId: row.author_id})
    MATCH (p:Paper  {paperId:  row.paper_id})
    MERGE (a)-[:WROTE]->(p)
} IN TRANSACTIONS OF 5000 ROWS;

// Step 7: Citations (Paper A CITES Paper B)
:auto LOAD CSV WITH HEADERS FROM 'file:///citations.csv' AS row
CALL {
    WITH row
    MATCH (src:Paper {paperId: row.source_id})
    MATCH (dst:Paper {paperId: row.target_id})
    MERGE (src)-[:CITES]->(dst)
} IN TRANSACTIONS OF 5000 ROWS;

// --- Verify counts ---
MATCH (p:Paper)          RETURN 'Papers'          AS label, count(p) AS count
UNION ALL
MATCH (a:Author)         RETURN 'Authors'         AS label, count(a) AS count
UNION ALL
MATCH (c:Classification) RETURN 'Classifications' AS label, count(c) AS count
UNION ALL
MATCH ()-[r:CITES]->()  RETURN 'Citations'        AS label, count(r) AS count
UNION ALL
MATCH ()-[r:WROTE]->()  RETURN 'Authorship'       AS label, count(r) AS count;
