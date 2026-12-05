import React from 'react';
import { CAR_CLASS_LABELS } from '../game/catalog';
import type { CarInstance } from '../game/types';

interface CarVisualProps {
  car: CarInstance;
  compact?: boolean;
}

export const CarVisual: React.FC<CarVisualProps> = ({ car, compact = false }) => {
  const isDirty = car.cleanliness < 60;
  const isDamaged = car.condition < 55;
  const hasSpoiler = car.tuningLevel >= 1;
  const hasSportRims = car.tuningLevel >= 2;
  const hasNeon = car.tuningLevel >= 3;

  const bodyShapeByClass = () => {
    switch (car.carClass) {
      case 'economy':
        return 'M 42 78 L 58 50 L 122 48 L 152 72 L 166 76 L 166 96 L 34 96 L 34 82 Z';
      case 'suv':
        return 'M 32 76 L 46 44 L 146 44 L 166 72 L 170 96 L 30 96 L 30 80 Z';
      case 'muscle':
        return 'M 28 76 L 56 50 L 116 49 L 154 68 L 172 74 L 172 96 L 28 96 Z';
      case 'sports':
      case 'supercar':
        return 'M 26 80 L 62 52 L 122 50 L 162 72 L 176 80 L 174 96 L 26 96 Z';
      case 'sedan':
      default:
        return 'M 32 78 L 56 49 L 124 49 L 154 71 L 170 76 L 170 96 L 30 96 L 30 82 Z';
    }
  };

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 ${
        compact ? 'h-28 p-2' : 'h-36 p-3'
      }`}
    >
      {/* Subtle garage floor glow */}
      <div
        className="pointer-events-none absolute inset-x-4 bottom-2 h-4 rounded-full blur-md transition-all"
        style={{
          backgroundColor: hasNeon ? car.colorHex : 'rgba(15, 23, 42, 0.7)',
          opacity: hasNeon ? 0.55 : 0.4,
        }}
      />

      {/* Top badges */}
      <div className="relative z-10 flex items-center justify-between text-[11px]">
        <span className="rounded bg-slate-800/90 px-2 py-0.5 font-medium text-slate-300">
          {CAR_CLASS_LABELS[car.carClass]} • {car.year}
        </span>
        <div className="flex items-center gap-1">
          {car.tuningLevel > 0 && (
            <span className="rounded bg-purple-500/20 px-1.5 py-0.5 font-semibold text-purple-300 border border-purple-500/30">
              Stage {car.tuningLevel}
            </span>
          )}
          {isDamaged && (
            <span className="rounded bg-amber-500/20 px-1.5 py-0.5 font-semibold text-amber-300 border border-amber-500/30">
              Дим
            </span>
          )}
        </div>
      </div>

      {/* Car SVG */}
      <svg viewBox="0 0 200 118" className="relative z-10 mx-auto h-full w-full max-w-[220px]">
        {/* Road line */}
        <line x1="14" y1="98" x2="186" y2="98" stroke="#334155" strokeWidth="2" strokeLinecap="round" />

        {/* Spoiler */}
        {hasSpoiler && (
          <path d="M 32 75 L 25 60 L 40 60 L 38 75 Z" fill="#0f172a" stroke="#64748b" strokeWidth="1.5" />
        )}

        {/* Main car body */}
        <path
          d={bodyShapeByClass()}
          fill={car.colorHex}
          stroke="#0f172a"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {/* Windows */}
        <path
          d="M 62 53 L 118 53 L 142 71 L 54 71 Z"
          fill="#0f172a"
          fillOpacity="0.82"
          stroke="#334155"
          strokeWidth="1.2"
        />
        <line x1="92" y1="53" x2="92" y2="71" stroke="#334155" strokeWidth="1.5" />

        {/* Headlight & taillight */}
        <rect x="163" y="77" width="8" height="5" rx="2" fill="#fef08a" />
        <rect x="28" y="78" width="6" height="5" rx="1.5" fill="#ef4444" />

        {/* Dirt specks if unclean */}
        {isDirty && (
          <g fill="#78350f" fillOpacity="0.65">
            <circle cx="72" cy="88" r="2.5" />
            <circle cx="84" cy="91" r="1.8" />
            <circle cx="115" cy="87" r="2.8" />
            <circle cx="132" cy="90" r="2.1" />
            <circle cx="98" cy="82" r="1.7" />
          </g>
        )}

        {/* Damage dent marks if poor condition */}
        {isDamaged && (
          <g stroke="#fbbf24" strokeWidth="1.6" strokeLinecap="round" fill="none">
            <path d="M 140 76 L 146 82 M 146 76 L 140 82" />
            <path d="M 155 62 Q 160 55 154 48" stroke="#94a3b8" strokeOpacity="0.7" />
            <path d="M 162 60 Q 168 52 161 44" stroke="#94a3b8" strokeOpacity="0.5" />
          </g>
        )}

        {/* Wheels */}
        {[58, 144].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy="96" r="13" fill="#09090b" stroke="#1e293b" strokeWidth="2" />
            <circle
              cx={cx}
              cy="96"
              r="7.5"
              fill={hasSportRims ? '#38bdf8' : '#94a3b8'}
              fillOpacity={hasSportRims ? 0.35 : 0.25}
              stroke={hasSportRims ? '#2dd4bf' : '#cbd5e1'}
              strokeWidth="1.5"
            />
            <circle cx={cx} cy="96" r="2.5" fill="#e2e8f0" />
          </g>
        ))}
      </svg>

      {/* License plate badge */}
      <div className="absolute bottom-2 right-2 z-10 rounded border border-slate-700 bg-slate-950/90 px-1.5 py-0.5 font-mono text-[10px] tracking-wider text-slate-300">
        {car.plate}
      </div>
    </div>
  );
};
