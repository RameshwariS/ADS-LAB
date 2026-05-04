-- ============================================================
-- NODE 3 | Port 5433  |  Database: distributed_db
-- Coordinator — only creates DB and installs extension.
-- Run setup-fdw.ps1 after all nodes are up to wire FDW.
-- ============================================================

CREATE DATABASE distributed_db;
\connect distributed_db

-- Extension pre-installed; FDW wiring done by setup-fdw.ps1
CREATE EXTENSION IF NOT EXISTS postgres_fdw;
