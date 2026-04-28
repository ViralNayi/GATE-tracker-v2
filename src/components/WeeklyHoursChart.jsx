import React from 'react';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function WeeklyHoursChart({ data = [] }) {
  return (
    <div className="glass-card p-6 col-span-12 lg:col-span-4 h-full">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-sm font-bold text-gray-800">Weekly Study Hours</h3>
      </div>
      <div className="h-[200px] min-h-[180px] w-full">
        {data && data.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%" minWidth={100}>
            <BarChart data={data}>
              <XAxis 
                dataKey="day" 
                axisLine={false} 
                tickLine={false} 
                fontSize={10} 
                tick={{ fill: '#9ca3af', fontWeight: 600 }}
                dy={10}
              />
              <Tooltip 
                cursor={{ fill: 'rgba(59,130,246,0.04)' }}
                contentStyle={{ borderRadius: '12px', border: '1px solid rgba(0,0,0,0.06)', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', background: 'rgba(255,255,255,0.95)' }}
                labelStyle={{ color: '#111827', fontWeight: 700 }}
              />
              <Bar 
                dataKey="hours" 
                radius={[6, 6, 6, 6]} 
                barSize={14}
              >
                {data.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={index === data.length - 1 ? '#3b82f6' : '#93c5fd'} 
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-gray-400 italic text-xs">
            No study data logs found.
          </div>
        )}
      </div>
    </div>
  );
}
