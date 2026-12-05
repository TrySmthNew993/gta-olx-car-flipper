import React from 'react';
import { KeyRound, ShieldAlert, Skull } from 'lucide-react';
import { calculateMarketValue } from '../game/carGenerator';
import type { MarketListing } from '../game/types';
import { CarVisual } from './CarVisual';

interface ShadowMarketProps {
  listings: MarketListing[];
  playerMoney: number;
  garageFull: boolean;
  onStartSteal: (listing: MarketListing) => void;
}

export const ShadowMarket: React.FC<ShadowMarketProps> = ({
  listings,
  playerMoney,
  garageFull,
  onStartSteal,
}) => {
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
              Тіньовий Чат • «Гарячі» наводки Лос-Сантоса
            </h2>
            <p className="text-xs text-slate-300">
              Уявні крадені тачки за 20–35% від ціни. Перед продажем на OLX обовʼязково перебийте VIN
              у гаражі, інакше на зустріч може прийти коп під прикриттям!
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-950/40 px-3 py-2 text-xs font-semibold text-amber-200">
          <ShieldAlert className="h-4 w-4 text-amber-400" />
          +10% розшуку за успішний перегін
        </div>
      </div>

      {/* Shadow Leads Grid */}
      <div className="grid gap-4 sm:grid-cols-2">
        {listings.map((listing) => {
          const { car } = listing;
          const potentialValue = calculateMarketValue({ ...car, vinClean: true });
          const canAfford = playerMoney >= listing.askingPrice;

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
                    <span className="inline-block rounded bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-rose-300">
                      УГОН / НАВОДКА
                    </span>
                    <h3 className="mt-1 font-bold text-white">
                      {car.brand} {car.name} ({car.year})
                    </h3>
                    <p className="text-xs font-medium text-amber-300">{listing.title}</p>
                  </div>

                  <div className="text-right">
                    <span className="block text-[10px] uppercase text-slate-400">Ціна наводки</span>
                    <span className="font-mono text-lg font-extrabold text-rose-400">
                      ${listing.askingPrice.toLocaleString()}
                    </span>
                  </div>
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
                      : `Взяти в роботу ($${listing.askingPrice.toLocaleString()})`}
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
