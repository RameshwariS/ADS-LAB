# ADS Lab - Assignment 10: Cassandra Clustering

TY B.Tech. CSE II (2025-26) | 7CS371

This folder contains the completed Cassandra clustering work for Assignment 10, excluding OpsCenter as requested.

## Completion Status

| Assignment Requirement | Status | Evidence |
| --- | --- | --- |
| Multi-node Cassandra cluster on one Windows machine | Complete | `docker/docker-compose.yml` starts a 3-node Cassandra cluster named `2026GRP00`; `WINDOWS_NATIVE_SETUP.md` documents the direct Windows multi-folder setup. |
| Repeat with more than 3 physical lab machines | Documented | Physical-machine steps are included in `WINDOWS_NATIVE_SETUP.md` because lab hardware cannot be executed from this workspace. |
| DataStax OpsCenter | Skipped | Excluded as requested. No OpsCenter container is required for this submission. |
| Weather Station IoT use case | Complete | `cql/weather_schema.cql` defines query-based Cassandra tables for station, time, location, status, temperature bucket, latest, and aggregate dimensions. |
| Demonstrate cluster operations | Complete without OpsCenter | Use `nodetool status`, `nodetool ring`, `nodetool describecluster`, CQL queries, and `ingest.py`. |

## Folder Structure

```text
Assignment10/
|-- docker/
|   `-- docker-compose.yml        # 3-node Cassandra cluster
|-- cql/
|   `-- weather_schema.cql        # Keyspace, tables, seed data, demo queries
|-- ingest.py                     # IoT data ingestion simulation
|-- setup.sh                      # Cluster setup script
|-- WINDOWS_NATIVE_SETUP.md       # Native Windows and lab-machine setup notes
|-- journal/
|   `-- 23510007_Assignment10_doc.docx
`-- README.md
```

## Prerequisites

| Tool | Version |
| --- | --- |
| Docker Desktop | 24 or later |
| Docker Compose v2 | Bundled with Docker Desktop |
| Python | 3.9 or later |
| Python packages | `pip install cassandra-driver gevent` |

## Quick Start

Run from `A10/Assignment10`.

```bash
bash setup.sh
```

If a previous run left stale Cassandra volumes or old OpsCenter containers, run a clean lab reset:

```bash
bash setup.sh --fresh
```

Manual equivalent:

```bash
docker compose -f docker/docker-compose.yml up -d --remove-orphans
docker exec cassandra-node1 nodetool status
docker exec -i cassandra-node1 cqlsh < cql/weather_schema.cql
pip install cassandra-driver gevent
python ingest.py
```

## Cluster Details

| Property | Value |
| --- | --- |
| Cluster name | `2026GRP00` |
| Nodes | `cassandra-node1`, `cassandra-node2`, `cassandra-node3` |
| Seed node | `cassandra-node1` |
| Data center / rack | `DC1` / `RAC1` |
| Replication | `NetworkTopologyStrategy`, RF = 3 |
| CQL ports | `9042`, `9043`, `9044` |
| Inter-node ports | `7000`, `7001`, `7002` |

## Weather IoT Database Design

Cassandra tables are designed around query dimensions instead of ad-hoc joins. The same incoming sensor event is written to multiple query tables.

| Query dimension | Table | Partition key | Clustering key |
| --- | --- | --- | --- |
| Station time series | `temperature_readings_by_station` | `(station_id, date_bucket)` | `recorded_at DESC` |
| Location and date | `temperature_readings_by_location` | `(location, date_bucket)` | `recorded_at DESC, station_id` |
| Sensor health/status | `temperature_readings_by_status` | `(sensor_status, date_bucket)` | `recorded_at DESC, station_id` |
| Temperature range bucket | `temperature_readings_by_temp_bucket` | `(temp_bucket, date_bucket)` | `recorded_at DESC, station_id` |
| Latest station snapshot | `latest_reading_by_station` | `station_id` | none |
| Daily summaries | `daily_station_aggregates` | `(station_id, year, month)` | `day ASC` |
| Station metadata | `weather_stations` | `station_id` | none |

## Demonstration Queries

Open CQL shell:

```bash
docker exec -it cassandra-node1 cqlsh
USE weather_iot;
```

Latest readings for a station on one date:

```sql
SELECT * FROM temperature_readings_by_station
WHERE station_id = 10000000-0000-0000-0000-000000000001
  AND date_bucket = '2026-04-19'
LIMIT 10;
```

Readings for one location on a date:

```sql
SELECT * FROM temperature_readings_by_location
WHERE location = 'Nanded'
  AND date_bucket = '2026-04-19';
```

Warnings/failures on a date:

```sql
SELECT * FROM temperature_readings_by_status
WHERE sensor_status = 'WARN'
  AND date_bucket = '2026-04-19';
```

Readings in a temperature bucket:

```sql
SELECT * FROM temperature_readings_by_temp_bucket
WHERE temp_bucket = '30-34'
  AND date_bucket = '2026-04-19';
```

Daily aggregates:

```sql
SELECT * FROM daily_station_aggregates
WHERE station_id = 10000000-0000-0000-0000-000000000001
  AND year = 2026
  AND month = 4;
```

## Cross-Node Data Change Demo

These commands show that Cassandra data is not copied manually from one node to another. Any node can act as the coordinator for a write, and because the keyspace uses `NetworkTopologyStrategy` with replication factor `3`, the change is replicated across all three nodes.

First confirm that all nodes are up:

```bash
docker exec cassandra-node1 nodetool status
```

Expected status for all three nodes is `UN`, meaning `Up` and `Normal`.

### 1. Insert Data From Node 1

```bash
docker exec -it cassandra-node1 cqlsh
```

```sql
CONSISTENCY QUORUM;
USE weather_iot;

INSERT INTO weather_stations (
  station_id, station_name, location, latitude, longitude, altitude_m, installed_on
) VALUES (
  10000000-0000-0000-0000-000000000099,
  'Replication Demo Station',
  'Node1 Insert',
  18.6700,
  77.3200,
  381,
  '2026-04-20'
);

SELECT station_id, station_name, location
FROM weather_stations
WHERE station_id = 10000000-0000-0000-0000-000000000099;
```

### 2. Read The Same Data From Node 2

Open node 2 and read the row that was inserted through node 1:

```bash
docker exec -it cassandra-node2 cqlsh
```

```sql
CONSISTENCY QUORUM;
USE weather_iot;

SELECT station_id, station_name, location
FROM weather_stations
WHERE station_id = 10000000-0000-0000-0000-000000000099;
```

The row should appear with location `Node1 Insert`, proving that node 2 can read data written through node 1.

### 3. Update The Data From Node 3

Now change the same row using node 3:

```bash
docker exec -it cassandra-node3 cqlsh
```

```sql
CONSISTENCY QUORUM;
USE weather_iot;

UPDATE weather_stations
SET location = 'Node3 Update',
    altitude_m = 999
WHERE station_id = 10000000-0000-0000-0000-000000000099;

SELECT station_id, station_name, location, altitude_m
FROM weather_stations
WHERE station_id = 10000000-0000-0000-0000-000000000099;
```

### 4. Verify The Update From Node 1

Return to node 1 and verify that the update made from node 3 is visible:

```bash
docker exec -it cassandra-node1 cqlsh
```

```sql
CONSISTENCY QUORUM;
USE weather_iot;

SELECT station_id, station_name, location, altitude_m
FROM weather_stations
WHERE station_id = 10000000-0000-0000-0000-000000000099;
```

The result should show location `Node3 Update` and altitude `999`.

### 5. Delete From Node 2 And Verify From Node 3

Delete the demo row using node 2:

```bash
docker exec -it cassandra-node2 cqlsh
```

```sql
CONSISTENCY QUORUM;
USE weather_iot;

DELETE FROM weather_stations
WHERE station_id = 10000000-0000-0000-0000-000000000099;
```

Verify from node 3:

```bash
docker exec -it cassandra-node3 cqlsh
```

```sql
CONSISTENCY QUORUM;
USE weather_iot;

SELECT station_id, station_name, location
FROM weather_stations
WHERE station_id = 10000000-0000-0000-0000-000000000099;
```

No rows should be returned. This completes the insert, read, update, and delete demo across different Cassandra nodes.

Cluster operations:

```bash
docker exec cassandra-node1 nodetool status
docker exec cassandra-node1 nodetool ring
docker exec cassandra-node1 nodetool describecluster
docker exec cassandra-node1 nodetool netstats
```


Detailed native Windows and physical-machine steps are in `WINDOWS_NATIVE_SETUP.md`.

For more than 3 physical machines, install Cassandra on each system and keep these settings consistent:

| Machine | Example IP | Role |
| --- | --- | --- |
| Machine 1 | `192.168.1.101` | seed node |
| Machine 2 | `192.168.1.102` | data node |
| Machine 3 | `192.168.1.103` | data node |
| Machine 4 | `192.168.1.104` | optional data node |

Important `cassandra.yaml` values on every machine:

```yaml
cluster_name: '2026GRP00'
listen_address: <machine-ip>
rpc_address: 0.0.0.0
broadcast_rpc_address: <machine-ip>
seed_provider:
  - class_name: org.apache.cassandra.locator.SimpleSeedProvider
    parameters:
      - seeds: "192.168.1.101"
endpoint_snitch: GossipingPropertyFileSnitch
```

Set `cassandra-rackdc.properties`:

```properties
dc=DC1
rack=RAC1
```

Start the seed machine first, then start the remaining machines. Verify from the seed:

```bash
nodetool status
nodetool describecluster
```

## Teardown

```bash
docker compose -f docker/docker-compose.yml down -v
```

## Troubleshooting

If setup waits for all 3 nodes and then reports duplicate tokens, stale host IDs, or only 2 `UN` nodes, reset the lab cluster:

```bash
bash setup.sh --fresh
```

This removes old Cassandra volumes for this assignment and recreates a clean 3-node ring.
