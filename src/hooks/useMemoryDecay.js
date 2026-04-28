import { useMemo } from 'react';

/**
 * Memory Decay — Ebbinghaus Forgetting Curve
 *
 *   R(t) = e^(−t / S)
 *
 *   R  = retention (0–1)
 *   t  = days since last review
 *   S  = stability factor, grows with each successful review
 *
 * The hook returns an array of topic objects sorted by retention
 * (most-decayed first), so the UI can surface the most urgent
 * revision targets.
 */

const BASE_STABILITY = 2; // days until ~37% retention with 0 reviews
const GROWTH_FACTOR = 1.5; // each completed review multiplies stability

export function useMemoryDecay(dailyLogs, revisionsDone) {
  return useMemo(() => {
    const now = new Date();

    return dailyLogs
      .filter((log) => log.topicsStudied?.trim() && log.date)
      .map((log) => {
        const logDate = new Date(log.date);

        // Count completed reviews for this log.
        // revisionsDone may contain plain strings (legacy) or objects (new).
        const reviews = revisionsDone.filter((r) => {
          if (typeof r === 'object' && r !== null) {
            return r.key?.startsWith(log.id);
          }
          // Legacy flat string format
          return typeof r === 'string' && r.startsWith(log.id);
        });

        const reviewCount = reviews.length;

        // Determine the last review timestamp
        const lastReviewDate = reviews.reduce((latest, r) => {
          if (typeof r === 'object' && r.completedAt) {
            const d = new Date(r.completedAt);
            return d > latest ? d : latest;
          }
          return latest;
        }, logDate);

        // Time since last interaction (days)
        const daysSinceReview =
          (now - lastReviewDate) / (1000 * 3600 * 24);

        // Stability grows with each review
        const stability =
          BASE_STABILITY * Math.pow(GROWTH_FACTOR, reviewCount);

        // Retention: 0 → 1
        const retention = Math.exp(-daysSinceReview / stability);

        return {
          logId: log.id,
          topic: log.topicsStudied,
          subjectId: log.subjectId,
          retention: Math.round(retention * 100),
          daysSinceReview: Math.round(daysSinceReview),
          reviewCount,
          stability: Math.round(stability * 10) / 10,
          urgency:
            retention < 0.3
              ? 'critical'
              : retention < 0.6
                ? 'warning'
                : 'healthy',
        };
      })
      .sort((a, b) => a.retention - b.retention); // most decayed first
  }, [dailyLogs, revisionsDone]);
}
