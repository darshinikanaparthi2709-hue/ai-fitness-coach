# PulseFit AI — Fitness Tracking & Personal Coach

Full-stack workout tracker, exercise library, fitness goals manager, MET calorie & Mifflin-St Jeor BMR/TDEE calculator, and AI muscle-balance coaching engine.

- **Stack**: React + Vite + TypeScript + Tailwind + Recharts | Express + TypeScript + Prisma + Zod + JWT | PostgreSQL 15+ | Vitest + Supertest
- **Database Schema**: `users`, `refresh_tokens`, `exercises`, `workouts`, `workout_sessions`, `fitness_goals`, `progress`, `recommendations` ([database/schema.sql](database/schema.sql), [database/ER_DIAGRAM.md](database/ER_DIAGRAM.md)).
- **Run Backend**: `cd backend && npm install && npx prisma generate && npx prisma db push && npm run db:seed && npm run dev` (port `5004`). Tests: `npm test`.
- **Run Frontend**: `cd frontend && npm install && npm run dev` (port `5176`). Build: `npm run build`.
- **API**: `/api/v1/health`, `/auth/register`, `/auth/login`, `/exercises`, `/sessions`, `/goals`, `/coach`, `/coach/generate`.
- **Deployment**: Vercel (`frontend/vercel.json`), Render, Supabase PostgreSQL. **MIT License**.
