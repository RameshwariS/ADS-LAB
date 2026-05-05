# Assignment No. 11 – Neo4j Graph Database
## Advanced Database System Lab (7CS371)
### TY B.Tech. (CSE) – II [2025-26]

---

**Date:** 12/04/2026  
**Student:** Shreeharsh Ambhore  
**PRN:** [Your PRN]  
**Course Coordinator:** Dr. B. F. Momin  

---

## Objective / Aim

To design and implement a **Graph Database** using Neo4j for a Research Papers scenario, load the Cora Research Paper Classification dataset (~37,000 papers, ~220,000 relationships), and build an Angular frontend to answer citation path queries, classification hierarchy queries, and user-defined queries.

---

## Introduction

Graph databases represent data as **nodes** (entities) and **edges** (relationships), making them naturally suited for highly connected datasets. The Research Papers scenario is a classic graph problem:

- Papers **cite** other papers (graph traversal)
- Authors **write** multiple papers (many-to-many)
- Classifications form a **hierarchy** (tree traversal)

**Neo4j** is the world's leading graph database. It uses the **Cypher** query language — a declarative, pattern-matching language analogous to SQL but designed for graph traversal. Neo4j's `shortestPath()` and variable-length path syntax (`[:CITES*1..6]`) make citation chain queries trivial, whereas in a relational database these would require complex recursive CTEs or multiple self-joins.

---

## Theory / Algorithms

### 1. Property Graph Model

Neo4j uses the **Labeled Property Graph** model:
- **Nodes** have labels (e.g., `:Paper`, `:Author`) and properties (key-value pairs)
- **Relationships** have types (e.g., `CITES`, `WROTE`) and can also have properties
- Both nodes and relationships store arbitrary properties

### 2. Cypher Query Language

Cypher uses ASCII-art pattern syntax:
```cypher
MATCH (a:Author)-[:WROTE]->(p:Paper)-[:CITES]->(cited:Paper)
RETURN a.name, p.title, cited.title
```

### 3. BFS-based Shortest Path

For citation path queries, Neo4j's `shortestPath()` uses **Breadth-First Search**:
```cypher
MATCH path = shortestPath((a:Paper)-[:CITES*1..6]->(b:Paper))
```
- Time complexity: O(V + E) for BFS
- The `*1..6` bounds the search depth to prevent infinite traversal

### 4. Recursive Tree Traversal

For classification hierarchies, variable-length path matching acts as tree traversal:
```cypher
MATCH (root)-[:HAS_SUBCLASS*0..]->(leaf)
```
The `*0..` means "zero or more hops" — equivalent to recursive descent in a tree.

### 5. Index-Accelerated Lookups

Neo4j B-tree indexes on `paperId` and `authorId` ensure O(log n) node lookup before graph traversal begins.

---

## Documentation: Functional Block Diagram

```
[ User Browser ]
      │
      │ HTTP (Angular)
      ▼
[ Angular 17 Frontend ]──────────────────────────┐
│  • Search Component  (Query c)                  │
│  • Citation Component (Query a)                 │
│  • Classification Component (Query b)           │
└────────────────────────────────────────────────-┘
      │
      │ Bolt Protocol (port 7687)
      │ neo4j-driver (JavaScript SDK)
      ▼
[ Neo4j 5.x Graph Database ]
│  Nodes: Paper, Author, Classification
│  Edges: CITES, WROTE, CLASSIFIED_AS, HAS_SUBCLASS
└────────────────────────────────────────────────-┘
      ▲
      │ Bulk Load (one-time setup)
[ Python Data Pipeline ]
│  download_cora.py → cora_parsed/ (CSV files)
│  load_to_neo4j.py → Bolt bulk insert
└────────────────────────────────────────────────-┘
      ▲
[ Cora Dataset ] (umass.edu / UCSC linqs)
```

---

## Procedure

1. **Install Neo4j 5.x** Community Edition; start the server on `localhost:7474` (HTTP) and `localhost:7687` (Bolt)
2. **Apply schema**: Run `01_schema_constraints.cypher` in Neo4j Browser to create uniqueness constraints and indexes
3. **Load data**: Either run `04_sample_data.cypher` for demo data, or run `download_cora.py` + `load_to_neo4j.py` for full Cora dataset
4. **Verify**: Run `MATCH (n) RETURN labels(n), count(n)` to confirm node counts
5. **Test Cypher queries**: Run queries from `03_queries.cypher` in Neo4j Browser
6. **Setup Angular**: `cd angular-app && npm install`
7. **Configure**: Edit `src/environments/environment.ts` with Neo4j password
8. **Run frontend**: `ng serve` → open `http://localhost:4200`
9. **Test all three queries** via the Angular UI tabs

---

## Result / Observations

### Database Statistics (Sample Data)

| Entity          | Count |
|----------------|-------|
| Paper nodes    | 15    |
| Author nodes   | 10    |
| Classification | 8     |
| CITES edges    | 22    |
| WROTE edges    | 17    |
| Total nodes    | 33    |

*(Full Cora: ~37,000 papers, ~25,000 authors, ~220,000 relationships)*

### Query Results

**Query (a) – Citation Path:**  
Testing `P013 → P006`: Result shows 2-hop indirect path `P013 → P011 → P006`  
Testing `P002 → P001`: Result shows direct citation (1 hop)  
Testing `P010 → P001`: No path found within 6 hops  

**Query (b) – Classification:**  
Paper `P007` (Convolutional Neural Networks): `Computer Science / Machine Learning / Neural Networks`  
Paper `P001` (Introduction to Relational Databases): `Computer Science / Databases / Relational`  

**Query (c) – Miscellaneous:**  
Top cited paper: `Introduction to Relational Databases` (P001) — cited by 6 papers  
Co-authors of Alice Zhao: Bob Kumar (1 shared paper), [Author 2], ...  

---

## Conclusion

This assignment demonstrated:

1. **Graph databases excel at relationship-heavy data** — citation chains and classification hierarchies that would require complex SQL recursion are expressed in 1–2 lines of Cypher
2. **Neo4j's variable-length path matching** enables flexible depth-limited traversals for indirect citation discovery
3. **The Angular frontend** provides an accessible interface for non-technical users to query the graph
4. **The Cora dataset** is a real-world graph with 37,000+ nodes and 220,000+ edges, demonstrating Neo4j's scalability

The property graph model is fundamentally superior to relational tables for this domain because relationships are first-class citizens, not foreign key joins.

---

## References

1. Neo4j Documentation: https://neo4j.com/docs/
2. Cypher Query Language Reference: https://neo4j.com/docs/cypher-manual/
3. Cora Dataset: McCallum et al. — http://people.cs.umass.edu/~mccallum/data.html
4. LINQS Cora Mirror: https://linqs-data.soe.ucsc.edu/public/lbc/cora.tgz
5. Angular Material Documentation: https://material.angular.io/
6. neo4j-driver (JavaScript): https://neo4j.com/docs/javascript-manual/
7. Robinson, I., Webber, J., & Eifrem, E. (2015). *Graph Databases*. O'Reilly Media.
