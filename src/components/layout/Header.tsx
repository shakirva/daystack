import React from 'react';
import { useSettingsStore } from '../../store/settingsStore';
import { greetingByHour } from '../../utils/dateUtils';
import { Zap } from 'lucide-react';

export const Header: React.FC = () => {
  const name = useSettingsStore(s => s.userName);
  return (
    <header className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-navy-900/80 backdrop-blur sticky top-0 z-30 md:hidden">
      <div className="flex items-center gap-2">
        <Zap className="text-gold-400" size={20} />
        <span className="font-display font-bold text-lg text-white">DayStack</span>
      </div>
      <div className="text-right">
        <p className="text-xs text-gray-400">{greetingByHour(name)}</p>
      </div>
    </header>
  );
};
