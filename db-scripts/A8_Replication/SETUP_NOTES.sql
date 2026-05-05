-- Replication Setup Guide for Assignment08

-- This folder contains configuration and setup guidance for PostgreSQL replication.
-- The original pgdata/node2 and pgdata/node3 directories are stripped down in this script.

-- For PostgreSQL Streaming Replication (Master-Replica Setup):

-- PRIMARY NODE (node1) config additions to postgresql.conf:
-- wal_level = replica
-- max_wal_senders = 3
-- max_replication_slots = 3
-- hot_standby = on

-- REPLICA NODE (node2) config additions to postgresql.conf:
-- hot_standby = on
-- restore_command = 'exit 0'

-- Create replication user on PRIMARY:
-- CREATE USER replicator WITH REPLICATION ENCRYPTED PASSWORD 'replication_password';

-- Add to pg_hba.conf on PRIMARY:
-- host    replication     replicator    ::1/128    md5
-- host    replication     replicator    127.0.0.1/32    md5

-- Setup base backup from PRIMARY to REPLICA:
-- pg_basebackup -h primary_host -D /path/to/replica/data -U replicator -v -P

-- For full setup, refer to:
-- https://www.postgresql.org/docs/current/warm-standby.html
-- https://www.postgresql.org/docs/current/high-availability.html
