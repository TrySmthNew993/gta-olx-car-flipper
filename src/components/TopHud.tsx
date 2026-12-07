import React from 'react';
import { Calendar, DollarSign, RotateCcw, ShieldAlert, Siren, Star, Sun } from 'lucide-react';
import { getBribeCost, getPoliceStars } from '../game/marketEngine';
import type { PlayerState } from '../game/types';

interface TopHudProps {
  state: PlayerState;
  onAdvanceDay: () => void;
  onBribePolice: () => void;
  onResetGame: () => void;
}

export const TopHud: React.FC<TopHudProps> = ({
  state,
  onAdvanceDay,
  onBribePolice,
  onResetGame,
}) => {
  const stars = getPoliceStars(state.policeHeat);
  const bribeCost = getBribeCost(
    state.policeHeat,
    state.perks.includes('police_insider'),
    state.money
  );

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-slate-950/95 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-3 py-2.5 sm:px-4 sm:py-3">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
          {/* Top row: Brand + Balance + Next Day + Reset */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
              <img
                src="./logo.svg"
                alt="АвтоПерекуп"
                className="h-9 w-9 shrink-0 rounded-xl border border-slate-700/80 bg-white object-cover shadow-md sm:h-10 sm:w-10"
              />
              <div className="min-w-0">
                <h1 className="truncate text-sm font-extrabold tracking-tight text-white sm:text-lg">
                  АвтоПерекуп: <span className="text-teal-400">Тіньовий OLX</span>
                </h1>
                <p className="hidden text-xs text-slate-400 sm:block">
                  Лос-Сантос • Легальні та «гарячі» тачки
                </p>
              </div>
            </div>

            {/* Mobile-first compact right controls (stays visible on desktop via lg:hidden or unified) */}
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 lg:hidden">
              <div className="flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-950/40 px-2.5 py-1.5">
                <DollarSign className="h-3.5 w-3.5 text-emerald-400" />
                <span className="font-mono text-xs font-bold text-emerald-300 sm:text-sm">
                  {state.money.toLocaleString()}
                </span>
              </div>

              <button
                onClick={onAdvanceDay}
                className="flex min-h-[36px] items-center gap-1 rounded-lg bg-teal-500 px-2.5 py-1.5 text-xs font-bold text-slate-950 shadow-md shadow-teal-500/20 transition hover:bg-teal-400 active:scale-95 sm:px-3.5 sm:text-sm"
              >
                <Sun className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                <span className="sm:hidden">+1 день</span>
                <span className="hidden sm:inline">Наступний день</span>
              </button>

              <button
                onClick={onResetGame}
                className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-slate-800 bg-slate-900 p-1.5 text-slate-400 transition hover:border-slate-700 hover:text-slate-200"
                title="Почати нову гру"
                aria-label="Почати нову гру"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Second bar on mobile / inline stats + controls on desktop */}
          <div className="flex flex-wrap items-center justify-between gap-2 lg:justify-end lg:gap-3">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              {/* Desktop Balance */}
              <div className="hidden items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-950/40 px-3 py-1.5 lg:flex">
                <DollarSign className="h-4 w-4 text-emerald-400" />
                <span className="font-mono text-sm font-bold text-emerald-300">
                  {state.money.toLocaleString()}
                </span>
              </div>

              {/* Day & Deals counter */}
              <div
                className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 sm:gap-1.5 sm:px-3 sm:py-1.5"
                title="День автоматично переходить на наступний після 2 угод"
              >
                <Calendar className="h-3.5 w-3.5 text-sky-400 sm:h-4 sm:w-4" />
                <span className="text-xs font-semibold text-slate-200 sm:text-sm">
                  День {state.day}
                </span>
                <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] font-bold text-teal-300">
                  {state.dealsToday ?? 0}/2
                </span>
              </div>

              {/* Reputation */}
              <div
                className="flex items-center gap-1 rounded-lg border border-amber-500/30 bg-amber-950/30 px-2 py-1 sm:gap-1.5 sm:px-3 sm:py-1.5"
                title="Рейтинг на OLX впливає на щедрість покупців"
              >
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400 sm:h-4 sm:w-4" />
                <span className="text-xs font-semibold text-amber-200 sm:text-sm">
                  {state.reputation.toFixed(2)}
                </span>
              </div>

              {/* GTA Wanted Stars */}
              <div
                className={`flex items-center gap-1.5 rounded-lg border px-2 py-1 sm:gap-2 sm:px-3 sm:py-1.5 ${
                  stars >= 3
                    ? 'border-rose-500/60 bg-rose-950/50 animate-pulse'
                    : 'border-slate-700 bg-slate-900'
                }`}
                title={`Рівень уваги поліції: ${state.policeHeat}%`}
              >
                <Siren className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${stars > 0 ? 'text-rose-400' : 'text-slate-500'}`} />
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((idx) => (
                    <Star
                      key={idx}
                      className={`h-3 w-3 sm:h-3.5 sm:w-3.5 ${
                        idx <= stars ? 'fill-rose-500 text-rose-400' : 'text-slate-700'
                      }`}
                    />
                  ))}
                </div>
                <span className="font-mono text-[11px] text-slate-400 sm:text-xs">{state.policeHeat}%</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {state.policeHeat > 0 && (
                <button
                  onClick={onBribePolice}
                  disabled={state.bribedToday || state.money < bribeCost}
                  className="flex items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/15 px-2.5 py-1 text-[11px] font-semibold text-rose-200 transition hover:bg-rose-500/25 disabled:cursor-not-allowed disabled:opacity-40 sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-xs"
                  title="Збити рівень розшуку через знайомих у відділку (1 раз на день)"
                >
                  <ShieldAlert className="h-3.5 w-3.5" />
                  {state.bribedToday
                    ? 'Відкуп використано'
                    : `Замʼяти ($${bribeCost.toLocaleString()})`}
                </button>
              )}

              {/* Desktop Advance Day & Reset */}
              <button
                onClick={onAdvanceDay}
                className="hidden items-center gap-1.5 rounded-lg bg-teal-500 px-3.5 py-1.5 text-sm font-bold text-slate-950 shadow-md shadow-teal-500/20 transition hover:bg-teal-400 active:scale-95 lg:flex"
              >
                <Sun className="h-4 w-4" />
                Наступний день
              </button>

              <button
                onClick={onResetGame}
                className="hidden rounded-lg border border-slate-800 bg-slate-900 p-2 text-slate-400 transition hover:border-slate-700 hover:text-slate-200 lg:flex"
                title="Почати нову гру"
                aria-label="Почати нову гру"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
