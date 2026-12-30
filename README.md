# HealthTrack

HealthTrack is a React wellness tracker for recording movement, meals, water, and mindfulness. Phase 2 adds a Node.js and Express backend, a MySQL database, account signup and login, CRUD operations for daily entries, and an admin dashboard.

## Technologies

- React and React Router
- Axios for frontend API requests
- Node.js and Express
- MySQL through XAMPP and the `mysql2` package
- `bcryptjs` for password hashing

## Database design

The database has two related tables. Each `entries.user_id` points to a `users.id`; deleting a user deletes their entries.

- `users`: name, email, hashed password, and role (`user` or `admin`)
- `entries`: owner, category, title, notes, water amount, and creation time

## Run locally with XAMPP

1. Start **MySQL** in the XAMPP Control Panel.
2. Open phpMyAdmin and import [`backend/database.sql`](backend/database.sql). The script creates the `healthtrack` database and its tables.
3. Open a terminal in `backend` and run:

   ```bash
   npm install
   npm start
   ```

   The API runs at `http://localhost:5000`. The example database connection uses XAMPP's default `root` user with an empty password, matching the supplied class example. Change `backend/src/config.js` if your local MySQL settings differ.

4. Open another terminal in the project root and run:

   ```bash
   npm install
   npm start
   ```

   React runs at the address shown by the terminal, usually `http://localhost:3000`.

## Create an administrator

Sign up in HealthTrack first. Then use phpMyAdmin's SQL tab to assign the admin role to that account, replacing the email below:

```sql
USE healthtrack;
UPDATE users SET role = 'admin' WHERE email = 'admin@example.com';
```

Log out and log back in. The Admin link then appears in the navigation. The backend checks the user's database role before returning dashboard data.

## API routes

| Method | Route | Purpose |
| --- | --- | --- |
| POST | `/signup` | Create a user account |
| POST | `/login` | Log in |
| GET | `/session` | Restore the current login session |
| POST | `/logout` | End the current login session |
| GET | `/entries` | Read the signed-in user's entries |
| POST | `/entries` | Add an entry |
| PUT | `/entries` | Edit an entry |
| DELETE | `/entries/:id` | Delete an entry |
| GET | `/admin/dashboard` | Read admin dashboard totals and recent entries |

Login state uses an HTTP-only session cookie. The admin dashboard route checks the account role on the server. The API returns an `error` string and, on successful reads, the requested data. SQL values use `?` placeholders.

## Screenshots

Add screenshots of the login page, daily log, and admin dashboard here before submitting the project report. Suggested files: `screenshots/login.png`, `screenshots/daily-log.png`, and `screenshots/admin-dashboard.png`.

## Project report and deployment

The project can be hosted locally with XAMPP during development. For submission, publish the frontend and backend to the hosting services required by the course, then add their links and screenshots here. The Phase 2 PDF report should include the technology list, selected code excerpts, screenshots, conclusion, and future scope.
