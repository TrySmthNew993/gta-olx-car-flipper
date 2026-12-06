import React from 'react';
import { KeyRound, Lock, ShieldAlert, Skull } from 'lucide-react';
import { calculateMarketValue } from '../game/carGenerator';
import { getHeistPlan, HEIST_STAGE_LABELS } from '../game/heistEngine';
import type { MarketListing } from '../game/types';
import { CarVisual } from './CarVisual';

interface ShadowMarketProps {
  listings: MarketListing[];
  playerMoney: number;
  garageFull: boolean;
  hasProCracker: boolean;
  shadowUnlocked: boolean;
  dealershipActive?: boolean;
  onStartSteal: (listing: MarketListing) => void;
}

export const ShadowMarket: React.FC<ShadowMarketProps> = ({
  listings,
  playerMoney,
  garageFull,
  hasProCracker,
  shadowUnlocked,
  dealershipActive = false,
  onStartSteal,
}) => {
  if (!shadowUnlocked) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-8 text-center sm:p-12">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-500/30 bg-rose-950/50 text-rose-400">
          <Lock className="h-7 w-7" />
        </div>
        <h2 className="text-lg font-extrabold text-white">Тіньовий Чат заблоковано</h2>
        <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-slate-400 sm:text-sm">
          Ви стартували як <strong className="text-teal-300">Чесний Перекуп</strong>, тож у вас
          поки немає контактів у кримінальному світі. Продавайте легальні авто на OLX — згодом
          випадковий покупець надішле вам закрите запрошення!
        </p>
      </div>
    );
  }
  return (
    <div className="space-y-5">
      {/* Darknet Warning Banner */}
      <div className="flex flex-col gap-3 rounded-2xl border border-rose-500/40 bg-gradient-to-r from-rose-950/60 via-slate-900 to-amber-950/40 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-rose-500/20 p-2.5 text-rose-400">
            <Skull className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-white">
              Тіньовий Чат • «Гарячі» наводки
            </h2>
            <p className="text-xs text-slate-300">
              Чим дорожча тачка — тим складніший захист (до 6 етапів: смарт-ключ, сигналізація,
              код ЕБУ, GPS-глушник, замок і запалювання) під одним спільним таймером без скидання!
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-950/40 px-3 py-2 text-xs font-semibold text-amber-200">
          <ShieldAlert className="h-4 w-4 text-amber-400" />
          {hasProCracker ? 'Програматор PRO активний' : 'Рівні захисту 1/4 – 4/4'}
        </div>
      </div>

      {/* Shadow Leads Grid */}
      <div className="grid gap-4 sm:grid-cols-2">
        {listings.map((listing) => {
          const { car } = listing;
          const potentialValue = calculateMarketValue({ ...car, vinClean: true });
          const plan = getHeistPlan(car, hasProCracker);
          const effectiveAsking = dealershipActive
            ? Math.round((listing.askingPrice * 1.2) / 50) * 50
            : listing.askingPrice;
          const canAfford = playerMoney >= effectiveAsking;

          const securityBadgeColor =
            plan.securityLevel === 4
              ? 'border-rose-500/50 bg-rose-950/70 text-rose-200'
              : plan.securityLevel === 3
              ? 'border-amber-500/50 bg-amber-950/70 text-amber-200'
              : plan.securityLevel === 2
              ? 'border-sky-500/40 bg-sky-950/60 text-sky-200'
              : 'border-emerald-500/40 bg-emerald-950/60 text-emerald-200';

          return (
            <div
              key={listing.id}
              className={`flex flex-col justify-between rounded-2xl border p-4 transition ${
                listing.sold
                  ? 'border-slate-800/50 bg-slate-900/30 opacity-50'
                  : 'border-rose-500/30 bg-slate-900 hover:border-rose-500/60'
              }`}
            >
              <div>
                <CarVisual car={car} compact />

                <div className="mt-3 flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[10px] font-bold uppercase ${securityBadgeColor}`}
                      >
                        <Lock className="h-3 w-3" />
                        Захист {plan.securityLevel}/4
                      </span>
                      <span className="text-[11px] font-medium text-slate-400">
                        {plan.label} • ⏱ {plan.totalSeconds}с
                      </span>
                    </div>
                    <h3 className="mt-1 font-bold text-white">
                      {car.brand} {car.name} ({car.year})
                    </h3>
                    <p className="text-xs font-medium text-amber-300">{listing.title}</p>
                  </div>

                  <div className="shrink-0 text-right">
                    <span className="block text-[10px] uppercase text-slate-400">
                      Ціна наводки {dealershipActive ? '(+20%)' : ''}
                    </span>
                    <span className="font-mono text-lg font-extrabold text-rose-400">
                      ${effectiveAsking.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Security Stages Tags */}
                <div className="mt-2.5 flex flex-wrap gap-1">
                  {plan.stages.map((st, idx) => (
                    <span
                      key={st}
                      className="rounded-md border border-slate-700 bg-slate-950 px-2 py-0.5 text-[10px] font-semibold text-slate-300"
                    >
                      {idx + 1}. {HEIST_STAGE_LABELS[st]}
                    </span>
                  ))}
                </div>

                <p className="mt-2 text-xs text-slate-400">{listing.description}</p>

                <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-slate-950/80 p-2.5 text-center text-xs">
                  <div>
                    <span className="block text-[10px] text-slate-500">Стан</span>
                    <span className="font-bold text-emerald-400">{car.condition}%</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-500">Пробіг</span>
                    <span className="font-bold text-slate-200">
                      {Math.round(car.displayedMileage / 1000)}к км
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-500">Чиста ринкова</span>
                    <span className="font-mono font-bold text-sky-300">
                      ~${potentialValue.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4">
                {listing.sold ? (
                  <div className="w-full rounded-xl bg-slate-800 py-2.5 text-center text-xs font-bold text-slate-400">
                    НАВОДКА ЗАКРИТА
                  </div>
                ) : (
                  <button
                    onClick={() => onStartSteal(listing)}
                    disabled={garageFull || !canAfford}
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 py-2.5 text-xs font-bold text-white shadow-lg shadow-rose-950/50 transition hover:from-rose-500 hover:to-amber-500 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <KeyRound className="h-4 w-4" />
                    {garageFull
                      ? 'Гараж переповнений'
                      : !canAfford
                      ? `Потрібно $${listing.askingPrice.toLocaleString()}`
                      : `Почати злом (${plan.stages.length} ет. • ${plan.totalSeconds}с) • $${listing.askingPrice.toLocaleString()}`}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
