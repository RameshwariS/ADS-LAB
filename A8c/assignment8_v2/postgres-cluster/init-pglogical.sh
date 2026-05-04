#!/bin/bash
# ============================================================
# 02-pglogical.sh
# Runs inside each node after schema is created.
# Creates the pglogical NODE on this instance.
# The actual subscriptions (linking nodes together) are done
# by the separate pglogical_setup container after all 3 are up.
# ============================================================

set -e

# NODE_NAME is injected via docker-compose environment
NODE_NAME="${NODE_NAME:-node1}"

echo ">>> Creating pglogical node: ${NODE_NAME}"

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<-EOSQL

    -- Create this node's identity in pglogical
    SELECT pglogical.create_node(
        node_name := '${NODE_NAME}',
        dsn := 'host=${NODE_NAME} port=5432 dbname=${POSTGRES_DB} user=${POSTGRES_USER} password=${POSTGRES_PASSWORD}'
    );

    -- Create a replication set that includes ALL tables
    -- (default set already exists; we add all tables to it)
    SELECT pglogical.replication_set_add_all_tables(
        set_name   := 'default',
        schema_names := ARRAY['public'],
        synchronize_data := true
    );

    -- Also replicate sequences so auto-increment IDs stay consistent
    SELECT pglogical.replication_set_add_all_sequences(
        set_name     := 'default',
        schema_names := ARRAY['public'],
        synchronize_data := true
    );

EOSQL

echo ">>> pglogical node '${NODE_NAME}' created successfully."
