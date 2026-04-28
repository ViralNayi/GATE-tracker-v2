import { useMemo } from 'react';

/**
 * Weighted Priority Score (WPS)
 *
 * WPS(S) = weightage × (1 − completionRatio) × (1 / max(hoursInvested, 1))
 *
 * High WPS = high GATE weightage + low completion + low time invested
 *           → the student should focus on this subject next.
 */
export function useWeightedPriority(subjects, dailyLogs) {
  return useMemo(() => {
    // Accumulate per-subject stats from daily logs
    const stats = {};
    subjects.forEach((sub) => {
      stats[sub.id] = { hours: 0, lecturesDone: 0 };
    });

    dailyLogs.forEach((log) => {
      if (stats[log.subjectId]) {
        stats[log.subjectId].hours += log.studyHours || 0;
        stats[log.subjectId].lecturesDone += log.lecturesCompleted || 0;
      }
    });

    const totalHours =
      Object.values(stats).reduce((a, b) => a + b.hours, 0) || 1;

    return subjects
      .map((sub) => {
        const s = stats[sub.id];
        const weightage = sub.weightage || 5;
        const completionRatio =
          sub.totalLectures > 0
            ? Math.min(1, s.lecturesDone / sub.totalLectures)
            : 0;

        const wps =
          weightage * (1 - completionRatio) * (1 / Math.max(s.hours, 1));

        // Investment gap: expected vs actual time allocation
        const expectedRatio = weightage / 100;
        const actualRatio = s.hours / totalHours;
        const investmentGap = expectedRatio - actualRatio; // positive = under-invested

        return {
          ...sub,
          hoursInvested: Math.round(s.hours * 10) / 10,
          lecturesDone: s.lecturesDone,
          completionRatio: Math.round(completionRatio * 100),
          wps: Math.round(wps * 100) / 100,
          investmentGap: Math.round(investmentGap * 100),
          priority:
            wps > 5
              ? 'critical'
              : wps > 2
                ? 'high'
                : wps > 0.5
                  ? 'medium'
                  : 'low',
        };
      })
      .sort((a, b) => b.wps - a.wps);
  }, [subjects, dailyLogs]);
}
