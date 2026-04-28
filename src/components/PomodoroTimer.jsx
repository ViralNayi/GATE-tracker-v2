import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Coffee, Zap, Bell, BellOff } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function PomodoroTimer() {
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  
  useEffect(() => {
    let interval = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((timeLeft) => timeLeft - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      if (!isBreak) {
        if (soundEnabled) playNotification();
        setIsBreak(true);
        setTimeLeft(5 * 60);
        setIsActive(false);
      } else {
        if (soundEnabled) playNotification();
        setIsBreak(false);
        setTimeLeft(25 * 60);
        setIsActive(false);
      }
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, isBreak, soundEnabled]);

  const playNotification = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(440, audioCtx.currentTime);
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.5);
    } catch (e) {
      console.warn('Audio notification failed', e);
    }
  };

  const toggleTimer = () => setIsActive(!isActive);
  
  const resetTimer = () => {
    setIsActive(false);
    setIsBreak(false);
    setTimeLeft(25 * 60);
  };

  const skipBreak = () => {
    setIsBreak(false);
    setTimeLeft(25 * 60);
    setIsActive(false);
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  
  const totalTime = isBreak ? 5 * 60 : 25 * 60;
  const progress = ((totalTime - timeLeft) / totalTime);
  const dashArray = 2 * Math.PI * 45;
  const dashOffset = dashArray - (dashArray * progress);

  return (
    <div className="glass-card p-6 lg:p-8 relative overflow-hidden group">
      {/* Dynamic Background Glow */}
      <motion.div 
        animate={{ 
          opacity: isActive ? [0.03, 0.06, 0.03] : 0.02,
          scale: isActive ? [1, 1.1, 1] : 1
        }}
        transition={{ duration: 3, repeat: Infinity }}
        className={`absolute inset-0 pointer-events-none ${isBreak ? 'bg-green-400' : 'bg-blue-400'} blur-[100px]`}
      />

      <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
        {/* Left Side: Info */}
        <div className="flex flex-col gap-5 text-center md:text-left">
          <div className="flex items-center gap-4 justify-center md:justify-start">
            <div className={`p-3 rounded-2xl border ${
              isBreak 
                ? 'bg-green-50 text-green-500 border-green-200' 
                : 'bg-blue-50 text-blue-500 border-blue-200'
            }`}>
              {isBreak ? <Coffee className="w-7 h-7" /> : <Zap className="w-7 h-7" />}
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 tracking-tight">{isBreak ? 'Break Time' : 'Deep Work'}</h3>
              <p className="text-gray-500 text-sm font-medium">{isBreak ? 'Time to recharge' : 'Eliminate all distractions'}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 justify-center md:justify-start">
             <button 
               onClick={() => setSoundEnabled(!soundEnabled)}
               className="p-2.5 rounded-xl bg-gray-50 text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-all border border-gray-100"
               title={soundEnabled ? 'Disable sound' : 'Enable sound'}
             >
               {soundEnabled ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
             </button>
             <button 
               onClick={resetTimer}
               className="p-2.5 rounded-xl bg-gray-50 text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-all border border-gray-100"
               title="Restart Session"
             >
               <RotateCcw className="w-4 h-4" />
             </button>
             {isBreak && (
                <button 
                  onClick={skipBreak}
                  className="px-4 py-2 rounded-xl bg-blue-50 text-blue-600 text-xs font-bold border border-blue-200 hover:bg-blue-500 hover:text-white hover:border-blue-500 transition-all uppercase tracking-wider"
                >
                  Skip
                </button>
             )}
          </div>
        </div>

        {/* Center: Circular Progress */}
        <div className="relative w-40 h-40 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle 
                cx="50" cy="50" r="45" 
                className="stroke-current text-gray-100" 
                strokeWidth="4" 
                fill="none" 
              />
              <motion.circle 
                cx="50" cy="50" r="45" 
                className={`stroke-current ${isBreak ? 'text-green-500' : 'text-blue-500'}`}
                strokeWidth="4" 
                strokeLinecap="round"
                fill="none" 
                strokeDasharray={dashArray}
                animate={{ strokeDashoffset: dashOffset }}
                transition={{ duration: 1, ease: "linear" }}
                style={{ filter: `drop-shadow(0 0 6px ${isBreak ? 'rgba(16,185,129,0.3)' : 'rgba(59,130,246,0.3)'})` }}
              />
            </svg>
            
            {/* Timer Display */}
            <div className="absolute flex flex-col items-center">
               <span className="text-3xl font-bold text-gray-900 tracking-widest font-mono select-none">
                 {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
               </span>
               <div className="mt-1.5">
                  {isActive ? (
                    <motion.div 
                      animate={{ opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      className="px-2.5 py-0.5 rounded-md bg-blue-50 text-[8px] font-bold text-blue-600 uppercase tracking-widest border border-blue-100"
                    >
                      Active
                    </motion.div>
                  ) : (
                    <div className="px-2.5 py-0.5 rounded-md bg-gray-50 text-[8px] font-bold text-gray-500 uppercase tracking-widest border border-gray-100">
                      Paused
                    </div>
                  )}
               </div>
            </div>
        </div>

        {/* Right Side: Primary Action */}
        <div className="flex flex-col items-center gap-3">
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleTimer}
            className={`w-16 h-16 rounded-full flex items-center justify-center transition-all shadow-xl relative ${
              isActive 
                ? 'bg-amber-50 text-amber-500 border-2 border-amber-200' 
                : isBreak 
                  ? 'bg-green-500 text-white shadow-green-500/25'
                  : 'bg-blue-500 text-white shadow-blue-500/25'
            }`}
          >
            {isActive ? (
              <Pause className="w-7 h-7 fill-current" />
            ) : (
              <Play className="w-7 h-7 fill-current ml-0.5" />
            )}
            
            {/* Pulsing ring when active */}
            {isActive && (
              <motion.div 
                animate={{ scale: [1, 1.4], opacity: [0.2, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="absolute inset-0 rounded-full bg-amber-400/30"
              />
            )}
          </motion.button>
          <p className="text-[10px] uppercase font-bold tracking-widest text-gray-500">
            {isActive ? 'Pause' : 'Start'}
          </p>
        </div>
      </div>
    </div>
  );
}
