import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Settings as SettingsIcon, Save, Trash2, Plus, AlertCircle, RotateCcw, Shield, Download, Upload } from 'lucide-react';
import { DEFAULT_SUBJECTS } from '../data/subjects';
import { motion, AnimatePresence } from 'framer-motion';
import { exportAllData, importData } from '../utils/dataService';

export default function Settings() {
  const { examDate, setExamDate, subjects, setSubjects } = useApp();

  const [localDate, setLocalDate] = useState(examDate);
  const [localSubjects, setLocalSubjects] = useState([...subjects]);
  const [notification, setNotification] = useState('');
  const [importStatus, setImportStatus] = useState(null);
  const fileRef = useRef(null);

  const handleSave = () => {
    setExamDate(localDate);
    setSubjects(localSubjects);
    setNotification('Settings saved successfully!');
    setTimeout(() => setNotification(''), 3000);
  };

  const calculateDaysLeft = () => {
    const timeDiff = new Date(localDate).getTime() - new Date().getTime();
    return Math.max(0, Math.ceil(timeDiff / (1000 * 3600 * 24)));
  };

  const updateSubject = (index, field, value) => {
    const newSubjects = [...localSubjects];
    if (field === 'totalLectures') value = Number(value);
    newSubjects[index] = { ...newSubjects[index], [field]: value };
    setLocalSubjects(newSubjects);
  };

  const removeSubject = (index) => {
    const newSubjects = [...localSubjects];
    newSubjects.splice(index, 1);
    setLocalSubjects(newSubjects);
  };

  const addSubject = () => {
    setLocalSubjects([...localSubjects, { id: `sub-${Date.now()}`, name: 'New Subject', totalLectures: 30, timeline: 'TBD' }]);
  };

  const handleReset = () => {
    if (window.confirm('Are you sure you want to restore default subjects? Custom subjects will be lost.')) {
      setLocalSubjects([...DEFAULT_SUBJECTS]);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-gray-200/60">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-gray-100 rounded-xl">
            <SettingsIcon className="text-gray-600 w-6 h-6" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Settings</h2>
        </div>
        <div className="flex items-center gap-4">
          <AnimatePresence>
            {notification && (
              <motion.span
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="text-green-600 text-sm font-semibold bg-green-50 px-3 py-1.5 rounded-lg border border-green-200"
              >
                ✓ {notification}
              </motion.span>
            )}
          </AnimatePresence>
          <button onClick={handleSave} className="btn-primary flex items-center gap-2 px-6 h-11">
            <Save className="w-4 h-4" /> Save Changes
          </button>
        </div>
      </div>

      {/* Exam Configuration */}
      <div className="glass-card p-6 border-l-4 border-l-blue-400">
        <h3 className="text-lg font-bold text-gray-900 mb-5">Exam Configuration</h3>
        <div className="flex flex-col md:flex-row gap-6 items-stretch">
          <div className="flex-1 w-full">
            <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">Target Exam Date (GATE)</label>
            <input
              type="date"
              value={localDate}
              onChange={e => setLocalDate(e.target.value)}
              className="input-field h-12"
            />
          </div>
          <div className="md:w-[240px] bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200/50 p-4 rounded-2xl flex items-center gap-4">
            <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-500">Time Remaining</p>
              <p className="text-2xl font-bold text-gray-900">{calculateDaysLeft()} <span className="text-sm font-normal text-gray-500">Days</span></p>
            </div>
          </div>
        </div>
      </div>

      {/* Subject & Syllabus Configuration */}
      <div className="glass-card p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <div>
            <h3 className="text-lg font-bold text-gray-900">Subject & Syllabus Configuration</h3>
            <p className="text-sm font-medium text-gray-500 mt-1">Adjust total syllabus lectures to track progress accurately.</p>
          </div>
          <button onClick={addSubject} className="btn-secondary text-sm flex items-center gap-2">
            <Plus className="w-4 h-4" /> Add Subject
          </button>
        </div>

        <div className="space-y-3">
          {localSubjects.map((sub, index) => (
            <motion.div
              key={sub.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col md:flex-row gap-4 items-center bg-gray-50/60 p-4 rounded-xl border border-gray-100 group hover:border-blue-200 transition-all duration-200"
            >
              <div className="flex-1 w-full">
                <input
                  type="text"
                  value={sub.name}
                  onChange={e => updateSubject(index, 'name', e.target.value)}
                  className="w-full bg-transparent border-b-2 border-transparent focus:border-blue-400 text-gray-900 font-bold px-2 py-1.5 focus:outline-none transition-colors"
                  placeholder="Subject Name"
                />
              </div>
              <div className="w-full md:w-32">
                <div className="flex items-center gap-2">
                  <input
                    type="number" min="1"
                    value={sub.totalLectures}
                    onChange={e => updateSubject(index, 'totalLectures', e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-1.5 text-gray-900 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 text-center font-bold transition-all"
                  />
                  <span className="text-xs font-bold text-gray-500 uppercase whitespace-nowrap">Lec</span>
                </div>
              </div>
              <div className="w-full md:w-28">
                <div className="flex items-center gap-2">
                  <input
                    type="number" min="1" max="100"
                    value={sub.weightage || 5}
                    onChange={e => updateSubject(index, 'weightage', Number(e.target.value))}
                    className="w-full bg-white border border-gray-200 rounded-lg px-3 py-1.5 text-gray-900 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 text-center font-bold transition-all"
                  />
                  <span className="text-xs font-bold text-gray-500 uppercase whitespace-nowrap">%</span>
                </div>
              </div>
              <div className="w-full md:w-48">
                <input
                  type="text"
                  value={sub.timeline}
                  onChange={e => updateSubject(index, 'timeline', e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-1.5 text-gray-700 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 text-sm font-medium transition-all"
                  placeholder="e.g. April - May"
                />
              </div>
              <button
                onClick={() => removeSubject(index)}
                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-100 md:opacity-0 group-hover:opacity-100"
                title="Remove subject"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </motion.div>
          ))}
        </div>

        <div className="mt-8 pt-6 border-t border-gray-200/60 flex flex-col sm:flex-row justify-between items-center gap-3">
          <p className="text-sm text-gray-500">Messed up? You can restore the defaults.</p>
          <button onClick={handleReset} className="flex items-center gap-2 text-sm text-amber-600 hover:text-amber-700 font-semibold transition-colors">
            <RotateCcw className="w-4 h-4" />
            Restore Defaults
          </button>
        </div>
      </div>

      {/* Data Management */}
      <div className="glass-card p-6 border-l-4 border-l-violet-400">
        <h3 className="text-lg font-bold text-gray-900 mb-2">Data Management</h3>
        <p className="text-sm text-gray-500 mb-6 font-medium">
          Export your progress as a backup file, or import a previous backup.
        </p>

        <div className="flex flex-wrap gap-4">
          <button
            onClick={() => {
              exportAllData();
              setImportStatus({ type: 'success', msg: 'Backup downloaded!' });
              setTimeout(() => setImportStatus(null), 3000);
            }}
            className="btn-primary flex items-center gap-2 px-6 h-11"
          >
            <Download className="w-4 h-4" /> Export Backup
          </button>

          <button
            onClick={() => fileRef.current?.click()}
            className="btn-secondary flex items-center gap-2 px-6 h-11"
          >
            <Upload className="w-4 h-4" /> Import Backup
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".json"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              if (!window.confirm('This will overwrite your current data. Are you sure?')) {
                e.target.value = '';
                return;
              }
              try {
                const result = await importData(file);
                setImportStatus({
                  type: 'success',
                  msg: `Restored ${result.keysRestored} data categories from ${new Date(result.exportedAt).toLocaleDateString()}.`,
                });
                setTimeout(() => window.location.reload(), 1500);
              } catch (err) {
                setImportStatus({ type: 'error', msg: err.message });
              }
              e.target.value = '';
            }}
          />
        </div>

        <AnimatePresence>
          {importStatus && (
            <motion.p
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`mt-4 text-sm font-medium px-3 py-2 rounded-lg ${
                importStatus.type === 'success'
                  ? 'bg-green-50 text-green-700 border border-green-200'
                  : 'bg-red-50 text-red-700 border border-red-200'
              }`}
            >
              {importStatus.type === 'success' ? '✓ ' : '✕ '}
              {importStatus.msg}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* Disclaimer */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-card p-6 border-l-4 border-l-emerald-400"
      >
        <div className="flex items-start gap-4">
          <div className="p-2.5 bg-emerald-50 rounded-xl flex-shrink-0">
            <Shield className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <h3 className="text-base font-bold text-gray-900 mb-2">Privacy & Data Disclaimer</h3>
            <div className="space-y-2 text-sm text-gray-600 leading-relaxed">
              <p>
                <span className="font-semibold text-gray-700">🔒 Your data is 100% private.</span> All your study progress, logs, and settings are stored
                <strong className="text-gray-800"> locally in your browser</strong> using localStorage. No data is ever sent to any server or shared with anyone.
              </p>
              <p>
                <span className="font-semibold text-gray-700">👤 No one else can see your data.</span> Each user's data stays on their own device. There is no backend, database, or cloud sync — your information never leaves your machine.
              </p>
              <p className="text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mt-2">
                <strong>⚠️ Important:</strong> Since data is stored in your browser, clearing your browser data or using a different browser/device will reset your progress. Consider periodically noting down important milestones.
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
