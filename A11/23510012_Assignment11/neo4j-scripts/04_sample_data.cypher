// ============================================================
// Assignment 11 - Sample Data for Demo/Testing
// 7CS371 Advanced Database System Lab
//
// Run this if you don't want to download the full Cora dataset.
// Creates ~15 papers, 10 authors, classification hierarchy.
// ============================================================

// Clear existing data (for fresh start)
MATCH (n) DETACH DELETE n;

// --- Classifications (Hierarchy) ---
MERGE (cs:Classification   {name: 'Computer Science', level: 0})
MERGE (db:Classification   {name: 'Databases',        level: 1})
MERGE (ml:Classification   {name: 'Machine Learning', level: 1})
MERGE (rel:Classification  {name: 'Relational',       level: 2})
MERGE (oo:Classification   {name: 'Object-Oriented',  level: 2})
MERGE (graph:Classification{name: 'Graph Databases',  level: 2})
MERGE (nn:Classification   {name: 'Neural Networks',  level: 2})
MERGE (rl:Classification   {name: 'Reinforcement Learning', level: 2})

// Hierarchy relationships
MERGE (cs)-[:HAS_SUBCLASS]->(db)
MERGE (cs)-[:HAS_SUBCLASS]->(ml)
MERGE (db)-[:HAS_SUBCLASS]->(rel)
MERGE (db)-[:HAS_SUBCLASS]->(oo)
MERGE (db)-[:HAS_SUBCLASS]->(graph)
MERGE (ml)-[:HAS_SUBCLASS]->(nn)
MERGE (ml)-[:HAS_SUBCLASS]->(rl);

// --- Authors ---
MERGE (a1:Author {authorId: 'AU001', name: 'Alice Zhao'})
MERGE (a2:Author {authorId: 'AU002', name: 'Bob Kumar'})
MERGE (a3:Author {authorId: 'AU003', name: 'Carol Martinez'})
MERGE (a4:Author {authorId: 'AU004', name: 'David Chen'})
MERGE (a5:Author {authorId: 'AU005', name: 'Eve Patel'})
MERGE (a6:Author {authorId: 'AU006', name: 'Frank Nguyen'})
MERGE (a7:Author {authorId: 'AU007', name: 'Grace Kim'})
MERGE (a8:Author {authorId: 'AU008', name: 'Henry Wilson'})
MERGE (a9:Author {authorId: 'AU009', name: 'Iris Tanaka'})
MERGE (a10:Author{authorId: 'AU010', name: 'Jack Osei'});

// --- Papers ---
MERGE (p1:Paper  {paperId: 'P001', title: 'Introduction to Relational Databases',  year: 1985})
MERGE (p2:Paper  {paperId: 'P002', title: 'SQL: A Structured Query Language',       year: 1988})
MERGE (p3:Paper  {paperId: 'P003', title: 'Object-Relational Mapping Techniques',   year: 1995})
MERGE (p4:Paper  {paperId: 'P004', title: 'Graph Databases: An Overview',           year: 2010})
MERGE (p5:Paper  {paperId: 'P005', title: 'Neo4j for Social Networks',              year: 2012})
MERGE (p6:Paper  {paperId: 'P006', title: 'Deep Learning Fundamentals',             year: 2015})
MERGE (p7:Paper  {paperId: 'P007', title: 'Convolutional Neural Networks',          year: 2016})
MERGE (p8:Paper  {paperId: 'P008', title: 'Reinforcement Learning in Games',        year: 2017})
MERGE (p9:Paper  {paperId: 'P009', title: 'Knowledge Graphs and NLP',              year: 2019})
MERGE (p10:Paper {paperId: 'P010', title: 'Graph Neural Networks',                  year: 2020})
MERGE (p11:Paper {paperId: 'P011', title: 'Transformer Architecture Survey',        year: 2021})
MERGE (p12:Paper {paperId: 'P012', title: 'Scalable Graph Query Processing',        year: 2018})
MERGE (p13:Paper {paperId: 'P013', title: 'Federated Learning Approaches',          year: 2022})
MERGE (p14:Paper {paperId: 'P014', title: 'NoSQL Database Performance Study',       year: 2014})
MERGE (p15:Paper {paperId: 'P015', title: 'Distributed Database Systems',           year: 2011});

// --- Paper Classifications ---
MATCH (p1:Paper {paperId:'P001'}),  (rel:Classification {name:'Relational'})     MERGE (p1)-[:CLASSIFIED_AS]->(rel);
MATCH (p2:Paper {paperId:'P002'}),  (rel:Classification {name:'Relational'})     MERGE (p2)-[:CLASSIFIED_AS]->(rel);
MATCH (p3:Paper {paperId:'P003'}),  (oo:Classification  {name:'Object-Oriented'}) MERGE (p3)-[:CLASSIFIED_AS]->(oo);
MATCH (p4:Paper {paperId:'P004'}),  (gr:Classification  {name:'Graph Databases'}) MERGE (p4)-[:CLASSIFIED_AS]->(gr);
MATCH (p5:Paper {paperId:'P005'}),  (gr:Classification  {name:'Graph Databases'}) MERGE (p5)-[:CLASSIFIED_AS]->(gr);
MATCH (p6:Paper {paperId:'P006'}),  (nn:Classification  {name:'Neural Networks'}) MERGE (p6)-[:CLASSIFIED_AS]->(nn);
MATCH (p7:Paper {paperId:'P007'}),  (nn:Classification  {name:'Neural Networks'}) MERGE (p7)-[:CLASSIFIED_AS]->(nn);
MATCH (p8:Paper {paperId:'P008'}),  (rl:Classification  {name:'Reinforcement Learning'}) MERGE (p8)-[:CLASSIFIED_AS]->(rl);
MATCH (p9:Paper {paperId:'P009'}),  (gr:Classification  {name:'Graph Databases'}) MERGE (p9)-[:CLASSIFIED_AS]->(gr);
MATCH (p10:Paper{paperId:'P010'}),  (nn:Classification  {name:'Neural Networks'}) MERGE (p10)-[:CLASSIFIED_AS]->(nn);
MATCH (p11:Paper{paperId:'P011'}),  (nn:Classification  {name:'Neural Networks'}) MERGE (p11)-[:CLASSIFIED_AS]->(nn);
MATCH (p12:Paper{paperId:'P012'}),  (gr:Classification  {name:'Graph Databases'}) MERGE (p12)-[:CLASSIFIED_AS]->(gr);
MATCH (p13:Paper{paperId:'P013'}),  (nn:Classification  {name:'Neural Networks'}) MERGE (p13)-[:CLASSIFIED_AS]->(nn);
MATCH (p14:Paper{paperId:'P014'}),  (db:Classification  {name:'Databases'})      MERGE (p14)-[:CLASSIFIED_AS]->(db);
MATCH (p15:Paper{paperId:'P015'}),  (rel:Classification {name:'Relational'})     MERGE (p15)-[:CLASSIFIED_AS]->(rel);

// --- Authorship (WROTE relationships) ---
MATCH (a1:Author{authorId:'AU001'}),(p1:Paper{paperId:'P001'}) MERGE (a1)-[:WROTE]->(p1);
MATCH (a1:Author{authorId:'AU001'}),(p2:Paper{paperId:'P002'}) MERGE (a1)-[:WROTE]->(p2);
MATCH (a2:Author{authorId:'AU002'}),(p2:Paper{paperId:'P002'}) MERGE (a2)-[:WROTE]->(p2);
MATCH (a2:Author{authorId:'AU002'}),(p3:Paper{paperId:'P003'}) MERGE (a2)-[:WROTE]->(p3);
MATCH (a3:Author{authorId:'AU003'}),(p4:Paper{paperId:'P004'}) MERGE (a3)-[:WROTE]->(p4);
MATCH (a3:Author{authorId:'AU003'}),(p5:Paper{paperId:'P005'}) MERGE (a3)-[:WROTE]->(p5);
MATCH (a4:Author{authorId:'AU004'}),(p6:Paper{paperId:'P006'}) MERGE (a4)-[:WROTE]->(p6);
MATCH (a5:Author{authorId:'AU005'}),(p7:Paper{paperId:'P007'}) MERGE (a5)-[:WROTE]->(p7);
MATCH (a5:Author{authorId:'AU005'}),(p6:Paper{paperId:'P006'}) MERGE (a5)-[:WROTE]->(p6);
MATCH (a6:Author{authorId:'AU006'}),(p8:Paper{paperId:'P008'}) MERGE (a6)-[:WROTE]->(p8);
MATCH (a7:Author{authorId:'AU007'}),(p9:Paper{paperId:'P009'}) MERGE (a7)-[:WROTE]->(p9);
MATCH (a7:Author{authorId:'AU007'}),(p10:Paper{paperId:'P010'}) MERGE (a7)-[:WROTE]->(p10);
MATCH (a8:Author{authorId:'AU008'}),(p11:Paper{paperId:'P011'}) MERGE (a8)-[:WROTE]->(p11);
MATCH (a9:Author{authorId:'AU009'}),(p12:Paper{paperId:'P012'}) MERGE (a9)-[:WROTE]->(p12);
MATCH (a10:Author{authorId:'AU010'}),(p13:Paper{paperId:'P013'}) MERGE (a10)-[:WROTE]->(p13);
MATCH (a4:Author{authorId:'AU004'}),(p14:Paper{paperId:'P014'}) MERGE (a4)-[:WROTE]->(p14);
MATCH (a1:Author{authorId:'AU001'}),(p15:Paper{paperId:'P015'}) MERGE (a1)-[:WROTE]->(p15);

// --- Citations (CITES relationships) ---
// P002 cites P001 (SQL cites foundational relational paper)
MATCH (p2:Paper{paperId:'P002'}),(p1:Paper{paperId:'P001'}) MERGE (p2)-[:CITES]->(p1);
// P003 cites P002, P001
MATCH (p3:Paper{paperId:'P003'}),(p2:Paper{paperId:'P002'}) MERGE (p3)-[:CITES]->(p2);
MATCH (p3:Paper{paperId:'P003'}),(p1:Paper{paperId:'P001'}) MERGE (p3)-[:CITES]->(p1);
// P004 cites P001, P014
MATCH (p4:Paper{paperId:'P004'}),(p1:Paper{paperId:'P001'}) MERGE (p4)-[:CITES]->(p1);
MATCH (p4:Paper{paperId:'P004'}),(p14:Paper{paperId:'P014'}) MERGE (p4)-[:CITES]->(p14);
// P005 cites P004
MATCH (p5:Paper{paperId:'P005'}),(p4:Paper{paperId:'P004'}) MERGE (p5)-[:CITES]->(p4);
// P007 cites P006
MATCH (p7:Paper{paperId:'P007'}),(p6:Paper{paperId:'P006'}) MERGE (p7)-[:CITES]->(p6);
// P008 cites P006, P007
MATCH (p8:Paper{paperId:'P008'}),(p6:Paper{paperId:'P006'}) MERGE (p8)-[:CITES]->(p6);
MATCH (p8:Paper{paperId:'P008'}),(p7:Paper{paperId:'P007'}) MERGE (p8)-[:CITES]->(p7);
// P009 cites P004, P005
MATCH (p9:Paper{paperId:'P009'}),(p4:Paper{paperId:'P004'}) MERGE (p9)-[:CITES]->(p4);
MATCH (p9:Paper{paperId:'P009'}),(p5:Paper{paperId:'P005'}) MERGE (p9)-[:CITES]->(p5);
// P010 cites P006, P007, P009
MATCH (p10:Paper{paperId:'P010'}),(p6:Paper{paperId:'P006'}) MERGE (p10)-[:CITES]->(p6);
MATCH (p10:Paper{paperId:'P010'}),(p7:Paper{paperId:'P007'}) MERGE (p10)-[:CITES]->(p7);
MATCH (p10:Paper{paperId:'P010'}),(p9:Paper{paperId:'P009'}) MERGE (p10)-[:CITES]->(p9);
// P011 cites P006, P007, P010
MATCH (p11:Paper{paperId:'P011'}),(p6:Paper{paperId:'P006'}) MERGE (p11)-[:CITES]->(p6);
MATCH (p11:Paper{paperId:'P011'}),(p10:Paper{paperId:'P010'}) MERGE (p11)-[:CITES]->(p10);
// P012 cites P004, P005, P009
MATCH (p12:Paper{paperId:'P012'}),(p4:Paper{paperId:'P004'}) MERGE (p12)-[:CITES]->(p4);
MATCH (p12:Paper{paperId:'P012'}),(p9:Paper{paperId:'P009'}) MERGE (p12)-[:CITES]->(p9);
// P013 cites P006, P011
MATCH (p13:Paper{paperId:'P013'}),(p6:Paper{paperId:'P006'}) MERGE (p13)-[:CITES]->(p6);
MATCH (p13:Paper{paperId:'P013'}),(p11:Paper{paperId:'P011'}) MERGE (p13)-[:CITES]->(p11);
// P014 cites P001, P003
MATCH (p14:Paper{paperId:'P014'}),(p1:Paper{paperId:'P001'}) MERGE (p14)-[:CITES]->(p1);
MATCH (p14:Paper{paperId:'P014'}),(p3:Paper{paperId:'P003'}) MERGE (p14)-[:CITES]->(p3);
// P015 cites P001, P002
MATCH (p15:Paper{paperId:'P015'}),(p1:Paper{paperId:'P001'}) MERGE (p15)-[:CITES]->(p1);
MATCH (p15:Paper{paperId:'P015'}),(p2:Paper{paperId:'P002'}) MERGE (p15)-[:CITES]->(p2);

// --- Verify Sample Data ---
MATCH (n) RETURN labels(n) AS NodeType, count(n) AS Count
UNION ALL
MATCH ()-[r]->() RETURN type(r) AS NodeType, count(r) AS Count;
