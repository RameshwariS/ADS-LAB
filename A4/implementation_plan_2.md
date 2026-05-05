# Implementation Plan: MCQ Examination System

Technical roadmap for building a full-stack MCQ examination system with Angular 19, Node.js, and PostgreSQL.

## Proposed Changes

### Database Layer
- **Schema Design**: PostgreSQL schema with tables for `users`, `courses`, `questions`, `options`, `exams`, `exam_questions`, `student_exam`, and `student_answers`.
- **Constraint Policies**: Cascade deletes for associated options/questions, unique constraints on emails, and role-based validation.

### Backend (Node.js/Express)
- **Architecture**: MVC pattern with clear separation of controllers, services, and routes.
- **Authentication**: JWT-based auth with `bcrypt` for password hashing.
- **Middleware**: Role-based access control (RBAC), centralized error handling, and `multer` for image uploads.
- [MODIFY] [studentExamRoutes.js](file:///d:/ADS Lab/Assignment4/backend/routes/studentExamRoutes.js): Update `/start/:examId` to be idempotent, returning existing attempt if one exists.
- [NEW] [examRoutes.js](file:///d:/ADS Lab/Assignment4/backend/routes/examRoutes.js): Add `/available` route to list all published exams for students.
- [MODIFY] [available-exams.component.ts](file:///d:/ADS Lab/Assignment4/frontend/src/app/modules/available-exams.component.ts): [NEW] Component to list all available exams for students.
- [MODIFY] [exam-engine.component.ts](file:///d:/ADS Lab/Assignment4/frontend/src/app/modules/exam-engine.component.ts): Refactor to use route parameters for `examId` instead of hardcoded values.
- [MODIFY] [app.routes.ts](file:///d:/ADS Lab/Assignment4/frontend/src/app/app.routes.ts): Update routes to support dynamic exam navigation.

### Frontend (Angular 19)
- **UI Framework**: Tailwind CSS for modern, responsive design.
- **State Management**: Reactive forms and services for shared state.
- **Modules**:
    - `AuthModule`: Login/Register.
    - `Shared`: Layout, Navbar, Sidebar.
    - `TeacherModule`: Question management.
    - `ExamModule`: Exam engine with timers and auto-save.
    - `AdminModule`: User and Report management.

## Verification Plan

### Automated Tests
- Postman collection for API testing.
- Unit tests for scoring logic.

### Manual Verification
- Testing the bridge from TA question creation to Teacher approval.
- Simulating a student exam attempt with timer and page refresh.
- Generating reports as Admin.
