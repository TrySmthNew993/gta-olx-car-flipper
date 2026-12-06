import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowUpCircle,
  CheckCircle2,
  Droplets,
  FileWarning,
  Gauge,
  Paintbrush,
  Sparkles,
  Tag,
  Wrench,
  Zap,
} from 'lucide-react';
import { calculateMarketValue } from '../game/carGenerator';
import {
  getForgeVinCost,
  getGarageUpgradeCost,
  getRepairCost,
  getTuningCost,
  REPAINT_COST,
  ROLLBACK_COST,
  TOP_LISTING_COST,
  WASH_COST,
} from '../game/marketEngine';
import type { CarInstance, PlayerListing } from '../game/types';
import { CarVisual } from './CarVisual';

interface GarageViewProps {
  garage: CarInstance[];
  garageCapacity: number;
  playerListings: PlayerListing[];
  playerMoney: number;
  stoDiscount: number;
  onWash: (carId: string) => void;
  onRepair: (carId: string) => void;
  onTune: (carId: string) => void;
  onRepaint: (carId: string) => void;
  onRollback: (carId: string) => void;
  onForgeVin: (carId: string) => void;
  onListCar: (carId: string, askingPrice: number, isTop: boolean) => void;
  onUpgradeGarage: () => void;
}

export const GarageView: React.FC<GarageViewProps> = ({
  garage,
  garageCapacity,
  playerListings,
  playerMoney,
  stoDiscount,
  onWash,
  onRepair,
  onTune,
  onRepaint,
  onRollback,
  onForgeVin,
  onListCar,
  onUpgradeGarage,
}) => {
  const [priceDrafts, setPriceDrafts] = useState<Record<string, number>>({});
  const [topDrafts, setTopDrafts] = useState<Record<string, boolean>>({});
  const upgradeCost = getGarageUpgradeCost(garageCapacity);
  const washCost = Math.max(40, Math.round((WASH_COST * (1 - stoDiscount)) / 10) * 10);
  const repaintCost = Math.max(120, Math.round((REPAINT_COST * (1 - stoDiscount)) / 25) * 25);

  return (
    <div className="space-y-5">
      {/* Garage Capacity & Upgrade Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900/90 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-extrabold text-white">
            Ваш Гараж та СТО ({garage.length} / {garageCapacity} місць)
          </h2>
          <p className="text-xs text-slate-400">
            Підготуйте авто до продажу: мийка, ремонт, тюнінг або «сірі» схеми з пробігом і VIN.
          </p>
        </div>

        {upgradeCost !== null && (
          <button
            onClick={onUpgradeGarage}
            disabled={playerMoney < upgradeCost}
            className="flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-teal-500/40 bg-teal-500/15 px-4 py-2 text-xs font-bold text-teal-300 transition hover:bg-teal-500/25 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <ArrowUpCircle className="h-4 w-4" />
            Розширити (+2 місця) за ${upgradeCost.toLocaleString()}
          </button>
        )}
      </div>

      {garage.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-12 text-center">
          <p className="text-sm font-semibold text-slate-300">Гараж порожній</p>
          <p className="mt-1 text-xs text-slate-500">
            Купіть вигідне авто на «OLX Автобазар» або заберіть наводку в «Тіньовому Чаті».
          </p>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {garage.map((car) => {
            const isListed = playerListings.some((l) => l.carId === car.id);
            const fairValue = calculateMarketValue({ ...car, vinClean: true });
            const repairCost = getRepairCost(car, stoDiscount);
            const tuningCost = getTuningCost(car, stoDiscount);
            const forgeCost = getForgeVinCost(car);
            const defaultAsk = Math.round((fairValue * 1.12) / 50) * 50;
            const askingPrice = priceDrafts[car.id] ?? defaultAsk;
            const isTop = topDrafts[car.id] ?? false;

            return (
              <div
                key={car.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-4"
              >
                <div>
                  <CarVisual car={car} />

                  <div className="mt-3 flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-extrabold text-white">
                        {car.brand} {car.name} ({car.year})
                      </h3>
                      <p className="text-xs text-slate-400">
                        Колір: {car.colorName} • Куплено за ${car.purchasePrice.toLocaleString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="block text-[10px] uppercase text-slate-400">Оціночна вартість</span>
                      <span className="font-mono text-lg font-extrabold text-sky-400">
                        ${fairValue.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* Status Pills */}
                  <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-semibold">
                    {car.isStolen && !car.vinClean ? (
                      <span className="inline-flex items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-950/70 px-2.5 py-1 text-rose-300">
                        <AlertTriangle className="h-3.5 w-3.5" /> В угоні! Потрібна перебивка VIN
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-950/40 px-2.5 py-1 text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Документи чисті
                      </span>
                    )}

                    {car.mileageRolledBack && (
                      <span className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-950/50 px-2.5 py-1 text-amber-300">
                        <FileWarning className="h-3.5 w-3.5" /> Пробіг скручено
                      </span>
                    )}

                    {isListed && (
                      <span className="inline-flex items-center gap-1 rounded-lg border border-teal-500/40 bg-teal-950/60 px-2.5 py-1 text-teal-300">
                        <Tag className="h-3.5 w-3.5" /> На OLX
                      </span>
                    )}
                  </div>

                  {/* Metrics */}
                  <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-slate-950/80 p-3 text-xs">
                    <div>
                      <span className="block text-[10px] text-slate-500">Стан кузова/ДВЗ</span>
                      <span
                        className={`font-bold ${
                          car.condition >= 80
                            ? 'text-emerald-400'
                            : car.condition >= 50
                            ? 'text-amber-400'
                            : 'text-rose-400'
                        }`}
                      >
                        {car.condition}%
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-slate-500">Чистота</span>
                      <span
                        className={`font-bold ${
                          car.cleanliness >= 80 ? 'text-sky-300' : 'text-amber-300'
                        }`}
                      >
                        {car.cleanliness}%
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-slate-500">Пробіг на табло</span>
                      <span className="font-bold text-slate-200">
                        {car.displayedMileage.toLocaleString()} км
                      </span>
                    </div>
                  </div>

                  {/* STO & Shadow Actions */}
                  <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    <button
                      onClick={() => onWash(car.id)}
                      disabled={isListed || car.cleanliness >= 100 || playerMoney < washCost}
                      className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-2.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Droplets className="h-3.5 w-3.5 text-sky-400" />
                      {car.cleanliness >= 100 ? 'Чиста' : `Мийка $${washCost}`}
                    </button>

                    <button
                      onClick={() => onRepair(car.id)}
                      disabled={isListed || car.condition >= 100 || playerMoney < repairCost}
                      className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-2.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Wrench className="h-3.5 w-3.5 text-amber-400" />
                      {car.condition >= 100 ? 'Стан 100%' : `Ремонт $${repairCost.toLocaleString()}`}
                    </button>

                    <button
                      onClick={() => onTune(car.id)}
                      disabled={isListed || car.tuningLevel >= 3 || playerMoney < tuningCost}
                      className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-2.5 py-2 text-xs font-semibold text-purple-200 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Zap className="h-3.5 w-3.5 text-purple-400" />
                      {car.tuningLevel >= 3
                        ? 'Макс Stage 3'
                        : `Stage ${car.tuningLevel + 1} ($${tuningCost.toLocaleString()})`}
                    </button>

                    <button
                      onClick={() => onRepaint(car.id)}
                      disabled={isListed || playerMoney < repaintCost}
                      className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-2.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Paintbrush className="h-3.5 w-3.5 text-teal-400" />
                      Фарбування ${repaintCost}
                    </button>

                    <button
                      onClick={() => onRollback(car.id)}
                      disabled={isListed || car.mileageRolledBack || playerMoney < ROLLBACK_COST}
                      className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-950/30 px-2.5 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-950/60 disabled:cursor-not-allowed disabled:opacity-40"
                      title="Зменшує пробіг на 40%, але є шанс отримати поганий відгук при продажі"
                    >
                      <Gauge className="h-3.5 w-3.5 text-amber-400" />
                      {car.mileageRolledBack ? 'Скручено' : `Скрутка $${ROLLBACK_COST}`}
                    </button>

                    {car.isStolen && !car.vinClean && (
                      <button
                        onClick={() => onForgeVin(car.id)}
                        disabled={isListed || playerMoney < forgeCost}
                        className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-950/40 px-2.5 py-2 text-xs font-bold text-rose-200 hover:bg-rose-900/50 disabled:cursor-not-allowed disabled:opacity-40"
                        title="Очищує VIN та номери, щоб безпечно продавати на OLX"
                      >
                        <AlertTriangle className="h-3.5 w-3.5 text-rose-400" />
                        Перебити VIN ${forgeCost.toLocaleString()}
                      </button>
                    )}
                  </div>
                </div>

                {/* Publish to OLX Box */}
                {!isListed && (
                  <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/80 p-3">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                      <div className="flex-1">
                        <label className="mb-1 block text-[11px] text-slate-400">
                          Ціна продажу на OLX ($)
                        </label>
                        <input
                          type="number"
                          step={50}
                          min={400}
                          value={askingPrice}
                          onChange={(e) =>
                            setPriceDrafts((prev) => ({
                              ...prev,
                              [car.id]: Number(e.target.value) || 400,
                            }))
                          }
                          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-base font-bold text-emerald-400 focus:border-teal-400 focus:outline-none sm:py-1.5 sm:text-sm"
                        />
                      </div>

                      <label className="flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-300">
                        <input
                          type="checkbox"
                          checked={isTop}
                          onChange={(e) =>
                            setTopDrafts((prev) => ({ ...prev, [car.id]: e.target.checked }))
                          }
                          className="accent-teal-400"
                        />
                        <Sparkles className="h-3.5 w-3.5 text-teal-400" />
                        ТОП (${TOP_LISTING_COST})
                      </label>

                      <button
                        onClick={() => onListCar(car.id, askingPrice, isTop)}
                        disabled={isTop && playerMoney < TOP_LISTING_COST}
                        className="min-h-[42px] rounded-xl bg-teal-500 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-teal-400 disabled:opacity-45"
                      >
                        Виставити на OLX
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
