# Database and environment setup
1. Start a local MongoDB service or create a MongoDB Atlas cluster.
2. Copy `backend/.env.example` to `backend/.env`.
3. Set `MONGODB_URI` and generate a private random `JWT_SECRET` (32+ characters).
4. Keep `.env` out of Git; `.gitignore` already excludes it.
5. Run `cd backend && npm install && npm run dev`.
6. Confirm `GET http://localhost:5000/api/health` returns `database: "MongoDB Connected"`.
7. Run the frontend separately as described in README.md.

MongoDB creates the `users` and `tasks` collections when the first records are saved. Do not include real secrets in screenshots or the public repository.
