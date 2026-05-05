import React from 'react';

interface ScoreRingProps {
  pct: number;
  earned: number;
  max: number;
  size?: number;
}

export const ScoreRing: React.FC<ScoreRingProps> = ({ pct, earned, max, size = 140 }) => {
  const r = 44;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  const color = pct >= 75 ? '#10b981' : pct >= 50 ? '#f59e0b' : '#f43f5e';

  return (
    <div className="flex flex-col items-center gap-2">
      <svg width={size} height={size} viewBox="0 0 100 100" className="-rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" stroke="#1e293b" strokeWidth="8" />
        <circle
          cx="50" cy="50" r={r}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1s ease' }}
        />
      </svg>
      <div className="text-center -mt-2">
        <p className="font-display font-bold text-3xl text-white">{pct}%</p>
        <p className="text-xs text-gray-400">{earned} / {max} pts</p>
      </div>
    </div>
  );
};
