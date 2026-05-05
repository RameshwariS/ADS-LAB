# Assignment 9 Detailed Explanation and Working

## Title
Cloud NoSQL Database CRUD with Angular 19, Node.js, and University MIS Application

## Assignment Objective
From the assignment document in [`Assignment_9.docx`](./Assignment_9.docx), the main objective is:

- deploy and use a cloud NoSQL database, specifically MongoDB Atlas,
- connect it with an Angular 19 frontend,
- expose CRUD operations through a Node.js and Express backend,
- demonstrate the working using a realistic application.

Inside this `A9` folder, the practical work is implemented as a University MIS Portal in two NoSQL styles:

- `Assignment3_mongoDB`: MongoDB-based implementation of the MIS portal
- `Assignment3_Cassendra`: Cassandra-based implementation of the same idea

So the MongoDB project is the direct match for the assignment brief, while the Cassandra project is an extended comparative implementation of the same portal using another NoSQL database.

## Overall System Idea
The application follows a 3-tier architecture.

### 1. Presentation Layer
Angular frontend in:

- [`Assignment3_mongoDB\client`](./Assignment3_mongoDB/client)
- [`Assignment3_Cassendra\client`](./Assignment3_Cassendra/client)

This layer provides:

- login page,
- role-based dashboards,
- CRUD management pages,
- report generation UI.

### 2. Application Layer
Node.js + Express backend in:

- [`Assignment3_mongoDB\server`](./Assignment3_mongoDB/server)
- [`Assignment3_Cassendra\server`](./Assignment3_Cassendra/server)

This layer handles:

- authentication,
- JWT token creation and verification,
- role-based access control,
- report APIs,
- CRUD APIs,
- dashboard business logic.

### 3. Data Layer
Two NoSQL backends are present:

- MongoDB database for the MongoDB project
- Cassandra keyspace and tables for the Cassandra project

## Why the Project Uses a University MIS Domain
Instead of showing CRUD on a simple demo table, the assignment uses a meaningful domain model based on the university schema from the Korth database book.

Entities include:

- `student`
- `instructor`
- `department`
- `course`
- `section`
- `takes`
- `teaches`
- `advisor`
- `classroom`
- `time_slot`
- `prereq`
- `users`

This makes the application realistic and demonstrates CRUD, reporting, and access control over multiple related entities.

## Assignment 9 MongoDB Implementation
The main MongoDB implementation is inside [`Assignment3_mongoDB`](./Assignment3_mongoDB).

### Backend startup flow
The backend entry file is [`Assignment3_mongoDB\server\index.js`](./Assignment3_mongoDB/server/index.js).

What happens there:

1. Express app is created.
2. `cors()` is enabled.
3. JSON request parsing is enabled through `express.json()`.
4. MongoDB connection is started by calling `connectDB()`.
5. Request logging middleware prints every request method and URL.
6. All application routes are mounted under `/api`.
7. A `/health` route is provided.
8. Server starts on the configured port.

### MongoDB connection
The connection logic is in [`Assignment3_mongoDB\server\db.js`](./Assignment3_mongoDB/server/db.js).

Working:

- uses Mongoose,
- connects to `mongodb://127.0.0.1:27017/university_db`,
- logs success or failure,
- exits the process if connection fails.

Note:
The assignment document mentions MongoDB Atlas, but the current implementation in the folder is configured for a local MongoDB URI. The design still matches the assignment pattern because the code uses Mongoose and can be switched to Atlas simply by replacing the connection string.

### Data modeling using Mongoose
The MongoDB project has model files in [`Assignment3_mongoDB\server\models`](./Assignment3_mongoDB/server/models).

Mongoose models are created for all major university entities.

Why this is important:

- schemas define field structure,
- validation rules can be enforced,
- relationships can be referenced using document fields,
- MongoDB documents become easier to work with in JavaScript.

This is exactly the role of Mongoose in a Node + MongoDB system.

### Database initialization and seeding
The seeding script is [`Assignment3_mongoDB\server\init-db.js`](./Assignment3_mongoDB/server/init-db.js).

Its working is very important:

1. Connects to MongoDB.
2. Clears old data from all collections.
3. Inserts classrooms.
4. Inserts departments.
5. Inserts courses.
6. Inserts instructors.
7. Inserts students.
8. Creates login users with hashed passwords.
9. Inserts sections.
10. Inserts teaching assignments and course registrations.

This script prepares the entire portal with ready-to-use sample data.

### Authentication flow
Authentication logic is in [`Assignment3_mongoDB\server\controllers\authController.js`](./Assignment3_mongoDB/server/controllers/authController.js).

Working of login:

1. Client sends `username` and `password`.
2. Backend searches the `User` collection.
3. Password is verified using `bcrypt.compare()`.
4. If valid, a JWT token is generated.
5. Token payload includes:
   - user id
   - username
   - role
   - `entity_id`
6. Token is sent back to the frontend.

Why `entity_id` matters:

- for an instructor, it links the login account to an instructor record,
- for a student, it links the login account to a student record,
- dashboards can then load user-specific data.

### API route structure
The main backend routes are in [`Assignment3_mongoDB\server\routes\api.js`](./Assignment3_mongoDB/server/routes/api.js).

The backend provides four major groups of functionality.

#### 1. Auth routes
- `/api/auth/login`
- `/api/auth/me`

#### 2. Dashboard routes
- admin dashboard
- instructor dashboard
- instructor student list
- grade update
- student dashboard

#### 3. Report routes
- report fetching by entity
- CSV export

#### 4. Generic CRUD routes
The code dynamically creates CRUD endpoints for all entities.

This is a smart design choice because it avoids writing repetitive routes for every table-like collection.

### Generic CRUD working in MongoDB
The CRUD route factory does the following for each entity:

- `GET /entity` to list records
- `GET /entity/find` to get one record by primary-key-like fields
- `POST /entity` to create
- `PUT /entity` to update
- `DELETE /entity` to delete

Authorization behavior:

- read operations require authentication,
- create and update require `Admin` or `Instructor`,
- delete requires `Admin`.

This means the assignment demonstrates not only CRUD, but secure CRUD.

### Dashboard working in MongoDB
The dashboard controller is [`Assignment3_mongoDB\server\controllers\dashboardController.js`](./Assignment3_mongoDB/server/controllers/dashboardController.js).

#### Admin dashboard
Returns:

- total student count
- total instructor count
- total course count
- department-wise student distribution

The department statistics are generated using MongoDB aggregation.

#### Instructor dashboard
Working:

- reads the logged-in instructor id from JWT,
- fetches teaching assignments from `Teaches`,
- populates related course data,
- returns assigned courses and section details.

#### Student dashboard
Working:

- reads logged-in student id from JWT,
- fetches `Takes` records,
- populates course titles,
- returns enrolled courses and grades,
- fetches total credits from the `Student` collection.

#### Grade update
Instructor can update a student's grade by matching the course and section composite identity.

### Report generation in MongoDB
Report logic is in [`Assignment3_mongoDB\server\controllers\reportController.js`](./Assignment3_mongoDB/server/controllers/reportController.js).

Working:

- user specifies entity,
- optional columns can be selected,
- optional filters are passed as JSON,
- results are paginated,
- total count is returned,
- CSV export is supported.

This part of the assignment is useful because it shows read-oriented dynamic querying, not just basic CRUD forms.

## Angular Frontend Working for Assignment 9
The Angular route setup is in [`Assignment3_mongoDB\client\src\app\app.routes.ts`](./Assignment3_mongoDB/client/src/app/app.routes.ts).

Routes include:

- `/login`
- `/admin-dashboard`
- `/instructor-dashboard`
- `/student-dashboard`
- `/manage/:entity`
- `/reports`

### Login component
File: [`Assignment3_mongoDB\client\src\app\components\login\login.component.ts`](./Assignment3_mongoDB/client/src/app/components/login/login.component.ts)

Working:

1. User enters username and password.
2. Angular calls `AuthService.login()`.
3. Backend returns token and user object.
4. Frontend stores session info.
5. User is redirected to role-specific dashboard.

### Layout component
File: [`Assignment3_mongoDB\client\src\app\components\layout\layout.component.ts`](./Assignment3_mongoDB/client/src/app/components/layout/layout.component.ts)

Working:

- shows sidebar navigation,
- menu changes based on role,
- admin gets management links,
- all authenticated roles get reports,
- logout is available.

This creates role-based navigation on the UI side.

### Entity manager component
File: [`Assignment3_mongoDB\client\src\app\components\entity-manager\entity-manager.component.ts`](./Assignment3_mongoDB/client/src/app/components/entity-manager/entity-manager.component.ts)

Working:

1. Reads the entity name from the route.
2. Calls API to fetch current data.
3. Builds a dynamic form based on fields present in returned data.
4. Allows add, edit, and delete actions.
5. Calls generic backend CRUD APIs.

This component is central to the CRUD requirement of the assignment.

### Report generator component
File: [`Assignment3_mongoDB\client\src\app\components\report-generator\report-generator.component.ts`](./Assignment3_mongoDB/client/src/app/components/report-generator/report-generator.component.ts)

Working:

- user chooses an entity,
- optional column list can be entered,
- Angular requests report data from backend,
- backend response is rendered in a table,
- CSV export button downloads the report.

So the frontend is not only performing CRUD but also analytical reporting.

## Full Request Flow in MongoDB Version
A complete end-to-end flow looks like this:

1. User opens Angular login page.
2. Credentials are sent to Express backend.
3. Backend verifies them against the `users` collection.
4. JWT token is generated and returned.
5. Angular stores token and navigates to the correct dashboard.
6. Dashboard or management page sends authenticated API requests.
7. Express validates the token.
8. Role middleware checks authorization.
9. Mongoose executes operations on MongoDB collections.
10. Response returns to Angular and UI updates.

This is the practical working cycle of the assignment.

## CRUD Mapping in Assignment 9
The assignment explicitly asks for CRUD, and the current project implements it like this:

### Create
Examples:

- add a student
- add a department
- add a course
- add a classroom

Backend uses `Model.create()` in MongoDB.

### Read
Examples:

- list all records of an entity
- fetch a single record by key
- fetch dashboard statistics
- generate reports

Backend uses `find()`, `findOne()`, and aggregation.

### Update
Examples:

- edit entity details
- update student grades

Backend uses `findOneAndUpdate()` or `updateOne()`.

### Delete
Examples:

- delete selected records from management pages

Backend uses `findOneAndDelete()`.

## Assignment 9 Cassandra Variant
There is a second implementation in [`Assignment3_Cassendra`](./Assignment3_Cassendra).

This folder follows the same MIS portal concept, but with Cassandra instead of MongoDB.

### Why this variant matters
It shows how the same application logic changes when the database engine changes.

### Cassandra connection
File: [`Assignment3_Cassendra\server\db.js`](./Assignment3_Cassendra/server/db.js)

Working:

- uses the `cassandra-driver`,
- connects to keyspace `university_db`,
- reads host, port, datacenter, and credentials from environment variables.

### Cassandra initialization
File: [`Assignment3_Cassendra\server\init-db.js`](./Assignment3_Cassendra/server/init-db.js)

Working:

1. Creates keyspace `university_db`.
2. Drops old tables if present.
3. Recreates all needed tables.
4. Adds indexes for some query paths.
5. Inserts all sample data.

This script replaces the schema-plus-seed approach used in relational systems.

### API behavior differences in Cassandra
The route file is [`Assignment3_Cassendra\server\routes\api.js`](./Assignment3_Cassendra/server/routes/api.js).

The API surface looks similar to MongoDB, but the internal implementation is different.

Examples:

- CRUD is performed with raw CQL queries.
- Insert and update return the input data because Cassandra does not provide `RETURNING *` in the same way as SQL databases.
- Some queries use `ALLOW FILTERING` because Cassandra is optimized for query-based table design, not arbitrary ad hoc filtering.

### Dashboard differences in Cassandra
File: [`Assignment3_Cassendra\server\controllers\dashboardController.js`](./Assignment3_Cassendra/server/controllers/dashboardController.js)

Key observation:

- department-wise aggregation is done in application memory,
- related data is fetched with multiple queries,
- this is because Cassandra does not support relational joins like PostgreSQL and does not support the same flexible aggregations as MongoDB.

So this variant is very useful for explaining NoSQL trade-offs in viva.

## MongoDB vs Cassandra Working Difference

### MongoDB version
Best suited here for:

- flexible document storage,
- dynamic filters,
- aggregation pipelines,
- rapid CRUD development with Mongoose.

### Cassandra version
Best suited here for:

- wide-column storage,
- predictable, high-throughput query patterns,
- distributed scaling,
- denormalized query-driven schema design.

### Practical difference seen in this project
- MongoDB code is more compact and expressive for dynamic CRUD and reports.
- Cassandra code requires more manual query construction.
- MongoDB dashboards use aggregation and population more naturally.
- Cassandra dashboards often perform multiple separate queries and some in-memory processing.

## Important Observations About the Assignment Folder

### 1. The official brief is MongoDB Atlas oriented
The extracted assignment document explicitly says MongoDB Atlas and Angular 19 CRUD.

### 2. The implemented MongoDB project currently uses a local MongoDB URI
So academically, the solution pattern matches the assignment, but deployment is local unless the URI is changed to an Atlas connection string.

### 3. The Cassandra folder is an enhancement
It is not a conflict. It actually strengthens the lab work by showing the same MIS portal over another NoSQL model.

## Simple Working Explanation for Viva
“This assignment implements a University MIS Portal using Angular 19 for the frontend and Node.js with Express for the backend. In the main MongoDB version, Mongoose models are used to store university entities as documents in MongoDB. The frontend performs login, CRUD, dashboard, and report operations through REST APIs. JWT is used for authentication and role-based access control. The folder also contains a Cassandra variant of the same MIS portal, which demonstrates how the same application can be adapted to another NoSQL database with different query and schema design considerations.”

## Conclusion
Assignment 9 successfully demonstrates a full-stack NoSQL CRUD application.

The strongest technical achievements in this folder are:

- Angular 19 frontend integration,
- Express REST API implementation,
- JWT-based authentication and RBAC,
- generic CRUD across multiple university entities,
- dashboard and report generation,
- a direct MongoDB solution for the assignment goal,
- an additional Cassandra implementation for comparison.

So this assignment is not only CRUD in isolation. It is a complete MIS application showing how a modern frontend, backend, and NoSQL database work together in practice.
