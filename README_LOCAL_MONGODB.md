# UNI SPHERE — Local MongoDB Backend Setup

This project includes a complete **Express + MongoDB** backend (`server.ts`) configured for your laptop (`mongodb://localhost:27017/unisphere`) alongside the existing React + Vite frontend.

## 1. Laptop par MongoDB chalayein

1. Make sure **MongoDB Community Server** (ya **MongoDB Compass**) install aur running hai at `mongodb://localhost:27017`.
2. Project folder mein `.env` file banayein (`.env.example` copy karein):
   ```bash
   cp .env.example .env
   ```
   `.env` mein check karein:
   ```env
   MONGODB_URI=mongodb://localhost:27017/unisphere
   MONGODB_DB_NAME=unisphere
   PORT=3000
   ```
   *(`.env` already `.gitignore` mein hai, is liye yeh GitHub par upload nahi hogi.)*

3. Packages install karein aur backend + frontend ek saath run karein:
   ```bash
   npm install
   npm run dev:local
   ```

4. Check database connection in browser:
   - App: `http://localhost:3000`
   - MongoDB Health Check: `http://localhost:3000/api/health`

## 2. Backend API Routes Ready in `server.ts`

- **Auth (Separate Roles):**
  - `POST /api/auth/bootstrap-admin` — First-time Admin setup (locks itself permanently once 1 Admin exists)
  - `POST /api/auth/register-student` — Strictly creates `student` accounts
  - `POST /api/auth/register-teacher` — ONLY works if email is in `teacherEmails` allowlist
  - `POST /api/auth/login` — Checks email, scrypt password hash, and `expectedRole`
  - `GET /api/auth/me` — Verified Bearer session lookup
- **Admin Pre-Approved Teachers:**
  - `GET /api/teacher-emails`
  - `POST /api/teacher-emails`
  - `DELETE /api/teacher-emails/:email`
- **Users & Academic Setup:**
  - `GET /api/users` · `PATCH /api/users/me` · `PATCH /api/users/:id/role` · `PATCH /api/users/:id/status`
  - `POST /api/courses/init-cs` (creates the 6 CS courses & linked labs)
- **Role-Scoped Collections:**
  - `GET /api/collections/:name`
  - `POST /api/collections/:name`
  - `DELETE /api/collections/:name/:id`

## 3. GitHub par push karein

```bash
git add .
git commit -m "Add local Express and MongoDB backend"
git push
```

## 4. Baad mein Vercel par deploy karna ho

- **Vercel** aapke laptop ke `localhost:27017` ko access nahi kar sakta.
- Jab aap Vercel par live karein, to free **MongoDB Atlas** cloud URI (`mongodb+srv://...`) bana kar Vercel ke **Environment Variables** mein `MONGODB_URI` set karein.
