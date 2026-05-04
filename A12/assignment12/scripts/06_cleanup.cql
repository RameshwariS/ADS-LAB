// ============================================================
// Assignment No. 12 - Spatial and Geographic Data
// TY B.Tech. (CSE) - II [2025-26]
// 7CS371 : Advanced Database System Lab
// OPTIONAL: Cleanup / Teardown Script
// Run this ONLY if you want to remove all assignment data
// ============================================================
// Before running this script, select the Assignment 12 database:
// Neo4j Browser: :use assignment12
// cypher-shell:  cypher-shell -u neo4j -p <password> -d assignment12 -f scripts/06_cleanup.cql
//
// Safer option if Assignment 12 has its own database and your Neo4j
// edition supports it:
//   :use system
//   DROP DATABASE assignment12 IF EXISTS;

// Delete all relationships first, then nodes (batch to avoid heap OOM)
CALL apoc.periodic.iterate(
    "MATCH ()-[r:TRAVEL_ROUTE]->() RETURN r",
    "DELETE r",
    {batchSize: 1000}
);

// Delete nodes in batches
CALL apoc.periodic.iterate(
    "MATCH (n) WHERE n:TrainStation OR n:Office OR n:Hospital OR n:Restaurant OR n:Hotel RETURN n",
    "DETACH DELETE n",
    {batchSize: 1000}
);

// Drop constraints
DROP CONSTRAINT trainstation_id IF EXISTS;
DROP CONSTRAINT office_id       IF EXISTS;
DROP CONSTRAINT hospital_id     IF EXISTS;
DROP CONSTRAINT restaurant_id   IF EXISTS;
DROP CONSTRAINT hotel_id        IF EXISTS;

// Drop indexes
DROP INDEX trainstation_city IF EXISTS;
DROP INDEX office_city IF EXISTS;
DROP INDEX hospital_city IF EXISTS;
DROP INDEX restaurant_city IF EXISTS;
DROP INDEX hotel_city IF EXISTS;
DROP INDEX trainstation_location IF EXISTS;
DROP INDEX office_location IF EXISTS;
DROP INDEX hospital_location IF EXISTS;
DROP INDEX restaurant_location IF EXISTS;
DROP INDEX hotel_location IF EXISTS;

RETURN "Cleanup complete" AS Status;
