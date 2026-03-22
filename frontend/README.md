# Frontend Structure (React + Vite)

## Run
1. `cd frontend`
2. `cp .env.example .env`
3. `npm install`
4. `npm run dev`

## Feature-first folders
- `src/features/auth` -> register/login
- `src/features/movies` -> list, details, admin CRUD
- `src/features/genres` -> public/admin genre flows
- `src/features/reviews` -> review create/read + admin moderation

## Shared
- `src/lib/api/httpClient.js` -> centralized API client with JWT header
- `src/app/providers/AuthProvider.jsx` -> auth token/user state
- `src/app/routes/AppRoutes.jsx` -> route map
