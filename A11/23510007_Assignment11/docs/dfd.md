# Functional Block Diagram & DFD Description

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER INTERFACE                           │
│                   Angular 17 Frontend                           │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────────────────┐ │
│  │ Search Form  │  │ Citation     │  │ Classification        │ │
│  │ (Query c)    │  │ Path Finder  │  │ Browser               │ │
│  │              │  │ (Query a)    │  │ (Query b)             │ │
│  └──────┬───────┘  └──────┬───────┘  └──────────┬────────────┘ │
└─────────┼────────────────┼────────────────────────┼─────────────┘
          │                │                        │
          └────────────────┼────────────────────────┘
                           │ Bolt Protocol (port 7687)
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│                       NEO4J DATABASE                            │
│                                                                 │
│  ┌──────────┐    ┌──────────┐    ┌───────────────────────────┐ │
│  │  Paper   │────│  CITES   │────│        Paper              │ │
│  │  nodes   │    │  edges   │    │        nodes              │ │
│  └────┬─────┘    └──────────┘    └───────────────────────────┘ │
│       │ WROTE              CLASSIFIED_AS                        │
│  ┌────▼─────┐              ┌──────────────────────────────────┐ │
│  │  Author  │              │  Classification (tree)           │ │
│  │  nodes   │              │  CS → Databases → Relational     │ │
│  └──────────┘              └──────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
          ▲
          │ Data loading (one-time)
┌─────────┴───────────────────────────────────────────────────────┐
│                    DATA PIPELINE                                 │
│  Cora Dataset ──► download_cora.py ──► CSV files ──► Neo4j     │
│   (.content,                          (papers.csv,             │
│    .cites)        OR                   citations.csv,          │
│                  04_sample_data.cypher  authors.csv, ...)      │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow Diagram (DFD) – Level 1

### External Entities
- **User**: Interacts with Angular frontend
- **Cora Dataset**: External data source (umass.edu)

### Processes
1. **Search Process**: Takes keyword/ID from user → queries Neo4j → returns matching papers
2. **Citation Path Process**: Takes two paper IDs → runs `shortestPath` Cypher → returns hop count + chain
3. **Classification Process**: Takes paper ID → traverses classification tree → returns breadcrumb path
4. **Data Load Process**: Reads raw Cora files → transforms to CSVs → bulk loads into Neo4j

### Data Stores
- **Neo4j Graph DB**: Stores all nodes (Paper, Author, Classification) and edges
- **CSV Files** (temp): Intermediate format during data loading

### Data Flows
```
User ──(paper ID)──► Citation Process ──(Cypher query)──► Neo4j
                                     ◄──(path result)────

User ──(keyword)───► Search Process ──(CONTAINS query)──► Neo4j
                                    ◄──(paper list)──────

User ──(paper ID)──► Classification ──(tree traversal)──► Neo4j
                                    ◄──(breadcrumb)──────
```

## Component Interaction Diagram

```
AppComponent (root)
    │
    ├── NavBar (routerLink navigation)
    │
    ├── SearchComponent
    │       ├── Tab 1: Search by title ──────► Neo4jService.searchPapersByTitle()
    │       ├── Tab 2: Top cited papers ─────► Neo4jService.getTopCitedPapers()
    │       └── Tab 3: Co-author network ────► Neo4jService.getCoAuthors()
    │
    ├── CitationComponent
    │       └── Form (PaperA ID + PaperB ID)─► Neo4jService.findCitationPath()
    │
    └── ClassificationComponent
            ├── Tab 1: Classify paper ───────► Neo4jService.getClassification()
            └── Tab 2: Browse by class ──────► Neo4jService.getPapersByClassification()

Neo4jService ──(Bolt)──► Neo4j 5.x (localhost:7687)
```
