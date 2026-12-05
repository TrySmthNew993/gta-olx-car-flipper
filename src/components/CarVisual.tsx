import React, { useState } from 'react';
import { CAR_CLASS_LABELS } from '../game/catalog';
import type { CarInstance } from '../game/types';

interface CarVisualProps {
  car: CarInstance;
  compact?: boolean;
}

export const CarVisual: React.FC<CarVisualProps> = ({ car, compact = false }) => {
  const [imgError, setImgError] = useState(false);

  const isDirty = car.cleanliness < 60;
  const isDamaged = car.condition < 55;
  const isLuxury = car.carClass === 'luxury';
  const isSupercar = car.carClass === 'supercar';

  const classBadgeStyle = isLuxury
    ? 'border border-amber-400/50 bg-amber-950/80 text-amber-200'
    : isSupercar
    ? 'border border-rose-400/50 bg-rose-950/80 text-rose-200'
    : 'border border-slate-700/80 bg-slate-950/80 text-slate-200';

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-slate-800 bg-slate-950 ${
        compact ? 'h-40 sm:h-44' : 'h-48 sm:h-52'
      }`}
    >
      {/* Real Car Photo */}
      {!imgError && car.image ? (
        <img
          src={car.image}
          alt={`${car.brand} ${car.name}`}
          loading="lazy"
          onError={() => setImgError(true)}
          className={`h-full w-full object-cover transition-all duration-300 ${
            isDirty ? 'sepia-[0.22] brightness-90 contrast-95' : ''
          }`}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-900 to-slate-950 p-4 text-center">
          <div>
            <p className="text-sm font-bold text-slate-300">
              {car.brand} {car.name}
            </p>
            <p className="text-xs text-slate-500">{car.year}</p>
          </div>
        </div>
      )}

      {/* Top & bottom gradient scrims for crisp badge legibility */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-slate-950/85 via-slate-950/35 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent" />

      {/* Top badges */}
      <div className="absolute inset-x-2.5 top-2.5 z-10 flex items-center justify-between gap-2 text-[11px]">
        <span className={`rounded-md px-2 py-0.5 font-semibold backdrop-blur-sm ${classBadgeStyle}`}>
          {CAR_CLASS_LABELS[car.carClass]} • {car.year}
        </span>

        <div className="flex flex-wrap items-center justify-end gap-1">
          {car.tuningLevel > 0 && (
            <span className="rounded-md border border-purple-400/50 bg-purple-950/80 px-1.5 py-0.5 font-bold text-purple-200 backdrop-blur-sm">
              Stage {car.tuningLevel}
            </span>
          )}
          {isDirty && (
            <span className="rounded-md border border-amber-500/40 bg-amber-950/80 px-1.5 py-0.5 font-semibold text-amber-200 backdrop-blur-sm">
              Брудна
            </span>
          )}
          {isDamaged && (
            <span className="rounded-md border border-rose-500/50 bg-rose-950/80 px-1.5 py-0.5 font-semibold text-rose-200 backdrop-blur-sm">
              Дим
            </span>
          )}
        </div>
      </div>

      {/* Bottom color & plate badges */}
      <div className="absolute inset-x-2.5 bottom-2.5 z-10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 rounded-md border border-slate-700/80 bg-slate-950/80 px-2 py-0.5 text-[10px] font-medium text-slate-200 backdrop-blur-sm">
          <span
            className="h-2.5 w-2.5 shrink-0 rounded-full border border-white/40"
            style={{ backgroundColor: car.colorHex }}
          />
          <span className="max-w-[115px] truncate">{car.colorName}</span>
        </div>

        <div className="rounded border border-slate-700 bg-slate-950/90 px-1.5 py-0.5 font-mono text-[10px] tracking-wider text-slate-200 backdrop-blur-sm">
          {car.plate}
        </div>
      </div>
    </div>
  );
};
