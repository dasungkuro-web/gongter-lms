'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import PracticePath from '@/components/student/PracticePath';
import QuizRecords from '@/components/student/QuizRecords';

export default function FreePracticePage() {
  const { id } = useParams<{ id: string }>();
  return <div style={{ maxWidth: 720, margin: '0 auto', display: 'grid', gap: 16 }}>
    <section style={{ background: 'white', borderRadius: 20, padding: '18px 20px', boxShadow: '0 4px 16px #1e293b12' }}>
      <h2 style={{ margin: 0, fontSize: 19, color: '#1e293b' }}>연습 버전</h2>
      <p style={{ margin: '6px 0 10px', fontSize: 14, lineHeight: 1.6, color: '#64748b' }}>몇 번이든 편하게 풀어 보세요. 결과는 연습 기록에 남고, 별과 XP에는 들어가지 않아요.</p>
      <Link href={`/student/${id}/practice`} style={{ fontSize: 14, fontWeight: 700, color: '#4f46e5' }}>별과 XP를 모으는 퀴즈로 가기</Link>
    </section>
    <PracticePath studentId={id} practiceOnly />
    <QuizRecords studentId={id} practiceOnly />
  </div>;
}
