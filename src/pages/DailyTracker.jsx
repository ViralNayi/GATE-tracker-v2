import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, Clock, BookOpen, PenTool, CheckSquare, Trash2, Pencil, X, Save, Plus, ChevronRight, Activity } from 'lucide-react';
import PomodoroTimer from '../components/PomodoroTimer';

// ── Edit Modal ─────────────────────────────────────────────────────────────────
function EditLogModal({ log, subjects, onSave, onClose }) {
  const [form, setForm] = useState({
    subjectId: log.subjectId,
    lecturesCompleted: log.lecturesCompleted ?? 0,
    pyqsSolved: log.pyqsSolved ?? 0,
    studyHours: log.studyHours ?? 0,
    revisionDone: log.revisionDone ?? false,
    topicsStudied: log.topicsStudied ?? '',
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    onSave(log.id, {
      subjectId: form.subjectId,
      lecturesCompleted: Number(form.lecturesCompleted),
      pyqsSolved: Number(form.pyqsSolved),
      studyHours: Number(form.studyHours),
      revisionDone: form.revisionDone,
      topicsStudied: form.topicsStudied,
    });
    onClose();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/30 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 30 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 30 }}
        className="glass-panel w-full max-w-lg p-8 rounded-3xl shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-blue-50 rounded-xl text-brand-blue"><Pencil className="w-5 h-5" /></div>
             <h3 className="text-xl font-bold text-gray-900">Edit Learning Log</h3>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-all">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-2 ml-1">Focus Subject</label>
            <select name="subjectId" value={form.subjectId} onChange={handleChange} className="input-field appearance-none h-12 uppercase font-bold tracking-tight text-sm">
              {subjects.map(s => (
                <option key={s.id} value={s.id} className="text-gray-900">{s.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-1 ml-1">Lectures</label>
            <div className="relative">
               <BookOpen className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-400" />
               <input type="number" min="0" name="lecturesCompleted" value={form.lecturesCompleted} onChange={handleChange} className="input-field pl-11 h-12" />
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-1 ml-1">PYQs</label>
            <div className="relative">
               <PenTool className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-purple-400" />
               <input type="number" min="0" name="pyqsSolved" value={form.pyqsSolved} onChange={handleChange} className="input-field pl-11 h-12" />
            </div>
          </div>

          <div className="md:col-span-2 space-y-2">
            <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-1 ml-1">Focus Duration (Hours)</label>
            <div className="relative">
               <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-400" />
               <input type="number" min="0" step="0.5" name="studyHours" value={form.studyHours} onChange={handleChange} className="input-field pl-11 h-12" />
            </div>
          </div>

          <div className="md:col-span-2 space-y-2">
            <label className="block text-xs font-bold uppercase tracking-widest text-gray-500 mb-1 ml-1">Specific Topics</label>
            <textarea name="topicsStudied" value={form.topicsStudied} onChange={handleChange} rows={3} className="input-field pt-3" placeholder="What specifically did you learn/practice?" />
          </div>

          <div className="md:col-span-2 flex items-center gap-4 py-3 bg-gray-50 rounded-2xl px-5 border border-gray-100">
             <div className="relative flex items-center">
               <input type="checkbox" id="edit-rev" name="revisionDone" checked={form.revisionDone} onChange={handleChange} className="peer appearance-none w-6 h-6 rounded-lg border-2 border-gray-300 bg-white checked:bg-brand-blue checked:border-brand-blue transition-all cursor-pointer" />
               <CheckCircle className="absolute inset-0 w-6 h-6 text-white opacity-0 peer-checked:opacity-100 pointer-events-none p-1" />
            </div>
            <label htmlFor="edit-rev" className="text-sm font-bold text-gray-700 cursor-pointer select-none">Marked for Revision session</label>
          </div>

          <div className="md:col-span-2 flex gap-4 mt-4">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 py-4 uppercase tracking-[0.15em] text-xs font-bold">Cancel</button>
            <button type="submit" className="btn-primary flex-1 py-4 uppercase tracking-[0.15em] text-xs font-bold">Save Changes</button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────────
export default function DailyTracker() {
  const { subjects, addDailyLog, dailyLogs, deleteDailyLog, updateDailyLog } = useApp();

  const [formData, setFormData] = useState({
    subjectId: subjects[0]?.id || '',
    lecturesCompleted: 0,
    pyqsSolved: 0,
    studyHours: 0,
    revisionDone: false,
    topicsStudied: '',
  });

  const [targetGoal] = useState({ lectures: 2, pyqs: 20, hours: 4 });
  const [notification, setNotification] = useState(null);
  const [editingLog, setEditingLog] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  const showToast = (msg, type = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.subjectId) return;
    addDailyLog({
      subjectId: formData.subjectId,
      lecturesCompleted: Number(formData.lecturesCompleted),
      pyqsSolved: Number(formData.pyqsSolved),
      studyHours: Number(formData.studyHours),
      revisionDone: formData.revisionDone,
      topicsStudied: formData.topicsStudied,
    });
    showToast('Activity logged. Mastery approaching.');
    setFormData(f => ({ ...f, lecturesCompleted: 0, pyqsSolved: 0, studyHours: 0, revisionDone: false, topicsStudied: '' }));
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(f => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleEditSave = (id, updates) => {
    updateDailyLog(id, updates);
    showToast('Log entry refined.');
  };

  const handleDelete = (id) => {
    deleteDailyLog(id);
    setDeleteConfirmId(null);
    showToast('Activity purged.', 'error');
  };

  // Today's calculations
  const todayStr = new Date().toISOString().split('T')[0];
  const todaysLogs = dailyLogs.filter(log => log.date?.startsWith(todayStr));
  const todayStats = todaysLogs.reduce(
    (acc, log) => {
      acc.lectures += log.lecturesCompleted || 0;
      acc.pyqs += log.pyqsSolved || 0;
      acc.hours += log.studyHours || 0;
      if (log.revisionDone) acc.hasRevision = true;
      return acc;
    },
    { lectures: 0, pyqs: 0, hours: 0, hasRevision: false }
  );

  const productivityScore = Math.min(100, Math.max(0, Math.round(((todayStats.lectures/targetGoal.lectures)*0.4 + (todayStats.pyqs/targetGoal.pyqs)*0.3 + (todayStats.hours/targetGoal.hours)*0.3) * 100)));

  return (
    <div className="space-y-8 relative">

      {/* ── Toast ── */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ opacity: 0, y: -40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }}
            className={`fixed top-6 left-1/2 -translate-x-1/2 z-[200] glass-panel px-6 py-3.5 rounded-2xl flex items-center gap-3 shadow-xl border ${
              notification.type === 'error' ? 'border-red-200 text-red-700 bg-red-50/90' : 'border-green-200 text-green-700 bg-green-50/90'
            }`}
          >
            <Activity className="w-4 h-4 text-current" />
            <span className="font-semibold text-sm">{notification.msg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>{editingLog && (
        <EditLogModal log={editingLog} subjects={subjects} onSave={handleEditSave} onClose={() => setEditingLog(null)} />
      )}</AnimatePresence>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        
        {/* Left Column: Form */}
        <div className="xl:col-span-5 space-y-8">
           <div className="glass-card p-8 lg:p-10 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-10 opacity-[0.04] -mr-5 -mt-5 group-hover:opacity-[0.08] transition-opacity">
                 <CheckSquare className="w-32 h-32 text-blue-500" />
              </div>

              <div className="relative z-10">
                 <div className="flex items-center gap-3 mb-8">
                    <div className="p-2.5 bg-blue-50 rounded-xl text-blue-500"><Plus className="w-6 h-6" /></div>
                    <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Register Study Output</h2>
                 </div>

                 <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2 ml-1">Target Subject</label>
                      <select name="subjectId" value={formData.subjectId} onChange={handleChange} className="input-field appearance-none h-14 font-bold uppercase tracking-tight">
                        {subjects.map(s => (
                          <option key={s.id} value={s.id} className="text-gray-900">{s.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <label className="block text-[10px] items-center gap-2 font-bold uppercase tracking-widest text-gray-500 mb-1 ml-1">Lectures <BookOpen className="inline w-3 h-3 mb-0.5 opacity-50" /></label>
                        <input type="number" min="0" name="lecturesCompleted" value={formData.lecturesCompleted} onChange={handleChange} className="input-field h-14 text-lg font-bold" />
                      </div>
                      <div className="space-y-2">
                        <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-1 ml-1">PYQs <PenTool className="inline w-3 h-3 mb-0.5 opacity-50" /></label>
                        <input type="number" min="0" name="pyqsSolved" value={formData.pyqsSolved} onChange={handleChange} className="input-field h-14 text-lg font-bold" />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-1 ml-1">Study Duration (Hours) <Clock className="inline w-3 h-3 mb-0.5 opacity-50" /></label>
                      <input type="number" min="0" step="0.5" name="studyHours" value={formData.studyHours} onChange={handleChange} className="input-field h-14 text-lg font-bold" />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-1 ml-1">Topics Accomplished</label>
                      <textarea name="topicsStudied" value={formData.topicsStudied} onChange={handleChange} rows={3} placeholder="Highlights of your learning..." className="input-field pt-4 resize-none leading-relaxed" />
                    </div>

                    <div className="flex items-center gap-4 py-3 bg-gray-50 rounded-2xl px-5 border border-gray-100 transition-colors hover:border-blue-200">
                      <div className="relative flex items-center">
                        <input type="checkbox" id="rev-check" name="revisionDone" checked={formData.revisionDone} onChange={handleChange} className="peer appearance-none w-6 h-6 rounded-lg border-2 border-gray-300 bg-white checked:bg-brand-blue checked:border-brand-blue transition-all cursor-pointer" />
                        <CheckCircle className="absolute inset-0 w-6 h-6 text-white opacity-0 peer-checked:opacity-100 pointer-events-none p-1" />
                      </div>
                      <label htmlFor="rev-check" className="text-xs font-bold uppercase tracking-widest text-gray-600 cursor-pointer select-none">Marked as Revision session</label>
                    </div>

                    <button type="submit" className="btn-primary w-full h-14 text-xs uppercase font-bold tracking-[0.2em] active:scale-[0.98] transition-transform">Save Log Entry</button>
                 </form>
              </div>
           </div>
        </div>

        {/* Right Column: Performance & Timer */}
        <div className="xl:col-span-7 space-y-8">
           <div className="glass-card p-8 lg:p-10 flex flex-col relative overflow-hidden">
              <div className="flex items-center justify-between mb-10">
                 <div className="space-y-1">
                    <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Daily Momentum</h2>
                    <p className="text-xs font-semibold text-gray-500 tracking-widest uppercase">Target tracking for {new Date().toLocaleDateString('en-US', { weekday: 'long' })}</p>
                 </div>
                 <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-[10px] font-bold text-green-600 uppercase">Live Metrics</span>
                 </div>
              </div>

              <div className="flex-1 flex flex-col md:flex-row items-center justify-around gap-10 mb-10">
                 <div className="relative w-44 h-44 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="44" className="stroke-current text-gray-100" strokeWidth="10" fill="none" />
                      <motion.circle cx="50" cy="50" r="44" className="stroke-current text-brand-blue" strokeWidth="10" strokeDasharray="276" strokeLinecap="round" animate={{ strokeDashoffset: 276 - (276 * productivityScore) / 100 }} transition={{ duration: 1.5, ease: "easeOut" }} fill="none" />
                    </svg>
                    <div className="absolute flex flex-col items-center">
                       <span className="text-5xl font-bold text-gray-900">{productivityScore}%</span>
                       <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-gray-500">Output</span>
                    </div>
                 </div>

                 <div className="grid grid-cols-2 gap-3 w-full max-w-sm">
                    <MiniMetric label="Lectures" current={todayStats.lectures} target={targetGoal.lectures} color="brand" icon={BookOpen} />
                    <MiniMetric label="PYQs" current={todayStats.pyqs} target={targetGoal.pyqs} color="purple" icon={PenTool} />
                    <MiniMetric label="Hours" current={todayStats.hours} target={targetGoal.hours} color="amber" icon={Clock} />
                    <div className={`p-4 rounded-2xl border flex flex-col gap-2 transition-all ${todayStats.hasRevision ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-100'}`}>
                       <div className="flex justify-between items-center">
                          <span className="text-[10px] font-bold uppercase text-gray-500">Revision</span>
                          {todayStats.hasRevision ? <CheckCircle className="w-4 h-4 text-green-500" /> : <Clock className="w-4 h-4 text-gray-400" />}
                       </div>
                       <p className="text-xs font-bold uppercase text-gray-800">{todayStats.hasRevision ? 'Mastered' : 'Pending'}</p>
                    </div>
                 </div>
              </div>

              <PomodoroTimer />
           </div>
        </div>
      </div>

      {/* ── All Activities ── */}
      <div className="glass-card p-8 lg:p-10 relative overflow-hidden">
         <div className="flex items-center justify-between mb-8">
            <div className="space-y-1">
               <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Learning History</h2>
               <p className="text-xs font-semibold text-gray-500 tracking-widest uppercase">Archive of your academic progress</p>
            </div>
            <div className="badge bg-blue-50 text-blue-600 border border-blue-100">{dailyLogs.length} Entries</div>
         </div>

         {dailyLogs.length === 0 ? (
            <div className="text-center py-16 bg-gray-50/50 rounded-3xl border-2 border-dashed border-gray-200">
               <Activity className="w-14 h-14 mx-auto mb-4 text-gray-300" />
               <p className="text-gray-500 font-semibold text-sm">No learning data detected yet.</p>
               <p className="text-gray-400 text-xs mt-1">Use the form above to log your first study session.</p>
            </div>
         ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-5">
               {[...dailyLogs].reverse().map(log => {
                  const subject = subjects.find(s => s.id === log.subjectId);
                  const isPendingDelete = deleteConfirmId === log.id;

                  return (
                    <motion.div key={log.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`group p-5 rounded-2xl border transition-all duration-300 relative ${
                      isPendingDelete ? 'stat-amber scale-[0.98]' : 'glass-card-hover'
                    }`}>
                       <div className="flex justify-between items-start mb-4">
                          <div className="space-y-1 max-w-[70%]">
                             <p className="text-[9px] font-bold uppercase tracking-widest text-blue-500">{subject?.name || 'Unknown'}</p>
                             <h4 className="text-sm font-bold text-gray-900 line-clamp-1">{log.topicsStudied || 'Untitled Session'}</h4>
                          </div>
                          <div className="text-[10px] font-semibold text-gray-500">{new Date(log.date).toLocaleDateString('en-US', { day:'numeric', month:'short' })}</div>
                       </div>

                       <div className="flex gap-3 mb-5">
                          <LogBadge icon={BookOpen} value={log.lecturesCompleted} color="brand" />
                          <LogBadge icon={PenTool} value={log.pyqsSolved} color="purple" />
                          <LogBadge icon={Clock} value={log.studyHours} unit="h" color="amber" />
                       </div>

                       <div className="flex items-center gap-2 pt-4 border-t border-gray-100 opacity-0 group-hover:opacity-100 transition-opacity">
                          {isPendingDelete ? (
                             <>
                                <span className="text-[10px] font-bold uppercase text-amber-600 mr-auto">Confirm delete?</span>
                                <button onClick={() => handleDelete(log.id)} className="px-3 py-1 bg-amber-500 text-white text-[10px] font-bold uppercase rounded-lg hover:bg-amber-600 transition-colors">Yes</button>
                                <button onClick={() => setDeleteConfirmId(null)} className="px-3 py-1 bg-gray-100 text-gray-600 text-[10px] font-bold uppercase rounded-lg hover:bg-gray-200 transition-colors">No</button>
                             </>
                          ) : (
                             <>
                                <button onClick={() => setEditingLog(log)} className="p-2 bg-gray-50 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-xl transition-all"><Pencil className="w-4 h-4" /></button>
                                <button onClick={() => setDeleteConfirmId(log.id)} className="p-2 bg-gray-50 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"><Trash2 className="w-4 h-4" /></button>
                                <div className="ml-auto flex items-center gap-2 text-gray-400">
                                   {log.revisionDone && <CheckCircle className="w-4 h-4 text-green-500" />}
                                   <ChevronRight className="w-4 h-4" />
                                </div>
                             </>
                          )}
                       </div>
                    </motion.div>
                  );
               })}
            </div>
         )}
      </div>

    </div>
  );
}

function MiniMetric({ label, current, target, color, icon: Icon }) {
  const colors = {
    brand: 'text-blue-600 bg-blue-50 border-blue-100',
    purple: 'text-purple-600 bg-purple-50 border-purple-100',
    amber: 'text-amber-600 bg-amber-50 border-amber-100'
  };
  return (
    <div className={`p-4 rounded-2xl border ${colors[color]} flex flex-col gap-2 group transition-all hover:shadow-sm`}>
       <div className="flex justify-between items-center">
          <span className="text-[10px] font-bold uppercase text-gray-500">{label}</span>
          <Icon className="w-4 h-4 opacity-50 group-hover:opacity-80 transition-opacity" />
       </div>
       <p className="text-xl font-bold text-gray-900">{current} <span className="text-xs font-semibold text-gray-400">/ {target}</span></p>
    </div>
  );
}

function LogBadge({ icon: Icon, value, unit="", color }) {
   const colors = {
     brand: 'bg-blue-50 text-blue-600',
     purple: 'bg-purple-50 text-purple-600',
     amber: 'bg-amber-50 text-amber-600'
   };
   return (
      <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl font-bold text-[10px] ${colors[color]}`}>
         <Icon className="w-3.5 h-3.5" />
         <span>{value}{unit}</span>
      </div>
   );
}
