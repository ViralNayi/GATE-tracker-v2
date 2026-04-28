import React from 'react';
import { Bell } from 'lucide-react';

export default function DashboardHeader({ name = "User" }) {
  const today = new Date();
  const options = { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: 'numeric' };
  const formattedDate = today.toLocaleDateString('en-US', options);

  return (
    <div className="flex justify-between items-start mb-8">
      <div>
        <h1 className="text-4xl font-bold text-gray-900 tracking-tight mb-2">Welcome, {name}</h1>
        <p className="text-gray-500 font-medium">Daily overview, {formattedDate}</p>
      </div>
      <button className="p-3 bg-white/60 rounded-full shadow-sm hover:shadow-md transition-all text-gray-400 hover:text-gray-600 border border-white/50">
        <Bell className="w-5 h-5" />
      </button>
    </div>
  );
}
