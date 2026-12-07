import React, { useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Factory,
  Lock,
  Search,
  ShieldAlert,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { CAR_CLASS_LABELS, CAR_MODELS } from '../game/catalog';
import {
  DEALERSHIP_OPEN_COST,
  DEALERSHIP_REOPEN_FEE,
  getDealershipLevelInfo,
  getDealershipUpgradeCost,
  getFactoryCarPrice,
} from '../game/marketEngine';
import type { CarClass, PlayerState } from '../game/types';

interface DealershipViewProps {
  state: PlayerState;
  onOpenDealership: () => void;
  onPayDebt: () => void;
  onReopenDealership: () => void;
  onUpgradeDealership: () => void;
  onBuyFactoryCar: (modelId: string) => void;
}

export const DealershipView: React.FC<DealershipViewProps> = ({
  state,
  onOpenDealership,
  onPayDebt,
  onReopenDealership,
  onUpgradeDealership,
  onBuyFactoryCar,
}) => {
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState<CarClass | 'all'>('all');

  const dealership = state.dealership ?? { status: 'locked', daysUntilRent: 7 };
  const garageFull = state.garage.length >= state.garageCapacity;

  if (dealership.status === 'locked') {
    const openCost = dealership.openCost ?? DEALERSHIP_OPEN_COST;
    const isRevoked = openCost > DEALERSHIP_OPEN_COST;
    const canAfford = state.money >= openCost;
    return (
      <div className="space-y-4">
        <div className="rounded-2xl border border-amber-500/35 bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/25 p-5 sm:p-6">
          <div className="flex items-start gap-3.5">
            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/15 p-3 text-amber-400">
              <Building2 className="h-7 w-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-black text-white sm:text-xl">Власний Автосалон</h2>
                <span className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2 py-0.5 text-[11px] font-bold text-slate-300">
                  <Lock className="h-3 w-3" /> Закрито
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-300 sm:text-sm">
                Відкрийте офіційний дилерський центр, щоб замовляти нові авто з фабрики (0 км) та вийти на преміум-рівень перепродажу.
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-4">
              <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-300">
                <TrendingUp className="h-4 w-4" /> Плюси автосалону
              </h3>
              <ul className="mt-2.5 space-y-1.5 text-xs text-slate-200">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>Нова вкладка з новими авто прям з фабрики (0 км, 100% стан, чистий VIN).</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>Знижка 20% на всі б/у машини на OLX.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>+20% до ціни, яку пропонують покупці на ваші авто.</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>Частина ботів готова брати одразу за вашою запропонованою ціною без торгу!</span>
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-rose-500/30 bg-rose-950/20 p-4">
              <h3 className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-rose-300">
                <TrendingDown className="h-4 w-4" /> Ризики та витрати
              </h3>
              <ul className="mt-2.5 space-y-1.5 text-xs text-slate-200">
                <li className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
                  <span>Відкриття коштує ${openCost.toLocaleString()} + 30% бюджету на обслуговування кожні 7 днів.{isRevoked ? ' (Підвищено після анулювання ліцензії!)' : ''}</span>
                </li>
                <li className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
                  <span>+20% до цін на чорному ринку та +20% до розшуку при викраденнях.</span>
                </li>
                <li className="flex items-start gap-2">
                  <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
                  <span>При 100% підозри поліції автосалон закривають і конфіскують 80% балансу (відновлення: розшук &lt;40% + штраф ${DEALERSHIP_REOPEN_FEE.toLocaleString()}).</span>
                </li>
              </ul>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenDealership}
            disabled={!canAfford}
            className="mt-5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-black text-slate-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Building2 className="h-4 w-4" />
            Відкрити Автосалон за ${openCost.toLocaleString()}
          </button>
        </div>
      </div>
    );
  }

  if (dealership.status === 'paused_debt') {
    const upkeepCost = Math.round(state.money * 0.3);
    return (
      <div className="rounded-2xl border border-amber-500/50 bg-amber-950/30 p-5 text-center sm:p-6">
        <AlertTriangle className="mx-auto h-10 w-10 text-amber-400" />
        <h2 className="mt-3 text-lg font-black text-white">Автосалон на паузі через обслуговування</h2>
        <p className="mx-auto mt-1.5 max-w-md text-xs text-slate-300">
          Потрібно сплатити 30% бюджету (${upkeepCost.toLocaleString()}) за обслуговування автосалону, щоб відновити роботу.
        </p>
        <button
          type="button"
          onClick={onPayDebt}
          className="mt-4 min-h-[44px] rounded-xl bg-amber-500 px-6 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-amber-400"
        >
          Оплатити обслуговування ${upkeepCost.toLocaleString()}
        </button>
      </div>
    );
  }

  if (dealership.status === 'closed_heat') {
    const heatOk = state.policeHeat < 40;
    const canReopen = heatOk && state.money >= DEALERSHIP_REOPEN_FEE;
    return (
      <div className="rounded-2xl border border-rose-500/50 bg-rose-950/30 p-5 text-center sm:p-6">
        <ShieldAlert className="mx-auto h-10 w-10 text-rose-400" />
        <h2 className="mt-3 text-lg font-black text-white">Автосалон закрито поліцією (100% підозри!)</h2>
        <p className="mx-auto mt-1.5 max-w-md text-xs text-slate-300">
          Щоб знову відкрити автосалон, знизьте рівень розшуку нижче 40% (зараз {state.policeHeat}%) та сплатіть штраф ${DEALERSHIP_REOPEN_FEE.toLocaleString()}.
        </p>
        <button
          type="button"
          onClick={onReopenDealership}
          disabled={!canReopen}
          className="mt-4 min-h-[44px] rounded-xl bg-rose-500 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-rose-400 disabled:cursor-not-allowed disabled:opacity-45"
        >
          {!heatOk
            ? `Знизьте підозру нижче 40% (зараз ${state.policeHeat}%)`
            : `Відкрити повторно за $${DEALERSHIP_REOPEN_FEE.toLocaleString()}`}
        </button>
      </div>
    );
  }

  const filteredModels = CAR_MODELS.filter((m) => {
    if (classFilter !== 'all' && m.carClass !== classFilter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return `${m.brand} ${m.name}`.toLowerCase().includes(q);
  });

  const levelInfo = getDealershipLevelInfo(dealership.level ?? 1);
  const upgradeCost = getDealershipUpgradeCost(dealership.level ?? 1);
  const nextLevelInfo = upgradeCost !== null ? getDealershipLevelInfo((dealership.level ?? 1) + 1) : null;

  return (
    <div className="space-y-4">
      {/* Active Dealership Banner */}
      <div className="rounded-2xl border border-emerald-500/35 bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/25 p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-500/20 p-2.5 text-emerald-400">
              <Factory className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-black text-white sm:text-lg">
                  Автосалон • {levelInfo.title}
                </h2>
                <span className="rounded-md border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-300">
                  Рівень {levelInfo.level}/4
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-400">
                Доступні авто до{' '}
                <span className="font-mono font-bold text-emerald-300">
                  ${levelInfo.maxBasePrice.toLocaleString()}
                </span>
                {' '}• Обслуговування (30% бюджету) через{' '}
                <span className="font-mono font-bold text-amber-300">{dealership.daysUntilRent} дн.</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {upgradeCost !== null && nextLevelInfo && (
              <button
                type="button"
                disabled={state.money < upgradeCost}
                onClick={onUpgradeDealership}
                className="min-h-[38px] rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-black text-slate-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-45"
              >
                Рівень {nextLevelInfo.level} (до ${nextLevelInfo.maxBasePrice.toLocaleString()}) — $
                {upgradeCost.toLocaleString()}
              </button>
            )}
            <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/80 px-3 py-2 text-xs">
              <Sparkles className="h-4 w-4 text-amber-400" />
              <span className="text-slate-300">
                Гараж: <span className="font-mono font-bold text-white">{state.garage.length}/{state.garageCapacity}</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {(
            ['all', 'economy', 'sedan', 'suv', 'muscle', 'luxury', 'sports', 'supercar'] as Array<
              CarClass | 'all'
            >
          ).map((cls) => (
            <button
              key={cls}
              type="button"
              onClick={() => setClassFilter(cls)}
              className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                classFilter === cls
                  ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                  : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              {cls === 'all' ? 'Усі' : CAR_CLASS_LABELS[cls]}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Пошук моделі..."
            className="min-h-[38px] w-full rounded-xl border border-slate-700 bg-slate-900 pr-3 pl-8 text-xs text-white outline-none focus:border-amber-400 sm:w-56"
          />
        </div>
      </div>

      {/* Factory Cars Grid */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filteredModels.map((model) => {
          const price = getFactoryCarPrice(model);
          const lockedByLevel = model.basePrice > levelInfo.maxBasePrice;
          const canBuy = !lockedByLevel && !garageFull && state.money >= price;
          return (
            <div
              key={model.id}
              className={`flex flex-col justify-between overflow-hidden rounded-2xl border bg-slate-900 transition ${
                lockedByLevel
                  ? 'border-slate-800/70 opacity-60'
                  : 'border-slate-800 hover:border-amber-500/40'
              }`}
            >
              <div>
                <div className="relative h-40 w-full overflow-hidden bg-slate-950">
                  <img
                    src={model.image}
                    alt={`${model.brand} ${model.name}`}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                  <span className="absolute top-2.5 left-2.5 rounded-md border border-emerald-400/40 bg-slate-950/85 px-2 py-0.5 text-[10px] font-bold text-emerald-300 backdrop-blur-sm">
                    З ФАБРИКИ • 0 КМ
                  </span>
                  <span className="absolute top-2.5 right-2.5 rounded-md border border-slate-700 bg-slate-950/85 px-2 py-0.5 text-[10px] font-bold text-slate-200 backdrop-blur-sm">
                    {CAR_CLASS_LABELS[model.carClass]}
                  </span>
                </div>

                <div className="p-3.5">
                  <h3 className="text-sm font-extrabold text-white">
                    {model.brand} {model.name}
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    100% стан • 100% чистота • Чистий VIN
                  </p>
                </div>
              </div>

              <div className="border-t border-slate-800/80 p-3.5 pt-2.5">
                <button
                  type="button"
                  disabled={!canBuy}
                  onClick={() => onBuyFactoryCar(model.id)}
                  className="min-h-[42px] w-full rounded-xl bg-amber-500 py-2 text-xs font-black text-slate-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {lockedByLevel
                    ? `Потрібен вищий рівень салону`
                    : garageFull
                    ? 'Гараж переповнений'
                    : `Замовити за $${price.toLocaleString()}`}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
