# Student Management Information System (MIS) Portal

A complete web-enabled University MIS based on the Korth Database book schema.

## Features
- **JWT Authentication**: Secure login for Admin, Instructor, and Student.
- **RBAC**: Role-based access to dashboards and CRUD operations.
- **Dynamic Report Generator**: Filterable reports with CSV export.
- **Generic CRUD**: Manage all 11 university entities (classroom, department, course, etc.).
- **Dashboards**:
    - **Admin**: System-wide statistics and management.
    - **Instructor**: Assigned courses and section schedules.
    - **Student**: Academic records and enrolled courses.

## Tech Stack
- **Frontend**: Angular 19 (Vanilla CSS)
- **Backend**: Node.js + Express
- **Database**: PostgreSQL

## Setup Instructions

### Prerequisites
- Node.js (v18+)
- PostgreSQL
- Angular CLI (`npm install -g @angular/cli`)

### Backend Setup
1. Navigate to `server/` directory.
2. Install dependencies: `npm install`.
3. Configure `.env` with your PostgreSQL credentials.
4. Initialize and seed the database: `node init-db.js`.
5. Start the server: `node index.js`.

### Frontend Setup
1. Navigate to `client/` directory.
2. Install dependencies: `npm install`.
3. Start the dev server: `ng serve`.
4. Open `http://localhost:4200` in your browser.

### Sample Credentials
- **Admin**: `admin` / `password123`
- **Instructor**: `srinivasan` / `password123`
- **Student**: `zhang` / `password123`
