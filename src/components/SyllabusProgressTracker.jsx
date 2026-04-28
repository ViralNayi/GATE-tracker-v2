import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Map, Grid3X3, Lock, BookOpen, PenTool, RotateCcw, Zap, ChevronRight } from 'lucide-react';

/* ─────────────────────────────────────────────────────────────────────
   SUBJECT METADATA — colors & icons for each GATE CSE subject
   ───────────────────────────────────────────────────────────────────── */
const SUBJECT_META = {
  maths:  { short: 'Math',   hue: 220, icon: '∑' },
  c:      { short: 'C',      hue: 150, icon: '{ }' },
  ds:     { short: 'DSA',    hue: 270, icon: '⟨⟩' },
  algo:   { short: 'Algo',   hue: 35,  icon: 'λ' },
  os:     { short: 'OS',     hue: 0,   icon: '⚙' },
  dbms:   { short: 'DBMS',   hue: 190, icon: '⊞' },
  cn:     { short: 'CN',     hue: 330, icon: '⊕' },
  toc:    { short: 'TOC',    hue: 260, icon: '∞' },
  cd:     { short: 'CD',     hue: 170, icon: '↻' },
  apti:   { short: 'Apti',   hue: 45,  icon: '◈' },
};

const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const STUDY_TYPES = [
  { key: 'lectures', label: 'Lectures', color: '#3b82f6' },
  { key: 'pyqs',     label: 'PYQs',     color: '#10b981' },
  { key: 'revision', label: 'Revision',  color: '#f59e0b' },
];

/* ─────────────────────────────────────────────────────────────────────
   MAIN COMPONENT
   ───────────────────────────────────────────────────────────────────── */
export default function SyllabusProgressTracker() {
  const [activeView, setActiveView] = useState('macro');

  return (
    <div className="glass-card p-6 lg:p-8 col-span-12 overflow-hidden">
      {/* Header + View Toggle */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h3 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <Zap className="w-5 h-5 text-blue-500" />
            Syllabus Progress Tracker
          </h3>
          <p className="text-gray-500 text-xs mt-1 font-medium">
            {activeView === 'macro' ? 'Subject mastery overview — unlock subjects by studying' : 'Weekly study pattern breakdown by subject & type'}
          </p>
        </div>
        <div className="flex bg-gray-100 rounded-xl p-1 gap-1">
          <ToggleButton
            active={activeView === 'macro'}
            onClick={() => setActiveView('macro')}
            icon={Map}
            label="Skill Tree"
          />
          <ToggleButton
            active={activeView === 'micro'}
            onClick={() => setActiveView('micro')}
            icon={Grid3X3}
            label="Punch Card"
          />
        </div>
      </div>

      {/* Views */}
      <AnimatePresence mode="wait">
        {activeView === 'macro' ? (
          <motion.div key="macro" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.25 }}>
            <MacroView />
          </motion.div>
        ) : (
          <motion.div key="micro" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }}>
            <MicroView />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────
   TOGGLE BUTTON
   ───────────────────────────────────────────────────────────────────── */
function ToggleButton({ active, onClick, icon: Icon, label }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all duration-200 ${
        active
          ? 'bg-white text-gray-900 shadow-sm'
          : 'text-gray-500 hover:text-gray-700'
      }`}
    >
      <Icon className="w-3.5 h-3.5" />
      {label}
    </button>
  );
}

/* ═════════════════════════════════════════════════════════════════════
   MACRO VIEW — Syllabus Skill Tree
   ═════════════════════════════════════════════════════════════════════ */
function MacroView() {
  const { subjects, dailyLogs, calculateSubjectProgress } = useApp();
  const progressMap = calculateSubjectProgress();

  // Calculate total hours per subject
  const hoursMap = useMemo(() => {
    const map = {};
    dailyLogs.forEach(log => {
      if (!log.subjectId) return;
      map[log.subjectId] = (map[log.subjectId] || 0) + (log.studyHours || 0);
    });
    return map;
  }, [dailyLogs]);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
      {subjects.map((subject, idx) => {
        const stats = progressMap[subject.id] || { completionPercentage: 0, completedLectures: 0, totalLectures: subject.totalLectures };
        const hours = hoursMap[subject.id] || 0;
        const pct = Math.round(stats.completionPercentage);
        const isLocked = hours === 0;
        const meta = SUBJECT_META[subject.id] || { short: subject.name.slice(0, 4), hue: 200, icon: '•' };

        return (
          <motion.div
            key={subject.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.04, duration: 0.3 }}
            className={`relative flex flex-col items-center p-5 rounded-2xl border text-center transition-all duration-500 group ${
              isLocked
                ? 'bg-gray-50/60 border-gray-200/50 opacity-60 grayscale-[0.6]'
                : 'bg-white/60 border-white/70 hover:shadow-lg hover:-translate-y-1'
            }`}
            style={!isLocked ? {
              boxShadow: `0 4px 20px hsla(${meta.hue}, 70%, 50%, 0.08), 0 0 0 1px hsla(${meta.hue}, 70%, 50%, 0.06)`,
            } : undefined}
          >
            {/* Ring */}
            <div className="relative w-20 h-20 mb-3">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 80 80">
                {/* Track */}
                <circle cx="40" cy="40" r="34" fill="none"
                  stroke={isLocked ? '#e5e7eb' : `hsla(${meta.hue}, 60%, 90%, 1)`}
                  strokeWidth="6"
                />
                {/* Progress arc */}
                {!isLocked && (
                  <motion.circle cx="40" cy="40" r="34" fill="none"
                    stroke={`hsl(${meta.hue}, 70%, 55%)`}
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 34}
                    initial={{ strokeDashoffset: 2 * Math.PI * 34 }}
                    animate={{ strokeDashoffset: 2 * Math.PI * 34 * (1 - pct / 100) }}
                    transition={{ duration: 1.2, ease: 'easeOut', delay: idx * 0.06 }}
                    style={{
                      filter: pct > 0 ? `drop-shadow(0 0 4px hsla(${meta.hue}, 70%, 55%, 0.4))` : 'none',
                    }}
                  />
                )}
              </svg>
              {/* Center Icon */}
              <div className="absolute inset-0 flex items-center justify-center">
                {isLocked ? (
                  <Lock className="w-5 h-5 text-gray-300" />
                ) : (
                  <span
                    className="text-lg font-bold select-none"
                    style={{ color: `hsl(${meta.hue}, 60%, 45%)` }}
                  >
                    {pct}%
                  </span>
                )}
              </div>
            </div>

            {/* Label */}
            <p className={`text-xs font-bold tracking-wide ${isLocked ? 'text-gray-400' : 'text-gray-800'}`}>
              {meta.short}
            </p>
            <p className={`text-[10px] mt-0.5 ${isLocked ? 'text-gray-300' : 'text-gray-500'} font-medium`}>
              {isLocked ? 'Locked' : `${hours}h studied`}
            </p>

            {/* Glow dot for active subjects */}
            {!isLocked && pct > 0 && (
              <div
                className="absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-white"
                style={{ background: `hsl(${meta.hue}, 70%, 55%)`, boxShadow: `0 0 6px hsla(${meta.hue}, 70%, 55%, 0.5)` }}
              />
            )}
          </motion.div>
        );
      })}
    </div>
  );
}

/* ═════════════════════════════════════════════════════════════════════
   MICRO VIEW — Weekly Punch Card
   ═════════════════════════════════════════════════════════════════════ */
function MicroView() {
  const { subjects, dailyLogs } = useApp();

  // Build a grid: dayOfWeek × subjectId → { lectures, pyqs, revision, totalHours }
  const grid = useMemo(() => {
    const now = new Date();
    const dayOfWeek = now.getDay(); // 0=Sun
    // Calculate start of this week (Monday)
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(now);
    monday.setDate(now.getDate() + mondayOffset);
    monday.setHours(0, 0, 0, 0);

    const endOfWeek = new Date(monday);
    endOfWeek.setDate(monday.getDate() + 7);

    const data = {};
    // Initialize
    for (let d = 0; d < 7; d++) {
      data[d] = {};
      subjects.forEach(s => {
        data[d][s.id] = { lectures: 0, pyqs: 0, revision: 0, totalHours: 0 };
      });
    }

    // Fill from logs
    dailyLogs.forEach(log => {
      if (!log.date || !log.subjectId) return;
      const logDate = new Date(log.date);
      if (logDate < monday || logDate >= endOfWeek) return;

      const logDay = logDate.getDay();
      const dayIdx = logDay === 0 ? 6 : logDay - 1; // Mon=0 ... Sun=6

      if (!data[dayIdx][log.subjectId]) return;

      const cell = data[dayIdx][log.subjectId];
      cell.lectures += log.lecturesCompleted || 0;
      cell.pyqs += log.pyqsSolved || 0;
      if (log.revisionDone) cell.revision += 1;
      cell.totalHours += log.studyHours || 0;
    });

    return data;
  }, [dailyLogs, subjects]);

  // Find max hours for scaling
  const maxHours = useMemo(() => {
    let max = 1;
    for (let d = 0; d < 7; d++) {
      subjects.forEach(s => {
        const h = grid[d]?.[s.id]?.totalHours || 0;
        if (h > max) max = h;
      });
    }
    return max;
  }, [grid, subjects]);

  // Visible subjects (limit for readability)
  const visibleSubjects = subjects.slice(0, 10);

  return (
    <div>
      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 mb-5">
        {STUDY_TYPES.map(t => (
          <div key={t.key} className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full" style={{ background: t.color }} />
            <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">{t.label}</span>
          </div>
        ))}
        <div className="ml-auto flex items-center gap-1.5 text-gray-400">
          <span className="text-[10px] font-medium">Size = hours studied</span>
        </div>
      </div>

      {/* Grid */}
      <div className="overflow-x-auto pb-2">
        <div className="min-w-[600px]">
          {/* Column Headers (Subjects) */}
          <div className="flex">
            <div className="w-12 shrink-0" /> {/* spacer for row labels */}
            {visibleSubjects.map(s => {
              const meta = SUBJECT_META[s.id] || { short: s.name.slice(0, 4), hue: 200 };
              return (
                <div key={s.id} className="flex-1 text-center px-1">
                  <span
                    className="text-[10px] font-bold uppercase tracking-wider"
                    style={{ color: `hsl(${meta.hue}, 50%, 45%)` }}
                  >
                    {meta.short}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Rows (Days) */}
          {DAY_LABELS.map((day, dayIdx) => {
            const isToday = (() => {
              const now = new Date();
              const todayIdx = now.getDay() === 0 ? 6 : now.getDay() - 1;
              return dayIdx === todayIdx;
            })();

            return (
              <div
                key={day}
                className={`flex items-center py-1.5 rounded-lg transition-colors ${
                  isToday ? 'bg-blue-50/60' : ''
                }`}
              >
                {/* Day Label */}
                <div className="w-12 shrink-0 text-right pr-3">
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${
                    isToday ? 'text-blue-600' : 'text-gray-400'
                  }`}>
                    {day}
                  </span>
                </div>

                {/* Cells */}
                {visibleSubjects.map(s => {
                  const cell = grid[dayIdx]?.[s.id] || { lectures: 0, pyqs: 0, revision: 0, totalHours: 0 };
                  const meta = SUBJECT_META[s.id] || { hue: 200 };
                  const hasActivity = cell.totalHours > 0;

                  // Determine dominant study type for color
                  let dominantColor = '#e5e7eb'; // empty gray
                  if (hasActivity) {
                    if (cell.revision > 0) dominantColor = STUDY_TYPES[2].color;      // Orange
                    if (cell.pyqs > 0)     dominantColor = STUDY_TYPES[1].color;      // Green
                    if (cell.lectures > 0) dominantColor = STUDY_TYPES[0].color;      // Blue
                    // If multiple types, show the one with highest "signal"
                    const scores = [
                      { color: STUDY_TYPES[0].color, val: cell.lectures },
                      { color: STUDY_TYPES[1].color, val: cell.pyqs },
                      { color: STUDY_TYPES[2].color, val: cell.revision * 3 },
                    ];
                    scores.sort((a, b) => b.val - a.val);
                    if (scores[0].val > 0) dominantColor = scores[0].color;
                  }

                  // Circle size: min 6px, max 28px
                  const sizeScale = hasActivity ? 6 + (cell.totalHours / maxHours) * 22 : 6;

                  return (
                    <div key={s.id} className="flex-1 flex items-center justify-center px-1">
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: dayIdx * 0.03 + visibleSubjects.indexOf(s) * 0.02, type: 'spring', stiffness: 300 }}
                        title={hasActivity
                          ? `${s.name} — ${day}: ${cell.totalHours}h (${cell.lectures} lec, ${cell.pyqs} PYQs${cell.revision ? ', Rev' : ''})`
                          : `${s.name} — ${day}: No activity`
                        }
                        className="rounded-full transition-all duration-300 hover:scale-150 hover:z-10 cursor-default"
                        style={{
                          width: sizeScale,
                          height: sizeScale,
                          background: hasActivity ? dominantColor : '#f3f4f6',
                          border: hasActivity ? `2px solid ${dominantColor}` : '1.5px solid #e5e7eb',
                          boxShadow: hasActivity ? `0 0 8px ${dominantColor}30` : 'none',
                          opacity: hasActivity ? 1 : 0.5,
                        }}
                      />
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* Empty state */}
      {dailyLogs.length === 0 && (
        <div className="text-center py-6 text-gray-400 text-xs font-medium">
          No study data this week. Log activities in the Daily Tracker to populate the punch card.
        </div>
      )}
    </div>
  );
}
