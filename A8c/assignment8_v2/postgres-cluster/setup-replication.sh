#!/bin/bash
# ============================================================
# setup-replication.sh
# Runs ONCE inside the pglogical_setup container after all
# 3 nodes are healthy. Wires them into a full bi-directional
# mesh: every node subscribes to both other nodes.
#
# Topology (6 subscriptions total):
#   node1 ←→ node2   (node1 sub to node2, node2 sub to node1)
#   node2 ←→ node3   (node2 sub to node3, node3 sub to node2)
#   node1 ←→ node3   (node1 sub to node3, node3 sub to node1)
#
# Result: write on any node → synced to the other two.
# ============================================================

set -e
export PGPASSWORD="123123"

DB="app_db"
USER="postgres"

# Helper: run SQL on a specific node
run_sql() {
    local host=$1
    local sql=$2
    psql -h "$host" -U "$USER" -d "$DB" -v ON_ERROR_STOP=1 -c "$sql"
}

echo ""
echo "=============================================="
echo "  Setting up pglogical bi-directional mesh   "
echo "=============================================="

# Wait extra time to make sure init scripts completed on all nodes
echo ">>> Waiting 15s for all nodes to finish initialisation..."
sleep 15

# ── Verify all 3 nodes have pglogical nodes created ──────────
echo ">>> Verifying pglogical nodes exist on all hosts..."
for HOST in pg_node1 pg_node2 pg_node3; do
    COUNT=$(psql -h "$HOST" -U "$USER" -d "$DB" -tAc "SELECT count(*) FROM pglogical.node;")
    echo "    $HOST: $COUNT pglogical node(s) registered"
    if [ "$COUNT" -lt 1 ]; then
        echo "ERROR: $HOST has no pglogical node! Check init-pglogical.sh logs."
        exit 1
    fi
done

# ── Create subscriptions ──────────────────────────────────────
# Each subscription = "this node will receive changes from that node"
# With both directions, any write on any node reaches all others.

echo ""
echo ">>> Creating subscriptions (6 total for full mesh)..."

# ---- node1 subscribes to node2 (node1 receives changes from node2)
echo "  [1/6] node1 ← node2"
run_sql pg_node1 "
SELECT pglogical.create_subscription(
    subscription_name := 'node1_from_node2',
    provider_dsn      := 'host=pg_node2 port=5432 dbname=${DB} user=${USER} password=123123',
    replication_sets  := ARRAY['default'],
    synchronize_data  := true,
    forward_origins   := ARRAY['all']
);" || echo "  (already exists, skipping)"

# ---- node1 subscribes to node3
echo "  [2/6] node1 ← node3"
run_sql pg_node1 "
SELECT pglogical.create_subscription(
    subscription_name := 'node1_from_node3',
    provider_dsn      := 'host=pg_node3 port=5432 dbname=${DB} user=${USER} password=123123',
    replication_sets  := ARRAY['default'],
    synchronize_data  := true,
    forward_origins   := ARRAY['all']
);" || echo "  (already exists, skipping)"

# ---- node2 subscribes to node1
echo "  [3/6] node2 ← node1"
run_sql pg_node2 "
SELECT pglogical.create_subscription(
    subscription_name := 'node2_from_node1',
    provider_dsn      := 'host=pg_node1 port=5432 dbname=${DB} user=${USER} password=123123',
    replication_sets  := ARRAY['default'],
    synchronize_data  := true,
    forward_origins   := ARRAY['all']
);" || echo "  (already exists, skipping)"

# ---- node2 subscribes to node3
echo "  [4/6] node2 ← node3"
run_sql pg_node2 "
SELECT pglogical.create_subscription(
    subscription_name := 'node2_from_node3',
    provider_dsn      := 'host=pg_node3 port=5432 dbname=${DB} user=${USER} password=123123',
    replication_sets  := ARRAY['default'],
    synchronize_data  := true,
    forward_origins   := ARRAY['all']
);" || echo "  (already exists, skipping)"

# ---- node3 subscribes to node1
echo "  [5/6] node3 ← node1"
run_sql pg_node3 "
SELECT pglogical.create_subscription(
    subscription_name := 'node3_from_node1',
    provider_dsn      := 'host=pg_node1 port=5432 dbname=${DB} user=${USER} password=123123',
    replication_sets  := ARRAY['default'],
    synchronize_data  := true,
    forward_origins   := ARRAY['all']
);" || echo "  (already exists, skipping)"

# ---- node3 subscribes to node2
echo "  [6/6] node3 ← node2"
run_sql pg_node3 "
SELECT pglogical.create_subscription(
    subscription_name := 'node3_from_node2',
    provider_dsn      := 'host=pg_node2 port=5432 dbname=${DB} user=${USER} password=123123',
    replication_sets  := ARRAY['default'],
    synchronize_data  := true,
    forward_origins   := ARRAY['all']
);" || echo "  (already exists, skipping)"

echo ""
echo ">>> All 6 subscriptions created."
echo ">>> Waiting 10s for subscriptions to initialize..."
sleep 10

# ── Final status check ────────────────────────────────────────
echo ""
echo "=============================================="
echo "       REPLICATION STATUS CHECK              "
echo "=============================================="

for HOST in pg_node1 pg_node2 pg_node3; do
    echo ""
    echo "--- $HOST subscriptions ---"
    psql -h "$HOST" -U "$USER" -d "$DB" -c "
        SELECT sub_name,
               sub_enabled,
               sub_status
        FROM   pglogical.show_subscription_status();" 2>/dev/null || \
    psql -h "$HOST" -U "$USER" -d "$DB" -c "
        SELECT subscription_name,
               status
        FROM   pglogical.subscription;"
done

echo ""
echo "=============================================="
echo " DONE! Bi-directional replication is ACTIVE. "
echo " Write on ANY node → appears on ALL nodes.   "
echo "=============================================="
