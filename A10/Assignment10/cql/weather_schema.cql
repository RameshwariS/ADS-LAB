-- ============================================================
-- ADS Lab - Assignment 10
-- Cassandra Clustering: Weather Station IoT Temperature Data
-- Cluster name: 2026GRP00
-- ============================================================

CREATE KEYSPACE IF NOT EXISTS weather_iot
WITH replication = {
  'class': 'NetworkTopologyStrategy',
  'DC1': 3
}
AND durable_writes = true;

USE weather_iot;

-- Station metadata. This is a lookup table keyed by weatherStationID.
CREATE TABLE IF NOT EXISTS weather_stations (
  station_id UUID PRIMARY KEY,
  station_name TEXT,
  location TEXT,
  latitude DOUBLE,
  longitude DOUBLE,
  altitude_m INT,
  installed_on DATE
);

-- Primary time-series query:
-- Get readings for one station on one day, newest first.
CREATE TABLE IF NOT EXISTS temperature_readings_by_station (
  station_id UUID,
  date_bucket DATE,
  recorded_at TIMESTAMP,
  location TEXT,
  temperature DOUBLE,
  humidity DOUBLE,
  pressure_hpa DOUBLE,
  sensor_status TEXT,
  temp_bucket TEXT,
  PRIMARY KEY ((station_id, date_bucket), recorded_at)
) WITH CLUSTERING ORDER BY (recorded_at DESC)
  AND compaction = {
    'class': 'TimeWindowCompactionStrategy',
    'compaction_window_unit': 'DAYS',
    'compaction_window_size': 1
  }
  AND default_time_to_live = 7776000;

-- Location dimension:
-- Get all readings for a location on a date.
CREATE TABLE IF NOT EXISTS temperature_readings_by_location (
  location TEXT,
  date_bucket DATE,
  recorded_at TIMESTAMP,
  station_id UUID,
  temperature DOUBLE,
  humidity DOUBLE,
  pressure_hpa DOUBLE,
  sensor_status TEXT,
  temp_bucket TEXT,
  PRIMARY KEY ((location, date_bucket), recorded_at, station_id)
) WITH CLUSTERING ORDER BY (recorded_at DESC, station_id ASC)
  AND default_time_to_live = 7776000;

-- Sensor status dimension:
-- Get failed or warning readings on a date.
CREATE TABLE IF NOT EXISTS temperature_readings_by_status (
  sensor_status TEXT,
  date_bucket DATE,
  recorded_at TIMESTAMP,
  station_id UUID,
  location TEXT,
  temperature DOUBLE,
  humidity DOUBLE,
  pressure_hpa DOUBLE,
  temp_bucket TEXT,
  PRIMARY KEY ((sensor_status, date_bucket), recorded_at, station_id)
) WITH CLUSTERING ORDER BY (recorded_at DESC, station_id ASC)
  AND default_time_to_live = 7776000;

-- Temperature range dimension:
-- Example temp_bucket values: LT20, 20-24, 25-29, 30-34, 35-39, GE40.
CREATE TABLE IF NOT EXISTS temperature_readings_by_temp_bucket (
  temp_bucket TEXT,
  date_bucket DATE,
  recorded_at TIMESTAMP,
  station_id UUID,
  location TEXT,
  temperature DOUBLE,
  humidity DOUBLE,
  pressure_hpa DOUBLE,
  sensor_status TEXT,
  PRIMARY KEY ((temp_bucket, date_bucket), recorded_at, station_id)
) WITH CLUSTERING ORDER BY (recorded_at DESC, station_id ASC)
  AND default_time_to_live = 7776000;

-- Latest reading per station for dashboards.
CREATE TABLE IF NOT EXISTS latest_reading_by_station (
  station_id UUID PRIMARY KEY,
  recorded_at TIMESTAMP,
  location TEXT,
  temperature DOUBLE,
  humidity DOUBLE,
  pressure_hpa DOUBLE,
  sensor_status TEXT,
  temp_bucket TEXT
);

-- Pre-computed daily summary for reporting.
CREATE TABLE IF NOT EXISTS daily_station_aggregates (
  station_id UUID,
  year INT,
  month INT,
  day INT,
  avg_temp DOUBLE,
  min_temp DOUBLE,
  max_temp DOUBLE,
  reading_count INT,
  PRIMARY KEY ((station_id, year, month), day)
) WITH CLUSTERING ORDER BY (day ASC);

-- Backward-compatible names from the first draft of this assignment.
-- These are kept so older screenshots or commands still have a table to query.
CREATE TABLE IF NOT EXISTS temperature_readings (
  station_id UUID,
  recorded_at TIMESTAMP,
  temperature DOUBLE,
  humidity DOUBLE,
  pressure_hpa DOUBLE,
  sensor_status TEXT,
  PRIMARY KEY (station_id, recorded_at)
) WITH CLUSTERING ORDER BY (recorded_at DESC)
  AND default_time_to_live = 7776000;

CREATE TABLE IF NOT EXISTS readings_by_location (
  location TEXT,
  date_bucket DATE,
  recorded_at TIMESTAMP,
  station_id UUID,
  temperature DOUBLE,
  humidity DOUBLE,
  PRIMARY KEY ((location, date_bucket), recorded_at, station_id)
) WITH CLUSTERING ORDER BY (recorded_at DESC, station_id ASC)
  AND default_time_to_live = 7776000;

CREATE TABLE IF NOT EXISTS latest_reading (
  station_id UUID PRIMARY KEY,
  recorded_at TIMESTAMP,
  temperature DOUBLE,
  humidity DOUBLE,
  pressure_hpa DOUBLE,
  sensor_status TEXT
);

CREATE TABLE IF NOT EXISTS daily_aggregates (
  station_id UUID,
  year INT,
  month INT,
  day INT,
  avg_temp DOUBLE,
  min_temp DOUBLE,
  max_temp DOUBLE,
  reading_count INT,
  PRIMARY KEY ((station_id, year, month), day)
) WITH CLUSTERING ORDER BY (day ASC);

INSERT INTO weather_stations (
  station_id, station_name, location, latitude, longitude, altitude_m, installed_on
) VALUES (
  10000000-0000-0000-0000-000000000001, 'Station Alpha', 'Nanded',
  18.6700, 77.3200, 381, '2024-01-15'
);

INSERT INTO weather_stations (
  station_id, station_name, location, latitude, longitude, altitude_m, installed_on
) VALUES (
  10000000-0000-0000-0000-000000000002, 'Station Beta', 'Pune',
  18.5204, 73.8567, 560, '2024-02-01'
);

INSERT INTO weather_stations (
  station_id, station_name, location, latitude, longitude, altitude_m, installed_on
) VALUES (
  10000000-0000-0000-0000-000000000003, 'Station Gamma', 'Mumbai',
  19.0760, 72.8777, 14, '2024-03-10'
);

INSERT INTO weather_stations (
  station_id, station_name, location, latitude, longitude, altitude_m, installed_on
) VALUES (
  10000000-0000-0000-0000-000000000004, 'Station Delta', 'Aurangabad',
  19.8762, 75.3433, 513, '2024-04-05'
);

-- Demo queries:
--
-- SELECT * FROM weather_stations;
--
-- SELECT * FROM temperature_readings_by_station
-- WHERE station_id = 10000000-0000-0000-0000-000000000001
--   AND date_bucket = '2026-04-19'
-- LIMIT 10;
--
-- SELECT * FROM temperature_readings_by_location
-- WHERE location = 'Nanded'
--   AND date_bucket = '2026-04-19';
--
-- SELECT * FROM temperature_readings_by_status
-- WHERE sensor_status = 'WARN'
--   AND date_bucket = '2026-04-19';
--
-- SELECT * FROM temperature_readings_by_temp_bucket
-- WHERE temp_bucket = '30-34'
--   AND date_bucket = '2026-04-19';
--
-- SELECT * FROM latest_reading_by_station;
--
-- SELECT * FROM daily_station_aggregates
-- WHERE station_id = 10000000-0000-0000-0000-000000000001
--   AND year = 2026
--   AND month = 4;
