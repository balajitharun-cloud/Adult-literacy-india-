# Adult Literacy India

A full-stack learning platform for adult literacy: reading & writing, everyday mathematics, and digital skills — built for adult beginners to learn at their own pace.

## Stack

- **Backend:** Java 17, Spring Boot 3, Spring Security (JWT auth), Spring Data JPA, H2 database (in-memory, auto-seeded)
- **Frontend:** React 18, TypeScript, Vite, React Router, hand-crafted CSS design system

## Features

- **Auth:** register / login with JWT, role-based access (LEARNER, ADMIN)
- **Course catalog:** browse, search and filter courses by category
- **Course content:** modules → lessons, locked until you enroll
- **Learning:** lesson player with mark-as-complete, previous/next navigation
- **Quizzes:** auto-graded multiple-choice quizzes per lesson, 60% pass mark, best score saved, passing auto-completes the lesson
- **Dashboard & progress:** enrolled courses, completion rings, lessons completed, average quiz score
- **Admin course builder:** create courses with modules, lessons and quizzes from the UI
- **Seed data:** 3 starter courses with lessons and quizzes, plus demo accounts

## Quick start

### 1. Backend (Spring Boot)

```bash
cd backend
./mvnw spring-boot:run        # or: mvn spring-boot:run
```

API runs at http://localhost:8080/api. H2 console: http://localhost:8080/h2-console (JDBC URL `jdbc:h2:mem:literacy`, user `sa`, no password).

### 2. Frontend (React + TypeScript)

```bash
cd frontend
npm install
npm run dev
```

App runs at http://localhost:5173 with `/api` proxied to the backend.

## Troubleshooting

- **"Cannot reach the server" / "Failed to fetch":** the backend is not running. Start it with `cd backend && mvn spring-boot:run` and wait for `Started LiteracyIndiaApplication`.
- **"Not valid JSON" errors:** the frontend handled `/api` requests itself instead of proxying them to the backend. Use `npm run dev` or `npm run preview` — both proxy `/api` to port 8080 — with the backend running.
- Open the app at http://localhost:5173 (frontend), not on port 8080.

### Demo accounts (seeded on first start)

| Role   | Email                  | Password    |
| ------ | ---------------------- | ----------- |
| Learner | learner@demo.in       | Learner@123 |
| Admin   | admin@literacyindia.org | Admin@123 |

## Configuration

Backend settings live in `backend/src/main/resources/application.yml`:

- `app.jwt.secret` — Base64 JWT signing key. Set the `JWT_SECRET` environment variable in production.
- `spring.datasource` — defaults to in-memory H2. To use PostgreSQL, add the PostgreSQL driver dependency and change the datasource URL/credentials.

## API overview

| Method | Endpoint                        | Access        | Purpose                    |
| ------ | ------------------------------- | ------------- | -------------------------- |
| POST   | /api/auth/register              | Public        | Create account             |
| POST   | /api/auth/login                 | Public        | Log in                     |
| GET    | /api/auth/me                    | Authenticated | Current user               |
| GET    | /api/courses                    | Public        | List published courses     |
| GET    | /api/courses/{slug}             | Public        | Course detail              |
| POST   | /api/courses/{slug}/enroll      | Authenticated | Enroll in course           |
| GET    | /api/me/enrollments             | Authenticated | My enrollments             |
| GET    | /api/me/progress                | Authenticated | Progress statistics        |
| GET    | /api/lessons/{id}               | Enrolled      | Lesson content             |
| POST   | /api/lessons/{id}/complete      | Enrolled      | Mark lesson complete       |
| GET    | /api/lessons/{id}/quiz          | Enrolled      | Get quiz (no answers)      |
| POST   | /api/lessons/{id}/quiz/submit   | Enrolled      | Submit answers, get score  |
| GET    | /api/admin/courses              | Admin         | List all courses           |
| POST   | /api/admin/courses              | Admin         | Create course              |

## Project structure

```
├── backend/          Spring Boot application (Maven)
│   └── src/main/java/com/literacy/india/
│       ├── config/       Security-adjacent config + data seeder
│       ├── controller/   REST endpoints
│       ├── dto/          Request/response records
│       ├── model/        JPA entities
│       ├── repository/   Spring Data repositories
│       ├── security/     JWT service, filter, security config
│       └── service/      Business logic
└── frontend/         React + TypeScript app (Vite)
    └── src/
        ├── components/ Reusable UI (navbar, cards, progress ring)
        ├── lib/        API client, auth context, types
        └── pages/      Landing, auth, catalog, learn, quiz, admin…
```

## Deploy with Render and Vercel

The repository includes a Docker-based Render Blueprint in `render.yaml`.

1. In Render, create a web service from this repository using the Blueprint, or create a Docker web service with:
   - Dockerfile path: `backend/Dockerfile`
   - Docker context: `.`
2. When prompted for `CORS_ALLOWED_ORIGINS`, enter your Vercel frontend URL, for example `https://your-app.vercel.app`. `JWT_SECRET` is generated automatically.
3. Render provides the backend URL, for example `https://your-api.onrender.com`.
4. In Vercel, add a `vercel.json` file with a rewrite from `/api/*` to that backend URL:

```json
{
  "rewrites": [
    {
      "source": "/api/:path*",
      "destination": "https://your-api.onrender.com/api/:path*"
    }
  ]
}
```

The Node/Yarn Render configuration is not suitable for the Spring Boot backend; use the Docker configuration instead.

## Production checklist

- Set a strong `JWT_SECRET` and change all seeded account passwords
- Disable the H2 console and switch to a persistent database (PostgreSQL recommended)
- Add HTTPS and configure CORS origins in `SecurityConfig`
