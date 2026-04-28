import React, { useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, BookOpen, Clock, PenTool, CheckCircle2, AlertTriangle,
  Brain, Target, TrendingUp, ShieldAlert, RotateCcw, Zap,
  BarChart2, Calendar, FileText, Rocket, CheckCircle,
} from 'lucide-react';
import { useMemoryDecay } from '../hooks/useMemoryDecay';
import { useSyllabusETA } from '../hooks/useSyllabusETA';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

/* ── Subject colour palette (matches existing components) ─────────── */
const SUBJECT_META = {
  maths: { hue: 220 }, c:    { hue: 150 }, ds:   { hue: 270 },
  algo:  { hue: 35  }, os:   { hue: 0   }, dbms: { hue: 190 },
  cn:    { hue: 330 }, toc:  { hue: 260 }, cd:   { hue: 170 },
  apti:  { hue: 45  },
};

const URGENCY_STYLES = {
  critical: { bar: 'bg-red-500',     badge: 'bg-red-50 text-red-600 border-red-200',     label: 'Decaying' },
  warning:  { bar: 'bg-amber-500',   badge: 'bg-amber-50 text-amber-600 border-amber-200', label: 'Fading'   },
  healthy:  { bar: 'bg-emerald-500', badge: 'bg-emerald-50 text-emerald-600 border-emerald-200', label: 'Fresh' },
};

const ETA_CONFIG = {
  completed:  { label: 'Completed ✓',     cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  'on-track': { label: 'On Track',        cls: 'bg-blue-50 text-blue-700 border-blue-200'          },
  tight:      { label: 'Tight',           cls: 'bg-amber-50 text-amber-700 border-amber-200'        },
  'at-risk':  { label: 'At Risk',         cls: 'bg-red-50 text-red-700 border-red-200'              },
  'no-data':  { label: 'No Velocity',     cls: 'bg-gray-50 text-gray-500 border-gray-200'           },
};

/* ══════════════════════════════════════════════════════════════════
   MAIN PAGE
══════════════════════════════════════════════════════════════════ */
export default function SubjectDetail() {
  const { subjectId } = useParams();
  const navigate = useNavigate();
  const { subjects, dailyLogs, errorLogs, mockTests, revisionsDone, examDate } = useApp();

  const subject = subjects.find((s) => s.id === subjectId);

  // ── Redirect gracefully if subject doesn't exist ────────────────
  if (!subject) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <BookOpen className="w-12 h-12 text-gray-300 mb-4" />
        <p className="text-gray-500 font-semibold">Subject not found.</p>
        <button onClick={() => navigate('/subjects')} className="btn-primary mt-6">
          Back to Subjects
        </button>
      </div>
    );
  }

  const meta = SUBJECT_META[subjectId] || { hue: 220 };
  const hsl = (l = 55) => `hsl(${meta.hue}, 70%, ${l}%)`;

  // ── Filtered data ────────────────────────────────────────────────
  const subjectLogs    = useMemo(() => dailyLogs.filter((l) => l.subjectId === subjectId), [dailyLogs, subjectId]);
  const subjectErrors  = useMemo(() => errorLogs.filter((e) => e.subjectId === subjectId), [errorLogs, subjectId]);
  const subjectMocks   = useMemo(() => mockTests.filter((m) => m.weakSubjectId === subjectId), [mockTests, subjectId]);

  // ── Aggregate stats ──────────────────────────────────────────────
  const totalHours     = useMemo(() => subjectLogs.reduce((a, l) => a + (l.studyHours || 0), 0), [subjectLogs]);
  const totalLectures  = useMemo(() => subjectLogs.reduce((a, l) => a + (l.lecturesCompleted || 0), 0), [subjectLogs]);
  const totalPYQs      = useMemo(() => subjectLogs.reduce((a, l) => a + (l.pyqsSolved || 0), 0), [subjectLogs]);
  const completionPct  = subject.totalLectures > 0 ? Math.min(100, (totalLectures / subject.totalLectures) * 100) : 0;

  // ── ETA for this subject ─────────────────────────────────────────
  const etaAll = useSyllabusETA([subject], dailyLogs, examDate);
  const eta    = etaAll[0];

  // ── Memory decay topics for this subject only ────────────────────
  const allDecay   = useMemoryDecay(subjectLogs, revisionsDone);
  const decayTopics = allDecay; // already filtered to subjectLogs

  // ── Weekly chart (last 7 days, this subject) ─────────────────────
  const weeklyData = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const ds = d.toISOString().split('T')[0];
      const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
      const hours = subjectLogs
        .filter((l) => l.date?.startsWith(ds))
        .reduce((a, l) => a + (l.studyHours || 0), 0);
      return { day: dayName, hours };
    });
  }, [subjectLogs]);

  // ── Progress ring math ───────────────────────────────────────────
  const R = 52;
  const circumference = 2 * Math.PI * R;
  const strokeDashoffset = circumference - (circumference * completionPct) / 100;

  const etaCfg = ETA_CONFIG[eta?.status] || ETA_CONFIG['no-data'];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="space-y-8 pb-12"
    >
      {/* ── Back Button ─────────────────────────────────────────── */}
      <button
        onClick={() => navigate('/subjects')}
        className="flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-gray-900 transition-colors group"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        All Subjects
      </button>

      {/* ── Hero Header ─────────────────────────────────────────── */}
      <div
        className="glass-card p-8 relative overflow-hidden"
        style={{ borderTop: `4px solid ${hsl()}` }}
      >
        {/* Background glow */}
        <div
          className="absolute -top-16 -right-16 w-64 h-64 rounded-full blur-[80px] opacity-[0.08] pointer-events-none"
          style={{ background: hsl() }}
        />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center gap-8">
          {/* Progress Ring */}
          <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r={R} fill="none" stroke="rgba(0,0,0,0.06)" strokeWidth="10" />
              <motion.circle
                cx="60" cy="60" r={R}
                fill="none"
                stroke={hsl()}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset }}
                transition={{ duration: 1.4, ease: 'easeOut' }}
                style={{ filter: `drop-shadow(0 0 6px ${hsl()}88)` }}
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-2xl font-black text-gray-900">{Math.round(completionPct)}%</span>
              <span className="text-[9px] font-bold uppercase tracking-widest text-gray-400">done</span>
            </div>
          </div>

          {/* Subject Info */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <h1 className="text-3xl font-black text-gray-900 tracking-tight">{subject.name}</h1>
              <span
                className="badge text-white text-[10px] font-bold"
                style={{ background: hsl() }}
              >
                {subject.weightage || 5}% GATE Marks
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2 mb-5">
              <span className="badge bg-gray-100 text-gray-600 border border-gray-200">
                <Calendar className="w-3 h-3 mr-1" />
                {subject.timeline}
              </span>
              <span className={`badge border ${etaCfg.cls}`}>
                {eta?.status === 'on-track' || eta?.status === 'tight' || eta?.status === 'at-risk'
                  ? `${etaCfg.label} — ${eta.predictedDays}d to finish`
                  : etaCfg.label}
              </span>
              {eta?.velocityPerDay > 0 && (
                <span className="badge bg-blue-50 text-blue-600 border border-blue-100">
                  <Zap className="w-3 h-3 mr-1" />
                  {eta.velocityPerDay} lec/day velocity
                </span>
              )}
            </div>

            {/* Quick stat row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <QuickStat icon={BookOpen}  label="Lectures"   value={`${totalLectures} / ${subject.totalLectures}`} color="blue"   />
              <QuickStat icon={Clock}     label="Hours"      value={`${Math.round(totalHours * 10) / 10}h`}        color="amber"  />
              <QuickStat icon={PenTool}   label="PYQs"       value={totalPYQs}                                      color="purple" />
              <QuickStat icon={ShieldAlert} label="Errors"   value={subjectErrors.length}                           color="red"    />
            </div>
          </div>
        </div>
      </div>

      {/* ── Main Content Grid ────────────────────────────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* ── Weekly Study Chart ─────────────────────────────────── */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-5">
            <BarChart2 className="w-5 h-5" style={{ color: hsl() }} />
            Study Hours — Last 7 Days
          </h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyData} margin={{ top: 4, right: 8, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id={`grad-${subjectId}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor={hsl()} stopOpacity={0.2} />
                    <stop offset="95%" stopColor={hsl()} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(0,0,0,0.04)" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" stroke="#9ca3af" tickLine={false} axisLine={false} fontSize={11} />
                <YAxis stroke="#9ca3af" tickLine={false} axisLine={false} fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(255,255,255,0.95)',
                    border: '1px solid rgba(0,0,0,0.06)',
                    borderRadius: '12px',
                    boxShadow: '0 10px 25px rgba(0,0,0,0.08)',
                  }}
                  labelStyle={{ color: '#111827', fontWeight: 700 }}
                  itemStyle={{ color: hsl() }}
                />
                <Area
                  type="monotone" dataKey="hours"
                  stroke={hsl()} strokeWidth={2.5}
                  fill={`url(#grad-${subjectId})`}
                  animationDuration={1200}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ── Memory Decay Topics ────────────────────────────────── */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-2">
            <Brain className="w-5 h-5 text-violet-500" />
            Memory Health
          </h3>
          <p className="text-xs text-gray-500 font-medium mb-4">
            Ebbinghaus retention for topics you've logged.
          </p>

          {decayTopics.length === 0 ? (
            <EmptyState icon={Brain} msg="No topics logged yet for this subject." />
          ) : (
            <div className="space-y-2 max-h-[230px] overflow-y-auto pr-1">
              {decayTopics.slice(0, 10).map((item, i) => {
                const sty = URGENCY_STYLES[item.urgency];
                return (
                  <motion.div
                    key={item.logId}
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="flex items-center gap-3 p-3 rounded-xl bg-gray-50/60 border border-gray-100"
                  >
                    <div className="w-12 shrink-0">
                      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${sty.bar}`} style={{ width: `${item.retention}%` }} />
                      </div>
                    </div>
                    <span className="text-xs font-bold text-gray-900 min-w-[32px]">{item.retention}%</span>
                    <p className="flex-1 text-sm text-gray-700 line-clamp-1">{item.topic}</p>
                    <span className={`badge text-[9px] border ${sty.badge}`}>{sty.label}</span>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ── Study Log ───────────────────────────────────────────── */}
      <Section icon={FileText} color={hsl()} title="Study Log" subtitle={`${subjectLogs.length} sessions logged`} count={subjectLogs.length}>
        {subjectLogs.length === 0 ? (
          <EmptyState icon={BookOpen} msg="No study sessions logged for this subject yet." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4">
            {[...subjectLogs].reverse().map((log, i) => (
              <motion.div
                key={log.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="p-4 rounded-2xl bg-gray-50/60 border border-gray-100 hover:border-blue-200 transition-all"
              >
                <div className="flex justify-between items-start mb-3">
                  <p className="text-sm font-bold text-gray-800 line-clamp-1 flex-1">
                    {log.topicsStudied || 'Untitled Session'}
                  </p>
                  <span className="text-[10px] text-gray-400 font-semibold ml-2 shrink-0">
                    {new Date(log.date).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}
                  </span>
                </div>
                <div className="flex gap-2 flex-wrap">
                  <LogPill icon={BookOpen} value={`${log.lecturesCompleted} lec`} color="blue" />
                  <LogPill icon={PenTool}  value={`${log.pyqsSolved} PYQs`}      color="purple" />
                  <LogPill icon={Clock}    value={`${log.studyHours}h`}           color="amber" />
                  {log.revisionDone && (
                    <span className="badge bg-green-50 text-green-700 border border-green-200 text-[9px]">
                      <CheckCircle className="w-2.5 h-2.5 mr-1" /> Rev
                    </span>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </Section>

      {/* ── Error / Mistake Log ─────────────────────────────────── */}
      <Section icon={ShieldAlert} color="#ef4444" title="Mistake Audit" subtitle={`${subjectErrors.length} mistakes logged`} count={subjectErrors.length}>
        {subjectErrors.length === 0 ? (
          <EmptyState icon={ShieldAlert} msg="No mistakes logged for this subject. Clean record!" />
        ) : (
          <div className="space-y-4">
            {[...subjectErrors].reverse().map((log, i) => (
              <motion.div
                key={log.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className={`p-5 rounded-2xl border-l-4 transition-all ${
                  log.fixed
                    ? 'border-l-green-400 bg-green-50/30 border border-green-100'
                    : 'border-l-red-400 bg-red-50/20 border border-red-100'
                }`}
              >
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="badge bg-purple-50 text-purple-700 border border-purple-200 text-[9px]">
                    {log.mistakeType}
                  </span>
                  <span className="text-[10px] text-gray-400 font-semibold ml-auto">
                    {new Date(log.date).toLocaleDateString()}
                  </span>
                  {log.fixed && (
                    <span className="badge bg-green-50 text-green-600 border border-green-200 text-[9px]">
                      <CheckCircle2 className="w-2.5 h-2.5 mr-1" /> Resolved
                    </span>
                  )}
                </div>
                <h4 className={`font-bold text-sm mb-2 ${log.fixed ? 'line-through text-gray-400' : 'text-gray-900'}`}>
                  {log.topic}
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-gray-600">
                  <div>
                    <p className="text-[9px] font-bold uppercase text-gray-400 mb-1">Root Cause</p>
                    <p className="leading-relaxed">{log.reason}</p>
                  </div>
                  <div>
                    <p className="text-[9px] font-bold uppercase text-gray-400 mb-1">Remediation</p>
                    <p className="leading-relaxed font-medium">{log.fix}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </Section>

      {/* ── Mock Test Failures ───────────────────────────────────── */}
      <Section icon={Target} color="#f59e0b" title="Mock Test Failures" subtitle={`${subjectMocks.length} tests where this was weakest`} count={subjectMocks.length}>
        {subjectMocks.length === 0 ? (
          <EmptyState icon={Target} msg="No mock tests flagged this subject as a weakness. 🎯" />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {[...subjectMocks].reverse().map((mock, i) => (
              <motion.div
                key={mock.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                className="p-4 rounded-2xl bg-amber-50/40 border border-amber-200/60 text-center"
              >
                <p className="text-[10px] font-bold uppercase tracking-widest text-amber-600 mb-1">{mock.name}</p>
                <p className="text-3xl font-black text-gray-900">{mock.score}
                  <span className="text-sm font-normal text-gray-400 ml-1">/ 100</span>
                </p>
                <p className="text-[10px] text-gray-400 mt-1 font-medium">
                  {new Date(mock.date).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                </p>
              </motion.div>
            ))}
          </div>
        )}
      </Section>
    </motion.div>
  );
}

/* ── Reusable Sub-components ───────────────────────────────────────── */

function QuickStat({ icon: Icon, label, value, color }) {
  const colors = {
    blue:   'bg-blue-50 text-blue-600 border-blue-100',
    amber:  'bg-amber-50 text-amber-600 border-amber-100',
    purple: 'bg-purple-50 text-purple-600 border-purple-100',
    red:    'bg-red-50 text-red-600 border-red-100',
  };
  return (
    <div className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border ${colors[color]}`}>
      <Icon className="w-4 h-4 shrink-0" />
      <div>
        <p className="text-[9px] font-bold uppercase tracking-widest opacity-70">{label}</p>
        <p className="text-sm font-black text-gray-900">{value}</p>
      </div>
    </div>
  );
}

function LogPill({ icon: Icon, value, color }) {
  const colors = {
    blue:   'bg-blue-50 text-blue-600',
    purple: 'bg-purple-50 text-purple-600',
    amber:  'bg-amber-50 text-amber-600',
  };
  return (
    <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold ${colors[color]}`}>
      <Icon className="w-3 h-3" />{value}
    </span>
  );
}

function Section({ icon: Icon, color, title, subtitle, count, children }) {
  return (
    <div className="glass-card p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl" style={{ background: `${color}18` }}>
            <Icon className="w-5 h-5" style={{ color }} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">{title}</h3>
            <p className="text-xs font-semibold text-gray-500 mt-0.5">{subtitle}</p>
          </div>
        </div>
        {count > 0 && (
          <span className="badge bg-gray-100 text-gray-600 border border-gray-200">{count} entries</span>
        )}
      </div>
      {children}
    </div>
  );
}

function EmptyState({ icon: Icon, msg }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <Icon className="w-10 h-10 text-gray-300 mb-3" />
      <p className="text-gray-500 text-sm font-medium">{msg}</p>
    </div>
  );
}
