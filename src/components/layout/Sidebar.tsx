import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Target, CalendarDays, BarChart2, Settings, Zap } from 'lucide-react';

const NAV = [
  { to: '/',         icon: LayoutDashboard, label: 'Today'    },
  { to: '/goals',    icon: Target,          label: 'Goals'    },
  { to: '/calendar', icon: CalendarDays,    label: 'Calendar' },
  { to: '/reports',  icon: BarChart2,       label: 'Reports'  },
  { to: '/settings', icon: Settings,        label: 'Settings' },
];

export const Sidebar: React.FC = () => (
  <aside className="hidden md:flex flex-col w-60 min-h-screen bg-navy-900/80 border-r border-white/10 p-4 gap-1 fixed top-0 left-0 z-40">
    <div className="flex items-center gap-2 px-3 py-4 mb-4">
      <Zap className="text-gold-400" size={24} />
      <span className="font-display font-bold text-xl text-white">DayStack</span>
    </div>
    {NAV.map(({ to, icon: Icon, label }) => (
      <NavLink
        key={to}
        to={to}
        end={to === '/'}
        className={({ isActive }) =>
          `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
            isActive
              ? 'bg-gold-500/20 text-gold-400 border border-gold-500/30'
              : 'text-gray-400 hover:text-white hover:bg-white/5'
          }`
        }
      >
        <Icon size={18} />
        {label}
      </NavLink>
    ))}
  </aside>
);
