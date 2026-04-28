import React from 'react';
import { useApp } from '../context/AppContext';
import { useMemoryDecay } from '../hooks/useMemoryDecay';
import { motion } from 'framer-motion';
import { Brain, RefreshCw, ShieldCheck } from 'lucide-react';

const URGENCY_STYLES = {
  critical: {
    bar: 'bg-red-500',
    badge: 'bg-red-50 text-red-600 border-red-200',
    label: 'Decaying',
  },
  warning: {
    bar: 'bg-amber-500',
    badge: 'bg-amber-50 text-amber-600 border-amber-200',
    label: 'Fading',
  },
  healthy: {
    bar: 'bg-emerald-500',
    badge: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    label: 'Fresh',
  },
};

export default function MemoryDecayWidget() {
  const { dailyLogs, revisionsDone, subjects } = useApp();
  const decayData = useMemoryDecay(dailyLogs, revisionsDone);

  const criticalCount = decayData.filter((d) => d.urgency === 'critical').length;
  const warningCount = decayData.filter((d) => d.urgency === 'warning').length;

  const getSubjectName = (id) =>
    subjects.find((s) => s.id === id)?.name || 'Unknown';

  if (decayData.length === 0) {
    return (
      <div className="glass-card p-6 col-span-12 lg:col-span-6">
        <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2 mb-4">
          <Brain className="w-5 h-5 text-violet-500" />
          Memory Health
        </h3>
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <Brain className="w-10 h-10 text-gray-300 mb-3" />
          <p className="text-gray-500 text-sm font-medium">No topics tracked yet.</p>
          <p className="text-gray-400 text-xs mt-1">
            Log study sessions with specific topics to enable memory decay tracking.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card p-6 col-span-12 lg:col-span-6 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <Brain className="w-5 h-5 text-violet-500" />
          Memory Health
        </h3>
        <div className="flex items-center gap-2">
          {criticalCount > 0 && (
            <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-red-50 text-red-600 border border-red-200 animate-pulse">
              {criticalCount} decaying
            </span>
          )}
          {warningCount > 0 && (
            <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-amber-50 text-amber-600 border border-amber-200">
              {warningCount} fading
            </span>
          )}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        <div className="p-3 rounded-xl bg-red-50/60 border border-red-100 text-center">
          <p className="text-xl font-bold text-red-600">{criticalCount}</p>
          <p className="text-[9px] font-bold uppercase tracking-widest text-red-400">Critical</p>
        </div>
        <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-100 text-center">
          <p className="text-xl font-bold text-amber-600">{warningCount}</p>
          <p className="text-[9px] font-bold uppercase tracking-widest text-amber-400">Fading</p>
        </div>
        <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-100 text-center">
          <p className="text-xl font-bold text-emerald-600">
            {decayData.filter((d) => d.urgency === 'healthy').length}
          </p>
          <p className="text-[9px] font-bold uppercase tracking-widest text-emerald-400">Fresh</p>
        </div>
      </div>

      {/* Topic List */}
      <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
        {decayData.slice(0, 12).map((item, i) => {
          const style = URGENCY_STYLES[item.urgency];

          return (
            <motion.div
              key={item.logId}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03, duration: 0.2 }}
              className="flex items-center gap-3 p-3 rounded-xl border bg-gray-50/50 border-gray-100
                         hover:border-violet-200 transition-all group"
            >
              {/* Retention Bar */}
              <div className="w-14 shrink-0">
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${style.bar}`}
                    style={{ width: `${item.retention}%` }}
                  />
                </div>
              </div>

              {/* Retention % */}
              <span className="text-xs font-bold text-gray-900 min-w-[32px] text-right shrink-0">
                {item.retention}%
              </span>

              {/* Topic + Subject */}
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-700 font-medium line-clamp-1 group-hover:text-gray-900 transition-colors">
                  {item.topic}
                </p>
                <p className="text-[10px] text-gray-400 font-semibold">
                  {getSubjectName(item.subjectId)}
                </p>
              </div>

              {/* Meta */}
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[10px] text-gray-400 font-medium whitespace-nowrap">
                  {item.daysSinceReview}d  · {item.reviewCount} rev{item.reviewCount !== 1 ? 's' : ''}
                </span>
                <span className={`badge text-[9px] border ${style.badge}`}>
                  {style.label}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Insight */}
      {criticalCount > 0 && (
        <div className="mt-4 p-3.5 rounded-xl bg-violet-50 border border-violet-200/50 flex items-start gap-3">
          <RefreshCw className="w-4 h-4 text-violet-500 mt-0.5 shrink-0" />
          <p className="text-xs text-gray-600 font-medium leading-relaxed">
            <span className="font-bold text-violet-700">{criticalCount} topic{criticalCount !== 1 ? 's' : ''}</span>
            {' '}ha{criticalCount !== 1 ? 've' : 's'} dropped below 30% retention.
            Schedule a revision session to strengthen your memory before it fades completely.
          </p>
        </div>
      )}

      {criticalCount === 0 && warningCount === 0 && (
        <div className="mt-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200/50 flex items-start gap-3">
          <ShieldCheck className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
          <p className="text-xs text-emerald-700 font-medium">
            All topics are above 60% retention. Your revision game is strong! 🎯
          </p>
        </div>
      )}
    </div>
  );
}
