import Link from 'next/link';
import PracticeMascot from '@/components/student/PracticeMascot';
import { POWER_BOOKS, powerBook, vocabBase } from '@/lib/vocab-sentences/powervoca';

export default async function VocabHomePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const base = vocabBase(id);
  const books = await Promise.all(POWER_BOOKS.map(async book => ({ book, lessons: (await powerBook(book))?.length ?? 0 })));
  return <main style={{ maxWidth: 480, margin: '0 auto', padding: '8px 4px 24px', textAlign: 'center', color: '#3c3c3c' }}>
    <div style={{ display: 'grid', justifyItems: 'center' }}><PracticeMascot size={130} mood="happy" /></div>
    <p style={{ margin: '16px 0 0', color: '#b45309', fontSize: 14, fontWeight: 800 }}>Power Voca 5000 · 3–5권</p>
    <h1 style={{ margin: '6px 0 10px', fontSize: 26, fontWeight: 800 }}>문장으로 배우는 어휘 학습</h1>
    <p style={{ margin: '0 0 24px', color: '#5f6b76', lineHeight: 1.6 }}>대화 속에서 단어를 만나고, 자연스러운 문장을 직접 만들어요.</p>
    <div style={{ display: 'grid', gap: 12 }}>
      {books.map(({ book, lessons }) => <Link key={book} href={`${base}/${book}`} style={{ display: 'flex', justifyContent: 'space-between', padding: '17px 20px', borderRadius: 16, border: '2px solid #ffc800', background: '#fff7dc', color: '#7a4d00', textDecoration: 'none', fontSize: 18, fontWeight: 800 }}>
        {book}권 · Lesson 01–{String(lessons).padStart(2, '0')}<span aria-hidden>→</span></Link>)}
    </div>
    <p style={{ marginTop: 22 }}><Link href={`/student/${id}/practice`} style={{ color: '#64748b', fontSize: 13, fontWeight: 700 }}>← 연습 퀴즈로 돌아가기</Link></p>
  </main>;
}
