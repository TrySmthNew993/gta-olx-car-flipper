import React, { useState } from 'react';
import {
  Award,
  Briefcase,
  Car,
  CheckCircle2,
  Crown,
  DollarSign,
  Eye,
  FlaskConical,
  Heart,
  History,
  KeyRound,
  MessageSquare,
  Plus,
  Search,
  Shield,
  Sparkles,
  TrendingUp,
  Trophy,
  Wrench,
} from 'lucide-react';
import {
  ACHIEVEMENT_DEFINITIONS,
  CAR_CLASS_LABELS,
  CAR_MODELS,
  getCareerRank,
  PERK_DEFINITIONS,
} from '../game/catalog';
import {
  getNetWorth,
  getOriginConfig,
  PRESTIGE_NET_WORTH_TARGET,
  SECOND_LIFE_COST,
} from '../game/marketEngine';
import type { CarClass, PerkId, PlayerState } from '../game/types';

interface BusinessHubViewProps {
  state: PlayerState;
  onBuyPerk: (perkId: PerkId) => void;
  onBuySecondLife: () => void;
  onTriggerPrestige: () => void;
  onUnlockSecretMode: () => void;
  onSetSecretBalance: (amount: number) => void;
  onSpawnSecretCar: (modelId: string) => void;
}

type HubSubTab = 'contracts' | 'perks' | 'achievements' | 'log' | 'secret';

export const BusinessHubView: React.FC<BusinessHubViewProps> = ({
  state,
  onBuyPerk,
  onBuySecondLife,
  onTriggerPrestige,
  onUnlockSecretMode,
  onSetSecretBalance,
  onSpawnSecretCar,
}) => {
  const [subTab, setSubTab] = useState<HubSubTab>('contracts');
  const [perksTapCount, setPerksTapCount] = useState(0);
  const [customBalance, setCustomBalance] = useState(String(state.money));
  const [carSearch, setCarSearch] = useState('');
  const [carClassFilter, setCarClassFilter] = useState<CarClass | 'all'>('all');

  const netWorth = getNetWorth(state);
  const rank = getCareerRank(netWorth);
  const origin = getOriginConfig(state.origin);
  const rankProgress = rank.nextThreshold
    ? Math.min(100, Math.round((netWorth / rank.nextThreshold) * 100))
    : 100;

  const perkIcon = (icon: string) => {
    switch (icon) {
      case 'wrench':
        return <Wrench className="h-5 w-5 text-amber-400" />;
      case 'eye':
        return <Eye className="h-5 w-5 text-sky-400" />;
      case 'key':
        return <KeyRound className="h-5 w-5 text-rose-400" />;
      case 'shield':
        return <Shield className="h-5 w-5 text-emerald-400" />;
      default:
        return <Sparkles className="h-5 w-5 text-teal-400" />;
    }
  };

  return (
    <div className="space-y-5">
      {/* Career Rank & Origin Overview Card */}
      <div className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-teal-950/30 p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <Crown className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-extrabold text-white sm:text-lg">{rank.title}</h2>
                <span className="rounded-md border border-teal-500/30 bg-teal-950/60 px-2 py-0.5 text-[10px] font-bold uppercase text-teal-300">
                  {origin.title}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Загальний капітал (кеш + авто в гаражі):{' '}
                <span className="font-mono font-bold text-emerald-400">
                  ${netWorth.toLocaleString()}
                </span>
              </p>
            </div>
          </div>

          {rank.nextTitle && rank.nextThreshold && (
            <div className="w-full sm:w-64">
              <div className="mb-1 flex justify-between text-[11px] text-slate-400">
                <span>До «{rank.nextTitle}»</span>
                <span className="font-mono">{rankProgress}%</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-teal-400 to-amber-400 transition-all"
                  style={{ width: `${rankProgress}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Prestige (New Game+) Bar */}
        <div className="mt-4 flex flex-col gap-3 rounded-xl border border-amber-500/30 bg-slate-950/70 p-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-extrabold text-amber-300">
                Престиж {state.prestigeLevel ?? 0} (Нова Гра+)
              </span>
              {(state.prestigeLevel ?? 0) > 0 && (
                <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-200">
                  +{(state.prestigeLevel ?? 0) * 10}% продаж • +$
                  {((state.prestigeLevel ?? 0) * 2000).toLocaleString()} старт • +
                  {state.prestigeLevel} гараж
                </span>
              )}
            </div>
            <p className="mt-1 text-[11px] text-slate-400">
              Досягніть капіталу ${PRESTIGE_NET_WORTH_TARGET.toLocaleString()}, щоб почати Нову Гру+ з постійними бонусами (+10% продажу, +$2,000 старту, +1 гараж).
            </p>
          </div>
          <button
            type="button"
            disabled={netWorth < PRESTIGE_NET_WORTH_TARGET}
            onClick={onTriggerPrestige}
            className="min-h-[38px] shrink-0 rounded-xl bg-amber-500 px-4 py-2 text-xs font-black text-slate-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {netWorth >= PRESTIGE_NET_WORTH_TARGET
              ? 'Активувати Престиж (+1)'
              : `Прогрес: ${Math.min(100, Math.round((netWorth / PRESTIGE_NET_WORTH_TARGET) * 100))}%`}
          </button>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className={`grid gap-2 ${state.secretModeUnlocked ? 'grid-cols-5' : 'grid-cols-4'}`}>
        {[
          { key: 'contracts' as HubSubTab, label: 'Контракти', icon: <Briefcase className="h-4 w-4" /> },
          { key: 'perks' as HubSubTab, label: 'Прокачка', icon: <Sparkles className="h-4 w-4" /> },
          { key: 'achievements' as HubSubTab, label: 'Нагороди', icon: <Trophy className="h-4 w-4" /> },
          { key: 'log' as HubSubTab, label: 'Журнал', icon: <History className="h-4 w-4" /> },
          ...(state.secretModeUnlocked
            ? [{ key: 'secret' as HubSubTab, label: 'Тест', icon: <FlaskConical className="h-4 w-4" /> }]
            : []),
        ].map((item) => {
          const active = subTab === item.key;
          return (
            <button
              key={item.key}
              onClick={() => {
                if (item.key === 'perks' && !state.secretModeUnlocked) {
                  const next = perksTapCount + 1;
                  setPerksTapCount(next);
                  if (next >= 10) {
                    onUnlockSecretMode();
                    setSubTab('secret');
                    return;
                  }
                }
                setSubTab(item.key);
              }}
              className={`flex min-h-[42px] flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2 text-[11px] font-bold transition sm:flex-row sm:gap-2 sm:text-xs ${
                active
                  ? item.key === 'secret'
                    ? 'border-fuchsia-400 bg-fuchsia-500/20 text-fuchsia-200'
                    : 'border-teal-400 bg-teal-500/20 text-teal-200'
                  : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* CONTRACTS */}
      {subTab === 'contracts' && (
        <div className="space-y-3">
          <p className="text-xs text-slate-400">
            Виконуйте замовлення клієнтів під час перепродажу на OLX, щоб отримувати бонусні премії та рейтинг.
          </p>
          <div className="grid gap-3 md:grid-cols-3">
            {state.contracts.map((contract) => {
              const pct = Math.min(100, Math.round((contract.progress / contract.targetCount) * 100));
              return (
                <div
                  key={contract.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-white">{contract.title}</h3>
                      <span className="rounded bg-emerald-500/20 px-2 py-0.5 font-mono text-xs font-bold text-emerald-300">
                        +${contract.rewardMoney.toLocaleString()}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-400">{contract.description}</p>
                  </div>

                  <div className="mt-4">
                    <div className="mb-1 flex justify-between text-[11px] text-slate-400">
                      <span>
                        Прогрес: {contract.progress} / {contract.targetCount}
                      </span>
                      <span className="text-amber-300">+{contract.rewardRep}★</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-teal-400 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* PERKS */}
      {subTab === 'perks' && (
        <div className="space-y-4">
          {/* Consumable Second Life Card */}
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-rose-500/40 bg-gradient-to-br from-rose-950/40 via-slate-900 to-slate-900 p-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-rose-500/20 p-2.5 text-rose-400">
                <Heart className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-bold text-white">Друге Життя (1 заряд / машина)</h3>
                  <span className="rounded-md border border-rose-500/40 bg-rose-500/15 px-2 py-0.5 font-mono text-[11px] font-bold text-rose-200">
                    В запасі: {state.secondLifeCharges} шт.
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-300">
                  При помилці під час злому авто дає другий шанс (перезапускає етап і рятує від провалу). Купується по одній штуці на машину.
                </p>
              </div>
            </div>
            <button
              onClick={onBuySecondLife}
              disabled={state.money < SECOND_LIFE_COST}
              className="min-h-[42px] shrink-0 rounded-xl bg-rose-500 px-4 py-2 text-xs font-bold text-white transition hover:bg-rose-400 disabled:cursor-not-allowed disabled:opacity-45"
            >
              Купити 1 шт. за ${SECOND_LIFE_COST.toLocaleString()}
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {PERK_DEFINITIONS.map((perk) => {
            const owned = state.perks.includes(perk.id);
            const canAfford = state.money >= perk.cost;
            return (
              <div
                key={perk.id}
                className={`flex flex-col justify-between rounded-2xl border p-4 ${
                  owned
                    ? 'border-emerald-500/40 bg-emerald-950/20'
                    : 'border-slate-800 bg-slate-900'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="rounded-xl bg-slate-800 p-2.5">{perkIcon(perk.icon)}</div>
                  <div>
                    <h3 className="text-sm font-bold text-white">{perk.title}</h3>
                    <p className="mt-1 text-xs text-slate-400">{perk.description}</p>
                  </div>
                </div>

                <div className="mt-4">
                  {owned ? (
                    <div className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/15 py-2 text-xs font-bold text-emerald-300">
                      <CheckCircle2 className="h-4 w-4" /> Активовано
                    </div>
                  ) : (
                    <button
                      onClick={() => onBuyPerk(perk.id)}
                      disabled={!canAfford}
                      className="min-h-[42px] w-full rounded-xl bg-teal-500 py-2 text-xs font-bold text-slate-950 transition hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      Придбати за ${perk.cost.toLocaleString()}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          </div>
        </div>
      )}

      {/* ACHIEVEMENTS & STATS */}
      {subTab === 'achievements' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-3.5">
              <span className="text-xs text-slate-400">Продано авто</span>
              <p className="mt-1 text-xl font-black text-white">{state.stats.carsSold}</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-3.5">
              <span className="text-xs text-slate-400">Чистий профіт</span>
              <p
                className={`mt-1 flex items-center gap-1 font-mono text-xl font-black ${
                  state.stats.totalProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                <TrendingUp className="h-4 w-4" />${state.stats.totalProfit.toLocaleString()}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-3.5">
              <span className="text-xs text-slate-400">Успішних угонів</span>
              <p className="mt-1 text-xl font-black text-amber-400">{state.stats.heistsWon}</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-3.5">
              <span className="text-xs text-slate-400">Рекорд угоди</span>
              <p className="mt-1 font-mono text-xl font-black text-sky-400">
                ${state.stats.bestDealProfit.toLocaleString()}
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {ACHIEVEMENT_DEFINITIONS.map((ach) => {
              const unlocked = state.achievements.includes(ach.id);
              return (
                <div
                  key={ach.id}
                  className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 ${
                    unlocked
                      ? 'border-amber-500/40 bg-amber-950/20'
                      : 'border-slate-800 bg-slate-900/60 opacity-65'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`rounded-xl p-2.5 ${
                        unlocked ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-800 text-slate-500'
                      }`}
                    >
                      <Award className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white sm:text-sm">{ach.title}</h4>
                      <p className="text-[11px] text-slate-400">{ach.description}</p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-lg px-2 py-1 font-mono text-xs font-bold ${
                      unlocked
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    +${ach.rewardMoney.toLocaleString()}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* LOG */}
      {subTab === 'log' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-3.5 sm:p-4">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
            <MessageSquare className="h-4 w-4 text-teal-400" />
            Історія операцій
          </h3>
          <div className="space-y-2">
            {state.historyLog.map((entry) => (
              <div
                key={entry.id}
                className="flex items-start gap-2.5 rounded-xl bg-slate-950/70 px-3 py-2 text-xs sm:gap-3 sm:px-3.5 sm:py-2.5"
              >
                <span className="shrink-0 rounded bg-slate-800 px-2 py-0.5 font-mono text-[11px] text-slate-400">
                  День {entry.day}
                </span>
                <span
                  className={
                    entry.type === 'danger'
                      ? 'text-rose-300'
                      : entry.type === 'warning'
                      ? 'text-amber-300'
                      : entry.type === 'profit'
                      ? 'text-emerald-300'
                      : 'text-slate-200'
                  }
                >
                  {entry.text}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
      {/* SECRET SANDBOX / TEST MODE */}
      {subTab === 'secret' && state.secretModeUnlocked && (
        <div className="space-y-4">
          {/* Balance Selector */}
          <div className="rounded-2xl border border-fuchsia-500/40 bg-gradient-to-br from-fuchsia-950/35 via-slate-900 to-slate-900 p-4">
            <h3 className="flex items-center gap-2 text-sm font-bold text-fuchsia-200">
              <DollarSign className="h-4 w-4 text-fuchsia-400" />
              Секретний режим: Вибір балансу
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Поточний баланс:{' '}
              <span className="font-mono font-bold text-emerald-300">
                ${state.money.toLocaleString()}
              </span>
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              {[0, 10000, 50000, 250000, 1000000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setCustomBalance(String(preset));
                    onSetSecretBalance(preset);
                  }}
                  className="rounded-xl border border-fuchsia-500/30 bg-slate-950/80 px-3 py-1.5 font-mono text-xs font-bold text-fuchsia-200 transition hover:border-fuchsia-400 hover:bg-fuchsia-500/20"
                >
                  ${preset.toLocaleString()}
                </button>
              ))}
            </div>

            <div className="mt-3 flex gap-2">
              <input
                type="number"
                min={0}
                value={customBalance}
                onChange={(e) => setCustomBalance(e.target.value)}
                placeholder="Введіть суму $"
                className="min-h-[40px] flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 font-mono text-xs text-white outline-none focus:border-fuchsia-400"
              />
              <button
                type="button"
                onClick={() => onSetSecretBalance(Number(customBalance))}
                className="min-h-[40px] rounded-xl bg-fuchsia-500 px-4 text-xs font-bold text-slate-950 transition hover:bg-fuchsia-400"
              >
                Встановити
              </button>
            </div>
          </div>

          {/* Car Spawner */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="flex items-center gap-2 text-sm font-bold text-white">
                <Car className="h-4 w-4 text-teal-400" />
                Вибір любих машин в гараж ({CAR_MODELS.length} моделей)
              </h3>
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={carSearch}
                  onChange={(e) => setCarSearch(e.target.value)}
                  placeholder="Пошук марки або моделі..."
                  className="min-h-[36px] w-full rounded-xl border border-slate-700 bg-slate-950 pr-3 pl-8 text-xs text-white outline-none focus:border-teal-400 sm:w-56"
                />
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {(
                ['all', 'economy', 'sedan', 'suv', 'muscle', 'luxury', 'sports', 'supercar'] as Array<
                  CarClass | 'all'
                >
              ).map((cls) => (
                <button
                  key={cls}
                  type="button"
                  onClick={() => setCarClassFilter(cls)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                    carClassFilter === cls
                      ? 'border-teal-400 bg-teal-500/20 text-teal-200'
                      : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-white'
                  }`}
                >
                  {cls === 'all' ? 'Усі' : CAR_CLASS_LABELS[cls]}
                </button>
              ))}
            </div>

            <div className="mt-3 grid max-h-[420px] gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2">
              {CAR_MODELS.filter((m) => {
                if (carClassFilter !== 'all' && m.carClass !== carClassFilter) return false;
                if (!carSearch.trim()) return true;
                const q = carSearch.toLowerCase();
                return `${m.brand} ${m.name}`.toLowerCase().includes(q);
              }).map((model) => (
                <div
                  key={model.id}
                  className="flex items-center justify-between gap-2.5 rounded-xl border border-slate-800 bg-slate-950/75 p-2.5"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <img
                      src={model.image}
                      alt={`${model.brand} ${model.name}`}
                      className="h-11 w-16 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-white">
                        {model.brand} {model.name}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {CAR_CLASS_LABELS[model.carClass]} •{' '}
                        <span className="font-mono text-emerald-300">
                          ${model.basePrice.toLocaleString()}
                        </span>
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSpawnSecretCar(model.id)}
                    className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-lg bg-teal-500 px-2.5 py-1.5 text-[11px] font-bold text-slate-950 transition hover:bg-teal-400"
                  >
                    <Plus className="h-3.5 w-3.5" /> В гараж
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
