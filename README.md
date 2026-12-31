# HealthTrack — CSCI426 Project Phase 2

HealthTrack is a wellness tracking web application. Members can create an account, sign in, and keep a personal log of movement, meals, water, and mindfulness. Phase 2 adds an Express API, MySQL-compatible database storage, session-based authentication, role checks, and an administrator dashboard.

**Course:** CSCI426 Advanced Web Programming  
**Institution:** Lebanese International University, Department of Computer Science  
**Term:** Fall 2026–2027

## Technologies

- React, React Router, and Axios for the frontend
- Node.js and Express for the backend API
- MySQL and the `mysql2` driver for relational data
- `bcryptjs` for password hashing
- `express-session` and HTTP-only cookies for login sessions
- XAMPP for local MySQL development

## Features

- Sign up, log in, restore a session, and log out
- Create, read, edit, and delete a member's own wellness entries
- Track movement, meals, water, and mood/mindfulness
- User and admin roles; admin dashboard shows account totals and recent activity
- Server-side input checks and parameterized SQL queries
- Related `users` and `entries` database tables

## Features, About, and Contact pages

- **Features** introduces the wellness tools for movement, water, meals, and mindfulness.
- **About** explains HealthTrack's purpose and its gentle, everyday wellness approach.
- **Contact** asks for a name, reply email, and message. Submitting the form opens a prefilled draft addressed to `mhmdkanbar42@gmail.com` in the visitor's email app. The visitor reviews and sends the email from that app; the website does not send it automatically.

## Screenshots

These screenshots cover the application's login, Today overview, daily log, Features, About, Contact, and Admin dashboard pages. The overview, daily log, and admin dashboard use sample preview data for documentation; the displayed numbers and entries are not live database records.

### Login

![HealthTrack login page](docs/screenshots/login.png)

### Today overview

![HealthTrack Today overview](docs/screenshots/overview.png)

### Daily log

![HealthTrack daily log](docs/screenshots/daily-log.png)

### Features

![HealthTrack Features page](docs/screenshots/features.png)

### About

![HealthTrack About page](docs/screenshots/about.png)

### Contact

![HealthTrack Contact page](docs/screenshots/contact.png)

### Admin dashboard

![HealthTrack admin dashboard](docs/screenshots/dashboard.png)

## Database design

The SQL schema is in [`backend/database.sql`](backend/database.sql). It creates the `healthtrack` database and two related tables:

- `users`: `id`, `name`, unique `email`, hashed `password`, and `role`
- `entries`: `id`, `user_id`, `type`, `title`, `detail`, `water_ml`, and `created_at`

`entries.user_id` is a foreign key to `users.id`. Deleting a user cascades to that user's entries.

## Run locally

### Requirements

- Node.js and npm
- XAMPP with MySQL

### 1. Create the database

Start MySQL from the XAMPP Control Panel. Open phpMyAdmin and import [`backend/database.sql`](backend/database.sql). The script creates the database and tables.

### 2. Start the backend

From a terminal:

```bash
cd backend
npm install
npm start
```

The API listens on `http://localhost:5000`. The local database defaults in `backend/src/config.js` match a typical XAMPP setup (`root`, empty password, database `healthtrack`). Change those settings or provide the environment variables below if your MySQL setup differs.

### 3. Start the frontend

In a second terminal, from the repository root:

```bash
npm install
npm start
```

React opens at `http://localhost:3000`. By default, it sends requests to `http://localhost:5000`. To use another API URL, create a root `.env.local` file with:

```text
REACT_APP_API_URL=http://localhost:5000
```

Restart the React development server after changing the environment file.

## Create an admin account

First sign up in HealthTrack. Then use phpMyAdmin's SQL tab to promote that account, replacing the email with the account's email:

```sql
USE healthtrack;
UPDATE users SET role = 'admin' WHERE email = 'admin@example.com';
```

Log out and sign back in. The Admin navigation item is shown for an account with the `admin` role. The API also checks the role before returning dashboard data.

## API routes

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Check backend and database connectivity |
| `POST` | `/signup` | Create an account |
| `POST` | `/login` | Start a login session |
| `GET` | `/session` | Return the current session user |
| `POST` | `/logout` | End the login session |
| `GET` | `/entries` | Read the signed-in member's entries |
| `POST` | `/entries` | Create an entry |
| `PUT` | `/entries` | Update an owned entry |
| `DELETE` | `/entries/:id` | Delete an owned entry |
| `GET` | `/admin/dashboard` | Read admin totals and recent activity |

## Deployment configuration

The backend reads these environment variables:

| Variable | Purpose |
| --- | --- |
| `PORT` | Port supplied by the hosting service |
| `FRONTEND_URL` | One or more comma-separated frontend origins allowed by CORS |
| `SESSION_SECRET` | Private session signing secret |
| `MYSQLHOST` | Cloud database hostname |
| `MYSQLPORT` | Cloud database port |
| `MYSQLUSER` | Cloud database username |
| `MYSQLPASSWORD` | Cloud database password |
| `MYSQLDATABASE` | Database name, normally `healthtrack` |
| `MYSQL_SSL` | Set to `true` when using a public TiDB Cloud endpoint |
| `NODE_ENV` | Set to `production` for hosted sessions/cookies |

Never put database credentials in React or commit them to Git. The hosted database must be reachable from the backend; XAMPP on a personal computer is only for local development. For a public TiDB Cloud endpoint, set `MYSQL_SSL=true`; the backend then enables TLS using Node.js trusted certificates. The backend's `/health` route checks both API availability and database connectivity.

### Current project links and status

- Source repository: [mhmddd-a11y/phase2](https://github.com/mhmddd-a11y/phase2)
- Frontend preview: [phase2-drab.vercel.app](https://phase2-drab.vercel.app/)
- Backend endpoint: [Railway API](https://phase2-production-cd88493e.up.railway.app/)
- GitHub Pages frontend: [mhmddd-a11y.github.io/phase2](https://mhmddd-a11y.github.io/phase2/) is serving the frontend (HTTP 200 at the latest check).
- Railway backend: `/health` and `/session` respond at the new public domain (HTTP 200); the GitHub Pages CORS preflight also passes.
- Cloud database: TiDB Cloud Starter is configured, and Railway `/health` currently reports the database connection as `connected`.

The GitHub Pages frontend and Railway backend are publicly hosted, and the Pages origin is allowed by backend CORS. The `/health` endpoint checks both the API and database connection. Signup, login, and entry CRUD are working with the hosted TiDB database. The current Vercel link is an additional preview.

## Project report

The Phase 2 report is [`docs/CSCI426_Phase2_Report.pdf`](docs/CSCI426_Phase2_Report.pdf). It includes technologies, selected code excerpts, interface screenshots, conclusion, and future scope. Add group member names and a group contribution statement, then verify deployment links before submitting.
