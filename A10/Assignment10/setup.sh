#!/usr/bin/env bash
# ADS Lab - Assignment 10: Cassandra Cluster Setup Script

set -euo pipefail

CQL_DIR="$(dirname "$0")/cql"
COMPOSE_FILE="$(dirname "$0")/docker/docker-compose.yml"
FRESH=0

if [ "${1:-}" = "--fresh" ]; then
  FRESH=1
fi

log() { echo -e "\033[1;36m[$(date '+%H:%M:%S')]\033[0m $*"; }
ok()  { echo -e "\033[1;32mOK  $*\033[0m"; }
err() { echo -e "\033[1;31mERR $*\033[0m"; exit 1; }

count_un_nodes() {
  docker exec cassandra-node1 nodetool status 2>/dev/null | grep -c '^UN' || true
}

wait_for_un_count() {
  local expected="$1"
  local label="$2"
  local max="${3:-120}"
  local count=0
  local current=0

  log "$label"
  until [ "$current" -ge "$expected" ]; do
    current="$(count_un_nodes)"
    if [ "$current" -ge "$expected" ]; then
      break
    fi
    count=$((count + 1))
    if [ "$count" -ge "$max" ]; then
      show_cluster_diagnostics
      err "Timed out waiting for $expected Cassandra node(s) in UN state. Try: bash setup.sh --fresh"
    fi
    printf " [%s/%s]" "$current" "$expected"
    sleep 5
  done
  echo ""
  ok "$expected Cassandra node(s) are in UN state."
}

show_cluster_diagnostics() {
  echo ""
  echo "Current container state:"
  docker compose -f "$COMPOSE_FILE" ps || true
  echo ""
  echo "Current Cassandra ring:"
  docker exec cassandra-node1 nodetool status || true
  echo ""
  echo "Recent node2 log lines:"
  docker logs --tail 30 cassandra-node2 || true
  echo ""
  echo "Recent node3 log lines:"
  docker logs --tail 30 cassandra-node3 || true
  echo ""
  echo "If the logs mention duplicate tokens or stale host IDs, run:"
  echo "  bash setup.sh --fresh"
}

command -v docker >/dev/null 2>&1 || err "Docker not found."
docker compose version >/dev/null 2>&1 || err "Docker Compose v2 not found."

if [ "$FRESH" -eq 1 ]; then
  log "Fresh mode enabled: removing old Assignment 10 containers and volumes..."
  docker compose -f "$COMPOSE_FILE" down -v --remove-orphans
  ok "Old containers and volumes removed."
fi

log "Starting cassandra-node1 for cluster 2026GRP00..."
docker compose -f "$COMPOSE_FILE" up -d --remove-orphans cassandra-node1
wait_for_un_count 1 "Waiting for cassandra-node1 to become ready..." 90

log "Starting cassandra-node2..."
docker compose -f "$COMPOSE_FILE" up -d cassandra-node2
wait_for_un_count 2 "Waiting for cassandra-node2 to finish bootstrap..." 120

log "Starting cassandra-node3..."
docker compose -f "$COMPOSE_FILE" up -d cassandra-node3
wait_for_un_count 3 "Waiting for cassandra-node3 to finish bootstrap..." 120

log "Creating weather_iot keyspace and tables..."
docker exec -i cassandra-node1 cqlsh < "$CQL_DIR/weather_schema.cql"
ok "Schema applied."

log "Cluster topology:"
docker exec cassandra-node1 nodetool status
docker exec cassandra-node1 nodetool describecluster

ok "Setup complete."
echo ""
echo "Next commands:"
echo "  pip install cassandra-driver gevent"
echo "  python ingest.py"
echo ""
echo "Useful cluster operations:"
echo "  docker exec -it cassandra-node1 cqlsh"
echo "  docker exec cassandra-node1 nodetool status"
echo "  docker exec cassandra-node1 nodetool ring"
echo "  docker exec cassandra-node1 nodetool netstats"
echo "  docker compose -f $COMPOSE_FILE down -v"
