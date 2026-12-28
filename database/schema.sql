# PostgreSQL Schema — PulseFit AI (Fitness Tracking & Personal Coach)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS users (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email          TEXT NOT NULL UNIQUE,
  password_hash  TEXT NOT NULL,
  full_name      TEXT NOT NULL,
  age            INTEGER CHECK (age IS NULL OR (age >= 13 AND age <= 100)),
  height_cm      NUMERIC(5,2),
  weight_kg      NUMERIC(5,2),
  activity_level TEXT NOT NULL DEFAULT 'MODERATE',
  fitness_level  TEXT NOT NULL DEFAULT 'INTERMEDIATE',
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS refresh_tokens (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  token_hash TEXT NOT NULL UNIQUE,
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS exercises (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name         TEXT NOT NULL UNIQUE,
  muscle_group TEXT NOT NULL,
  equipment    TEXT NOT NULL DEFAULT 'Bodyweight',
  difficulty   TEXT NOT NULL DEFAULT 'INTERMEDIATE',
  met_value    NUMERIC(4,1) NOT NULL DEFAULT 5.0,
  instructions TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS workouts (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title       TEXT NOT NULL,
  goal_type   TEXT NOT NULL DEFAULT 'Strength',
  exercises   JSONB NOT NULL DEFAULT '[]'::jsonb,
  est_minutes INTEGER NOT NULL DEFAULT 45,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS workout_sessions (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  workout_id       UUID REFERENCES workouts(id) ON DELETE SET NULL,
  exercise_name    TEXT NOT NULL,
  sets             INTEGER NOT NULL CHECK (sets > 0),
  reps             INTEGER NOT NULL CHECK (reps > 0),
  weight_kg        NUMERIC(6,2) NOT NULL DEFAULT 0,
  duration_minutes INTEGER NOT NULL DEFAULT 20,
  calories_burned  INTEGER NOT NULL DEFAULT 0,
  muscle_group     TEXT NOT NULL DEFAULT 'Full Body',
  performed_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  notes            TEXT
);
CREATE INDEX IF NOT EXISTS idx_pf_sessions_user ON workout_sessions(user_id, performed_at DESC);

CREATE TABLE IF NOT EXISTS fitness_goals (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title        TEXT NOT NULL,
  target_value NUMERIC(8,2) NOT NULL,
  current_value NUMERIC(8,2) NOT NULL DEFAULT 0,
  unit         TEXT NOT NULL,
  target_date  TIMESTAMPTZ,
  status       TEXT NOT NULL DEFAULT 'ACTIVE',
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS progress (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  weight_kg   NUMERIC(5,2),
  body_fat_pct NUMERIC(4,1),
  resting_hr  INTEGER,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS recommendations (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category     TEXT NOT NULL,
  title        TEXT NOT NULL,
  rationale    TEXT NOT NULL,
  plan_steps   JSONB NOT NULL DEFAULT '[]'::jsonb,
  engine_used  TEXT NOT NULL DEFAULT 'engine:fitness-coach-v1',
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
