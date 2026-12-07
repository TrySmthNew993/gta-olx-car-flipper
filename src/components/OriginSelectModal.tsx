import React, { useState } from 'react';
import { Sparkles, Trash2, X } from 'lucide-react';
import { CAREER_ORIGINS } from '../game/catalog';
import type { CareerOriginId } from '../game/types';

interface OriginSelectModalProps {
  prestigeUnlocked?: boolean;
  prestigeLevel?: number;
  isPrestigeUpgrade?: boolean;
  onSelect: (originId: CareerOriginId, keepPrestige: boolean) => void;
  onFullReset?: () => void;
  onClose: () => void;
}

export const OriginSelectModal: React.FC<OriginSelectModalProps> = ({
  prestigeUnlocked = false,
  prestigeLevel = 0,
  isPrestigeUpgrade = false,
  onSelect,
  onFullReset,
  onClose,
}) => {
  const [keepPrestige, setKeepPrestige] = useState(true);
  const canUsePrestigeOrigins = isPrestigeUpgrade || (prestigeUnlocked && keepPrestige);
  const visibleOrigins = CAREER_ORIGINS.filter(
    (origin) => !origin.requiresPrestige || canUsePrestigeOrigins
  );
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/85 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="safe-bottom max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-2xl border border-slate-700 bg-slate-900 p-5 shadow-2xl sm:rounded-2xl sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="rounded-xl bg-teal-500/20 p-2 text-teal-400">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-white">Нова карʼєра перекупа</h3>
              <p className="text-xs text-slate-400">
                Оберіть стартовий сценарій для нового забігу
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!isPrestigeUpgrade && prestigeLevel > 0 && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/35 bg-amber-950/25 px-3.5 py-2.5 text-xs">
            <span className="font-semibold text-amber-200">
              Режим нової карʼєри (Престиж {prestigeLevel}):
            </span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setKeepPrestige(true)}
                className={`rounded-lg px-2.5 py-1 font-bold transition ${
                  keepPrestige
                    ? 'bg-amber-500 text-slate-950'
                    : 'border border-slate-700 bg-slate-900 text-slate-300'
                }`}
              >
                З Престижем ({prestigeLevel})
              </button>
              <button
                type="button"
                onClick={() => setKeepPrestige(false)}
                className={`rounded-lg px-2.5 py-1 font-bold transition ${
                  !keepPrestige
                    ? 'bg-teal-500 text-slate-950'
                    : 'border border-slate-700 bg-slate-900 text-slate-300'
                }`}
              >
                Без Престижу (0)
              </button>
            </div>
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          {visibleOrigins.map((origin) => (
            <button
              key={origin.id}
              onClick={() => onSelect(origin.id, keepPrestige)}
              className="flex flex-col justify-between rounded-2xl border border-slate-700 bg-slate-950/80 p-4 text-left transition hover:border-teal-400 hover:bg-slate-800/80 active:scale-[0.99]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-extrabold text-white">{origin.title}</span>
                  <span className="rounded bg-teal-500/20 px-2 py-0.5 text-[10px] font-bold text-teal-300">
                    {origin.badge}
                  </span>
                </div>
                <p className="mt-1 text-xs font-semibold text-emerald-400">{origin.subtitle}</p>
                <p className="mt-2 text-xs text-slate-400">{origin.description}</p>
                <div className="mt-2.5 space-y-1 text-[11px]">
                  {origin.pros.map((p) => (
                    <p key={p} className="text-emerald-300">
                      + {p}
                    </p>
                  ))}
                  {origin.cons.map((c) => (
                    <p key={c} className="text-rose-300">
                      − {c}
                    </p>
                  ))}
                </div>
              </div>
              <span className="mt-3 text-xs font-bold text-teal-300">Почати цей шлях →</span>
            </button>
          ))}
        </div>

        {onFullReset && (
          <div className="mt-4 flex flex-col items-center justify-between gap-2 rounded-xl border border-rose-500/30 bg-rose-950/20 px-4 py-3 sm:flex-row">
            <span className="text-xs text-rose-200">
              Хочете очистити абсолютно весь прогрес, Престиж та збереження?
            </span>
            <button
              type="button"
              onClick={onFullReset}
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-xl border border-rose-500/50 bg-rose-500/20 px-3 py-1.5 text-xs font-bold text-rose-200 transition hover:bg-rose-500/35"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Повне скидання даних
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
