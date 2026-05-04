#!/usr/bin/env python3
"""
ADS Lab - Assignment 10
Weather Station IoT Temperature Sensor Data Ingestion

The script simulates weather stations that record temperature every 5 minutes
and push data into the Cassandra cluster. Each event is written into multiple
query tables because Cassandra data models are designed by access pattern.

Requirements:
    pip install cassandra-driver
"""

import asyncio
import logging
import os
import random
import sys
import uuid
from datetime import UTC, date, datetime, timedelta

try:
    from gevent import monkey

    monkey.patch_all()
except ImportError:
    pass

try:
    from cassandra import DependencyException
    from cassandra.cluster import Cluster, NoHostAvailable
except DependencyException as exc:
    print(
        "cassandra-driver needs an event loop backend on Python 3.12. "
        "Install one with: pip install --user gevent",
        file=sys.stderr,
    )
    raise SystemExit(1) from exc

from cassandra.policies import WhiteListRoundRobinPolicy

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
log = logging.getLogger(__name__)

CONTACT_POINTS = os.getenv("CASSANDRA_CONTACT_POINTS", "127.0.0.1").split(",")
CONTACT_PORT = int(os.getenv("CASSANDRA_PORT", "9042"))
KEYSPACE = os.getenv("CASSANDRA_KEYSPACE", "weather_iot")

STATIONS = [
    {
        "id": uuid.UUID("10000000-0000-0000-0000-000000000001"),
        "name": "Station Alpha",
        "location": "Nanded",
        "base_temp": 32.0,
        "base_hum": 65.0,
        "lat": 18.67,
        "lon": 77.32,
        "alt": 381,
    },
    {
        "id": uuid.UUID("10000000-0000-0000-0000-000000000002"),
        "name": "Station Beta",
        "location": "Pune",
        "base_temp": 28.5,
        "base_hum": 70.0,
        "lat": 18.52,
        "lon": 73.86,
        "alt": 560,
    },
    {
        "id": uuid.UUID("10000000-0000-0000-0000-000000000003"),
        "name": "Station Gamma",
        "location": "Mumbai",
        "base_temp": 30.0,
        "base_hum": 80.0,
        "lat": 19.08,
        "lon": 72.88,
        "alt": 14,
    },
    {
        "id": uuid.UUID("10000000-0000-0000-0000-000000000004"),
        "name": "Station Delta",
        "location": "Aurangabad",
        "base_temp": 34.0,
        "base_hum": 55.0,
        "lat": 19.88,
        "lon": 75.34,
        "alt": 513,
    },
]


def temperature_bucket(value: float) -> str:
    if value < 20:
        return "LT20"
    if value < 25:
        return "20-24"
    if value < 30:
        return "25-29"
    if value < 35:
        return "30-34"
    if value < 40:
        return "35-39"
    return "GE40"


def simulate_reading(station: dict, recorded_at: datetime) -> dict:
    temp = round(station["base_temp"] + random.uniform(-3.0, 3.0), 2)
    humidity = round(station["base_hum"] + random.uniform(-5.0, 5.0), 2)
    pressure = round(1013.25 + random.uniform(-5.0, 5.0), 2)
    status = "OK"
    if random.random() < 0.03:
        status = random.choice(["WARN", "FAIL"])

    return {
        "station_id": station["id"],
        "recorded_at": recorded_at,
        "date_bucket": recorded_at.date(),
        "location": station["location"],
        "temperature": temp,
        "humidity": humidity,
        "pressure_hpa": pressure,
        "sensor_status": status,
        "temp_bucket": temperature_bucket(temp),
    }


def prepare_statements(session):
    return {
        "station": session.prepare(
            """
            INSERT INTO weather_stations
              (station_id, station_name, location, latitude, longitude, altitude_m, installed_on)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """
        ),
        "by_station": session.prepare(
            """
            INSERT INTO temperature_readings_by_station
              (station_id, date_bucket, recorded_at, location, temperature, humidity,
               pressure_hpa, sensor_status, temp_bucket)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """
        ),
        "by_location": session.prepare(
            """
            INSERT INTO temperature_readings_by_location
              (location, date_bucket, recorded_at, station_id, temperature, humidity,
               pressure_hpa, sensor_status, temp_bucket)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """
        ),
        "by_status": session.prepare(
            """
            INSERT INTO temperature_readings_by_status
              (sensor_status, date_bucket, recorded_at, station_id, location, temperature,
               humidity, pressure_hpa, temp_bucket)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """
        ),
        "by_temp_bucket": session.prepare(
            """
            INSERT INTO temperature_readings_by_temp_bucket
              (temp_bucket, date_bucket, recorded_at, station_id, location, temperature,
               humidity, pressure_hpa, sensor_status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """
        ),
        "latest": session.prepare(
            """
            INSERT INTO latest_reading_by_station
              (station_id, recorded_at, location, temperature, humidity,
               pressure_hpa, sensor_status, temp_bucket)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """
        ),
        "aggregate": session.prepare(
            """
            INSERT INTO daily_station_aggregates
              (station_id, year, month, day, avg_temp, min_temp, max_temp, reading_count)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """
        ),
        "legacy_station_reading": session.prepare(
            """
            INSERT INTO temperature_readings
              (station_id, recorded_at, temperature, humidity, pressure_hpa, sensor_status)
            VALUES (?, ?, ?, ?, ?, ?)
            """
        ),
        "legacy_location": session.prepare(
            """
            INSERT INTO readings_by_location
              (location, date_bucket, recorded_at, station_id, temperature, humidity)
            VALUES (?, ?, ?, ?, ?, ?)
            """
        ),
        "legacy_latest": session.prepare(
            """
            INSERT INTO latest_reading
              (station_id, recorded_at, temperature, humidity, pressure_hpa, sensor_status)
            VALUES (?, ?, ?, ?, ?, ?)
            """
        ),
        "legacy_aggregate": session.prepare(
            """
            INSERT INTO daily_aggregates
              (station_id, year, month, day, avg_temp, min_temp, max_temp, reading_count)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """
        ),
    }


def insert_reading(session, statements: dict, reading: dict) -> None:
    session.execute(
        statements["by_station"],
        (
            reading["station_id"],
            reading["date_bucket"],
            reading["recorded_at"],
            reading["location"],
            reading["temperature"],
            reading["humidity"],
            reading["pressure_hpa"],
            reading["sensor_status"],
            reading["temp_bucket"],
        ),
    )
    session.execute(
        statements["by_location"],
        (
            reading["location"],
            reading["date_bucket"],
            reading["recorded_at"],
            reading["station_id"],
            reading["temperature"],
            reading["humidity"],
            reading["pressure_hpa"],
            reading["sensor_status"],
            reading["temp_bucket"],
        ),
    )
    session.execute(
        statements["by_status"],
        (
            reading["sensor_status"],
            reading["date_bucket"],
            reading["recorded_at"],
            reading["station_id"],
            reading["location"],
            reading["temperature"],
            reading["humidity"],
            reading["pressure_hpa"],
            reading["temp_bucket"],
        ),
    )
    session.execute(
        statements["by_temp_bucket"],
        (
            reading["temp_bucket"],
            reading["date_bucket"],
            reading["recorded_at"],
            reading["station_id"],
            reading["location"],
            reading["temperature"],
            reading["humidity"],
            reading["pressure_hpa"],
            reading["sensor_status"],
        ),
    )
    session.execute(
        statements["latest"],
        (
            reading["station_id"],
            reading["recorded_at"],
            reading["location"],
            reading["temperature"],
            reading["humidity"],
            reading["pressure_hpa"],
            reading["sensor_status"],
            reading["temp_bucket"],
        ),
    )

    # Legacy tables are populated too, so the first-draft commands still work.
    session.execute(
        statements["legacy_station_reading"],
        (
            reading["station_id"],
            reading["recorded_at"],
            reading["temperature"],
            reading["humidity"],
            reading["pressure_hpa"],
            reading["sensor_status"],
        ),
    )
    session.execute(
        statements["legacy_location"],
        (
            reading["location"],
            reading["date_bucket"],
            reading["recorded_at"],
            reading["station_id"],
            reading["temperature"],
            reading["humidity"],
        ),
    )
    session.execute(
        statements["legacy_latest"],
        (
            reading["station_id"],
            reading["recorded_at"],
            reading["temperature"],
            reading["humidity"],
            reading["pressure_hpa"],
            reading["sensor_status"],
        ),
    )


def write_daily_aggregates(session, statements: dict, daily_stats: dict) -> None:
    for (station_id, day_value), temperatures in daily_stats.items():
        payload = (
            station_id,
            day_value.year,
            day_value.month,
            day_value.day,
            round(sum(temperatures) / len(temperatures), 2),
            round(min(temperatures), 2),
            round(max(temperatures), 2),
            len(temperatures),
        )
        session.execute(statements["aggregate"], payload)
        session.execute(statements["legacy_aggregate"], payload)


async def main() -> None:
    cluster = Cluster(
        contact_points=CONTACT_POINTS,
        port=CONTACT_PORT,
        protocol_version=5,
        load_balancing_policy=WhiteListRoundRobinPolicy(CONTACT_POINTS),
    )
    try:
        session = cluster.connect(KEYSPACE)
    except NoHostAvailable as exc:
        cluster.shutdown()
        log.error(
            "Could not connect to Cassandra at %s:%s. Start the Docker cluster with "
            "`bash setup.sh` first, and use the CQL native transport port 9042 "
            "(not the inter-node port 7000).",
            ",".join(CONTACT_POINTS),
            CONTACT_PORT,
        )
        raise SystemExit(1) from exc
    statements = prepare_statements(session)
    log.info("Connected to cluster: %s", cluster.metadata.cluster_name)

    for station in STATIONS:
        session.execute(
            statements["station"],
            (
                station["id"],
                station["name"],
                station["location"],
                station["lat"],
                station["lon"],
                station["alt"],
                date.today(),
            ),
        )
    log.info("Registered %d weather stations.", len(STATIONS))

    cycles = 20
    interval_seconds = 1
    base_time = datetime.now(UTC).replace(tzinfo=None) - timedelta(minutes=5 * cycles)
    daily_stats = {}
    final_date_bucket = base_time.date()

    log.info("Starting ingestion: %d cycles, 1 second = 5 simulated minutes.", cycles)
    for cycle in range(cycles):
        recorded_at = base_time + timedelta(minutes=5 * cycle)
        final_date_bucket = recorded_at.date()

        for station in STATIONS:
            reading = simulate_reading(station, recorded_at)
            insert_reading(session, statements, reading)
            daily_key = (station["id"], reading["date_bucket"])
            daily_stats.setdefault(daily_key, []).append(reading["temperature"])

        log.info("Cycle %02d/%02d stored at simulated time %s", cycle + 1, cycles, recorded_at.isoformat())
        await asyncio.sleep(interval_seconds)

    write_daily_aggregates(session, statements, daily_stats)

    print("\n" + "=" * 72)
    print("WEATHER STATION IOT DEMO QUERIES")
    print("=" * 72)

    print("\n[Q1] Latest reading per station")
    for row in session.execute("SELECT * FROM latest_reading_by_station"):
        print(
            f"  {row.station_id} | {row.location:10s} | {row.recorded_at} | "
            f"{row.temperature} C | {row.sensor_status}"
        )

    station_id = STATIONS[0]["id"]
    print(f"\n[Q2] Last 5 readings for Station Alpha on {final_date_bucket}")
    rows = session.execute(
        """
        SELECT recorded_at, temperature, humidity, sensor_status, temp_bucket
        FROM temperature_readings_by_station
        WHERE station_id = %s AND date_bucket = %s
        LIMIT 5
        """,
        (station_id, final_date_bucket),
    )
    for row in rows:
        print(f"  {row.recorded_at} | {row.temperature} C | {row.humidity}% | {row.sensor_status} | {row.temp_bucket}")

    print(f"\n[Q3] Count Nanded readings by location on {final_date_bucket}")
    rows = session.execute(
        """
        SELECT recorded_at
        FROM temperature_readings_by_location
        WHERE location = %s AND date_bucket = %s
        """,
        ("Nanded", final_date_bucket),
    )
    print(f"  Total readings returned: {sum(1 for _ in rows)}")

    print(f"\n[Q4] Warning readings on {final_date_bucket}")
    rows = session.execute(
        """
        SELECT recorded_at, station_id, location, temperature
        FROM temperature_readings_by_status
        WHERE sensor_status = %s AND date_bucket = %s
        """,
        ("WARN", final_date_bucket),
    )
    warning_count = 0
    for row in rows:
        warning_count += 1
        print(f"  {row.recorded_at} | {row.station_id} | {row.location} | {row.temperature} C")
    if warning_count == 0:
        print("  No WARN readings in this run.")

    print("\n[Q5] Cluster host topology")
    for host in cluster.metadata.all_hosts():
        print(f"  Host: {host.address} | DC: {host.datacenter} | Rack: {host.rack}")

    print("\n" + "=" * 72 + "\n")
    cluster.shutdown()


if __name__ == "__main__":
    asyncio.run(main())
