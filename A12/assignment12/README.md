# Assignment No. 12 – Spatial and Geographic Data
## TY B.Tech. (CSE) – II [2025-26]
### 7CS371 : Advanced Database System Lab

---

## Problem Statement
**Finding Things Close to Other Things**  
Application: Location-based services on the web

---

## Tools & Technologies
| Tool | Version | Purpose |
|------|---------|---------|
| Neo4j | 5.x | Graph Database |
| Neo4j Built-in Spatial Functions | 5.x | WGS-84 points, distance, and bounding-box queries |
| Cypher Query Language (CQL) | — | Data manipulation & queries |

---

## File Structure
```
Assignment_12/
├── README.md                          ← This file
└── scripts/
    ├── 00_create_assignment12_database.cql ← Create/select isolated DB
    ├── 01_setup_constraints.cypher    ← Constraints & indexes
    ├── 02_insert_10000_locations.cypher ← 10,000 random location nodes
    ├── 03_create_relationships.cypher ← TRAVEL_ROUTE relationships
    ├── 04_spatial_queries.cypher      ← 12 spatial queries (point/distance)
    ├── 05_neo4j_spatial_plugin.cypher ← Built-in spatial point queries
    └── 06_cleanup.cql                 ← Teardown (optional)
```

---

## Node Schema

### TrainStation
```
(:TrainStation {
    id:        String  (e.g. "TS_1")
    name:      String
    city:      String  (Copenhagen | Malmo | Stockholm | Oslo | Helsinki)
    latitude:  Float
    longitude: Float
    platform:  Integer
    opened:    Integer
})
```

### Office
```
(:Office {
    id:        String  (e.g. "OF_1")
    name:      String
    city:      String
    latitude:  Float
    longitude: Float
    floors:    Integer
    company:   String
})
```

### Hospital
```
(:Hospital {
    id:       String  (e.g. "HO_1")
    name:     String
    city:     String
    latitude: Float
    longitude:Float
    beds:     Integer
    type:     String  (General | Specialty | Teaching)
})
```

### Restaurant
```
(:Restaurant {
    id:       String  (e.g. "RE_1")
    name:     String
    city:     String
    latitude: Float
    longitude:Float
    cuisine:  String  (Italian | Indian | Chinese | Nordic | French)
    rating:   Float   (1.0 – 5.0)
})
```

### Hotel
```
(:Hotel {
    id:       String  (e.g. "HT_1")
    name:     String
    city:     String
    latitude: Float
    longitude:Float
    stars:    Integer (1-5)
    rooms:    Integer
})
```

### Relationship
```
(:TrainStation)-[:TRAVEL_ROUTE {
    distance_m:   Float
    distance_km:  Float
    mode:         String  (Bus | Metro | Tram | Walk | Ambulance)
    duration_min: Integer
}]->(:Office | :Hospital)
```

---

## How to Run

### Step 1 – Install Neo4j
Ensure Neo4j 5.x is running. Access the browser at:
```
http://localhost:7474
```

### Step 2 – Use Built-in Spatial Support
No Neo4j Spatial plugin is required for this assignment.

Neo4j 5 already includes spatial point support through:
```cypher
point({latitude: 55.6761, longitude: 12.5683})
point.distance(point1, point2)
point.withinBBox(pointValue, southWestPoint, northEastPoint)
```

### Step 3 – Create a Separate Database for Assignment 12
Assignment 11 data should stay in its existing Neo4j database. Use a separate database named:
```
assignment12
```

In Neo4j Browser, run:
```cypher
:use system
CREATE DATABASE assignment12 IF NOT EXISTS;
:use assignment12
```

Then confirm the active database shown in Neo4j Browser is `assignment12`.

If `CREATE DATABASE` fails, you are probably using Neo4j Community Edition. In that case, do not delete Assignment 11 data. Create a separate DBMS/project in Neo4j Desktop for Assignment 12, start it, and run the scripts there.

### Step 4 – Execute CQL Scripts (in order)
Open Neo4j Browser and paste each script in sequence:
```
00_create_assignment12_database.cql ← Run first if multi-database is supported
01_setup_constraints.cypher
02_insert_10000_locations.cypher
03_create_relationships.cypher
04_spatial_queries.cypher          ← Main demonstration queries
05_neo4j_spatial_plugin.cypher     ← Built-in spatial examples, no plugin required
```

---

## Key Spatial Functions Used

| Function | Syntax | Description |
|----------|--------|-------------|
| `point()` | `point({latitude: y, longitude: x})` | Creates a 2D WGS-84 point |
| `point.distance()` | `point.distance(point1, point2)` | Returns distance in **metres** |
| `point.withinBBox()` | `point.withinBBox(pointValue, southWest, northEast)` | Built-in bounding-box/geofence check |

---

## Spatial Query Summary (04_spatial_queries.cypher)

| # | Query | Description |
|---|-------|-------------|
| Q1 | Point-to-point distance | Copenhagen ↔ Malmo |
| Q2 | Nearest 10 stations to an office | KNN search |
| Q3 | Offices within 500 m of station | Radius search |
| Q4 | Nearest hospital from station | Emergency use-case |
| Q5 | Restaurants near 4-star hotels | POI proximity |
| Q6 | Rank stations from Tivoli Gardens | Fixed-origin ranking |
| Q7 | Closest station-office pairs | Cross-label distance |
| Q8 | Routes shorter than 2 km | Relationship-based filter |
| Q9 | Node count per city per type | Aggregate stats |
| Q10 | Nearest office for each station | Nearest-neighbour per node |
| Q11 | Nodes inside bounding box | Geofence query |
| Q12 | Nearest hospital for each hotel | Medical coverage check |

---

## Data Statistics
| Label | Count |
|-------|-------|
| TrainStation | 2,000 |
| Office | 2,000 |
| Hospital | 2,000 |
| Restaurant | 2,000 |
| Hotel | 2,000 |
| **Total Nodes** | **10,000** |

---

*Submitted by:* ____________________________  
*Roll No.:* ____________________________  
*Date:* 19/04/2026  
*Course Coordinator:* Dr. B. F. Momin
