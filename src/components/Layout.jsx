import React from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, CheckSquare, BookOpen, AlertTriangle, Target, Settings, Brain } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const NAV_ITEMS = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/tracker', label: 'Tracker', icon: CheckSquare },
  { path: '/subjects', label: 'Subjects', icon: BookOpen },
  { path: '/errors', label: 'Errors', icon: AlertTriangle },
  { path: '/mocks', label: 'Mocks', icon: Target },
  { path: '/settings', label: 'Settings', icon: Settings },
];

export default function Layout() {
  const location = useLocation();

  return (
    <div className="min-h-screen flex text-gray-800 font-sans selection:bg-brand-blue/20">
      {/* ── Desktop Sidebar ── */}
      <aside className="w-[88px] glass-sidebar flex-col items-center py-8 fixed left-0 top-0 bottom-0 z-50 hidden lg:flex">
        {/* Logo / Avatar */}
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center mb-10 shadow-lg shadow-blue-500/20">
          <Brain className="w-6 h-6 text-white" />
        </div>

        {/* Nav Items */}
        <nav className="flex-1 flex flex-col items-center gap-2">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                `relative w-12 h-12 flex items-center justify-center rounded-2xl transition-all duration-300 group ${
                  isActive
                    ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/25'
                    : 'text-gray-400 hover:bg-gray-100/60 hover:text-gray-700'
                }`
              }
            >
              <item.icon className="w-[22px] h-[22px]" />
              {/* Tooltip */}
              <span className="absolute left-full ml-3 px-3 py-1.5 bg-gray-900 text-white text-xs font-semibold rounded-lg opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap shadow-lg z-[60]">
                {item.label}
              </span>
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* ── Main Content ── */}
      <main className="flex-1 lg:ml-[88px] px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10 pb-24 lg:pb-10 transition-all duration-300">
        <div className="max-w-7xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* ── Mobile Bottom Navigation ── */}
      <nav className="mobile-bottom-nav flex lg:hidden items-center justify-around">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 py-1.5 px-2 rounded-xl transition-all duration-200 min-w-[52px] ${
                isActive
                  ? 'text-blue-600'
                  : 'text-gray-400 active:text-gray-600'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <item.icon className={`w-5 h-5 transition-transform duration-200 ${isActive ? 'scale-110' : ''}`} />
                <span className={`text-[10px] font-semibold leading-none ${isActive ? 'font-bold' : ''}`}>
                  {item.label}
                </span>
                {isActive && (
                  <motion.div
                    layoutId="mobile-nav-indicator"
                    className="absolute -top-0.5 w-8 h-[3px] bg-blue-500 rounded-full"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
