// ============================================================
// Assignment 11 - Cypher Queries
// 7CS371 Advanced Database System Lab
// ============================================================

// ============================================================
// QUERY (a): Citation Path - Direct and Indirect
// Does paper A cite paper B? If not directly, is there
// an indirect path through one or more papers?
// ============================================================

// --- (a1) Check direct citation ---
MATCH (a:Paper {paperId: '1'})-[:CITES]->(b:Paper {paperId: '2'})
RETURN 
    a.title AS PaperA,
    b.title AS PaperB,
    'DIRECT' AS citationType;

// --- (a2) Find citation path up to 5 hops ---
MATCH path = (a:Paper {paperId: '1'})-[:CITES*1..5]->(b:Paper {paperId: '2'})
RETURN 
    [node IN nodes(path) | node.title] AS citationChain,
    length(path) AS hops
ORDER BY hops ASC
LIMIT 1;

// --- (a3) Full version: check if any path exists, return details ---
MATCH (a:Paper {paperId: '1'}), (b:Paper {paperId: '2'})
OPTIONAL MATCH path = shortestPath((a)-[:CITES*1..6]->(b))
RETURN
    a.title                                          AS fromPaper,
    b.title                                          AS toPaper,
    CASE WHEN path IS NULL THEN false ELSE true END  AS citationExists,
    length(path)                                     AS hops,
    [n IN nodes(path) | n.title]                     AS pathTitles;


// ============================================================
// QUERY (b): Full Classification Hierarchy of a Paper
// Show the full path: e.g. "Computer Science / Databases / Relational"
// ============================================================

// --- (b1) Get paper's direct classification ---
MATCH (p:Paper {paperId: '1'})-[:CLASSIFIED_AS]->(c:Classification)
RETURN p.title AS paper, c.name AS classification;

// --- (b2) Walk up the hierarchy from the leaf classification to root ---
MATCH (p:Paper {paperId: '1'})-[:CLASSIFIED_AS]->(leaf:Classification)
MATCH path = (root:Classification)-[:HAS_SUBCLASS*0..]->(leaf)
WHERE NOT ()-[:HAS_SUBCLASS]->(root)
RETURN 
    p.title                                         AS paper,
    [node IN nodes(path) | node.name]               AS classificationPath,
    reduce(s='', n IN nodes(path) | 
        CASE WHEN s='' THEN n.name ELSE s + ' / ' + n.name END
    )                                               AS fullClassification;

// --- (b3) Browse all papers under a classification subtree ---
MATCH (top:Classification {name: 'Databases'})
MATCH (top)-[:HAS_SUBCLASS*0..]->(sub:Classification)
MATCH (p:Paper)-[:CLASSIFIED_AS]->(sub)
RETURN 
    sub.name    AS subClassification,
    p.paperId   AS paperId,
    p.title     AS title
ORDER BY sub.name, p.title;


// ============================================================
// QUERY (c): Miscellaneous / User-Defined Queries
// ============================================================

// --- (c1) Top 10 Most Cited Papers ---
MATCH (p:Paper)<-[:CITES]-(citing:Paper)
RETURN 
    p.paperId   AS paperId,
    p.title     AS title,
    count(citing) AS citationCount
ORDER BY citationCount DESC
LIMIT 10;

// --- (c2) Co-Author Network: Find all co-authors of an author ---
MATCH (me:Author {name: 'John Smith'})-[:WROTE]->(p:Paper)<-[:WROTE]-(coauthor:Author)
WHERE me <> coauthor
RETURN 
    coauthor.name   AS coAuthor,
    collect(p.title) AS sharedPapers,
    count(p)        AS collaborations
ORDER BY collaborations DESC;

// --- (c3) Prolific Authors (most papers) ---
MATCH (a:Author)-[:WROTE]->(p:Paper)
RETURN 
    a.name          AS author,
    count(p)        AS paperCount
ORDER BY paperCount DESC
LIMIT 10;

// --- (c4) Papers that are both highly cited AND in 'Databases' subtree ---
MATCH (top:Classification {name: 'Databases'})
MATCH (top)-[:HAS_SUBCLASS*0..]->(sub:Classification)
MATCH (p:Paper)-[:CLASSIFIED_AS]->(sub)
MATCH (p)<-[:CITES]-(citing:Paper)
RETURN 
    p.title             AS title,
    sub.name            AS classification,
    count(citing)       AS citations
ORDER BY citations DESC
LIMIT 10;

// --- (c5) Shortest path between two authors (collaboration distance) ---
MATCH (a1:Author {name: 'John Smith'}), (a2:Author {name: 'Jane Doe'})
MATCH path = shortestPath(
    (a1)-[:WROTE*..6]-(a2)
)
RETURN path, length(path) AS distance;

// --- (c6) Papers with no citations (potential orphan nodes) ---
MATCH (p:Paper)
WHERE NOT (p)-[:CITES]->() AND NOT ()-[:CITES]->(p)
RETURN p.paperId AS paperId, p.title AS title
LIMIT 20;

// --- (c7) Classification distribution (how many papers per top-level class) ---
MATCH (root:Classification)
WHERE NOT ()-[:HAS_SUBCLASS]->(root)
MATCH (root)-[:HAS_SUBCLASS*0..]->(sub:Classification)
MATCH (p:Paper)-[:CLASSIFIED_AS]->(sub)
RETURN 
    root.name   AS topLevelClass,
    count(p)    AS paperCount
ORDER BY paperCount DESC;
