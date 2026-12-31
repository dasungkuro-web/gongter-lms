import { notFound } from 'next/navigation';
import VocabSentencePlayer from '@/components/student/VocabSentencePlayer';
import { PARTS_PER_LESSON, powerBook, powerPart, powerTitle, vocabBase } from '@/lib/vocab-sentences/powervoca';

export default async function PowerPartPage({ params }: { params: Promise<{ id: string; book: string; lesson: string; part: string }> }) {
  const raw = await params;
  const book = Number(raw.book);
  const lesson = Number(raw.lesson);
  const part = Number(raw.part);
  const lessons = await powerPart(book, lesson, part);
  if (!lessons?.length) notFound();
  const bookLessons = await powerBook(book);
  const lastLesson = bookLessons?.[bookLessons.length - 1]?.lesson ?? lesson;
  const base = vocabBase(raw.id);
  const nextPart = part < PARTS_PER_LESSON ? part + 1 : undefined;
  const nextLesson = !nextPart && lesson < lastLesson ? lesson + 1 : undefined;
  const nextUrl = nextPart
    ? `${base}/${book}/lesson/${lesson}/part/${nextPart}`
    : nextLesson ? `${base}/${book}/lesson/${nextLesson}` : `${base}/${book}`;
  return <VocabSentencePlayer key={`${book}-${lesson}-${part}`} lessons={lessons} title={powerTitle(book, lesson, part)}
    backUrl={`${base}/${book}/lesson/${lesson}`} nextUrl={nextUrl} />;
}
