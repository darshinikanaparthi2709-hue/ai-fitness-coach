export function estimateBMR(weightKg: number, heightCm: number, age: number): number {
  return Math.round(10 * weightKg + 6.25 * heightCm - 5 * age + 5);
}

export function estimateTDEE(bmr: number, activityLevel: string): number {
  const mult: Record<string, number> = { SEDENTARY: 1.2, LIGHT: 1.375, MODERATE: 1.55, ACTIVE: 1.725, ATHLETE: 1.9 };
  return Math.round(bmr * (mult[activityLevel] || 1.55));
}

export function estimateCalories(met: number, weightKg: number, minutes: number): number {
  return Math.round((met * 3.5 * weightKg) / 200 * minutes);
}

export function generateFitnessCoachPlan(sessions: Array<{ muscleGroup: string; sets: number; reps: number; weightKg: number }>, weightKg = 72) {
  const volumeByGroup = new Map<string, number>();
  for (const s of sessions) {
    const vol = s.sets * s.reps * Math.max(1, s.weightKg || weightKg * 0.4);
    volumeByGroup.set(s.muscleGroup, (volumeByGroup.get(s.muscleGroup) ?? 0) + vol);
  }
  const coreGroups = ['Chest', 'Back', 'Legs', 'Shoulders', 'Core'];
  const undertrained = coreGroups.filter((g) => !volumeByGroup.has(g) || (volumeByGroup.get(g) ?? 0) < 1500);
  const recs = [];
  if (undertrained.length) {
    recs.push({
      category: 'Muscle Balance',
      title: `Add Volume to ${undertrained.slice(0, 2).join(' & ')}`,
      rationale: `Recent workout logs show lower stimulus across ${undertrained.join(', ')}. Balancing push/pull/lower volume reduces overuse risk.`,
      planSteps: [
        `Schedule 2 compound exercises (3×8–10 reps) targeting ${undertrained[0]}.`,
        'Use 90–120s rest between working sets and log load accurately.',
        'Aim for +2.5% load or +1 rep per week (progressive overload).',
      ],
      engineUsed: 'engine:fitness-coach-v1',
    });
  }
  recs.push({
    category: 'Recovery & Cardio',
    title: 'Maintain 2 Weekly Zone 2 Conditioning Blocks',
    rationale: 'Aerobic base sessions improve inter-set recovery and daily energy without compromising strength adaptation.',
    planSteps: [
      'Complete two 25–30 minute steady-state sessions at 65–70% max heart rate.',
      'Hit 7.5–8.5 hours of sleep and 1.6–2.0 g/kg protein daily.',
    ],
    engineUsed: 'engine:fitness-coach-v1',
  });
  return recs;
}
