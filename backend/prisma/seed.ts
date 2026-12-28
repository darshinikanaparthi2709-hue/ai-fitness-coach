import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
  const list = [
    ['Barbell Back Squat', 'Legs', 'Barbell', 'INTERMEDIATE', 6.5, 'Keep chest tall, brace core, descend below parallel.'],
    ['Push-Up', 'Chest', 'Bodyweight', 'BEGINNER', 5.0, 'Maintain rigid plank line from head to heels.'],
    ['Pull-Up', 'Back', 'Pull-Up Bar', 'INTERMEDIATE', 6.0, 'Drive elbows down toward ribs until chin clears bar.'],
    ['Overhead Press', 'Shoulders', 'Barbell', 'INTERMEDIATE', 5.5, 'Press vertically without excessive lumbar arch.'],
    ['Plank Hold', 'Core', 'Bodyweight', 'BEGINNER', 3.5, 'Brace abs and glutes for full duration.'],
    ['Deadlift', 'Back', 'Barbell', 'ADVANCED', 7.0, 'Hinge hips, keep bar close to shins, drive through heels.'],
  ] as const;
  for (const [name, muscleGroup, equipment, difficulty, metValue, instructions] of list) {
    await prisma.exercise.upsert({ where: { name }, update: {}, create: { name, muscleGroup, equipment, difficulty, metValue, instructions } });
  }
  console.log('PulseFit exercises seeded.');
}
main().finally(() => prisma.$disconnect());
