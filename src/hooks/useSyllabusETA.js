import { useMemo } from 'react';

/**
 * Syllabus Completion Predictor
 *
 * Uses an Exponential Weighted Moving Average (EWMA) over the last
 * 14 days of study to compute each subject's predicted completion date.
 * Compares that date against the exam date to determine status.
 */

const LOOKBACK_DAYS = 14;
const EWMA_ALPHA = 0.3;

export function useSyllabusETA(subjects, dailyLogs, examDate) {
  return useMemo(() => {
    const now = new Date();
    const examDateObj = new Date(examDate);
    const daysUntilExam = Math.max(
      0,
      Math.ceil((examDateObj - now) / (1000 * 3600 * 24))
    );

    return subjects.map((subject) => {
      // Gather recent logs for this subject
      const recentLogs = dailyLogs.filter((log) => {
        if (log.subjectId !== subject.id || !log.date) return false;
        const daysAgo = (now - new Date(log.date)) / (1000 * 3600 * 24);
        return daysAgo <= LOOKBACK_DAYS;
      });

      // Build daily lecture counts keyed by date string
      const dailyCounts = {};
      recentLogs.forEach((log) => {
        const d = new Date(log.date).toISOString().split('T')[0];
        dailyCounts[d] =
          (dailyCounts[d] || 0) + (log.lecturesCompleted || 0);
      });

      // Calculate EWMA velocity (lectures per day)
      const sortedDays = Object.keys(dailyCounts).sort();
      let ewmaVelocity = 0;
      sortedDays.forEach((day) => {
        ewmaVelocity =
          EWMA_ALPHA * dailyCounts[day] + (1 - EWMA_ALPHA) * ewmaVelocity;
      });
      if (sortedDays.length === 0) ewmaVelocity = 0;

      // Total completed lectures (all time)
      const totalCompleted = dailyLogs
        .filter((l) => l.subjectId === subject.id)
        .reduce((acc, l) => acc + (l.lecturesCompleted || 0), 0);

      const remaining = Math.max(0, subject.totalLectures - totalCompleted);
      const completionPercentage =
        subject.totalLectures > 0
          ? Math.min(100, (totalCompleted / subject.totalLectures) * 100)
          : 0;

      // Predicted days to finish
      const predictedDays =
        ewmaVelocity > 0.01
          ? Math.ceil(remaining / ewmaVelocity)
          : Infinity;

      const predictedDate =
        predictedDays !== Infinity
          ? new Date(now.getTime() + predictedDays * 24 * 3600 * 1000)
          : null;

      // Status relative to exam
      let status = 'no-data';
      if (remaining === 0) status = 'completed';
      else if (predictedDays === Infinity) status = 'no-data';
      else if (predictedDays <= daysUntilExam * 0.8) status = 'on-track';
      else if (predictedDays <= daysUntilExam) status = 'tight';
      else status = 'at-risk';

      return {
        subjectId: subject.id,
        name: subject.name,
        totalCompleted,
        remaining,
        completionPercentage: Math.round(completionPercentage),
        velocityPerDay: Math.round(ewmaVelocity * 100) / 100,
        predictedDays,
        predictedDate,
        status,
      };
    });
  }, [subjects, dailyLogs, examDate]);
}
