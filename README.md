# TaskFlow Final Project

TaskFlow is a MERN-style full-stack collaboration app built for the final project requirements. It uses Express, MongoDB, Mongoose, JWT auth, WebSockets with `ws`, Next.js App Router, plain CSS, UploadThing, and Jest.

## Features

- Register, login, logout, protected routes, editable profile and avatar upload.
- CRUD for projects and tasks with owner/member authorization.
- Mongoose relationships: User -> Projects one-to-many, Projects <-> Tags many-to-many, plus tasks/messages/uploads.
- UploadThing integration for avatar images and project/task files.
- Real-time project room with chat messages and online user list.
- Search and status filtering for projects.
- Responsive plain CSS layout.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy env files:
   ```bash
   copy backend\.env.example backend\.env
   copy frontend\.env.example frontend\.env.local
   ```
3. Fill in `MONGODB_URI`, `JWT_SECRET`, and `UPLOADTHING_TOKEN`.
4. Run both apps:
   ```bash
   npm run dev
   ```

Backend: `http://localhost:4000`

Frontend: `http://localhost:3000`

## Tests

```bash
npm test
```

The suite includes model validation, utility tests, authenticated API integration tests with Supertest, and React Testing Library component tests.

## Deployment

- Frontend: deploy `frontend` to Vercel.
- Backend: deploy `backend` to Render, Railway, or another Node host.
- Set production env vars on both services and update `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_WS_URL`, and `CLIENT_ORIGIN`.
