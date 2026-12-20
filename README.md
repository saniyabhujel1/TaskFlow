# TaskFlow — JWT To-Do Full-Stack Application

This repository contains a React frontend and an Express/MongoDB REST API. Users create an account or sign in, then manage only their own tasks. Passwords are hashed with bcrypt and task routes require a signed JWT Bearer token.

## Requirements
- Node.js 18 or newer
- MongoDB local service or MongoDB Atlas database
- npm

## 1. Configure and start the backend
```bash
cd backend
npm install
cp .env.example .env
```
Edit `.env`: set `MONGODB_URI` to your database connection string and replace `JWT_SECRET` with a long random secret (at least 32 characters). Keep `.env` private and never commit it. Then run:
```bash
npm run dev
```
The API starts at `http://localhost:5000`. Check `http://localhost:5000/api/health` for MongoDB connection status.

## 2. Configure and start the frontend
Open a second terminal:
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Open `http://localhost:5173`. The frontend uses `VITE_API_URL` to locate the API. For deployment, set it to your deployed backend API URL and configure `CLIENT_URL` on the backend to the deployed frontend origin.

## API routes
- `POST /api/auth/signup` — create account and receive JWT
- `POST /api/auth/login` — verify credentials and receive JWT
- `GET /api/tasks` — list current user's tasks (Bearer token)
- `POST /api/tasks` — create task
- `GET /api/tasks/:id` — retrieve one task
- `PATCH /api/tasks/:id` and `PUT /api/tasks/:id` — update task
- `DELETE /api/tasks/:id` — delete task
- `GET /api/health` — server/database health

All `/api/tasks` routes require `Authorization: Bearer <token>`. Every task query is scoped to the authenticated user's ID, preventing users from accessing another account's tasks. The frontend stores the JWT in `sessionStorage` for the current browser tab session. For a higher-security production deployment, consider an HttpOnly, Secure, SameSite cookie design with CSRF protection and HTTPS.


## Live Deployment

TaskFlow is deployed and accessible online.

- **Frontend:** https://taskflow-c4605.web.app
- **Backend Health Check:** https://taskflow-backend-sjyu.onrender.com/api/health
- **GitHub Repository:** https://github.com/saniyabhujel1/TaskFlow

### Deployment Technologies

- Firebase Hosting – Frontend deployment
- Render – Backend deployment
- MongoDB Atlas – Cloud database

### Live Application Features

- User registration and login
- JWT-based authentication
- Protected task dashboard
- Create, view, update, and delete tasks
- Mark tasks as completed or active
- Persistent task storage using MongoDB Atlas

## Test checklist
1. Sign up with a valid name, email, and password (minimum 8 characters).
2. Sign out and sign in with the same credentials.
3. Create a task with a title, description, and due date.
4. Edit the task, mark it complete, then mark it active.
5. Delete it and verify it disappears only after the API responds successfully.
6. Open `/` in a signed-out browser session; it should redirect to `/login`.
7. Call `GET /api/tasks` without a token; it should return `401`.
8. Verify `/api/health` reports MongoDB Connected.

## Repository structure
- `backend/` — Express API, JWT authentication, Mongoose models and routes
- `frontend/` — React/Vite application, auth context, protected routing and task dashboard