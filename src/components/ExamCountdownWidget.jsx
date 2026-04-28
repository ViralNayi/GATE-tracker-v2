import React, { useState, useEffect } from 'react';
import { AlarmClock } from 'lucide-react';

export default function ExamCountdownWidget({ targetDate }) {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date().getTime();
      const distance = new Date(targetDate).getTime() - now;

      if (distance < 0) {
        clearInterval(timer);
        return;
      }

      setTimeLeft({
        days: Math.floor(distance / (1000 * 60 * 60 * 24)),
        hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        mins: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
        secs: Math.floor((distance % (1000 * 60)) / 1000)
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  const TimeBlock = ({ value, label }) => (
    <div className="flex flex-col items-center">
      <span className="text-2xl font-bold text-gray-800 tracking-tighter">
        {String(value).padStart(2, '0')}
      </span>
      <span className="text-[10px] uppercase font-bold text-gray-400 mt-1">{label}</span>
    </div>
  );

  return (
    <div className="glass-card p-6 col-span-12 lg:col-span-4 flex justify-between items-center h-full">
      <div className="flex-1">
        <h3 className="text-sm font-bold text-gray-800 mb-4">Exam Countdown</h3>
        <div className="flex gap-4">
          <TimeBlock value={timeLeft.days} label="Days" />
          <span className="text-2xl text-gray-300 font-bold">:</span>
          <TimeBlock value={timeLeft.hours} label="Hours" />
          <span className="text-2xl text-gray-300 font-bold">:</span>
          <TimeBlock value={timeLeft.mins} label="Mins" />
          <span className="text-2xl text-gray-300 font-bold">:</span>
          <TimeBlock value={timeLeft.secs} label="Secs" />
        </div>
      </div>
      <div className="w-16 h-16 bg-orange-100 rounded-2xl flex items-center justify-center text-orange-500 shadow-inner">
        <AlarmClock className="w-10 h-10 animate-float" />
      </div>
    </div>
  );
}
