'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useStore } from '@/lib/store';
import PracticePath from '@/components/student/PracticePath';
import StarGuide from '@/components/student/StarGuide';
import QuizRecords from '@/components/student/QuizRecords';

export default function StudentPracticePage() {
  const { id } = useParams<{ id: string }>();
  const { state } = useStore();
  const student = state.students.find(item => item.id === id);
  const [status, setStatus] = useState<{ ready: boolean; courseId?: string; time?: number; count?: number; assignedCount?: number; reason?: string; fallback?: boolean } | null>(null);
  useEffect(() => { fetch('/api/practice-status', { cache: 'no-store' }).then(response => response.ok ? response.json() : null).then(setStatus).catch(() => setStatus(null)); }, []);
  if (!student) return <p>학생을 찾을 수 없어요.</p>;
  return <div style={{ maxWidth: 720, margin: '0 auto', display: 'grid', gap: 16 }}>
    <StarGuide studentId={id} />
    <Link href={`/student/${id}/practice/free`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '16px 20px', borderRadius: 20, border: '2px solid #1cb0f6', background: 'white', color: '#0b6e9e', textDecoration: 'none' }}>
      <span><strong style={{ fontSize: 17 }}>연습 버전</strong><span style={{ display: 'block', marginTop: 3, fontSize: 13, color: '#64748b' }}>완료 표시 걱정 없이 편하게 연습하고 별도 모아요</span></span><strong aria-hidden>→</strong>
    </Link>
    <Link href={`/student/${id}/practice/vocab`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '16px 20px', borderRadius: 20, border: '2px solid #ffc800', background: '#fff7dc', color: '#7a4d00', textDecoration: 'none' }}>
      <span><strong style={{ fontSize: 17 }}>파워보카 어휘 학습 (3~5권)</strong><span style={{ display: 'block', marginTop: 3, fontSize: 13, color: '#7a4d00' }}>대화 속에서 단어를 만나고 문장을 만들어요</span></span><strong aria-hidden>→</strong>
    </Link>
    <PracticePath studentId={id} />
    {status?.assignedCount ? <section style={{ background: 'white', borderRadius: 20, padding: 22, boxShadow: '0 4px 16px #1e293b12' }}>
      <div style={{ fontSize: 12, fontWeight: 800, color: '#6366f1' }}>선생님 지정 · 컴퓨터 진도 TIME</div>
      <h2 style={{ margin: '8px 0', fontSize: 18, color: '#1e293b' }}>별도 지정 문제</h2>
      <p style={{ margin: '0 0 18px', color: '#64748b', fontSize: 14 }}>선생님이 지정한 문제 {status.assignedCount}개가 포함된 기존 컴퓨터 진도 퀴즈입니다. 위의 교재 퀴즈와 문제 구성이 다릅니다.</p>
      {status.ready && <Link href={`/student/${id}/practice/start`} style={{ display: 'block', textAlign: 'center', padding: '14px 18px', borderRadius: 12, background: '#4f46e5', color: 'white', textDecoration: 'none', fontSize: 15, fontWeight: 800 }}>선생님 지정 퀴즈 시작하기 →</Link>}
    </section> : null}
    <QuizRecords studentId={id} />
  </div>;
}
