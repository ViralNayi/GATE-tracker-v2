import React from 'react';
import { BookOpen, Monitor, Calculator, Compass, PieChart } from 'lucide-react';

const SUBJECT_ICONS = {
  maths: { icon: Calculator, color: 'text-orange-500', bg: 'bg-orange-50' },
  cs: { icon: Monitor, color: 'text-blue-500', bg: 'bg-blue-50' },
  aptitude: { icon: Compass, color: 'text-purple-500', bg: 'bg-purple-50' },
  default: { icon: BookOpen, color: 'text-green-500', bg: 'bg-green-50' }
};

export default function ActivityHistoryList({ logs = [], subjects = [] }) {
  const getSubjectInfo = (subjectId) => {
    const subject = subjects.find(s => s.id === subjectId);
    if (!subject) return { name: 'Unknown', style: SUBJECT_ICONS.default };
    
    let type = 'default';
    if (subject.name.includes('Math')) type = 'maths';
    else if (subject.name.includes('Aptitude')) type = 'aptitude';
    else if (subject.id === 'c' || subject.id === 'ds' || subject.id === 'algo') type = 'cs';
    
    return { 
      name: subject.name,
      style: SUBJECT_ICONS[type] || SUBJECT_ICONS.default
    };
  };

  return (
    <div className="glass-card p-8 col-span-12 lg:col-span-8">
      <div className="flex justify-between items-center mb-10">
        <h3 className="text-xl font-bold text-gray-800">Recent Study History</h3>
        <button className="text-gray-400">...</button>
      </div>
      
      <div className="space-y-6">
        {logs.slice(0, 5).map((log, idx) => {
          const subInfo = getSubjectInfo(log.subjectId);
          const IconComp = subInfo.style.icon;
          
          return (
            <div key={idx} className="flex items-center justify-between group cursor-default">
              <div className="flex items-center gap-4 flex-1">
                <span className="text-gray-400 font-bold text-sm">{idx + 1}.</span>
                <div>
                  <h4 className="font-bold text-gray-800 text-sm group-hover:text-blue-600 transition-colors">
                    {log.topic || subInfo.name} ({log.studyHours}h {log.minutes || '0'}m)
                  </h4>
                </div>
              </div>
              
              <div className="flex items-center gap-12">
                <span className="text-gray-400 text-xs font-bold w-16">
                  {new Date(log.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>
                
                <span className="text-gray-800 text-xs font-bold w-16">
                  {log.studyHours}h {log.minutes || '0'}m
                </span>

                <div className="flex items-center gap-3 min-w-[120px] justify-end">
                   <span className="text-gray-400 text-[10px] font-bold uppercase tracking-wider">Subject</span>
                   <div className={`p-1.5 rounded-lg ${subInfo.style.bg}`}>
                      <IconComp className={`w-4 h-4 ${subInfo.style.color}`} />
                   </div>
                </div>
              </div>
            </div>
          );
        })}

        {logs.length === 0 && (
          <div className="py-10 text-center text-gray-400 italic font-medium">
            No study sessions logged yet.
          </div>
        )}
      </div>
    </div>
  );
}
