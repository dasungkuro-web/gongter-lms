import type { TestRecord } from '@/lib/types';

export type QuizLevel = NonNullable<TestRecord['quizLevel']>;

/** One rule for students and dollars: stars for the score, times the level. */
export const quizLevels: { id: QuizLevel; name: string; icon: string; times: number }[] = [
  { id: 'easy', name: '쉬움', icon: '🌱', times: 1 },
  { id: 'normal', name: '보통', icon: '🌳', times: 2 },
  { id: 'hard', name: '어려움', icon: '🔥', times: 3 },
];
export const starGrades = [
  { min: 90, name: '상', stars: 3 },
  { min: 80, name: '중', stars: 2 },
  { min: 60, name: '하', stars: 1 },
];
export const PASS_SCORE = 60;
/** Stars a class day for the full weekly amount, unless the condition says otherwise. */
export const DEFAULT_DAILY_STARS = 6;

type ScoredRecord = Pick<TestRecord, 'score' | 'quizLevel'>;

export const quizLevelOf = (value: unknown) => quizLevels.find(level => level.id === value);
/** Quizzes played before levels existed mixed all difficulties, so they count as normal. */
export const levelOf = (record: Pick<TestRecord, 'quizLevel'>) => quizLevelOf(record.quizLevel) ?? quizLevels[1];
export const gradeOf = (score: number | null | undefined) => starGrades.find(grade => (score ?? 0) >= grade.min);
export const starsOf = (record: ScoredRecord) => (gradeOf(record.score)?.stars ?? 0) * levelOf(record).times;

export function starSummary(record: ScoredRecord) {
  const level = levelOf(record);
  const grade = gradeOf(record.score);
  return `${level.icon} ${level.name} · ${grade ? `${grade.name} · 별 ${starsOf(record)}개` : '아직 통과 전'}`;
}

export const STREAK_DAYS = 4;
export const STREAK_BONUS = 6;

/** Every 4th day in a row (4, 8, 12, ...) with a finished game earns the bonus, passed or not. */
export function streakBonusDates(dates: Iterable<string>) {
  let run = 0;
  let previous = 0;
  return [...new Set(dates)].sort().filter(date => {
    const day = Date.parse(date) / 86_400_000;
    run = day - previous === 1 ? run + 1 : 1;
    previous = day;
    return run % STREAK_DAYS === 0;
  });
}

/** Streak bonuses plus the best game of each day, so repeating an easy lesson all day cannot outrun a harder one. */
export function weeklyStars(records: TestRecord[], studentId: string, inRange: (date: string) => boolean) {
  const best = new Map<string, number>();
  const own = records.filter(record => record.studentId === studentId && record.kind === 'quiz-practice' && record.status === 'confirmed');
  for (const record of own) {
    if (!inRange(record.date)) continue;
    best.set(record.date, Math.max(best.get(record.date) ?? 0, starsOf(record)));
  }
  // The streak looks at all days, so it carries over from one week to the next.
  const bonuses = streakBonusDates(own.map(record => record.date)).filter(inRange).length;
  return [...best.values()].reduce((sum, stars) => sum + stars, bonuses * STREAK_BONUS);
}
