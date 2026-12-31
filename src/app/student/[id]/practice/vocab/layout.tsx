import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { ADMIN_SESSION_COOKIE, STUDENT_SESSION_COOKIE, verifyTicket } from '@/lib/practice-bridge/auth';

export const metadata: Metadata = {
  title: '문장으로 배우는 어휘 학습',
  robots: { index: false },
};

export default async function VocabLayout({ children, params }: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const jar = await cookies();
  const student = verifyTicket(jar.get(STUDENT_SESSION_COOKIE)?.value, 'student-session');
  const admin = verifyTicket(jar.get(ADMIN_SESSION_COOKIE)?.value, 'admin-session');
  if (!admin && (!student || student.studentId !== id)) redirect('/student');
  return children;
}
