# University MIS (Assignment 03 Redone)

Rebuilt against the University schema from Korth:

- Backend: Node.js (Express) + PostgreSQL
- Frontend: Angular (standalone components)
- Features:
  - Role-based user management (`admin`, `staff`, `user`)
  - CRUD data entry for every schema entity via dynamic entity forms
  - Generic report generator for all tables

## Setup

1. Create database and user:

```bash
sudo -u postgres psql
CREATE DATABASE university_mis;
CREATE USER misuser WITH PASSWORD 'mis123';
GRANT ALL PRIVILEGES ON DATABASE university_mis TO misuser;
\q
```

2. Apply schema and sample data:

```bash
psql -U misuser -d university_mis -f a3.sql
```

3. Start backend:

```bash
cd backend
npm install
node server.js
```

4. Start frontend:

```bash
cd student-mis-frontend
npm install
npm start
```

## Default Credentials

- `admin / admin123`
- `staff1 / staff123`
- `viewer / viewer123`

## API Summary

- `POST /api/login`
- `GET|POST|PUT|DELETE /api/users` (admin for write operations)
- `GET /api/me`
- `GET /api/entities/metadata`
- `GET|POST|PUT|DELETE /api/entities/:table`
- `GET /api/report/tables`
- `GET /api/report/:table`

## Notes

- Allowed entity tables: `classroom`, `department`, `course`, `instructor`, `section`, `teaches`, `student`, `takes`, `advisor`, `time_slot`, `prereq`.
- Update/Delete for composite-key tables use key objects in request body.
- DB connection can be overridden with `PGUSER`, `PGHOST`, `PGDATABASE`, `PGPASSWORD`, `PGPORT`.
