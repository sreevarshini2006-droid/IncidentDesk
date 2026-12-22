# IncidentDesk
A MERN application for logging, assigning and resolving service incidents, so issues are not lost in chat.

## Features
- Register and log in (bcrypt password hashing, JWT valid for 8 hours)
- Create, view, edit and delete your own incidents
- Severity levels and an assignee for each incident
- Status workflow enforced by the API: Open -> In Progress -> Resolved -> Open
- Dashboard with summary cards, severity and status badges, search and filters
- Redesigned sign-in screen and dashboard layout
- Confirmation before deleting
- Passwords longer than 72 bytes are rejected (bcrypt's limit)

## Technologies
MongoDB, Mongoose, Express 5, React 18, Vite, Node.js, node:test, Supertest

## Architecture
React -> /api (Vite proxy) -> Express routes and middleware -> Mongoose -> MongoDB

- `client/src`: React screens and API helper
- `server/src`: models, routes, middleware and status rules
- `server/tests`: automated tests

| Method | Route | Purpose |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | Returns a token |
| GET | /api/incidents?status=&severity= | List and counts |
| POST | /api/incidents | Create |
| PATCH | /api/incidents/:id | Edit or change status |
| DELETE | /api/incidents/:id | Delete |

## Setup and running
Requires Node.js 20.6 or later and MongoDB (local or Atlas).

    cd server
    npm install
    cp .env.example .env   # set MONGO_URI and JWT_SECRET
    npm run dev

In a second terminal:

    cd client
    npm install
    npm run dev

Open http://localhost:5173.

## Testing
Run `npm test` inside `server`. The tests run without a database. All 5 pass.

![Test results](screenshots/tests.png)

## Screenshots
![Login](screenshots/login.png)
![Dashboard](screenshots/dashboard.png)
![Delete confirmation](screenshots/delete-confirm.png)

## AI development experience
Claude (Anthropic) generated the starter code and helped draft this README. I used the Code0 VS Code extension to review the project and apply fixes.

| Code0 task | How it helped | Evidence and checks | Outcome |
|---|---|---|---|
| Repository review | Described the architecture and features | Code0 reported no files were modified | Prioritized plan |
| Security review | Listed risks by severity | Findings guided which fixes to make first | Remaining items listed below |
| Status counts | Converted the user ID to an ObjectId in the count query | Dashboard counts match the listed incidents | Fixed |
| Delete confirmation | Added a confirmation step | Saw the dialog in the browser | Added |
| Password limit and tests | Added a 72-byte check and database-free tests | Reviewed the diff; Code0 reported 5/5 tests passing | Added |
| UI redesign | Redesigned the sign-in screen and dashboard | Viewed both screens in the browser | New layout |

### Code0 screenshots
![Review prompt](screenshots/code0-prompt.png)
![Security findings](screenshots/code0-security.png)
![Implementation plan](screenshots/code0-plan.png)
![Fix prompt](screenshots/code0-fix-prompt.png)
![Diff](screenshots/code0-diff.png)
![Result](screenshots/code0-result.png)
![UI prompt, part 1](screenshots/code0-ui-prompt-1.png)
![UI prompt, part 2](screenshots/code0-ui-prompt-2.png)

## Known limitations
- No roles, shared team view or user list; assignee is free text
- No login rate limiting, security headers or pagination
- Registration reveals whether an email is already registered
- JWT is stored in sessionStorage and stays valid until it expires, even after logout
- Code0 flagged a MongoDB/Mongoose dependency vulnerability; this is not yet resolved
- No database integration tests or frontend tests
