import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { estimateBMR, estimateCalories, estimateTDEE, generateFitnessCoachPlan } from './coachEngine';

dotenv.config();
const PORT = Number(process.env.PORT || 5004);
const SECRET = process.env.JWT_ACCESS_SECRET || 'dev-pulsefit-secret';
const prisma = new PrismaClient();
export const app = express();
app.use(helmet());
app.use(cors({ origin: (process.env.CORS_ORIGIN || 'http://localhost:5176').split(','), credentials: true }));
app.use(express.json());

const auth = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const h = req.headers.authorization;
  if (!h?.startsWith('Bearer ')) { res.status(401).json({ success: false, message: 'Unauthorized' }); return; }
  try { (req as any).user = jwt.verify(h.slice(7), SECRET); next(); }
  catch { res.status(401).json({ success: false, message: 'Invalid token' }); }
};

app.get('/api/v1/health', async (_req, res) => {
  let db = 'disconnected';
  try { await prisma.$queryRaw`SELECT 1`; db = 'connected'; } catch {}
  res.json({ success: true, service: 'pulsefit-backend', status: 'ok', database: db, coachEngine: 'fitness-coach-v1' });
});

app.post('/api/v1/auth/register', async (req, res) => {
  const d = z.object({ email: z.string().email(), password: z.string().min(8), fullName: z.string().min(2) }).parse(req.body);
  const exists = await prisma.user.findUnique({ where: { email: d.email } });
  if (exists) { res.status(409).json({ success: false, message: 'Email exists' }); return; }
  const user = await prisma.user.create({ data: { email: d.email, passwordHash: await bcrypt.hash(d.password, 10), fullName: d.fullName } });
  res.status(201).json({ success: true, data: { token: jwt.sign({ sub: user.id, email: user.email }, SECRET, { expiresIn: '24h' }), user: { id: user.id, email: user.email, fullName: user.fullName } } });
});

app.post('/api/v1/auth/login', async (req, res) => {
  const d = z.object({ email: z.string().email(), password: z.string().min(1) }).parse(req.body);
  const user = await prisma.user.findUnique({ where: { email: d.email } });
  if (!user || !(await bcrypt.compare(d.password, user.passwordHash))) { res.status(401).json({ success: false, message: 'Invalid credentials' }); return; }
  res.json({ success: true, data: { token: jwt.sign({ sub: user.id, email: user.email }, SECRET, { expiresIn: '24h' }), user: { id: user.id, email: user.email, fullName: user.fullName, weightKg: user.weightKg, heightCm: user.heightCm, age: user.age } } });
});

app.get('/api/v1/exercises', async (_req, res) => {
  res.json({ success: true, data: await prisma.exercise.findMany({ orderBy: { muscleGroup: 'asc' } }) });
});

app.get('/api/v1/sessions', auth, async (req, res) => {
  const items = await prisma.workoutSession.findMany({ where: { userId: (req as any).user.sub }, orderBy: { performedAt: 'desc' }, take: 50 });
  res.json({ success: true, data: items });
});

app.post('/api/v1/sessions', auth, async (req, res) => {
  const d = z.object({ exerciseName: z.string().min(2), sets: z.number().int().min(1), reps: z.number().int().min(1), weightKg: z.number().min(0).default(0), durationMinutes: z.number().int().min(1).default(20), muscleGroup: z.string().default('Full Body'), notes: z.string().optional() }).parse(req.body);
  const cal = estimateCalories(6.0, 72, d.durationMinutes);
  const created = await prisma.workoutSession.create({ data: { userId: (req as any).user.sub, ...d, caloriesBurned: cal } });
  res.status(201).json({ success: true, data: created });
});

app.delete('/api/v1/sessions/:id', auth, async (req, res) => {
  await prisma.workoutSession.deleteMany({ where: { id: String(req.params.id), userId: (req as any).user.sub } });
  res.json({ success: true });
});

app.get('/api/v1/goals', auth, async (req, res) => {
  res.json({ success: true, data: await prisma.fitnessGoal.findMany({ where: { userId: (req as any).user.sub }, orderBy: { createdAt: 'desc' } }) });
});

app.post('/api/v1/goals', auth, async (req, res) => {
  const d = z.object({ title: z.string().min(2), targetValue: z.number().positive(), currentValue: z.number().min(0).default(0), unit: z.string().min(1) }).parse(req.body);
  res.status(201).json({ success: true, data: await prisma.fitnessGoal.create({ data: { userId: (req as any).user.sub, ...d } }) });
});

app.post('/api/v1/coach/generate', auth, async (req, res) => {
  const userId = (req as any).user.sub as string;
  const sessions = await prisma.workoutSession.findMany({ where: { userId }, orderBy: { performedAt: 'desc' }, take: 30 });
  const plan = generateFitnessCoachPlan(sessions.map((s) => ({ muscleGroup: s.muscleGroup, sets: s.sets, reps: s.reps, weightKg: Number(s.weightKg) })));
  const saved = await prisma.$transaction(plan.map((p) => prisma.recommendation.create({ data: { userId, ...p } })));
  const bmr = estimateBMR(72, 175, 22);
  res.status(201).json({ success: true, data: { recommendations: saved, bmr, tdee: estimateTDEE(bmr, 'MODERATE') } });
});

app.get('/api/v1/coach', auth, async (req, res) => {
  res.json({ success: true, data: await prisma.recommendation.findMany({ where: { userId: (req as any).user.sub }, orderBy: { createdAt: 'desc' } }) });
});

if (process.env.NODE_ENV !== 'test') app.listen(PORT, () => console.log(`PulseFit API on :${PORT}`));
