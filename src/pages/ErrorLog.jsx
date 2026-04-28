import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, CheckCircle, Plus, X, Brain, Target, Info, ShieldAlert } from 'lucide-react';

export default function ErrorLog() {
  const { subjects, errorLogs, addErrorLog, toggleErrorFixed } = useApp();
  const [isAdding, setIsAdding] = useState(false);
  
  const [formData, setFormData] = useState({
    subjectId: subjects[0]?.id || '',
    topic: '',
    mistakeType: 'Conceptual',
    reason: '',
    fix: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.topic || !formData.reason || !formData.fix) return;
    
    addErrorLog(formData);
    setIsAdding(false);
    setFormData({ ...formData, topic: '', reason: '', fix: '' });
  };

  const MISTAKE_TYPES = ['Conceptual', 'Calculation', 'Silly Mistake', 'Time Management', 'Formula Forgotten'];

  return (
    <div className="space-y-8">
      {/* ── Header ── */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-6 border-b border-gray-200/60">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
             <div className="p-2.5 bg-red-50 rounded-xl"><ShieldAlert className="text-red-500 w-6 h-6" /></div>
             <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Mistake Audit</h2>
          </div>
          <p className="text-gray-500 text-sm ml-[52px] font-medium">Systematically track and fix recurring errors.</p>
        </div>
        
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className={`btn-primary flex items-center gap-2 px-6 h-12 ${isAdding ? '!bg-red-500 hover:!bg-red-600 !shadow-red-500/25' : ''}`}
        >
          {isAdding ? <><X className="w-5 h-5"/> Cancel</> : <><Plus className="w-5 h-5"/> Audit New Mistake</>}
        </button>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="glass-card p-8 border-t-2 border-red-300 mb-6 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-40 h-40 opacity-[0.03] -mr-10 -mt-10 bg-red-500 rounded-full blur-3xl pointer-events-none" />
              <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-500 ml-1">Affected Subject</label>
                    <select 
                      value={formData.subjectId} 
                      onChange={e => setFormData({...formData, subjectId: e.target.value})}
                      className="input-field h-12 font-bold uppercase tracking-tight"
                    >
                      {subjects.map(s => <option key={s.id} value={s.id} className="text-gray-900">{s.name}</option>)}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-500 ml-1">Analysis Type</label>
                    <select 
                      value={formData.mistakeType} 
                      onChange={e => setFormData({...formData, mistakeType: e.target.value})}
                      className="input-field h-12 font-bold uppercase tracking-tight"
                    >
                      {MISTAKE_TYPES.map(t => <option key={t} value={t} className="text-gray-900">{t}</option>)}
                    </select>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-500 ml-1">Question Reference</label>
                  <div className="relative">
                     <Target className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                     <input required
                        type="text" 
                        value={formData.topic} 
                        onChange={e => setFormData({...formData, topic: e.target.value})}
                        placeholder="e.g. 2023 GATE CS - Question 14 (Graph Theory)"
                        className="input-field h-12 pl-12 font-medium" 
                      />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-500 ml-1">Root Cause Analysis</label>
                    <textarea required
                      value={formData.reason} 
                      onChange={e => setFormData({...formData, reason: e.target.value})}
                      className="input-field min-h-[120px] pt-4 resize-none leading-relaxed" 
                      placeholder="Why did the system fail? (conceptual gap, lapse in concentration, etc.)"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-500 ml-1">Remediation Strategy</label>
                    <textarea required
                      value={formData.fix} 
                      onChange={e => setFormData({...formData, fix: e.target.value})}
                      className="input-field min-h-[120px] pt-4 resize-none leading-relaxed" 
                      placeholder="How will the student prevent recurrence?"
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <button type="submit" className="btn-primary flex items-center gap-2 h-14 px-10 uppercase tracking-widest font-bold text-xs">Synchronize Audit</button>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-5">
        {errorLogs.length === 0 ? (
          <div className="glass-card p-16 flex flex-col items-center justify-center text-center gap-4 border-2 border-dashed border-gray-200">
            <div className="p-5 bg-gray-50 rounded-full"><Brain className="w-12 h-12 text-gray-300" /></div>
            <p className="font-semibold text-gray-500 text-sm">No critical errors detected in recent logs.</p>
            <p className="text-gray-400 text-xs">Use the button above to log your first mistake audit.</p>
          </div>
        ) : (
          [...errorLogs].reverse().map((log, idx) => (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              key={log.id} 
              className={`glass-card p-6 lg:p-8 border-l-[5px] transition-all duration-500 group overflow-hidden relative ${
                log.fixed ? 'border-l-green-400 opacity-75 hover:opacity-100' : 'border-l-red-400'
              }`}
            >
              {/* Subtle grid bg for resolved items */}
              {log.fixed && (
                <div className="absolute inset-0 opacity-[0.02] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#22c55e 1px, transparent 1px)', backgroundSize: '16px 16px' }} />
              )}
              
              <div className="flex flex-col lg:flex-row justify-between items-start gap-6 relative z-10">
                <div className="flex-1 w-full space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className={`badge ${
                      log.mistakeType === 'Conceptual' ? 'bg-purple-50 text-purple-700 border border-purple-200' :
                      log.mistakeType === 'Silly Mistake' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                      'bg-blue-50 text-blue-700 border border-blue-200'
                    }`}>
                      {log.mistakeType}
                    </span>
                    <span className="text-gray-500 font-bold uppercase tracking-wider text-[10px]">{subjects.find(s=>s.id===log.subjectId)?.name}</span>
                    <div className="ml-auto flex items-center gap-2 text-gray-400">
                       <Info className="w-3.5 h-3.5" />
                       <span className="text-[10px] font-semibold">{new Date(log.date).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <h3 className={`text-lg font-bold tracking-tight ${log.fixed ? 'text-gray-400 line-through' : 'text-gray-900 group-hover:text-blue-600 transition-colors'}`}>{log.topic}</h3>
                  
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-gray-400 flex items-center gap-2">
                         <div className="w-1.5 h-1.5 rounded-full bg-red-400" /> Root Cause
                      </p>
                      <p className={`text-sm leading-relaxed ${log.fixed ? 'text-gray-400' : 'text-gray-600'}`}>{log.reason}</p>
                    </div>
                    <div className="space-y-2">
                      <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-gray-400 flex items-center gap-2">
                         <div className="w-1.5 h-1.5 rounded-full bg-green-400" /> Remediation
                      </p>
                      <p className={`text-sm leading-relaxed ${log.fixed ? 'text-gray-400 italic' : 'text-gray-600 font-medium'}`}>{log.fix}</p>
                    </div>
                  </div>
                </div>
                
                <button 
                  onClick={() => toggleErrorFixed(log.id)}
                  className={`w-14 h-14 flex-shrink-0 flex items-center justify-center rounded-2xl border transition-all lg:mt-2 active:scale-90 ${
                    log.fixed 
                      ? 'bg-green-50 text-green-500 border-green-200 shadow-sm' 
                      : 'bg-gray-50 text-gray-400 border-gray-200 hover:text-green-500 hover:border-green-300 hover:bg-green-50'
                  }`}
                  title={log.fixed ? "Re-open Audit" : "Resolve Audit"}
                >
                  <CheckCircle className={`w-7 h-7 ${log.fixed ? 'fill-current' : 'opacity-50'}`} />
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
