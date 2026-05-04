# Student Management Information System (MIS) Portal Implementation Plan

This plan outlines the steps to build a complete University MIS Portal featuring role-based access, comprehensive CRUD operations, a dynamic report generator, and role-specific dashboards.

## Proposed Changes

### Database Layer

#### [MODIFY] [schema.sql](file:///d:/ADS%20Lab/Assignment3/server/schema.sql)
- Add `users` table to store authentication details.
- Add roles: `Admin`, `Instructor`, `Student`.
- Link users to `instructor` or `student` tables via `entity_id`.

#### [MODIFY] [seed.sql](file:///d:/ADS%20Lab/Assignment3/server/seed.sql)
- Provide comprehensive seed data for all university entities.
- Add default users for testing (admin, instructor, student).

---

### Backend Layer (Node.js/Express)

#### [MODIFY] [package.json](file:///d:/ADS%20Lab/Assignment3/server/package.json)
- Add `bcryptjs` for password hashing.
- Add `jsonwebtoken` for secure authentication.

#### [NEW] auth.js (file:///d:/ADS%20Lab/Assignment3/server/middleware/auth.js)
- Middleware to verify JWT tokens.
- Middleware to enforce role-based access (RBAC).

#### [NEW] authController.js (file:///d:/ADS%20Lab/Assignment3/server/controllers/authController.js)
- Handle login (verify credentials, generate JWT).
- Handle password change/reset (optional but good to have).

#### [NEW] dashboardController.js (file:///d:/ADS%20Lab/Assignment3/server/controllers/dashboardController.js)
- `getAdminStats`: Student counts, instructor counts, department stats.
- `getInstructorSchedule`: Assigned courses and sections.
- `getStudentAcademicRecord`: Enrolled courses, grades, total credits.

#### [NEW] reportController.js (file:///d:/ADS%20Lab/Assignment3/server/controllers/reportController.js)
- Dynamic SQL query builder for filtered reports.
- Support for column selection and pagination.
- CSV export logic.

#### [MODIFY] [api.js](file:///d:/ADS%20Lab/Assignment3/server/routes/api.js)
- Register auth, dashboard, and report routes.
- Secure existing CRUD routes with JWT middleware.

---

### Frontend Layer (Angular 19)

#### [NEW] Angular Project Creation
- Initialize Angular 19 app (no Tailwind).
- Setup clean CSS sidebar layout.

#### Core Modules
- **Services**: `AuthService`, `ApiService`, `ReportService`.
- **Guards**: `AuthGuard`, `RoleGuard` to protect routes.

#### Components
- **Auth**: `LoginComponent`.
- **Dashboards**: `AdminDashboard`, `InstructorDashboard`, `StudentDashboard`.
- **CRUD**: Generic `EntityManagerComponent` for all 11 entities with validation.
- **Reports**: `ReportGeneratorComponent` with dynamic filters and data table.

---

## Verification Plan

### Automated Tests
- Use `curl` or `Postman` to verify:
    - `/api/auth/login` returns valid JWT.
    - CRUD endpoints require Bearer token.
    - Dashboard APIs return correct aggregate data.
    - Report API handles query parameters correctly.

### Manual Verification
- Navigate to the frontend login page.
- Test logins as Admin, Instructor, and Student.
- Verify sidebar navigation visibility based on role.
- Perform CRUD on `department` and `course`.
- Generate a "Student Enrollment" report with filters.
- Verify CSV export functionality.

> [!IMPORTANT]
> Ensure the PostgreSQL database is running and credentials in [.env](file:///d:/ADS%20Lab/Assignment3/server/.env) are correct before starting.
