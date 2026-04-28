import React, { useState, useRef, useEffect } from 'react';
import { Check, Plus, Trash2, Pencil, X, MoreHorizontal } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function GoalChecklistWidget({ goals = [], onToggle, onAdd, onUpdate, onDelete }) {
  const [isAdding, setIsAdding] = useState(false);
  const [newGoalText, setNewGoalText] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  const addInputRef = useRef(null);
  const editInputRef = useRef(null);

  // Focus inputs when they appear
  useEffect(() => {
    if (isAdding && addInputRef.current) addInputRef.current.focus();
  }, [isAdding]);

  useEffect(() => {
    if (editingId && editInputRef.current) editInputRef.current.focus();
  }, [editingId]);

  const handleAdd = () => {
    const text = newGoalText.trim();
    if (!text) return;
    onAdd(text);
    setNewGoalText('');
    setIsAdding(false);
  };

  const handleStartEdit = (goal) => {
    setEditingId(goal.id);
    setEditText(goal.text);
    setMenuOpen(false);
  };

  const handleSaveEdit = () => {
    const text = editText.trim();
    if (!text || !editingId) { setEditingId(null); return; }
    onUpdate(editingId, text);
    setEditingId(null);
    setEditText('');
  };

  const completedCount = goals.filter(g => g.completed).length;
  const progressPct = goals.length > 0 ? Math.round((completedCount / goals.length) * 100) : 0;

  return (
    <div className="glass-card p-6 col-span-12 lg:col-span-4 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-bold text-gray-800">Daily Goals</h3>
        <div className="relative">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center
                       text-gray-400 hover:text-gray-600 hover:border-gray-300 hover:bg-gray-50
                       transition-all duration-200"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
          {/* Dropdown menu */}
          <AnimatePresence>
            {menuOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -4 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 top-10 z-30 w-44 bg-white rounded-xl shadow-lg border border-gray-100 py-1.5 overflow-hidden"
              >
                <button
                  onClick={() => { setIsAdding(true); setMenuOpen(false); }}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-gray-700
                             hover:bg-blue-50 hover:text-blue-600 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add New Goal
                </button>
                <button
                  onClick={() => {
                    const incomplete = goals.filter(g => !g.completed);
                    if (incomplete.length > 0) handleStartEdit(incomplete[0]);
                    setMenuOpen(false);
                  }}
                  disabled={goals.length === 0}
                  className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-gray-700
                             hover:bg-amber-50 hover:text-amber-600 transition-colors disabled:opacity-40"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Edit Goals
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Progress summary */}
      <div className="flex items-center gap-3 mb-5">
        <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-blue-400 to-blue-500"
            initial={{ width: 0 }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          />
        </div>
        <span className="text-[10px] font-bold text-gray-400 min-w-[36px] text-right">
          {completedCount}/{goals.length}
        </span>
      </div>

      {/* Goal list */}
      <div className="space-y-1 flex-1 overflow-y-auto">
        <AnimatePresence mode="popLayout">
          {goals.map((goal, idx) => (
            <motion.div
              key={goal.id}
              layout
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12, height: 0, marginBottom: 0 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-2 py-2 px-2 rounded-xl group hover:bg-gray-50/60 transition-colors"
            >
              {/* Checkbox */}
              <button
                onClick={() => onToggle(goal.id)}
                className={`w-5 h-5 rounded-md border-2 transition-all flex items-center justify-center shrink-0 ${
                  goal.completed
                    ? 'bg-blue-500 border-blue-500 text-white shadow-sm shadow-blue-200'
                    : 'border-gray-200 hover:border-blue-300'
                }`}
              >
                {goal.completed && <Check className="w-3.5 h-3.5" />}
              </button>

              {/* Text / Edit mode */}
              {editingId === goal.id ? (
                <div className="flex-1 flex items-center gap-1.5">
                  <input
                    ref={editInputRef}
                    value={editText}
                    onChange={e => setEditText(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') handleSaveEdit();
                      if (e.key === 'Escape') setEditingId(null);
                    }}
                    className="flex-1 text-xs font-medium text-gray-700 bg-white border border-blue-200 rounded-lg px-2.5 py-1.5
                               outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300 transition-all"
                  />
                  <button
                    onClick={handleSaveEdit}
                    className="w-6 h-6 rounded-md bg-blue-500 text-white flex items-center justify-center hover:bg-blue-600 transition-colors"
                  >
                    <Check className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => setEditingId(null)}
                    className="w-6 h-6 rounded-md bg-gray-100 text-gray-500 flex items-center justify-center hover:bg-gray-200 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <>
                  <span className={`flex-1 text-xs font-medium transition-colors ${
                    goal.completed ? 'text-gray-400 line-through' : 'text-gray-700'
                  }`}>
                    {goal.text}
                  </span>

                  {/* Action buttons — visible on hover */}
                  <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                    <button
                      onClick={() => handleStartEdit(goal)}
                      className="w-6 h-6 rounded-md text-gray-400 hover:text-amber-500 hover:bg-amber-50 flex items-center justify-center transition-all"
                      title="Edit goal"
                    >
                      <Pencil className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => onDelete(goal.id)}
                      className="w-6 h-6 rounded-md text-gray-400 hover:text-red-500 hover:bg-red-50 flex items-center justify-center transition-all"
                      title="Delete goal"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>

                  {/* Mini progress bar */}
                  <div className="w-12 h-1.5 bg-gray-100 rounded-full overflow-hidden shrink-0 ml-1">
                    <div
                      className={`h-full transition-all duration-500 rounded-full ${
                        idx % 3 === 0 ? 'bg-blue-400' : idx % 3 === 1 ? 'bg-emerald-400' : 'bg-amber-400'
                      }`}
                      style={{ width: goal.completed ? '100%' : '30%' }}
                    />
                  </div>
                </>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Empty state */}
        {goals.length === 0 && !isAdding && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-8 text-center"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center mb-3">
              <Plus className="w-5 h-5 text-blue-400" />
            </div>
            <p className="text-xs font-medium text-gray-400 mb-3">No goals set for today</p>
            <button
              onClick={() => setIsAdding(true)}
              className="text-[11px] font-bold text-blue-500 hover:text-blue-600 transition-colors"
            >
              Add your first goal →
            </button>
          </motion.div>
        )}
      </div>

      {/* Add new goal input */}
      <AnimatePresence>
        {isAdding && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100">
              <input
                ref={addInputRef}
                value={newGoalText}
                onChange={e => setNewGoalText(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') handleAdd();
                  if (e.key === 'Escape') { setIsAdding(false); setNewGoalText(''); }
                }}
                placeholder="What's your goal?"
                className="flex-1 text-xs font-medium text-gray-700 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2
                           outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300 placeholder:text-gray-300 transition-all"
              />
              <button
                onClick={handleAdd}
                disabled={!newGoalText.trim()}
                className="w-8 h-8 rounded-lg bg-blue-500 text-white flex items-center justify-center
                           hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm shadow-blue-200"
              >
                <Plus className="w-4 h-4" />
              </button>
              <button
                onClick={() => { setIsAdding(false); setNewGoalText(''); }}
                className="w-8 h-8 rounded-lg bg-gray-100 text-gray-500 flex items-center justify-center
                           hover:bg-gray-200 transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quick add button at bottom (always visible when not adding) */}
      {!isAdding && goals.length > 0 && (
        <button
          onClick={() => setIsAdding(true)}
          className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-center gap-1.5
                     text-[11px] font-bold text-gray-400 hover:text-blue-500 transition-colors w-full group"
        >
          <Plus className="w-3.5 h-3.5 group-hover:rotate-90 transition-transform duration-200" />
          Add Goal
        </button>
      )}
    </div>
  );
}
