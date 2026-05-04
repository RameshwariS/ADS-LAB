// ============================================================
// Assignment No. 12 - Spatial and Geographic Data
// TY B.Tech. (CSE) - II [2025-26]
// 7CS371 : Advanced Database System Lab
// Step 2: Generate 10,000 Random Location Points
// ============================================================
// Before running this script, select the Assignment 12 database:
// Neo4j Browser: :use assignment12
// cypher-shell:  cypher-shell -u neo4j -p <password> -d assignment12 -f scripts/02_insert_10000_locations.cql
//
// Reference cities with their approximate lat/lon ranges:
// Copenhagen:    lat 55.60-55.73,  lon 12.45-12.65
// Malmo:         lat 55.57-55.64,  lon 12.95-13.05
// Stockholm:     lat 59.30-59.40,  lon 18.00-18.12
// Oslo:          lat 59.88-59.96,  lon 10.70-10.82
// Helsinki:      lat 60.15-60.22,  lon 24.90-25.02

// -------------------------------------------------------
// 2A. Insert 2000 TrainStation nodes
// -------------------------------------------------------
UNWIND range(1, 2000) AS i
WITH i,
     ['Copenhagen','Malmo','Stockholm','Oslo','Helsinki'][i % 5]           AS city,
     [55.672874, 55.611784, 59.334591, 59.913868, 60.192059][i % 5]      AS baseLat,
     [12.564590, 12.994341, 18.063240, 10.752245, 24.945831][i % 5]      AS baseLon
CREATE (:TrainStation {
    id:        'TS_' + toString(i),
    name:      'TrainStation_' + toString(i),
    city:      city,
    latitude:  round((baseLat + (rand() * 0.13 - 0.065)) * 1000000) / 1000000,
    longitude: round((baseLon + (rand() * 0.10 - 0.050)) * 1000000) / 1000000,
    platform:  toInteger(rand() * 10) + 1,
    opened:    toInteger(rand() * 100) + 1923
});

RETURN count(*) AS TrainStations_Created;

// -------------------------------------------------------
// 2B. Insert 2000 Office nodes
// -------------------------------------------------------
UNWIND range(1, 2000) AS i
WITH i,
     ['Copenhagen','Malmo','Stockholm','Oslo','Helsinki'][i % 5]           AS city,
     [55.672874, 55.611784, 59.334591, 59.913868, 60.192059][i % 5]      AS baseLat,
     [12.564590, 12.994341, 18.063240, 10.752245, 24.945831][i % 5]      AS baseLon
CREATE (:Office {
    id:        'OF_' + toString(i),
    name:      'Office_' + toString(i),
    city:      city,
    latitude:  round((baseLat + (rand() * 0.13 - 0.065)) * 1000000) / 1000000,
    longitude: round((baseLon + (rand() * 0.10 - 0.050)) * 1000000) / 1000000,
    floors:    toInteger(rand() * 30) + 1,
    company:   'Company_' + toString(toInteger(rand() * 500) + 1)
});

RETURN count(*) AS Offices_Created;

// -------------------------------------------------------
// 2C. Insert 2000 Hospital nodes
// -------------------------------------------------------
UNWIND range(1, 2000) AS i
WITH i,
     ['Copenhagen','Malmo','Stockholm','Oslo','Helsinki'][i % 5]           AS city,
     [55.672874, 55.611784, 59.334591, 59.913868, 60.192059][i % 5]      AS baseLat,
     [12.564590, 12.994341, 18.063240, 10.752245, 24.945831][i % 5]      AS baseLon
CREATE (:Hospital {
    id:        'HO_' + toString(i),
    name:      'Hospital_' + toString(i),
    city:      city,
    latitude:  round((baseLat + (rand() * 0.13 - 0.065)) * 1000000) / 1000000,
    longitude: round((baseLon + (rand() * 0.10 - 0.050)) * 1000000) / 1000000,
    beds:      toInteger(rand() * 500) + 50,
    type:      ['General','Specialty','Teaching'][toInteger(rand() * 3)]
});

RETURN count(*) AS Hospitals_Created;

// -------------------------------------------------------
// 2D. Insert 2000 Restaurant nodes
// -------------------------------------------------------
UNWIND range(1, 2000) AS i
WITH i,
     ['Copenhagen','Malmo','Stockholm','Oslo','Helsinki'][i % 5]           AS city,
     [55.672874, 55.611784, 59.334591, 59.913868, 60.192059][i % 5]      AS baseLat,
     [12.564590, 12.994341, 18.063240, 10.752245, 24.945831][i % 5]      AS baseLon
CREATE (:Restaurant {
    id:        'RE_' + toString(i),
    name:      'Restaurant_' + toString(i),
    city:      city,
    latitude:  round((baseLat + (rand() * 0.13 - 0.065)) * 1000000) / 1000000,
    longitude: round((baseLon + (rand() * 0.10 - 0.050)) * 1000000) / 1000000,
    cuisine:   ['Italian','Indian','Chinese','Nordic','French'][toInteger(rand() * 5)],
    rating:    round((rand() * 4 + 1) * 10) / 10
});

RETURN count(*) AS Restaurants_Created;

// -------------------------------------------------------
// 2E. Insert 2000 Hotel nodes
// -------------------------------------------------------
UNWIND range(1, 2000) AS i
WITH i,
     ['Copenhagen','Malmo','Stockholm','Oslo','Helsinki'][i % 5]           AS city,
     [55.672874, 55.611784, 59.334591, 59.913868, 60.192059][i % 5]      AS baseLat,
     [12.564590, 12.994341, 18.063240, 10.752245, 24.945831][i % 5]      AS baseLon
CREATE (:Hotel {
    id:        'HT_' + toString(i),
    name:      'Hotel_' + toString(i),
    city:      city,
    latitude:  round((baseLat + (rand() * 0.13 - 0.065)) * 1000000) / 1000000,
    longitude: round((baseLon + (rand() * 0.10 - 0.050)) * 1000000) / 1000000,
    stars:     toInteger(rand() * 5) + 1,
    rooms:     toInteger(rand() * 200) + 20
});

RETURN count(*) AS Hotels_Created;
