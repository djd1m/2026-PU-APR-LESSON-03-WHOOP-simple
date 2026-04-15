import { prisma } from "../db.js";

type CheckInInput = {
  sleepHrs: number;
  sleepQual: number;
  stress: number;
  exerciseMin: number;
  mood: number;
};

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

export function sleepScore(c: CheckInInput): number {
  const hoursComponent = (() => {
    if (c.sleepHrs >= 7 && c.sleepHrs <= 9) return 100;
    if (c.sleepHrs >= 6 && c.sleepHrs < 7) return 75;
    if (c.sleepHrs > 9 && c.sleepHrs <= 10) return 85;
    if (c.sleepHrs >= 5 && c.sleepHrs < 6) return 55;
    if (c.sleepHrs >= 4 && c.sleepHrs < 5) return 35;
    return Math.max(10, c.sleepHrs * 6);
  })();
  const qualityComponent = c.sleepQual * 20;
  return clamp(Math.round(hoursComponent * 0.55 + qualityComponent * 0.45), 0, 100);
}

export function strainScore(c: CheckInInput, yesterdayStrain: number | null): number {
  const exercisePart = Math.log1p(c.exerciseMin) * 2.8;
  const stressPart = c.stress * 1.3;
  const moodPart = (6 - c.mood) * 0.6;
  const persistence = (yesterdayStrain ?? 8) * 0.18;
  const raw = exercisePart + stressPart + moodPart + persistence;
  return Math.round(clamp(raw, 0, 21) * 10) / 10;
}

export function recoveryScore(
  c: CheckInInput,
  sleep: number,
  yesterdayStrain: number | null
): number {
  const sleepDelta = sleep - 60;
  const strainPenalty = (yesterdayStrain ?? 10) * 2.6;
  const stressPenalty = c.stress * 5;
  const moodBonus = (c.mood - 3) * 4;
  const raw = 60 + sleepDelta * 0.6 - strainPenalty + moodBonus - stressPenalty;
  return clamp(Math.round(raw), 0, 100);
}

export async function recomputeForUserDate(userId: string, date: Date) {
  const checkin = await prisma.checkIn.findUnique({
    where: { userId_date: { userId, date } },
  });
  if (!checkin) return null;

  const yesterday = new Date(date);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  const prev = await prisma.score.findUnique({
    where: { userId_date: { userId, date: yesterday } },
  });

  const sleep = sleepScore(checkin);
  const strain = strainScore(checkin, prev?.strain ?? null);
  const recovery = recoveryScore(checkin, sleep, prev?.strain ?? null);

  return prisma.score.upsert({
    where: { userId_date: { userId, date } },
    update: { sleep, strain, recovery },
    create: { userId, date, sleep, strain, recovery },
  });
}
