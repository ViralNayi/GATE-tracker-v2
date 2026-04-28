import React from 'react';
import { useApp } from '../context/AppContext';
import { useWeaknessRadar } from '../hooks/useWeaknessRadar';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from 'recharts';
import { AlertTriangle, ShieldCheck } from 'lucide-react';

export default function WeaknessRadarWidget() {
  const { subjects, errorLogs, dailyLogs, mockTests } = useApp();
  const radarData = useWeaknessRadar(
    subjects,
    errorLogs,
    dailyLogs,
    mockTests
  );

  // Shorten names for chart readability — take first word or abbreviation
  const shortName = (name) => {
    const map = {
      'Engineering Mathematics': 'Math',
      'C Programming': 'C',
      'Data Structures': 'DSA',
      'Algorithms': 'Algo',
      'Operating Systems': 'OS',
      'DBMS': 'DBMS',
      'Computer Networks': 'CN',
      'Theory of Computation': 'TOC',
      'Compiler Design': 'CD',
      'General Aptitude': 'Apti',
    };
    return map[name] || name.split(' ')[0];
  };

  // Use top 8 for readability
  const chartData = radarData.slice(0, 8).map((d) => ({
    subject: shortName(d.subject),
    Errors: d.errorDensity,
    'Progress Gap': d.progressDeficit,
    'Mock Failures': d.mockFailureRate,
  }));

  const topWeakness = radarData.length > 0 ? radarData[0] : null;

  return (
    <div className="glass-card p-6 col-span-12 lg:col-span-6 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-amber-500" />
          Weakness Radar
        </h3>
        {topWeakness && topWeakness.composite > 40 && (
          <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-red-50 text-red-600 border border-red-200">
            {topWeakness.subject} — {topWeakness.composite}%
          </span>
        )}
      </div>
      <p className="text-xs text-gray-500 mb-4 font-medium">
        Cross-correlating errors, progress gaps, and mock failures.
      </p>

      {/* Radar Chart */}
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={chartData} cx="50%" cy="50%" outerRadius="70%">
            <PolarGrid stroke="rgba(0,0,0,0.06)" />
            <PolarAngleAxis
              dataKey="subject"
              tick={{ fontSize: 11, fill: '#6b7280', fontWeight: 600 }}
            />
            <Radar
              name="Errors"
              dataKey="Errors"
              stroke="#ef4444"
              fill="#ef4444"
              fillOpacity={0.12}
              strokeWidth={2}
            />
            <Radar
              name="Progress Gap"
              dataKey="Progress Gap"
              stroke="#3b82f6"
              fill="#3b82f6"
              fillOpacity={0.08}
              strokeWidth={2}
            />
            <Radar
              name="Mock Failures"
              dataKey="Mock Failures"
              stroke="#f59e0b"
              fill="#f59e0b"
              fillOpacity={0.08}
              strokeWidth={2}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(255,255,255,0.95)',
                border: '1px solid rgba(0,0,0,0.06)',
                borderRadius: '12px',
                boxShadow: '0 10px 25px rgba(0,0,0,0.08)',
                backdropFilter: 'blur(10px)',
              }}
              labelStyle={{ color: '#111827', fontWeight: 700, fontSize: 12 }}
            />
            <Legend
              iconType="circle"
              iconSize={8}
              wrapperStyle={{ fontSize: 11, fontWeight: 600, color: '#6b7280' }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Insight Callout */}
      {topWeakness && topWeakness.composite > 40 ? (
        <div className="mt-4 p-3.5 rounded-xl bg-red-50 border border-red-200/60">
          <p className="text-[10px] font-bold text-red-500 uppercase tracking-widest mb-1 flex items-center gap-1.5">
            <AlertTriangle className="w-3 h-3" /> Critical Weakness Detected
          </p>
          <p className="text-xs font-medium text-gray-600 leading-relaxed">
            <span className="text-red-700 font-bold">{topWeakness.subject}</span> has the highest
            composite weakness score ({topWeakness.composite}/100). Focus on resolving error logs,
            increasing study hours, and targeted practice tests.
          </p>
        </div>
      ) : (
        <div className="mt-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200/50 flex items-start gap-3">
          <ShieldCheck className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
          <p className="text-xs text-emerald-700 font-medium">
            No critical weaknesses detected. All subjects are within acceptable ranges.
          </p>
        </div>
      )}
    </div>
  );
}
