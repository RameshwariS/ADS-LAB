// ============================================================
// Assignment No. 12 - Spatial and Geographic Data
// TY B.Tech. (CSE) - II [2025-26]
// 7CS371 : Advanced Database System Lab
// Step 1: Setup Constraints and Indexes
// ============================================================
// Before running this script, select the Assignment 12 database:
// Neo4j Browser: :use assignment12
// cypher-shell:  cypher-shell -u neo4j -p <password> -d assignment12 -f scripts/01_setup_constraints.cql

// Create constraints for unique identification
CREATE CONSTRAINT trainstation_id IF NOT EXISTS
FOR (t:TrainStation) REQUIRE t.id IS UNIQUE;

CREATE CONSTRAINT office_id IF NOT EXISTS
FOR (o:Office) REQUIRE o.id IS UNIQUE;

CREATE CONSTRAINT hospital_id IF NOT EXISTS
FOR (h:Hospital) REQUIRE h.id IS UNIQUE;

CREATE CONSTRAINT restaurant_id IF NOT EXISTS
FOR (r:Restaurant) REQUIRE r.id IS UNIQUE;

CREATE CONSTRAINT hotel_id IF NOT EXISTS
FOR (h:Hotel) REQUIRE h.id IS UNIQUE;

// Create index on location properties for faster spatial queries
CREATE INDEX trainstation_city IF NOT EXISTS FOR (t:TrainStation) ON (t.city);
CREATE INDEX office_city IF NOT EXISTS FOR (o:Office) ON (o.city);
CREATE INDEX hospital_city IF NOT EXISTS FOR (h:Hospital) ON (h.city);
CREATE INDEX restaurant_city IF NOT EXISTS FOR (r:Restaurant) ON (r.city);
CREATE INDEX hotel_city IF NOT EXISTS FOR (h:Hotel) ON (h.city);

// Built-in point indexes for Neo4j spatial point properties.
// Script 05 backfills n.location from latitude/longitude if needed.
CREATE POINT INDEX trainstation_location IF NOT EXISTS FOR (t:TrainStation) ON (t.location);
CREATE POINT INDEX office_location IF NOT EXISTS FOR (o:Office) ON (o.location);
CREATE POINT INDEX hospital_location IF NOT EXISTS FOR (h:Hospital) ON (h.location);
CREATE POINT INDEX restaurant_location IF NOT EXISTS FOR (r:Restaurant) ON (r.location);
CREATE POINT INDEX hotel_location IF NOT EXISTS FOR (h:Hotel) ON (h.location);

RETURN "Setup complete" AS Status;
