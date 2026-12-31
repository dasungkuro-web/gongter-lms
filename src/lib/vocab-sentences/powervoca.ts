import type { WordLesson } from './types';

export type PowerLesson = { book: number; lesson: number; words: WordLesson[] };
export const POWER_BOOKS = [3, 4, 5] as const;
export const PARTS_PER_LESSON = 4;
export const WORDS_PER_PART = 5;

export function vocabBase(studentId: string) {
  return `/student/${studentId}/practice/vocab`;
}

async function readBook(book: number): Promise<PowerLesson[] | undefined> {
  if (book === 3) return (await import('./powervoca/book3.json')).default as PowerLesson[];
  if (book === 4) return (await import('./powervoca/book4.json')).default as PowerLesson[];
  if (book === 5) return (await import('./powervoca/book5.json')).default as PowerLesson[];
  return undefined;
}

export async function powerBook(book: number) {
  return readBook(book);
}

export async function powerLesson(book: number, lesson: number) {
  return (await readBook(book))?.find(item => item.lesson === lesson);
}

export async function powerPart(book: number, lesson: number, part: number) {
  const found = await powerLesson(book, lesson);
  if (!found || part < 1 || part > PARTS_PER_LESSON) return undefined;
  return found.words.slice((part - 1) * WORDS_PER_PART, part * WORDS_PER_PART);
}

export function powerTitle(book: number, lesson: number, part?: number) {
  const base = `Power Voca ${book}권 · Lesson ${String(lesson).padStart(2, '0')}`;
  return part ? `${base} · ${part}부` : base;
}
