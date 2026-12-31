'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import PracticePath from '@/components/student/PracticePath';
import StarGuide from '@/components/student/StarGuide';
import QuizRecords from '@/components/student/QuizRecords';

export default function FreePracticePage() {
  const { id } = useParams<{ id: string }>();
  return <div style={{ maxWidth: 720, margin: '0 auto', display: 'grid', gap: 16 }}>
    <section style={{ background: 'white', borderRadius: 20, padding: '18px 20px', boxShadow: '0 4px 16px #1e293b12' }}>
      <h2 style={{ margin: 0, fontSize: 19, color: '#1e293b' }}>연습 버전</h2>
      <p style={{ margin: '6px 0 10px', fontSize: 14, lineHeight: 1.6, color: '#64748b' }}>몇 번이든 편하게 풀어 보세요. 별은 똑같이 모이고, 학습 길의 완료 표시는 바뀌지 않아요.</p>
      <Link href={`/student/${id}/practice`} style={{ fontSize: 14, fontWeight: 700, color: '#4f46e5' }}>학습 길로 가기</Link>
    </section>
    <StarGuide studentId={id} />
    <PracticePath studentId={id} practiceOnly />
    <QuizRecords studentId={id} practiceOnly />
  </div>;
}
