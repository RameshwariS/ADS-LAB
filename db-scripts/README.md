# ADS LAB - Database Restoration Guide

## Overview

After losing PostgreSQL, your data has been recreated and organized into per-assignment SQL scripts. This guide provides **two ways** to restore all databases:

1. **Manual via `psql` (command-line)** — Direct, transparent
2. **Automated via PowerShell script** — One-click restoration

---

## 📁 Directory Structure

```
db-scripts/
├── RESTORE_ALL_DATABASES.sql        ← Master script (all DBs in one)
├── RESTORE_DATABASES.ps1            ← PowerShell automation (Windows)
├── A1_Assignment01/
│   ├── schema.sql
│   └── seed.sql
├── A2_Assignment02/
│   └── schema_and_seed.sql
├── Assignment3/
│   ├── schema.sql
│   └── seed.sql
├── Assignment4/
│   ├── schema.sql
│   └── seed.sql
├── A6_Assignment06/
│   ├── schema.sql
│   └── seed.sql
├── A7_DataWarehouse/
│   ├── schema.sql
│   └── seed.sql
├── A8_Replication/
│   └── SETUP_NOTES.sql
└── README.md (this file)
```

---

## ✅ Prerequisites

1. **PostgreSQL installed** on localhost (default port 5432)
2. **psql** client available in PATH
3. **Superuser access** (usually `postgres` user)
4. Previous databases deleted (or can be dropped by the script)

---

## Method 1: Manual Restoration via `psql` (Recommended for First Run)

### Step 1: Open a terminal/PowerShell

```powershell
# PowerShell (Windows)
# Directory should be in: D:\ADS Lab\db-scripts\

# Or Command Prompt / GitBash
cmd
cd D:\ADS Lab\db-scripts\
```

### Step 2: Run the master SQL script

```bash
# Windows PowerShell
psql -U postgres -h localhost -p 5432 -f RESTORE_ALL_DATABASES.sql

# Windows Command Prompt / Linux / macOS
psql -U postgres -h localhost -p 5432 -f RESTORE_ALL_DATABASES.sql
```

When prompted, **enter your PostgreSQL superuser password** (default is usually blank during local install, or what you set).

### Step 3: Verify Restoration

```bash
# List all databases (should show 6 new DBs)
psql -U postgres -c "\l"

# Connect to a specific database and verify tables
psql -U postgres -d db23510007 -c "\dt"
psql -U postgres -d assignment3_db -c "\dt"
```

---

## Method 2: Automated Restoration via PowerShell Script

### Step 1: Set Execution Policy (if needed)

```powershell
# Allow script execution for current user
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser -Force
```

### Step 2: Navigate to db-scripts and run

```powershell
cd "D:\ADS Lab\db-scripts\"

# Run the automation script
.\RESTORE_DATABASES.ps1
```

The script will:
- ✅ Check if `psql` is available
- ✅ Prompt for PostgreSQL password
- ✅ Execute the master `.sql` file
- ✅ Log results to `RESTORE_PROGRESS.log`
- ✅ Display success/failure summary

---

## Database Names & Purposes

| Database Name | Purpose | Backend Config |
|---|---|---|
| `db23510007` | Assignment01 (CRUD app) & A2 (procedures/types) | `A1/23510007_Assignment01/backend/db.js` |
| `assignment3_db` | Assignment03 (University MIS) | `Assignment3/server/db.js` (if exists) |
| `assignment4_db` | Assignment04 (MCQ Exam System) | `Assignment4/backend/db.js` (if exists) |
| `assignment6_db` | Assignment06 (Data Warehouse) | Manual queries / OLAP |
| `assignment7_db` | Assignment07 (Sales Data Warehouse) | Manual queries / OLAP |
| `assignment8_db` | Assignment08 (Replication meta) | For replication setup reference |

---

## ⚙️ Update Application Configuration Files

After restoration, update your backend files to reference the correct database names:

### Example: `A1/23510007_Assignment01/backend/db.js`

```javascript
const { Pool } = require("pg");

const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "db23510007",  // ← Already correct
  password: "123123",       // Update if needed
  port: 5432
});

module.exports = pool;
```

### Example: `Assignment3/server/db.js` (if needed)

```javascript
const { Pool } = require("pg");

const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "assignment3_db",  // ← Update to this
  password: "your-password",
  port: 5432
});

module.exports = pool;
```

---

## 🔍 Verify Restoration

### Check all databases exist

```bash
psql -U postgres -c "\l | grep -E 'db23510007|assignment'"
```

### Check tables in a database

```bash
psql -U postgres -d db23510007 -c "\dt"
psql -U postgres -d assignment3_db -c "\dt"
```

### Sample query to verify data

```bash
# A1: Check users table
psql -U postgres -d db23510007 -c "SELECT * FROM users LIMIT 5;"

# A3: Check student data
psql -U postgres -d assignment3_db -c "SELECT * FROM student LIMIT 3;"

# A4: Check exam questions
psql -U postgres -d assignment4_db -c "SELECT * FROM questions;"
```

---

## 🐛 Troubleshooting

### Error: `psql: could not translate host name "localhost" to address`
- PostgreSQL server not running
- **Solution**: Start PostgreSQL service
  ```powershell
  # Windows
  Get-Service -Name postgresql-* | Start-Service
  ```

### Error: `password authentication failed for user "postgres"`
- Wrong password
- **Solution**: Use `-W` flag to be prompted interactively
  ```bash
  psql -U postgres -h localhost -W -f RESTORE_ALL_DATABASES.sql
  ```

### Error: `FATAL: database "assignment3_db" already exists`
- Database already present from a previous run
- **Solution**: Drop existing databases first
  ```bash
  psql -U postgres -c "
    DROP DATABASE IF EXISTS db23510007;
    DROP DATABASE IF EXISTS assignment3_db;
    DROP DATABASE IF EXISTS assignment4_db;
    DROP DATABASE IF EXISTS assignment6_db;
    DROP DATABASE IF EXISTS assignment7_db;
    DROP DATABASE IF EXISTS assignment8_db;
  "
  ```

### Error: `character encoding mismatch` or `locale mismatch`
- PostgreSQL encoding/locale mismatch
- **Solution**: Create databases with UTF-8 encoding (included in master script)

---

## 📝 Individual Assignment Scripts

If you prefer to restore one assignment at a time:

```bash
# Assignment01 & A2
psql -U postgres -d db23510007 -f A1_Assignment01/schema.sql
psql -U postgres -d db23510007 -f A1_Assignment01/seed.sql

# Assignment03
psql -U postgres -d assignment3_db -f Assignment3/schema.sql
psql -U postgres -d assignment3_db -f Assignment3/seed.sql

# Assignment04
psql -U postgres -d assignment4_db -f Assignment4/schema.sql
psql -U postgres -d assignment4_db -f Assignment4/seed.sql
```

---

## 🚀 Quick Start (TL;DR)

```powershell
cd "D:\ADS Lab\db-scripts\"
psql -U postgres -h localhost -f RESTORE_ALL_DATABASES.sql
# Enter password when prompted
# Wait for completion
# Update backend config files with database names
# Restart app servers
```

---

## 🎯 Next Steps

1. ✅ Run one of the restoration methods above
2. ✅ Verify databases exist: `psql -U postgres -c "\l"`
3. ✅ Update backend `db.js` / `.env` with `assignment3_db`, `assignment4_db`, etc.
4. ✅ Restart backend servers (`npm start` in each backend folder)
5. ✅ Test app endpoints to confirm DB connectivity

---

## 📞 Support

- **PostgreSQL Default Port**: `5432`
- **Default PostgreSQL User**: `postgres`
- **Database Encoding**: UTF-8
- **All seed data**: Included in scripts
- **Test bcrypt-hashed passwords**: `password123` (for Assignment3 & A4 users)

---

*Last Updated: March 2026*
