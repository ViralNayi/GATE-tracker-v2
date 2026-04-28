import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { motion } from 'framer-motion';
import { BookOpen, Target, CheckCircle2, ArrowRight, TrendingUp, Clock, AlertTriangle, Rocket } from 'lucide-react';
import { useSyllabusETA } from '../hooks/useSyllabusETA';

export default function SubjectProgress() {
  const navigate = useNavigate();
  const { subjects, calculateSubjectProgress, dailyLogs, examDate } = useApp();
  const progressMap = calculateSubjectProgress();
  const etaData = useSyllabusETA(subjects, dailyLogs, examDate);

  let totalLectures = 0;
  let totalCompleted = 0;
  Object.values(progressMap).forEach(stat => {
    totalLectures += stat.totalLectures;
    totalCompleted += stat.completedLectures;
  });
  const overallPercentage = totalLectures > 0 ? (totalCompleted / totalLectures) * 100 : 0;

  const atRiskCount = etaData.filter(e => e.status === 'at-risk').length;
  const tightCount = etaData.filter(e => e.status === 'tight').length;
  const onTrackCount = etaData.filter(e => e.status === 'on-track' || e.status === 'completed').length;

  return (
    <div className="space-y-8">
      {/* ── Page Header ── */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-gray-200/60">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
             <div className="p-2.5 bg-blue-50 rounded-xl"><BookOpen className="text-blue-500 w-6 h-6" /></div>
             <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Syllabus Overview</h2>
          </div>
          <p className="text-gray-500 text-sm ml-[52px] font-medium">Track your journey across all GATE CS core subjects.</p>
        </div>
        
        <div className="glass-card px-6 py-4 flex flex-col gap-3 min-w-[280px]">
          <div className="flex justify-between items-center text-xs font-bold uppercase tracking-widest text-gray-500">
            <span>Overall Roadmap</span>
            <span className="text-gray-900">{Math.round(overallPercentage)}%</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden border border-gray-200/50">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${overallPercentage}%` }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              className="bg-brand-blue h-full rounded-full"
            />
          </div>
          <div className="flex justify-between items-center mt-1">
            <span className="text-[10px] text-gray-500 font-semibold">Progress calculated across {subjects.length} subjects</span>
            <div className="flex items-center gap-1">
               <CheckCircle2 className="w-3 h-3 text-green-500" />
               <span className="text-[10px] text-gray-700 font-bold">{totalCompleted} / {totalLectures} Lecs</span>
            </div>
          </div>
        </div>

        {/* ETA Health Summary */}
        <div className="glass-card px-5 py-3 flex items-center gap-3 min-w-[220px]">
          <div className="flex items-center gap-2">
            {atRiskCount > 0 && (
              <span className="badge bg-red-50 text-red-600 border border-red-200 text-[10px] font-bold">
                {atRiskCount} At Risk
              </span>
            )}
            {tightCount > 0 && (
              <span className="badge bg-amber-50 text-amber-600 border border-amber-200 text-[10px] font-bold">
                {tightCount} Tight
              </span>
            )}
            {onTrackCount > 0 && (
              <span className="badge bg-emerald-50 text-emerald-600 border border-emerald-200 text-[10px] font-bold">
                {onTrackCount} On Track
              </span>
            )}
          </div>
        </div>
      </div>

      {/* ── Subject Cards Grid ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {subjects.map((subject, index) => {
          const stats = progressMap[subject.id] || { completedLectures: 0, totalLectures: subject.totalLectures, completionPercentage: 0 };
          const isDone = stats.completionPercentage >= 100;
          const eta = etaData.find(e => e.subjectId === subject.id);
          
          return (
            <motion.div 
              key={subject.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
              whileHover={{ y: -4 }}
              onClick={() => navigate(`/subjects/${subject.id}`)}
              className={`glass-card-hover p-6 flex flex-col relative overflow-hidden group cursor-pointer ${isDone ? 'border-green-300/50' : ''}`}
            >
              {/* Progress Corner Glow */}
              <div 
                className="absolute -top-10 -right-10 w-32 h-32 blur-[40px] opacity-[0.06] transition-opacity group-hover:opacity-[0.12]"
                style={{ background: isDone ? '#10b981' : '#3b82f6' }}
              />

              <div className="flex justify-between items-start mb-6">
                <div>
                   <h3 className="font-bold text-lg text-gray-900 leading-tight mb-1.5 group-hover:text-blue-600 transition-colors">{subject.name}</h3>
                   <div className="flex items-center gap-2 flex-wrap">
                     <span className="badge bg-gray-100 text-gray-600 border border-gray-200">{subject.timeline}</span>
                     {eta && <ETABadge eta={eta} />}
                   </div>
                </div>
                {isDone ? (
                  <div className="p-2 bg-green-50 rounded-full border border-green-200">
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                  </div>
                ) : (
                  <div className="p-2 bg-blue-50 rounded-full border border-blue-100">
                    <Target className="w-5 h-5 text-blue-500" />
                  </div>
                )}
              </div>
              
              <div className="mt-auto pt-5 border-t border-gray-100 flex-1 flex flex-col justify-end">
                <div className="flex justify-between items-end mb-3">
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Completion</span>
                    <span className="text-lg font-bold text-gray-900">{Math.round(stats.completionPercentage)}%</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Lectures</span>
                    <p className="text-xs font-bold text-gray-700">{stats.completedLectures} <span className="text-gray-400">/ {stats.totalLectures}</span></p>
                  </div>
                </div>
                
                {/* Progress Bar */}
                <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden border border-gray-200/50">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${stats.completionPercentage}%` }}
                    transition={{ duration: 1.2, ease: 'easeOut', delay: index * 0.1 }}
                    className={`h-full rounded-full relative ${
                      isDone 
                        ? 'bg-green-500' 
                        : 'bg-blue-500'
                    }`}
                  >
                    {/* Glowing Tip */}
                    {stats.completionPercentage > 0 && stats.completionPercentage < 100 && (
                      <div className="absolute right-0 top-0 bottom-0 w-1 bg-white blur-[2px] opacity-60" />
                    )}
                  </motion.div>
                </div>
              </div>

              {/* Decorative hover arrow */}
              <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-all duration-500 translate-x-2 group-hover:translate-x-0">
                 <ArrowRight className="w-5 h-5 text-blue-400" />
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

/* ── ETA Badge ─────────────────────────────────────────────────────── */
function ETABadge({ eta }) {
  const config = {
    completed: {
      label: 'Done ✓',
      bg: 'bg-emerald-50',
      text: 'text-emerald-700',
      border: 'border-emerald-200',
      Icon: CheckCircle2,
    },
    'on-track': {
      label: `ETA: ${eta.predictedDays}d`,
      bg: 'bg-blue-50',
      text: 'text-blue-700',
      border: 'border-blue-200',
      Icon: Rocket,
    },
    tight: {
      label: `Tight: ${eta.predictedDays}d`,
      bg: 'bg-amber-50',
      text: 'text-amber-700',
      border: 'border-amber-200',
      Icon: Clock,
    },
    'at-risk': {
      label: `At Risk: ${eta.predictedDays}d`,
      bg: 'bg-red-50',
      text: 'text-red-700',
      border: 'border-red-200',
      Icon: AlertTriangle,
    },
    'no-data': {
      label: 'No Velocity',
      bg: 'bg-gray-50',
      text: 'text-gray-500',
      border: 'border-gray-200',
      Icon: TrendingUp,
    },
  };

  const c = config[eta.status] || config['no-data'];
  const IconComp = c.Icon;

  return (
    <span
      className={`badge ${c.bg} ${c.text} border ${c.border} text-[10px] font-bold flex items-center gap-1`}
    >
      <IconComp className="w-3 h-3" />
      {c.label}
      {eta.velocityPerDay > 0 && (
        <span className="opacity-60 ml-0.5">({eta.velocityPerDay}/d)</span>
      )}
    </span>
  );
}
