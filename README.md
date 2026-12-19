# WildCare Connect

A MERN web app that connects people who find injured or stranded wild animals with rescuers (NGOs and volunteers).

## The problem
When someone finds an injured owl, snake or street animal, they rarely know who to contact. WildCare Connect gives them one place to report it, and gives rescuers a live list of animals that need help.

## Features
- Register / log in as a **reporter** or a **rescuer** (JWT authentication, hashed passwords)
- Reporters submit a case: animal, description, location, urgency, optional photo link
- Everyone logged in can browse cases and filter by status and urgency
- Rescuers take a case, then move it through `Accepted → Rescued → Released`
- "My reports" (reporters) / "My rescues" (rescuers) pages
- Server-side validation, role-based access, status-transition rules, central error handling

## Tech stack
MongoDB + Mongoose, Express.js, React (Vite), Node.js, JWT, bcryptjs, express-validator, Jest + Supertest.

## Architecture
```
Browser (React) --/api--> Express routes --> controllers --> Mongoose models --> MongoDB
                              |-- middleware: auth (JWT), role check, validation, error handler
```
```
server/  config/ models/ controllers/ routes/ middleware/ tests/ app.js server.js
client/  src/ pages/ components/ context/ api.js
```
| Method | Endpoint | Who | Purpose |
|---|---|---|---|
| POST | /api/auth/register, /login | public | Sign up / log in |
| POST | /api/cases | reporter | Report an animal |
| GET | /api/cases?status=&urgency= | any user | List and filter |
| GET | /api/cases/mine | any user | Own cases |
| GET | /api/cases/:id | any user | One case |
| PATCH | /api/cases/:id/accept | rescuer | Take a case |
| PATCH | /api/cases/:id/status | assigned rescuer | Rescued / Released |

## Setup
Requirements: Node 18+, MongoDB running locally (or a MongoDB Atlas URI).

```bash
git clone <your-repo-url> && cd wildcare-connect

# backend
cd server
npm install
cp .env.example .env        # set MONGO_URI and JWT_SECRET
npm run dev                 # http://localhost:5000

# frontend (new terminal)
cd client
npm install
npm run dev                 # http://localhost:5173
```

## Run the tests
```bash
cd server && npm test
```
Tests use an in-memory MongoDB, so no database setup is needed. They cover auth, validation, role rules, status transitions and error responses.

## Screenshots
_Add screenshots of: login, report form, case list, rescuer view._

## Known limitations
- Photos are links, not file uploads
- No real-time notifications or map view
- No password reset or email verification
- Frontend has no automated tests (tested manually)

## AI development experience (Code0)
> Fill this in honestly with what you actually did. Describe 3–5 real tasks.

For each task write: **What I asked Code0 → What it produced → What I checked myself → Final outcome.**

1. _e.g. Mongoose models: ..._
2. _e.g. JWT middleware: ..._
3. _e.g. Debugging: ..._
