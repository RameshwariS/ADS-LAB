// ============================================================
// Assignment No. 12 - Spatial and Geographic Data
// TY B.Tech. (CSE) - II [2025-26]
// 7CS371 : Advanced Database System Lab
// Step 3: Create TRAVEL_ROUTE Relationships
//         between TrainStation and Office nodes
// ============================================================
// Before running this script, select the Assignment 12 database:
// Neo4j Browser: :use assignment12
// cypher-shell:  cypher-shell -u neo4j -p <password> -d assignment12 -f scripts/03_create_relationships.cql

// Create TRAVEL_ROUTE relationships between TrainStations and Offices
// that share the same city (intra-city routes)
MATCH (ts:TrainStation), (o:Office)
WHERE ts.city = o.city
  AND toInteger(substring(ts.id, 3)) % 100 = toInteger(substring(o.id, 3)) % 100
WITH ts, o,
     round(
         point.distance(
             point({latitude: ts.latitude, longitude: ts.longitude}),
             point({latitude: o.latitude,  longitude: o.longitude})
         )
     ) AS distMeters
CREATE (ts)-[:TRAVEL_ROUTE {
    distance_m:    distMeters,
    distance_km:   round(distMeters / 10) / 100,
    mode:          ['Bus','Metro','Tram','Walk'][toInteger(rand() * 4)],
    duration_min:  toInteger(distMeters / 83)   // ~5 km/h walking speed
}]->(o);

RETURN count(*) AS Routes_Created;

// Also create TRAVEL_ROUTE between Hospitals and TrainStations
MATCH (h:Hospital), (ts:TrainStation)
WHERE h.city = ts.city
  AND toInteger(substring(h.id, 3)) % 200 = toInteger(substring(ts.id, 3)) % 200
WITH h, ts,
     round(
         point.distance(
             point({latitude: h.latitude,  longitude: h.longitude}),
             point({latitude: ts.latitude, longitude: ts.longitude})
         )
     ) AS distMeters
CREATE (h)-[:TRAVEL_ROUTE {
    distance_m:   distMeters,
    distance_km:  round(distMeters / 10) / 100,
    mode:         ['Ambulance','Bus','Walk'][toInteger(rand() * 3)],
    duration_min: toInteger(distMeters / 250)  // ~15 km/h vehicle speed
}]->(ts);

RETURN count(*) AS Hospital_Routes_Created;
