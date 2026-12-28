import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../src/app';
import { estimateBMR, estimateCalories, estimateTDEE, generateFitnessCoachPlan } from '../src/coachEngine';

describe('PulseFit AI Backend', () => {
  it('health check passes', async () => {
    const r = await request(app).get('/api/v1/health');
    expect(r.status).toBe(200);
    expect(r.body.service).toBe('pulsefit-backend');
  });
  it('blocks unauthenticated session reads', async () => {
    const r = await request(app).get('/api/v1/sessions');
    expect(r.status).toBe(401);
  });
  it('calculates BMR, TDEE, calories, and muscle balance plans accurately', () => {
    const bmr = estimateBMR(72, 175, 22);
    expect(bmr).toBeGreaterThan(1500);
    expect(estimateTDEE(bmr, 'MODERATE')).toBeGreaterThan(bmr);
    expect(estimateCalories(6, 72, 30)).toBeGreaterThan(200);
    const plan = generateFitnessCoachPlan([{ muscleGroup: 'Chest', sets: 4, reps: 10, weightKg: 80 }]);
    expect(plan.some((p) => p.category === 'Muscle Balance')).toBe(true);
  });
});
