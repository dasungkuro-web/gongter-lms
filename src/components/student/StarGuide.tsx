'use client';

import { useEffect, useRef } from 'react';
import { useStore } from '@/lib/store';
import { practiceProgress } from '@/lib/practice-bridge/game-progress';
import { koreanDateStr } from '@/lib/utils';
import { quizLevels, starGrades, STREAK_BONUS, STREAK_DAYS } from '@/lib/practice-bridge/stars';
import { getWeeklyProgress } from '@/lib/weekly-progress';
import styles from './star-guide.module.css';

const SEEN_KEY = 'gongter-star-guide-seen';

/** Explains the star rule to students; open on the first visit and one tap away afterwards. */
export default function StarGuide({ studentId }: { studentId: string }) {
  const { state } = useStore();
  const guide = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    if (!guide.current || localStorage.getItem(SEEN_KEY)) return;
    guide.current.open = true;
    localStorage.setItem(SEEN_KEY, '1');
  }, []);

  const student = state.students.find(item => item.id === studentId);
  const reward = student && getWeeklyProgress(state, student, state.currentWeek).breakdown.find(row => row.type === 'practice');
  const { streak, bonusToday, bonusCount } = practiceProgress(state.testRecords, studentId, koreanDateStr());
  const daysDone = bonusToday ? STREAK_DAYS : streak % STREAK_DAYS;
  return <section className={styles.guide}>
    {reward && <div className={styles.week}>
      <strong>이번 주 달러 별 {reward.count} / {reward.total}</strong><strong>${reward.earned} / ${reward.maximum}</strong>
      <progress aria-label="이번 주 달러 별" max={reward.total} value={Math.min(reward.count ?? 0, reward.total)} />
    </div>}
    <div className={styles.streak}>
      <strong>{bonusToday ? `🎁 ${streak}일 연속 성공! 보너스 별 ${STREAK_BONUS}개` : `🎁 ${STREAK_DAYS - daysDone}일 더 이어서 하면 보너스 별 ${STREAK_BONUS}개`}</strong>
      <span aria-label={`${STREAK_DAYS}일 중 ${daysDone}일`}>{Array.from({ length: STREAK_DAYS }, (_, index) => <i key={index} data-done={index < daysDone}>{index + 1}</i>)}</span>
      {bonusCount > 0 && <p>지금까지 보너스 <b>{bonusCount}번</b> · 별 <b>{bonusCount * STREAK_BONUS}개</b>가 쌓였어요!</p>}
    </div>
    <details ref={guide}>
      <summary>⭐ 별 모으는 방법</summary>
      <ol>
        <li><b>난이도를 골라요.</b> 어려울수록 별이 많아요.</li>
        <li><b>60점부터 통과!</b> 점수가 높을수록 별이 많아요.</li>
        <li><b>{STREAK_DAYS}일 연속으로 하면 보너스!</b> {STREAK_DAYS}일마다 별 {STREAK_BONUS}개가 계속 쌓여요.</li>
        <li><b>몇 번이든 다시 해도 돼요.</b> 모은 별은 줄지 않아요.</li>
      </ol>
      <table>
        <caption>한 게임에서 받는 별</caption>
        <thead><tr><th scope="col">내 점수</th>{quizLevels.map(level => <th key={level.id} scope="col">{level.icon}<br />{level.name}</th>)}</tr></thead>
        <tbody>{[...starGrades].reverse().map((grade, index, rows) => <tr key={grade.name}>
          <th scope="row">{grade.name}<small>{grade.min}~{rows[index + 1] ? rows[index + 1].min - 1 : 100}점</small></th>
          {quizLevels.map(level => <td key={level.id}>⭐ {grade.stars * level.times}</td>)}
        </tr>)}</tbody>
      </table>
      {reward && <p>💵 하루에 <b>가장 잘한 게임 하나</b>의 별과 <b>보너스 별</b>이 달러 별이 돼요. 달러 별을 많이 모을수록 달러를 많이 받아요!</p>}
    </details>
  </section>;
}
