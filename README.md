# IncidentDesk
A MERN app where a team logs, assigns and resolves service incidents, so issues are not lost in chat.

## Features
- Register and log in (bcrypt password hashing, JWT valid for 8 hours)
- Create, view, edit and delete incidents (only the creator can delete)
- Workflow: Open -> In Progress -> Resolved -> Open (reopen), enforced by the API
- Filter by status and severity; counts per status

## Technologies
MongoDB, Mongoose, Express 5, React 18, Vite, Node.js, node:test, Supertest

## Architecture
React (client) -> /api (Vite proxy) -> Express routes and middleware -> Mongoose -> MongoDB

| Method | Route | Purpose |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | Returns a token |
| GET | /api/incidents?status=&severity= | List and counts |
| POST | /api/incidents | Create |
| PATCH | /api/incidents/:id | Edit or change status |
| DELETE | /api/incidents/:id | Delete |

## Setup
Needs Node.js 20.6 or later, and MongoDB (local or Atlas).

    cd server
    npm install
    cp .env.example .env   # set MONGO_URI and JWT_SECRET
    npm run dev

In a second terminal:

    cd client
    npm install
    npm run dev

Open http://localhost:5173. Run tests with `npm test` inside `server`.

## Manual test checklist
- [ ] Register, log out, log in
- [ ] Duplicate email and wrong password show errors
- [ ] Create, edit, move status, delete
- [ ] A second user cannot delete the first user's incident
- [ ] Filters and counts are correct after a refresh

## Known limitations
- All registered users see and can edit all incidents; there are no roles
- Assignee is free text
- No pagination or login rate limiting
- Automated tests do not cover database operations
- Token is kept in sessionStorage, which scripts on the page can read

## Screenshots
Add your own here.

## AI development experience
Describe the AI tools you used, including Code0.

| Task in Code0 | How it helped | What I verified | Outcome |
|---|---|---|---|
| | | | |
