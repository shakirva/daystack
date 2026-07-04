import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Target, CalendarDays, BarChart2, Settings } from 'lucide-react';

const NAV = [
  { to: '/',         icon: LayoutDashboard, label: 'Today'    },
  { to: '/goals',    icon: Target,          label: 'Targets'  },
  { to: '/calendar', icon: CalendarDays,    label: 'Calendar' },
  { to: '/reports',  icon: BarChart2,       label: 'Reports'  },
  { to: '/settings', icon: Settings,        label: 'Settings' },
];

export const BottomNav: React.FC = () => (
  <nav className="fixed bottom-0 left-0 right-0 z-50 bg-navy-900/95 backdrop-blur border-t border-white/10 flex md:hidden">
    {NAV.map(({ to, icon: Icon, label }) => (
      <NavLink
        key={to}
        to={to}
        end={to === '/'}
        className={({ isActive }) =>
          `flex-1 flex flex-col items-center py-2 gap-0.5 text-xs transition-colors ${
            isActive ? 'text-gold-400' : 'text-gray-500 hover:text-gray-300'
          }`
        }
      >
        <Icon size={20} />
        <span>{label}</span>
      </NavLink>
    ))}
  </nav>
);
