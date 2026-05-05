# Online MCQ Examination System

A comprehensive web-based platform for conducting multiple-choice examinations with automated evaluation and role-based access control.

## Technology Stack
- **Frontend**: Angular 19, Tailwind CSS, Lucide Icons
- **Backend**: Node.js, Express, JWT, Multer
- **Database**: PostgreSQL

## Project Structure
```
mcq-system/
├── backend/            # Express API
│   ├── config/         # DB connection
│   ├── controllers/    # Auth logic
│   ├── middleware/     # JWT, RBAC, Multer
│   ├── routes/         # API endpoints
│   └── uploads/        # Question images
├── frontend/           # Angular App
│   ├── src/app/
│   │   ├── components/ # Core UI (Login, Sidebar, Layout)
│   │   ├── modules/    # Features (Question Bank, Exam Engine)
│   │   └── services/   # API Services
└── schema.sql          # Database definition
```

## Setup Instructions

### 1. Database Setup
1. Create a PostgreSQL database named `mcq_system`.
2. Run the `schema.sql` file to create tables.
3. Run the `seed.sql` file to populate initial data.

### 2. Backend Setup
1. `cd backend`
2. `npm install`
3. Configure `.env` with your DB credentials.
4. `node index.js` (Server runs on port 5000)

### 3. Frontend Setup
1. `cd frontend`
2. `npm install`
3. `npm start` (App runs on http://localhost:4200)

## Default Credentials
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@example.com | password123 |
| Teacher | smith@example.com | password123 |
| Student | alice@example.com | password123 |
