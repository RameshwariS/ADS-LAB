# Graph Data Model – Research Papers Database

## Node Types (Labels)

| Label            | Properties                          | Description                    |
|------------------|-------------------------------------|-------------------------------|
| `Paper`          | `paperId`, `title`, `year`, `abstract` | A research publication       |
| `Author`         | `authorId`, `name`                  | A researcher/author            |
| `Classification` | `name`, `level`                     | A topic/subject area           |

## Relationship Types

| Relationship      | From → To                          | Meaning                                        |
|-------------------|-------------------------------------|------------------------------------------------|
| `CITES`           | `Paper → Paper`                    | Paper A references Paper B in its bibliography |
| `WROTE`           | `Author → Paper`                   | Author contributed to this paper               |
| `CLASSIFIED_AS`   | `Paper → Classification`           | Paper belongs to this subject area             |
| `HAS_SUBCLASS`    | `Classification → Classification`  | Classification hierarchy (parent→child)        |

## Classification Hierarchy (Example)

```
Computer Science  (level 0)
├── Databases  (level 1)
│   ├── Relational       (level 2)
│   ├── Object-Oriented  (level 2)
│   └── Graph Databases  (level 2)
└── Machine Learning  (level 1)
    ├── Neural Networks         (level 2)
    ├── Reinforcement Learning  (level 2)
    └── Probabilistic Methods   (level 2)
```

## Why Graph Database?

Traditional relational databases struggle with:
- **Variable-depth traversals** (find all indirect citations)
- **Hierarchical data** (classification trees)
- **Many-to-many relationships** (authors ↔ papers)

Neo4j's property graph model handles all of these naturally:
- Citation chains: `MATCH path=(a)-[:CITES*1..6]->(b)`
- Hierarchy traversal: `MATCH (root)-[:HAS_SUBCLASS*0..]->(leaf)`
- Co-authors: `MATCH (a)-[:WROTE]->(p)<-[:WROTE]-(b)`

## Cypher vs SQL Comparison

| Query | SQL (complex joins) | Cypher (natural graph) |
|-------|--------------------|-----------------------|
| 3-hop citation | 3× self-joins on citations table | `(a)-[:CITES*1..3]->(b)` |
| Full hierarchy | Recursive CTE | `(root)-[:HAS_SUBCLASS*0..]->(leaf)` |
| Shortest path | Dijkstra implementation needed | `shortestPath((a)-[*]->(b))` |
