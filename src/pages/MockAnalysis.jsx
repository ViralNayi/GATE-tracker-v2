import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Target, Plus, TrendingUp, AlertCircle, X, CheckCircle2, ChevronRight, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function MockAnalysis() {
  const { mockTests, addMockTest, subjects } = useApp();
  const [showForm, setShowForm] = useState(false);
  
  const [formData, setFormData] = useState({
    name: `Mock Test ${mockTests.length + 1}`,
    score: '',
    weakSubjectId: subjects[0]?.id || ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.score || !formData.name) return;
    
    addMockTest({
      name: formData.name,
      score: Number(formData.score),
      weakSubjectId: formData.weakSubjectId
    });
    
    setShowForm(false);
    setFormData({ name: `Mock Test ${mockTests.length + 2}`, score: '', weakSubjectId: subjects[0]?.id || '' });
  };

  const lineChartData = mockTests.map((t, i) => ({
    name: `Test ${i+1}`,
    fullName: t.name,
    score: t.score,
    date: new Date(t.date).toLocaleDateString('en-US', { day:'numeric', month:'short' })
  }));

  // Analyze Weaknesses
  const weakSubjectsCounts = {};
  mockTests.forEach(test => {
    const subName = subjects.find(s => s.id === test.weakSubjectId)?.name;
    if (subName) {
      weakSubjectsCounts[subName] = (weakSubjectsCounts[subName] || 0) + 1;
    }
  });
  
  const weakSubjectsList = Object.entries(weakSubjectsCounts).sort((a,b) => b[1] - a[1]);

  return (
    <div className="space-y-8">
      {/* ── Header ── */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-6 border-b border-gray-200/60">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
             <div className="p-2.5 bg-blue-50 rounded-xl"><Target className="text-blue-500 w-6 h-6" /></div>
             <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Mock Intelligence</h2>
          </div>
          <p className="text-gray-500 text-sm ml-[52px] font-medium">Performance analytics and trend identification.</p>
        </div>
        
        <button 
          onClick={() => setShowForm(!showForm)} 
          className={`btn-primary flex items-center gap-2 px-6 h-12 transition-all ${showForm ? '!bg-gray-100 !text-gray-500 !shadow-none !border !border-gray-200' : ''}`}
        >
          {showForm ? <><X className="w-5 h-5"/> Close Analysis</> : <><Plus className="w-5 h-5"/> Log New Score</>}
        </button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }} 
            animate={{ opacity: 1, height: 'auto' }} 
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="glass-card p-8 border-t-2 border-blue-300 mb-6 relative overflow-hidden">
               <div className="absolute top-0 right-0 w-40 h-40 opacity-[0.03] -mr-10 -mt-10 bg-blue-500 rounded-full blur-3xl" />
               <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-end relative z-10">
                  <div className="lg:col-span-1 space-y-2">
                    <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-500 ml-1">Series Name</label>
                    <input type="text" required value={formData.name} onChange={e=>setFormData({...formData, name:e.target.value})} className="input-field h-12 font-bold" />
                  </div>
                  <div className="lg:col-span-1 space-y-2">
                    <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-500 ml-1">Percentile / Score</label>
                    <div className="relative">
                      <Zap className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-400" />
                      <input type="number" step="0.1" max="100" min="0" required value={formData.score} onChange={e=>setFormData({...formData, score:e.target.value})} className="input-field h-12 pl-12 font-bold text-lg" />
                    </div>
                  </div>
                  <div className="lg:col-span-1 space-y-2">
                    <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-500 ml-1">Weakest subject</label>
                    <select value={formData.weakSubjectId} onChange={e=>setFormData({...formData, weakSubjectId:e.target.value})} className="input-field h-12 appearance-none font-bold uppercase tracking-tight">
                      {subjects.map(s => <option key={s.id} value={s.id} className="text-gray-900">{s.name}</option>)}
                    </select>
                  </div>
                  <div className="lg:col-span-1">
                    <button type="submit" className="btn-primary w-full h-12 uppercase tracking-widest font-bold text-[10px]">Validate Score</button>
                  </div>
               </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Trend Chart */}
        <div className="xl:col-span-2 glass-card p-6 lg:p-8 group">
          <div className="flex items-center justify-between mb-8">
             <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-50 rounded-xl text-blue-500"><TrendingUp className="w-5 h-5" /></div>
                <h3 className="text-xl font-bold text-gray-900">Performance Trajectory</h3>
             </div>
             {lineChartData.length > 0 && (
                <div className="badge bg-green-50 text-green-600 border border-green-200">Active Monitoring</div>
             )}
          </div>

          <div className="h-80 lg:h-96 min-h-[200px]">
            {lineChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={lineChartData} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.02}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(0,0,0,0.04)" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" stroke="#9ca3af" tickLine={false} axisLine={false} fontSize={11} dy={10} />
                  <YAxis stroke="#9ca3af" tickLine={false} axisLine={false} domain={[0, 100]} fontSize={11} />
                  <Tooltip 
                    cursor={{ stroke: '#3b82f6', strokeWidth: 1, strokeDasharray: '5 5' }}
                    contentStyle={{ backgroundColor: 'rgba(255,255,255,0.95)', border: '1px solid rgba(0,0,0,0.06)', borderRadius: '16px', boxShadow: '0 10px 25px rgba(0, 0, 0, 0.08)', backdropFilter: 'blur(10px)' }}
                    labelStyle={{ color: '#111827', fontWeight: 700 }}
                    itemStyle={{ color: '#3b82f6' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="score" 
                    stroke="#3b82f6" 
                    strokeWidth={3} 
                    fillOpacity={1} 
                    fill="url(#colorScore)"
                    animationDuration={2000}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-400 border-2 border-dashed border-gray-200 rounded-3xl bg-gray-50/50">
                <Target className="w-12 h-12 mb-4 text-gray-300" />
                <p className="font-semibold text-sm">Awaiting baseline score integration.</p>
                <p className="text-xs text-gray-400 mt-1">Log your first mock test above to get started.</p>
              </div>
            )}
          </div>
        </div>

        {/* Intelligence / Weaknesses */}
        <div className="glass-card p-6 lg:p-8 flex flex-col">
          <div className="flex items-center gap-3 mb-8">
             <div className="p-2 bg-red-50 rounded-xl text-red-500"><AlertCircle className="w-5 h-5" /></div>
             <h3 className="text-xl font-bold text-gray-900">Focus Analysis</h3>
          </div>

          {weakSubjectsList.length > 0 ? (
            <div className="flex-1 space-y-4">
              <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-4 flex items-center gap-2">
                 <div className="w-1 h-1 rounded-full bg-red-500" /> Statistical Weaknesses
              </p>
              
              {weakSubjectsList.map(([subject, count], idx) => (
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  key={subject} 
                  className="flex items-center justify-between p-4 rounded-xl bg-gray-50 border border-gray-100 group hover:border-red-200 hover:bg-red-50/30 transition-all cursor-default"
                >
                  <div className="flex items-center gap-3">
                     <div className="w-1.5 h-1.5 rounded-full bg-red-400 opacity-50 group-hover:opacity-100 transition-opacity" />
                     <span className="text-sm font-bold text-gray-700 group-hover:text-gray-900 transition-colors">{subject}</span>
                  </div>
                  <span className="bg-red-50 text-red-600 px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wide border border-red-200">
                    {count} {count === 1 ? 'Failure' : 'Failures'}
                  </span>
                </motion.div>
              ))}

              <div className="mt-8 p-5 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200/50 relative overflow-hidden group">
                 <div className="absolute top-0 right-0 p-4 opacity-10 -mr-2 -mt-2 group-hover:rotate-12 transition-transform">
                    <CheckCircle2 className="w-12 h-12 text-blue-400" />
                 </div>
                 <div className="relative z-10">
                    <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-blue-500 mb-3 flex items-center gap-2">
                       <Zap className="w-3 h-3" /> Core Optimization
                    </p>
                    <p className="text-xs font-medium text-gray-600 leading-relaxed">
                      Recommended: Pivot next <span className="text-gray-900 font-bold">48 hours</span> to deep-dive into <span className="text-blue-600 font-bold">{weakSubjectsList[0][0]}</span>. Regression analysis suggests highest score impact.
                    </p>
                 </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center gap-4">
              <div className="p-4 rounded-full bg-gray-50"><Target className="w-10 h-10 text-gray-300" /></div>
              <p className="text-sm font-semibold text-gray-500">Insufficient data to calculate weaknesses.</p>
              <p className="text-xs text-gray-400">Log at least one mock test to see analysis.</p>
            </div>
          )}
          
          <button className="mt-8 flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-widest text-gray-500 hover:text-blue-600 transition-colors group">
             Detailed Report <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
}
