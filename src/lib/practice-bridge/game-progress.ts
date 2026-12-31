import type { TestRecord } from '@/lib/types';

export const XP_PER_CORRECT = 10;
export const MAX_HEARTS = 5;
export const REFILL_HEARTS = 3;

type PracticeRecord = Pick<TestRecord, 'studentId' | 'kind' | 'subject' | 'score' | 'date' | 'submittedAt' | 'quizCorrectCount' | 'practiceOnly'>;

/** Finishing always earns a star; 80 points earns two and a perfect score three. */
export function starsForScore(score: number) {
  return score >= 100 ? 3 : score >= 80 ? 2 : 1;
}

/** Records keep the lesson only in their subject, e.g. "GK003 교재 TIME 04 연습 퀴즈". */
export function textbookLessonOf(subject: string) {
  const match = subject.match(/^(.+) 교재 TIME (\d{2}) 연습 퀴즈$/);
  return match ? { courseName: match[1], time: Number(match[2]) } : null;
}

export const lessonKey = (courseName: string, time: number) => courseName + ':' + time;

function shiftDate(date: string, days: number) {
  const value = new Date(date + 'T00:00:00Z');
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

export function practiceProgress(records: PracticeRecord[], studentId: string, today: string) {
  const own = records.filter(record => record.studentId === studentId && record.kind === 'quiz-practice' && !record.practiceOnly)
    .sort((a, b) => (b.submittedAt || b.date).localeCompare(a.submittedAt || a.date));
  const dates = new Set(own.map(record => record.date));
  const best = new Map<string, number>();
  for (const record of own) {
    const lesson = textbookLessonOf(record.subject);
    if (!lesson) continue;
    const key = lessonKey(lesson.courseName, lesson.time);
    best.set(key, Math.max(best.get(key) ?? 0, record.score ?? 0));
  }

  // A streak stays alive through today, so it only breaks after a full missed day.
  let streak = 0;
  for (let day = dates.has(today) ? today : shiftDate(today, -1); dates.has(day); day = shiftDate(day, -1)) streak++;

  const monday = shiftDate(today, -((new Date(today + 'T00:00:00Z').getUTCDay() + 6) % 7));
  const week = [...'월화수목금토일'].map((label, index) => {
    const date = shiftDate(monday, index);
    return { label, date, done: dates.has(date), today: date === today };
  });
  return {
    xp: own.reduce((sum, record) => sum + (record.quizCorrectCount ?? 0) * XP_PER_CORRECT, 0),
    streak, week, best,
    latest: own.map(record => textbookLessonOf(record.subject)).find(Boolean) ?? null,
  };
}
