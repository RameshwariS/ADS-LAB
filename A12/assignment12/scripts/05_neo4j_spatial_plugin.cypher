// ============================================================
// Assignment No. 12 - Spatial and Geographic Data
// TY B.Tech. (CSE) - II [2025-26]
// 7CS371 : Advanced Database System Lab
// Step 5: Built-in Neo4j Spatial Queries
// ============================================================
// Before running this script, select the Assignment 12 database:
// Neo4j Browser: :use assignment12
// cypher-shell:  cypher-shell -u neo4j -p <password> -d assignment12 -f scripts/05_neo4j_spatial_plugin.cypher
//
// This script does NOT require the neo4j-spatial plugin.
// It uses Neo4j's built-in point(), point.distance(), and
// point.withinBBox() functions.
// ============================================================

// --- 5A. Store each node's built-in WGS-84 point value ---
// This keeps latitude/longitude for display and adds location
// for spatial distance and bounding-box queries.

MATCH (n)
WHERE (n:TrainStation OR n:Office OR n:Hospital OR n:Restaurant OR n:Hotel)
  AND n.latitude IS NOT NULL
  AND n.longitude IS NOT NULL
SET n.location = point({latitude: n.latitude, longitude: n.longitude})
RETURN count(n) AS LocationPointsUpdated;


// --- 5B. Radius search using built-in point.distance() ---
// Find all TrainStations within 2 km of Copenhagen city center.

WITH point({latitude: 55.6761, longitude: 12.5683}) AS copenhagenCenter
MATCH (ts:TrainStation)
WHERE ts.location IS NOT NULL
WITH ts, round(point.distance(copenhagenCenter, ts.location)) AS distanceMeters
WHERE distanceMeters <= 2000
RETURN
    ts.name        AS TrainStation,
    ts.city        AS City,
    ts.latitude    AS Lat,
    ts.longitude   AS Lon,
    distanceMeters AS Distance_Meters,
    round(distanceMeters / 10) / 100 AS Distance_KM
ORDER BY distanceMeters ASC;


// --- 5C. Bounding-box search using built-in point.withinBBox() ---
// Find TrainStations inside a Copenhagen bounding box.

WITH
    point({latitude: 55.60, longitude: 12.45}) AS southWest,
    point({latitude: 55.73, longitude: 12.65}) AS northEast
MATCH (ts:TrainStation)
WHERE ts.location IS NOT NULL
  AND point.withinBBox(ts.location, southWest, northEast)
RETURN
    ts.name      AS TrainStation,
    ts.city      AS City,
    ts.latitude  AS Lat,
    ts.longitude AS Lon
ORDER BY ts.name
LIMIT 25;


// --- 5D. Nearest-neighbour query using built-in points ---
// Find the nearest Office to TrainStation TS_1.

MATCH (ts:TrainStation {id: 'TS_1'})
WHERE ts.location IS NOT NULL
MATCH (o:Office)
WHERE o.location IS NOT NULL
WITH ts, o, round(point.distance(ts.location, o.location)) AS distanceMeters
ORDER BY distanceMeters ASC
LIMIT 10
RETURN
    ts.name        AS FromStation,
    o.name         AS NearbyOffice,
    o.city         AS City,
    distanceMeters AS Distance_Meters,
    round(distanceMeters / 10) / 100 AS Distance_KM;
