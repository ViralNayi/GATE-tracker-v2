import React from 'react';
import { useApp } from '../context/AppContext';
import { useWeightedPriority } from '../hooks/useWeightedPriority';
import { motion } from 'framer-motion';
import { Target, TrendingUp, AlertTriangle } from 'lucide-react';

const PRIORITY_CONFIG = {
  critical: { icon: '🔴', label: 'Critical', color: 'text-red-600' },
  high:     { icon: '🟡', label: 'High',     color: 'text-amber-600' },
  medium:   { icon: '🔵', label: 'Medium',   color: 'text-blue-600' },
  low:      { icon: '🟢', label: 'Low',      color: 'text-green-600' },
};

export default function PriorityRankWidget() {
  const { subjects, dailyLogs } = useApp();
  const priorityData = useWeightedPriority(subjects, dailyLogs);

  return (
    <div className="glass-card p-6 col-span-12 lg:col-span-6 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <Target className="w-5 h-5 text-blue-500" />
          Study Priority
          <span className="text-xs font-normal text-gray-400">(Marks-Weighted)</span>
        </h3>
        <div className="badge bg-blue-50 text-blue-600 border border-blue-100 text-[10px]">
          GATE CSE Weightage
        </div>
      </div>

      {/* Priority List */}
      <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
        {priorityData.map((sub, i) => {
          const cfg = PRIORITY_CONFIG[sub.priority];

          return (
            <motion.div
              key={sub.id}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04, duration: 0.25 }}
              className="flex items-center gap-3 p-3.5 rounded-xl bg-gray-50/60 border border-gray-100
                         hover:border-blue-200 hover:bg-blue-50/30 transition-all group cursor-default"
            >
              {/* Rank */}
              <span className="text-xs font-bold text-gray-300 w-5 text-center shrink-0">
                {i + 1}
              </span>

              {/* Priority Dot */}
              <span className="text-sm shrink-0">{cfg.icon}</span>

              {/* Subject Info */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-gray-800 group-hover:text-gray-900 transition-colors truncate">
                  {sub.name}
                </p>
                <div className="flex items-center gap-3 mt-0.5">
                  <span className="text-[10px] text-gray-500 font-semibold">
                    {sub.weightage}% marks
                  </span>
                  <span className="text-[10px] text-gray-400">·</span>
                  <span className="text-[10px] text-gray-500 font-semibold">
                    {sub.completionRatio}% done
                  </span>
                  <span className="text-[10px] text-gray-400">·</span>
                  <span className="text-[10px] text-gray-500 font-semibold">
                    {sub.hoursInvested}h
                  </span>
                </div>
              </div>

              {/* Progress mini-bar */}
              <div className="w-16 shrink-0">
                <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${sub.completionRatio}%` }}
                    transition={{ duration: 0.8, delay: i * 0.06 }}
                    className={`h-full rounded-full ${
                      sub.priority === 'critical'
                        ? 'bg-red-400'
                        : sub.priority === 'high'
                          ? 'bg-amber-400'
                          : sub.priority === 'medium'
                            ? 'bg-blue-400'
                            : 'bg-emerald-400'
                    }`}
                  />
                </div>
              </div>

              {/* Investment Gap Badge */}
              {sub.investmentGap > 3 && (
                <span className="badge bg-red-50 text-red-600 border border-red-200 text-[9px] font-bold shrink-0 flex items-center gap-1">
                  <AlertTriangle className="w-2.5 h-2.5" />
                  -{sub.investmentGap}%
                </span>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Insight Footer */}
      {priorityData.length > 0 && priorityData[0].priority !== 'low' && (
        <div className="mt-4 p-3.5 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/50">
          <p className="text-[10px] font-bold text-blue-500 uppercase tracking-widest mb-1 flex items-center gap-1.5">
            <TrendingUp className="w-3 h-3" /> Optimization Signal
          </p>
          <p className="text-xs text-gray-600 font-medium leading-relaxed">
            Redirect focus to <span className="font-bold text-gray-900">{priorityData[0].name}</span>
            {' '}({priorityData[0].weightage}% GATE marks, only {priorityData[0].completionRatio}% complete).
            Highest ROI for your next study session.
          </p>
        </div>
      )}
    </div>
  );
}
