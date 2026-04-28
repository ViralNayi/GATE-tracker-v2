import { useMemo } from 'react';

/**
 * Cross-Feature Weakness Radar
 *
 * Aggregates three independent weakness signals into a single composite
 * score per subject:
 *
 *   WeaknessScore(S) = w₁·ErrorDensity + w₂·ProgressDeficit + w₃·MockFailureRate
 *
 * Each sub-score is normalised to [0, 1].
 * Weights: w₁ = 0.35, w₂ = 0.35, w₃ = 0.30
 *
 * Returns subjects ordered by composite weakness (highest first).
 */

export function useWeaknessRadar(subjects, errorLogs, dailyLogs, mockTests) {
  return useMemo(() => {
    // ── Max values for normalisation ────────────────────────────
    const maxErrors = Math.max(
      1,
      ...subjects.map(
        (s) =>
          errorLogs.filter((e) => e.subjectId === s.id && !e.fixed).length
      )
    );
    const maxMockFails = Math.max(
      1,
      ...subjects.map(
        (s) => mockTests.filter((m) => m.weakSubjectId === s.id).length
      )
    );

    return subjects
      .map((sub) => {
        // 1. Error Density (unresolved only)
        const unresolvedErrors = errorLogs.filter(
          (e) => e.subjectId === sub.id && !e.fixed
        ).length;
        const errorDensity = unresolvedErrors / maxErrors;

        // 2. Progress Deficit
        const completedLectures = dailyLogs
          .filter((l) => l.subjectId === sub.id)
          .reduce((acc, l) => acc + (l.lecturesCompleted || 0), 0);
        const progressRatio =
          sub.totalLectures > 0
            ? Math.min(1, completedLectures / sub.totalLectures)
            : 0;
        const progressDeficit = 1 - progressRatio;

        // 3. Mock Failure Rate
        const mockFailures = mockTests.filter(
          (m) => m.weakSubjectId === sub.id
        ).length;
        const mockFailureRate = mockFailures / maxMockFails;

        // Composite (weighted)
        const composite =
          0.35 * errorDensity +
          0.35 * progressDeficit +
          0.3 * mockFailureRate;

        return {
          subject: sub.name,
          subjectId: sub.id,
          errorDensity: Math.round(errorDensity * 100),
          progressDeficit: Math.round(progressDeficit * 100),
          mockFailureRate: Math.round(mockFailureRate * 100),
          composite: Math.round(composite * 100),
          fullMark: 100,
        };
      })
      .sort((a, b) => b.composite - a.composite);
  }, [subjects, errorLogs, dailyLogs, mockTests]);
}
