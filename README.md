# Movie Review Platform

Monorepo structure:
- `backend`: Spring Boot API (Java 17, Spring Web, Data JPA, Validation, Security, Flyway).
- `frontend`: React + Vite app.
- `docs`: product and architecture documentation.

## Step 3 Output
This repository now contains the initial full-stack scaffold based on Step 2 design.

## Run Backend
1. Start PostgreSQL and create database `movie_review_db`.
2. Configure credentials in `backend/src/main/resources/application-local.yml`.
3. Run:
   - `cd backend`
   - `mvn spring-boot:run`

Health check:
- `GET http://localhost:8080/api/v1/health`

## Run Frontend
1. `cd frontend`
2. `npm install`
3. `npm run dev`
4. Open `http://localhost:5173`
