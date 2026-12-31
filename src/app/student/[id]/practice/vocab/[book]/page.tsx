import Link from 'next/link';
import { notFound } from 'next/navigation';
import { powerBook, vocabBase } from '@/lib/vocab-sentences/powervoca';

export default async function BookPage({ params }: { params: Promise<{ id: string; book: string }> }) {
  const { id, book: bookParam } = await params;
  const book = Number(bookParam);
  const lessons = await powerBook(book);
  if (!lessons) notFound();
  const base = vocabBase(id);
  return <main style={{ maxWidth: 520, margin: '0 auto', padding: '8px 4px 24px', color: '#3c3c3c' }}>
    <Link href={base} style={{ color: '#7a4d00', fontWeight: 800, textDecoration: 'none' }}>← 권 고르기</Link>
    <h1 style={{ margin: '14px 0 6px', fontSize: 26, fontWeight: 800 }}>Power Voca {book}권</h1>
    <p style={{ margin: '0 0 18px', color: '#5f6b76' }}>레슨을 고르면 5단어씩 4부로 나누어 연습해요.</p>
    <div style={{ display: 'grid', gap: 10 }}>
      {lessons.map(item => <Link key={item.lesson} href={`${base}/${book}/lesson/${item.lesson}`} style={{ display: 'block', padding: '14px 16px', borderRadius: 16, border: '2px solid #ffc800', background: '#fff7dc', color: '#7a4d00', textDecoration: 'none' }}>
        <strong style={{ fontSize: 17 }}>Lesson {String(item.lesson).padStart(2, '0')}</strong>
        <span style={{ display: 'block', marginTop: 4, fontSize: 13, lineHeight: 1.45 }}>{item.words.map(word => word.word).join(', ')}</span>
      </Link>)}
    </div>
  </main>;
}
