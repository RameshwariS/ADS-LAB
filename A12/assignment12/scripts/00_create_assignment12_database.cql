// ============================================================
// Assignment No. 12 - Spatial and Geographic Data
// Database setup for keeping Assignment 11 data separate
// ============================================================
// Target database name: assignment12
//
// Run this first in Neo4j Browser if your Neo4j edition supports
// multiple databases. After it succeeds, switch to the new database
// before running scripts 01-05.
//
// Neo4j Browser:
//   :use system
//   CREATE DATABASE assignment12 IF NOT EXISTS;
//   :use assignment12
//
// cypher-shell:
//   cypher-shell -u neo4j -p <password> -d system `
//     "CREATE DATABASE assignment12 IF NOT EXISTS"
//   cypher-shell -u neo4j -p <password> -d assignment12 -f scripts/01_setup_constraints.cql
//
// Important:
// Neo4j Community Edition usually does not support CREATE DATABASE.
// If this command fails, keep Assignment 11 intact by creating a separate
// DBMS/project in Neo4j Desktop for Assignment 12, then run scripts 01-05
// inside that DBMS.
// ============================================================

:use system

CREATE DATABASE assignment12 IF NOT EXISTS;

SHOW DATABASES
YIELD name, currentStatus, default, address
WHERE name = 'assignment12'
RETURN name, currentStatus, default, address;
