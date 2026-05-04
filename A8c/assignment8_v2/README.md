# Assignment 8 — True Multi-Master PostgreSQL Cluster (pglogical)
## All 3 Nodes = Equal Peers | Full CRUD on Any Node | Auto-Sync

---

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                     Docker Desktop (Windows)                 │
│                                                              │
│   Assignment 3 Angular (:4200) ──► Backend A (:3001)         │
│                                        │                     │
│                                        ▼                     │
│                                  [ pg_node1 :5441 ]          │
│                                    ↕         ↕               │
│   Assignment 4 Angular (:4201) ──► Backend B (:5001)         │
│                                        │                     │
│                                        ▼                     │
│                                  [ pg_node2 :5442 ]          │
│                                    ↕         ↕               │
│   Direct psql / pgAdmin ──────► [ pg_node3 :5443 ]           │
│                                                              │
│   ←────────── pglogical Bi-Directional Replication ────────► │
│        ANY write on ANY node syncs to BOTH other nodes        │
└──────────────────────────────────────────────────────────────┘
```

### What makes this different from master-slave:

| Feature                  | Master-Slave (old) | Multi-Master (this) |
|--------------------------|-------------------|---------------------|
| Write on Node 1          | ✅ Yes             | ✅ Yes               |
| Write on Node 2          | ❌ No (read-only)  | ✅ Yes               |
| Write on Node 3          | ❌ No (read-only)  | ✅ Yes               |
| Auto-sync to all nodes   | One-way only       | ✅ Bi-directional    |
| All nodes equal          | ❌ No              | ✅ Yes               |

---

## Prerequisites

1. Install **Docker Desktop for Windows**: https://www.docker.com/products/docker-desktop/
2. Enable WSL 2 backend during install, restart PC
3. Verify in PowerShell:
   ```powershell
   docker --version        # should be 24+
   docker compose version  # should be v2+
   ```

---

## Project Structure

```
assignment8_v2/
├── docker-compose.yml
├── README.md
├── postgres-cluster/
│   ├── Dockerfile.pg          ← PostgreSQL 15 + pglogical extension
│   ├── postgresql.conf        ← Shared config (wal_level=logical, etc.)
│   ├── pg_hba.conf            ← Allow cluster-internal connections
│   ├── init-schema.sql        ← Tables + seed data (auto on first start)
│   ├── init-pglogical.sh      ← Creates pglogical node on each instance
│   ├── setup-replication.sh   ← Wires all 6 subscriptions (mesh)
│   └── pgadmin-servers.json   ← pgAdmin auto-config
├── assignment3-backend/
│   ├── Dockerfile
│   ├── .env                   ← DB_HOST=pg_node1
│   └── (your Assignment3/server/ files go here)
└── assignment4-backend/
    ├── Dockerfile
    ├── .env                   ← DB_HOST=pg_node2
    └── (your Assignment4/backend/ files go here)
```

---

## Step-by-Step Setup

### Step 1 — Copy your assignment source files

```powershell
# Open PowerShell, go to this folder
cd C:\path\to\assignment8_v2

# Copy Assignment 3 server files
Copy-Item -Recurse "C:\path\to\Assignment3\server\*" ".\assignment3-backend\"

# Copy Assignment 4 backend files
Copy-Item -Recurse "C:\path\to\Assignment4\backend\*" ".\assignment4-backend\"
```

> ⚠️ After copying, **replace** the `.env` files with the ones in this zip
> (they point `DB_HOST` to the Docker container, not localhost)

### Step 2 — Build and start everything

```powershell
cd C:\path\to\assignment8_v2

# Build custom postgres image and all services
docker compose build

# Start all containers
docker compose up -d
```

### Step 3 — Watch the setup complete

```powershell
# Watch all logs (takes ~2 minutes first time)
docker compose logs -f

# Watch only the replication setup
docker compose logs -f pglogical_setup
```

Look for this message in the logs:
```
DONE! Bi-directional replication is ACTIVE.
Write on ANY node → appears on ALL nodes.
```

### Step 4 — Verify all containers are running

```powershell
docker compose ps
```

Expected:
```
NAME                   STATUS
pg_node1               healthy
pg_node2               healthy
pg_node3               healthy
pglogical_setup        Exit 0      ← normal! it's a one-time setup container
assignment3_backend    Up
assignment4_backend    Up
pgadmin                Up
```

---

## Demonstrating Multi-Master CRUD (For Your Assignment)

### Demo A: INSERT on Node 1 → READ from Node 2 and Node 3

```powershell
# 1. Insert a new student on NODE 1
docker exec -it pg_node1 psql -U postgres -d app_db -c "
INSERT INTO users (name, email, password, role)
VALUES ('Node1 Student', 'node1@demo.com', 'hashed', 'student');"

# 2. Read from NODE 2 (data should appear!)
docker exec -it pg_node2 psql -U postgres -d app_db -c "
SELECT id, name, email, role FROM users WHERE email='node1@demo.com';"

# 3. Read from NODE 3 (data should appear!)
docker exec -it pg_node3 psql -U postgres -d app_db -c "
SELECT id, name, email, role FROM users WHERE email='node1@demo.com';"
```

### Demo B: INSERT on Node 2 → READ from Node 1 and Node 3

```powershell
# 1. Insert on NODE 2
docker exec -it pg_node2 psql -U postgres -d app_db -c "
INSERT INTO mcq_users (username, email, password, role)
VALUES ('node2user', 'node2@demo.com', 'hashed', 'student');"

# 2. Verify on NODE 1
docker exec -it pg_node1 psql -U postgres -d app_db -c "
SELECT id, username, email FROM mcq_users WHERE email='node2@demo.com';"

# 3. Verify on NODE 3
docker exec -it pg_node3 psql -U postgres -d app_db -c "
SELECT id, username, email FROM mcq_users WHERE email='node2@demo.com';"
```

### Demo C: UPDATE on Node 3 → Verify on Node 1

```powershell
# 1. Update on NODE 3
docker exec -it pg_node3 psql -U postgres -d app_db -c "
UPDATE users SET name='Updated by Node3' WHERE email='admin@mis.com';"

# 2. Verify update propagated to NODE 1
docker exec -it pg_node1 psql -U postgres -d app_db -c "
SELECT id, name, email FROM users WHERE email='admin@mis.com';"
```

### Demo D: DELETE on Node 2 → Gone from all nodes

```powershell
# Delete on NODE 2
docker exec -it pg_node2 psql -U postgres -d app_db -c "
DELETE FROM users WHERE email='node1@demo.com';"

# Should be gone from NODE 1 too
docker exec -it pg_node1 psql -U postgres -d app_db -c "
SELECT * FROM users WHERE email='node1@demo.com';"
# Expected: 0 rows
```

### Demo E: Add via Assignment 3 Portal → See on Assignment 4 Portal (Different Nodes!)

- **Assignment 3 backend** → talks to **Node 1**
- **Assignment 4 backend** → talks to **Node 2**

Any record added via Assignment 3's API (which writes to Node 1) is automatically replicated to Node 2, where Assignment 4's API reads from.

Test with Postman or curl:
```powershell
# Register via Assignment 3 API (writes to Node 1)
curl -X POST http://localhost:3001/api/auth/register `
  -H "Content-Type: application/json" `
  -d '{"name":"Cross Node User","email":"cross@test.com","password":"123123","role":"student"}'

# Check directly on Node 2 (Assignment 4's database node)
docker exec -it pg_node2 psql -U postgres -d app_db -c "
SELECT id, name, email FROM users WHERE email='cross@test.com';"
```

---

## Check Replication Status

```powershell
# See all subscriptions on Node 1
docker exec -it pg_node1 psql -U postgres -d app_db -c "
SELECT sub_name, sub_enabled, sub_status
FROM pglogical.show_subscription_status();"

# Each node should show 2 subscriptions (one from each other node)
# Status should be: 'replicating'
```

Expected output on each node:
```
        sub_name         | sub_enabled | sub_status
─────────────────────────┬─────────────┬─────────────
 node1_from_node2        | t           | replicating
 node1_from_node3        | t           | replicating
```

---

## Connect Angular Frontends to Docker

Update your Angular environments:

**Assignment 3** (`src/environments/environment.ts`):
```typescript
export const environment = {
  apiUrl: 'http://localhost:3001/api'   // ← was :3000
};
```

**Assignment 4** (`src/environments/environment.ts`):
```typescript
export const environment = {
  apiUrl: 'http://localhost:5001/api'   // ← was :5000
};
```

Then run Angular as normal:
```powershell
# Terminal 1
cd Assignment3/client && ng serve --port 4200

# Terminal 2
cd Assignment4/frontend && ng serve --port 4201
```

---

## Open pgAdmin (Visual DB Manager)

1. Go to: `http://localhost:8080`
2. Login: `admin@admin.com` / `admin123`
3. All 3 nodes pre-loaded under **"Multi-Master Cluster"** group
4. **For demo**: open Query Tool on Node 1, run an INSERT, then open Query Tool on Node 2 and SELECT — same row appears

---

## Port Reference

| Service              | Host Port | Container   |
|----------------------|-----------|-------------|
| Node 1               | 5441      | pg_node1    |
| Node 2               | 5442      | pg_node2    |
| Node 3               | 5443      | pg_node3    |
| Assignment 3 Backend | 3001      | ← Node 1   |
| Assignment 4 Backend | 5001      | ← Node 2   |
| pgAdmin              | 8080      | —           |

---

## Credentials

| Service         | Username         | Password |
|-----------------|------------------|----------|
| All DB nodes    | postgres         | 123123   |
| pgAdmin         | admin@admin.com  | admin123 |
| A3 demo admin   | admin@mis.com    | 123123   |
| A4 demo admin   | admin@mcq.com    | 123123   |

---

## Common Commands

```powershell
# Stop everything (data preserved)
docker compose down

# Full fresh start (wipes all data)
docker compose down -v && docker compose up -d

# View logs
docker compose logs -f pglogical_setup
docker compose logs -f pg_node1

# Connect to any node's psql
docker exec -it pg_node1 psql -U postgres -d app_db
docker exec -it pg_node2 psql -U postgres -d app_db
docker exec -it pg_node3 psql -U postgres -d app_db
```

---

## Troubleshooting

**"pglogical_setup exited with code 1"**
The nodes weren't fully ready. Run the setup again:
```powershell
docker compose run --rm pglogical_setup
```

**Subscription status shows "down" instead of "replicating"**
```powershell
# Restart the subscription manually
docker exec -it pg_node1 psql -U postgres -d app_db -c "
SELECT pglogical.alter_subscription_enable('node1_from_node2', true);"
```

**Data not syncing after insert**
Wait 2-3 seconds — pglogical is asynchronous. Then check:
```powershell
docker exec -it pg_node2 psql -U postgres -d app_db -c "SELECT * FROM users ORDER BY id DESC LIMIT 5;"
```

**"could not connect to the publisher" error**
The container hostnames (pg_node1/pg_node2/pg_node3) only work inside Docker. This is normal — your apps use these names correctly.
