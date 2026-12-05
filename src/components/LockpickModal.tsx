import React, { useEffect, useRef, useState } from 'react';
import { KeyRound, ShieldAlert, X } from 'lucide-react';
import type { MarketListing } from '../game/types';

interface LockpickModalProps {
  listing: MarketListing;
  onComplete: (success: boolean) => void;
  onCancel: () => void;
}

export const LockpickModal: React.FC<LockpickModalProps> = ({
  listing,
  onComplete,
  onCancel,
}) => {
  const [pinIndex, setPinIndex] = useState(0);
  const [cursor, setCursor] = useState(10);
  const [statusText, setStatusText] = useState(
    'Торкніться екрана або натисніть Пробіл у зеленій зоні!'
  );
  const [failed, setFailed] = useState(false);
  const dirRef = useRef(1);
  const cursorRef = useRef(10);

  // Target zones per pin (tighter for harder cars)
  const isHighTier =
    listing.car.carClass === 'luxury' ||
    listing.car.carClass === 'sports' ||
    listing.car.carClass === 'supercar';
  const zoneWidth = isHighTier ? 20 : 26;
  const speed = isHighTier ? 1.85 : 1.35;
  const zones = [36, 52, 26];
  const currentZoneStart = zones[pinIndex] ?? 36;
  const currentZoneEnd = currentZoneStart + zoneWidth;

  useEffect(() => {
    if (failed) return;
    let rafId = 0;
    const tick = () => {
      let next = cursorRef.current + dirRef.current * speed;
      if (next >= 96) {
        next = 96;
        dirRef.current = -1;
      } else if (next <= 4) {
        next = 4;
        dirRef.current = 1;
      }
      cursorRef.current = next;
      setCursor(next);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [failed, speed, pinIndex]);

  const handleAttempt = () => {
    if (failed) return;
    const pos = cursorRef.current;
    if (pos >= currentZoneStart && pos <= currentZoneEnd) {
      if (pinIndex >= 2) {
        onComplete(true);
      } else {
        setPinIndex((prev) => prev + 1);
        setStatusText(`Пін ${pinIndex + 1} відкрито! Залишилось ${2 - pinIndex}.`);
      }
    } else {
      setFailed(true);
      setStatusText('ХРУСЬ! Відмичка зламалась, сигналізація виє на весь квартал!');
      setTimeout(() => {
        onComplete(false);
      }, 900);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        handleAttempt();
      } else if (e.code === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/80 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="safe-bottom w-full max-w-md rounded-t-2xl border border-rose-500/40 bg-slate-900 p-5 shadow-2xl shadow-rose-950/50 sm:rounded-2xl sm:p-6">
        <div className="mb-4 flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="rounded-xl bg-rose-500/20 p-2.5 text-rose-400">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white sm:text-lg">
                Злом замка: {listing.car.brand} {listing.car.name}
              </h3>
              <p className="text-xs text-slate-400">Уявний перегін • Пін {pinIndex + 1} з 3</p>
            </div>
          </div>
          <button
            onClick={onCancel}
            className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Pin progress */}
        <div className="mb-5 grid grid-cols-3 gap-2">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className={`h-2 rounded-full transition-all ${
                idx < pinIndex
                  ? 'bg-emerald-400'
                  : idx === pinIndex
                  ? 'bg-amber-400 animate-pulse'
                  : 'bg-slate-800'
              }`}
            />
          ))}
        </div>

        {/* Interactive Timing Bar (tap directly or use button) */}
        <div
          role="button"
          tabIndex={0}
          onPointerDown={(e) => {
            e.preventDefault();
            handleAttempt();
          }}
          className="relative mb-4 h-14 w-full cursor-pointer select-none overflow-hidden rounded-xl border border-slate-700 bg-slate-950"
        >
          {/* Green target zone */}
          <div
            className="absolute inset-y-0 border-x-2 border-emerald-400 bg-emerald-500/30"
            style={{
              left: `${currentZoneStart}%`,
              width: `${zoneWidth}%`,
            }}
          />
          {/* Moving cursor */}
          <div
            className={`absolute inset-y-1 w-2.5 -translate-x-1/2 rounded-full shadow-lg ${
              failed ? 'bg-rose-500' : 'bg-white'
            }`}
            style={{ left: `${cursor}%` }}
          />
        </div>

        <p
          className={`mb-5 text-center text-sm font-medium ${
            failed ? 'text-rose-400' : 'text-slate-300'
          }`}
        >
          {statusText}
        </p>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              handleAttempt();
            }}
            disabled={failed}
            className="min-h-[48px] flex-1 select-none rounded-xl bg-rose-500 py-3 text-sm font-bold text-white shadow-lg shadow-rose-500/20 transition hover:bg-rose-400 active:scale-95 disabled:opacity-50"
          >
            Зламати пін
          </button>
          <button
            type="button"
            onClick={onCancel}
            disabled={failed}
            className="min-h-[48px] rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm font-semibold text-slate-300 hover:bg-slate-700"
          >
            Відійти
          </button>
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-lg bg-slate-950/70 p-2.5 text-xs text-slate-400">
          <ShieldAlert className="h-4 w-4 shrink-0 text-amber-400" />
          <span>Невдача скасує наводку та додасть +15% уваги поліції. Успіх: +10%.</span>
        </div>
      </div>
    </div>
  );
};
