import Link from 'next/link';
import { notFound } from 'next/navigation';
import { shownWord } from '@/lib/vocab-sentences/logic';
import { PARTS_PER_LESSON, WORDS_PER_PART, powerLesson, powerTitle, vocabBase } from '@/lib/vocab-sentences/powervoca';

export default async function LessonPage({ params }: { params: Promise<{ id: string; book: string; lesson: string }> }) {
  const { id, book: bookParam, lesson: lessonParam } = await params;
  const book = Number(bookParam);
  const lesson = Number(lessonParam);
  const found = await powerLesson(book, lesson);
  if (!found) notFound();
  const base = vocabBase(id);
  return <main style={{ maxWidth: 480, margin: '0 auto', padding: '8px 4px 24px', color: '#3c3c3c', textAlign: 'center' }}>
    <Link href={`${base}/${book}`} style={{ color: '#7a4d00', fontWeight: 800, textDecoration: 'none' }}>← {book}권 레슨</Link>
    <h1 style={{ margin: '14px 0 6px', fontSize: 24, fontWeight: 800 }}>{powerTitle(book, lesson)}</h1>
    <p style={{ margin: '0 0 18px', color: '#5f6b76' }}>한 부에 단어 5개예요.</p>
    <div style={{ display: 'grid', gap: 12 }}>
      {Array.from({ length: PARTS_PER_LESSON }, (_, index) => index + 1).map(part => {
        const words = found.words.slice((part - 1) * WORDS_PER_PART, part * WORDS_PER_PART);
        return <Link key={part} href={`${base}/${book}/lesson/${lesson}/part/${part}`} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '17px 20px', borderRadius: 16, border: '2px solid #ffc800', background: '#fff7dc', color: '#7a4d00', textDecoration: 'none', fontSize: 17, fontWeight: 800, textAlign: 'left' }}>
          <span>{part}부 · {words.map(shownWord).join(', ')}</span><span aria-hidden>→</span>
        </Link>;
      })}
    </div>
  </main>;
}
