// ============================================================
// Assignment No. 12 - Spatial and Geographic Data
// TY B.Tech. (CSE) - II [2025-26]
// 7CS371 : Advanced Database System Lab
// Step 4 & 5: Spatial Queries using point() and point.distance()
// "Finding Things Close to Other Things"
// ============================================================
// Before running this script, select the Assignment 12 database:
// Neo4j Browser: :use assignment12
// cypher-shell:  cypher-shell -u neo4j -p <password> -d assignment12 -f scripts/04_spatial_queries.cql


// ===========================================================
// QUERY 1: Distance between two specific locations
// TrainStation (Copenhagen) <--> Office (Malmo)
// (exactly as shown in the assignment diagram)
// ===========================================================
WITH point({latitude: 55.672874, longitude: 12.564590}) AS copenhagen,
     point({latitude: 55.611784, longitude: 12.994341}) AS malmo
RETURN
    round(point.distance(copenhagen, malmo))          AS distance_meters,
    round(point.distance(copenhagen, malmo) / 10) / 100  AS distance_km;


// ===========================================================
// QUERY 2: Find the 10 nearest TrainStations to a given Office
// Use case: "I'm at this office - which train station is closest?"
// ===========================================================
MATCH (o:Office {id: 'OF_1'})
WITH o, point({latitude: o.latitude, longitude: o.longitude}) AS officePoint
MATCH (ts:TrainStation)
WITH o, ts,
     round(point.distance(officePoint, point({latitude: ts.latitude, longitude: ts.longitude}))) AS dist
ORDER BY dist ASC
LIMIT 10
RETURN
    ts.name         AS TrainStation,
    ts.city         AS City,
    ts.latitude     AS Lat,
    ts.longitude    AS Lon,
    dist            AS Distance_Meters,
    round(dist / 10) / 100  AS Distance_KM;


// ===========================================================
// QUERY 3: Find all Offices within 500 metres of a TrainStation
// Use case: "Which offices are walking-distance from the station?"
// ===========================================================
MATCH (ts:TrainStation {id: 'TS_1'})
WITH ts, point({latitude: ts.latitude, longitude: ts.longitude}) AS stationPoint
MATCH (o:Office)
WHERE point.distance(stationPoint, point({latitude: o.latitude, longitude: o.longitude})) <= 500
WITH ts, o,
     round(point.distance(stationPoint, point({latitude: o.latitude, longitude: o.longitude}))) AS dist
ORDER BY dist ASC
RETURN
    ts.name     AS NearStation,
    o.name      AS NearbyOffice,
    o.city      AS City,
    dist        AS Distance_Meters;


// ===========================================================
// QUERY 4: Find the nearest Hospital to a given TrainStation
// Use case: "Emergency - nearest hospital from this station?"
// ===========================================================
MATCH (ts:TrainStation {id: 'TS_42'})
WITH ts, point({latitude: ts.latitude, longitude: ts.longitude}) AS stationPoint
MATCH (h:Hospital)
WITH ts, h,
     round(point.distance(stationPoint, point({latitude: h.latitude, longitude: h.longitude}))) AS dist
ORDER BY dist ASC
LIMIT 5
RETURN
    ts.name         AS FromStation,
    h.name          AS NearestHospital,
    h.city          AS City,
    h.type          AS HospitalType,
    dist            AS Distance_Meters,
    round(dist / 10) / 100  AS Distance_KM;


// ===========================================================
// QUERY 5: Find Restaurants within 1 km of any Hotel
// Use case: "Which restaurants are near my hotel?"
// ===========================================================
MATCH (ht:Hotel)
WHERE ht.stars >= 4
WITH ht, point({latitude: ht.latitude, longitude: ht.longitude}) AS hotelPoint
MATCH (r:Restaurant)
WITH ht, r,
     round(point.distance(hotelPoint, point({latitude: r.latitude, longitude: r.longitude}))) AS dist
WHERE dist <= 1000
ORDER BY ht.name, dist ASC
RETURN
    ht.name     AS Hotel,
    ht.stars    AS Stars,
    r.name      AS Restaurant,
    r.cuisine   AS Cuisine,
    r.rating    AS Rating,
    dist        AS Distance_Meters
LIMIT 20;


// ===========================================================
// QUERY 6: Rank all TrainStations by distance from a fixed point
// Use case: "I'm at Tivoli Gardens Copenhagen - nearest stations?"
// Point: Tivoli Gardens lat=55.6736, lon=12.5681
// ===========================================================
WITH point({latitude: 55.6736, longitude: 12.5681}) AS tivoli
MATCH (ts:TrainStation)
WHERE ts.city = 'Copenhagen'
WITH ts, round(point.distance(tivoli, point({latitude: ts.latitude, longitude: ts.longitude}))) AS dist
ORDER BY dist ASC
LIMIT 10
RETURN
    ts.name         AS TrainStation,
    ts.city         AS City,
    dist            AS Distance_Meters,
    round(dist / 10) / 100  AS Distance_KM;


// ===========================================================
// QUERY 7: Find pairs of nodes (TrainStation, Office) in same city
//          sorted by their mutual distance
// Use case: "Which station-office pairs are closest to each other?"
// ===========================================================
MATCH (ts:TrainStation), (o:Office)
WHERE ts.city = o.city
  AND ts.city = 'Copenhagen'
WITH ts, o,
     round(point.distance(
         point({latitude: ts.latitude, longitude: ts.longitude}),
         point({latitude: o.latitude,  longitude: o.longitude})
     )) AS dist
ORDER BY dist ASC
LIMIT 15
RETURN
    ts.name  AS TrainStation,
    o.name   AS Office,
    o.company AS Company,
    dist     AS Distance_Meters;


// ===========================================================
// QUERY 8: Using TRAVEL_ROUTE relationships for path queries
// Find routes shorter than 2 km between TrainStations and Offices
// ===========================================================
MATCH (ts:TrainStation)-[r:TRAVEL_ROUTE]->(o:Office)
WHERE r.distance_m <= 2000
RETURN
    ts.name         AS TrainStation,
    ts.city         AS City,
    o.name          AS Office,
    o.company       AS Company,
    r.distance_m    AS Distance_M,
    r.distance_km   AS Distance_KM,
    r.mode          AS TravelMode,
    r.duration_min  AS Duration_Minutes
ORDER BY r.distance_m ASC
LIMIT 20;


// ===========================================================
// QUERY 9: Aggregate query - count nodes per city per label
// ===========================================================
CALL {
    MATCH (ts:TrainStation) RETURN ts.city AS city, 'TrainStation' AS type, count(ts) AS cnt
    UNION ALL
    MATCH (o:Office)        RETURN o.city  AS city, 'Office'       AS type, count(o)  AS cnt
    UNION ALL
    MATCH (h:Hospital)      RETURN h.city  AS city, 'Hospital'     AS type, count(h)  AS cnt
    UNION ALL
    MATCH (r:Restaurant)    RETURN r.city  AS city, 'Restaurant'   AS type, count(r)  AS cnt
    UNION ALL
    MATCH (h:Hotel)         RETURN h.city  AS city, 'Hotel'        AS type, count(h)  AS cnt
}
RETURN city, type, cnt
ORDER BY city, type;


// ===========================================================
// QUERY 10: Find nearest neighbour for EVERY TrainStation
//           (within same city only, for efficiency)
// Use case: "For each station, which office is nearest?"
// ===========================================================
MATCH (ts:TrainStation)
WHERE ts.city = 'Oslo'
WITH ts, point({latitude: ts.latitude, longitude: ts.longitude}) AS tsPoint
MATCH (o:Office)
WHERE o.city = ts.city
WITH ts, o,
     round(point.distance(tsPoint, point({latitude: o.latitude, longitude: o.longitude}))) AS dist
ORDER BY ts.id, dist ASC
WITH ts, collect({office: o.name, dist: dist})[0] AS nearest
RETURN
    ts.name              AS TrainStation,
    nearest.office       AS NearestOffice,
    nearest.dist         AS Distance_Meters
ORDER BY nearest.dist ASC
LIMIT 15;


// ===========================================================
// QUERY 11: Geofence query - find all POIs inside a bounding box
// Bounding box around central Stockholm
//   SW corner: lat=59.32, lon=18.05
//   NE corner: lat=59.35, lon=18.09
// ===========================================================
MATCH (n)
WHERE (n:TrainStation OR n:Office OR n:Hospital OR n:Restaurant OR n:Hotel)
  AND n.city = 'Stockholm'
  AND n.latitude  >= 59.32 AND n.latitude  <= 59.35
  AND n.longitude >= 18.05 AND n.longitude <= 18.09
RETURN
    labels(n)[0]  AS NodeType,
    n.name        AS Name,
    n.latitude    AS Lat,
    n.longitude   AS Lon
ORDER BY NodeType, Name;


// ===========================================================
// QUERY 12: Advanced - nearest Hospital to each Hotel (Helsinki)
// Use case: "Medical coverage for hotel guests"
// ===========================================================
MATCH (ht:Hotel)
WHERE ht.city = 'Helsinki'
WITH ht, point({latitude: ht.latitude, longitude: ht.longitude}) AS htPoint
MATCH (h:Hospital)
WHERE h.city = 'Helsinki'
WITH ht, h,
     round(point.distance(htPoint, point({latitude: h.latitude, longitude: h.longitude}))) AS dist
ORDER BY ht.id, dist ASC
WITH ht, collect({hospital: h.name, htype: h.type, dist: dist})[0] AS nearest
RETURN
    ht.name             AS Hotel,
    ht.stars            AS Stars,
    nearest.hospital    AS NearestHospital,
    nearest.htype       AS HospitalType,
    nearest.dist        AS Distance_Meters
ORDER BY nearest.dist ASC
LIMIT 10;
