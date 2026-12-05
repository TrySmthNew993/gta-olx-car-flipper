import { useEffect, useState } from 'react';
import {
  Car,
  History,
  MessageSquare,
  ShoppingBag,
  Skull,
  Tag,
  TrendingUp,
} from 'lucide-react';
import { GarageView } from './components/GarageView';
import { LockpickModal } from './components/LockpickModal';
import { MyListingsView } from './components/MyListingsView';
import { NegotiationModal } from './components/NegotiationModal';
import { OlxMarketplace } from './components/OlxMarketplace';
import { ShadowMarket } from './components/ShadowMarket';
import { TopHud } from './components/TopHud';
import {
  acquireShadowCar,
  advanceDay,
  bribePolice,
  buyOlxCar,
  completeSale,
  createInitialState,
  forgeVin,
  inspectOlxListing,
  listCarOnOlx,
  rejectBuyerOffer,
  repaintCar,
  repairCar,
  rollbackMileage,
  STORAGE_KEY,
  tuneCar,
  unlistCarFromOlx,
  upgradeGarage,
  washCar,
} from './game/marketEngine';
import type {
  ActionResult,
  BuyerOffer,
  CarInstance,
  MarketListing,
  PlayerListing,
  PlayerState,
} from './game/types';

type TabKey = 'olx' | 'shadow' | 'garage' | 'listings' | 'log';

function loadSavedState(): PlayerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as PlayerState;
    if (typeof parsed.money !== 'number' || !Array.isArray(parsed.olxListings)) {
      return createInitialState();
    }
    return parsed;
  } catch {
    return createInitialState();
  }
}

export function App() {
  const [state, setState] = useState<PlayerState>(loadSavedState);
  const [activeTab, setActiveTab] = useState<TabKey>('olx');
  const [toast, setToast] = useState<{ text: string; type: 'info' | 'profit' | 'warning' | 'danger' } | null>(
    null
  );
  const [lockpickTarget, setLockpickTarget] = useState<MarketListing | null>(null);
  const [buyChatTarget, setBuyChatTarget] = useState<MarketListing | null>(null);
  const [sellChatTarget, setSellChatTarget] = useState<{
    car: CarInstance;
    listing: PlayerListing;
    offer: BuyerOffer;
  } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const applyResult = (res: ActionResult) => {
    setState(res.state);
    setToast({
      text: res.message,
      type: res.eventType ?? (res.ok ? 'info' : 'warning'),
    });
  };

  const totalOffers = state.playerListings.reduce((acc, l) => acc + l.offers.length, 0);
  const garageFull = state.garage.length >= state.garageCapacity;

  const tabs: {
    key: TabKey;
    label: string;
    mobileLabel: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    { key: 'olx', label: 'OLX Автобазар', mobileLabel: 'OLX', icon: <ShoppingBag className="h-4 w-4" /> },
    {
      key: 'shadow',
      label: 'Тіньовий Чат',
      mobileLabel: 'Тінь',
      icon: <Skull className="h-4 w-4 text-rose-400" />,
      badge: state.shadowListings.filter((l) => !l.sold).length,
    },
    {
      key: 'garage',
      label: 'Мій Гараж',
      mobileLabel: 'Гараж',
      icon: <Car className="h-4 w-4" />,
      badge: state.garage.length,
    },
    {
      key: 'listings',
      label: 'Мої Оголошення',
      mobileLabel: 'Продаж',
      icon: <Tag className="h-4 w-4" />,
      badge: totalOffers > 0 ? totalOffers : undefined,
    },
    {
      key: 'log',
      label: 'Журнал і Статистика',
      mobileLabel: 'Лог',
      icon: <History className="h-4 w-4" />,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <TopHud
        state={state}
        onAdvanceDay={() => applyResult(advanceDay(state))}
        onBribePolice={() => applyResult(bribePolice(state))}
        onResetGame={() => {
          const fresh = createInitialState();
          setState(fresh);
          setActiveTab('olx');
          setToast({ text: 'Почато нову карʼєру перекупа!', type: 'info' });
        }}
      />

      <main className="mx-auto max-w-7xl px-3 py-3 pb-24 sm:px-4 sm:py-5 md:pb-8">
        {/* Toast / Event Notification */}
        {toast && (
          <div
            className={`mb-4 flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs font-medium shadow-lg sm:px-4 sm:py-3 sm:text-sm ${
              toast.type === 'danger'
                ? 'border-rose-500/50 bg-rose-950/70 text-rose-200'
                : toast.type === 'warning'
                ? 'border-amber-500/40 bg-amber-950/60 text-amber-200'
                : toast.type === 'profit'
                ? 'border-emerald-500/40 bg-emerald-950/60 text-emerald-200'
                : 'border-teal-500/40 bg-teal-950/50 text-teal-100'
            }`}
          >
            <span>{toast.text}</span>
            <button
              onClick={() => setToast(null)}
              className="shrink-0 rounded-lg px-2 py-1 text-xs font-bold opacity-80 hover:bg-white/10 hover:opacity-100"
            >
              OK
            </button>
          </div>
        )}

        {/* Desktop Navigation Tabs */}
        <nav className="mb-5 hidden flex-wrap gap-2 border-b border-slate-800 pb-3 md:flex">
          {tabs.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                  active
                    ? tab.key === 'shadow'
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/50'
                      : 'bg-teal-500 text-slate-950 shadow-md shadow-teal-500/20'
                    : 'border border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700 hover:text-white'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                      active
                        ? 'bg-slate-950/25 text-current'
                        : tab.key === 'listings'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Active View */}
        {activeTab === 'olx' && (
          <OlxMarketplace
            listings={state.olxListings}
            playerMoney={state.money}
            garageFull={garageFull}
            onInspect={(id) => applyResult(inspectOlxListing(state, id))}
            onOpenBuyChat={(listing) => setBuyChatTarget(listing)}
          />
        )}

        {activeTab === 'shadow' && (
          <ShadowMarket
            listings={state.shadowListings}
            playerMoney={state.money}
            garageFull={garageFull}
            onStartSteal={(listing) => setLockpickTarget(listing)}
          />
        )}

        {activeTab === 'garage' && (
          <GarageView
            garage={state.garage}
            garageCapacity={state.garageCapacity}
            playerListings={state.playerListings}
            playerMoney={state.money}
            onWash={(id) => applyResult(washCar(state, id))}
            onRepair={(id) => applyResult(repairCar(state, id))}
            onTune={(id) => applyResult(tuneCar(state, id))}
            onRepaint={(id) => applyResult(repaintCar(state, id))}
            onRollback={(id) => applyResult(rollbackMileage(state, id))}
            onForgeVin={(id) => applyResult(forgeVin(state, id))}
            onListCar={(id, price, isTop) => {
              const res = listCarOnOlx(state, id, price, isTop);
              applyResult(res);
              if (res.ok) setActiveTab('listings');
            }}
            onUpgradeGarage={() => applyResult(upgradeGarage(state))}
          />
        )}

        {activeTab === 'listings' && (
          <MyListingsView
            garage={state.garage}
            listings={state.playerListings}
            onUnlist={(carId) => setState(unlistCarFromOlx(state, carId))}
            onOpenSellChat={(car, listing, offer) => setSellChatTarget({ car, listing, offer })}
            onRejectOffer={(carId, offerId) => setState(rejectBuyerOffer(state, carId, offerId))}
          />
        )}

        {activeTab === 'log' && (
          <div className="space-y-4 sm:space-y-5">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-3.5 sm:p-4">
                <span className="text-xs text-slate-400">Продано авто</span>
                <p className="mt-1 text-xl font-black text-white sm:text-2xl">{state.stats.carsSold}</p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-3.5 sm:p-4">
                <span className="text-xs text-slate-400">Чистий профіт</span>
                <p
                  className={`mt-1 flex items-center gap-1 font-mono text-xl font-black sm:text-2xl ${
                    state.stats.totalProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  <TrendingUp className="h-4 w-4 sm:h-5 sm:w-5" />
                  ${state.stats.totalProfit.toLocaleString()}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-3.5 sm:p-4">
                <span className="text-xs text-slate-400">Тіньових перепродажів</span>
                <p className="mt-1 text-xl font-black text-amber-400 sm:text-2xl">
                  {state.stats.stolenSold}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900 p-3.5 sm:p-4">
                <span className="text-xs text-slate-400">Пережито рейдів</span>
                <p className="mt-1 text-xl font-black text-sky-400 sm:text-2xl">
                  {state.stats.raidsSurvived}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-3.5 sm:p-4">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
                <MessageSquare className="h-4 w-4 text-teal-400" />
                Останні події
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
          </div>
        )}
      </main>

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav
        aria-label="Мобільна навігація"
        className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-slate-800 bg-slate-950/95 backdrop-blur-md md:hidden"
      >
        <div className="grid grid-cols-5">
          {tabs.map((tab) => {
            const active = activeTab === tab.key;
            const isShadow = tab.key === 'shadow';
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`relative flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-1.5 text-[11px] font-bold transition ${
                  active
                    ? isShadow
                      ? 'text-rose-400'
                      : 'text-teal-400'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="relative">
                  {tab.icon}
                  {tab.badge !== undefined && tab.badge > 0 && (
                    <span
                      className={`absolute -right-2.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-extrabold ${
                        tab.key === 'listings'
                          ? 'bg-emerald-500 text-slate-950'
                          : isShadow
                          ? 'bg-rose-500 text-white'
                          : 'bg-slate-700 text-slate-100'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </div>
                <span className="truncate">{tab.mobileLabel}</span>
                {active && (
                  <span
                    className={`absolute top-0 h-0.5 w-8 rounded-full ${
                      isShadow ? 'bg-rose-400' : 'bg-teal-400'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals */}
      {lockpickTarget && (
        <LockpickModal
          listing={lockpickTarget}
          onCancel={() => setLockpickTarget(null)}
          onComplete={(success) => {
            const target = lockpickTarget;
            setLockpickTarget(null);
            const res = acquireShadowCar(state, target.id, success);
            applyResult(res);
            if (res.ok) setActiveTab('garage');
          }}
        />
      )}

      {buyChatTarget && (
        <NegotiationModal
          mode={{
            kind: 'buy',
            listing: buyChatTarget,
            onAccept: (finalPrice) => {
              const target = buyChatTarget;
              setBuyChatTarget(null);
              const res = buyOlxCar(state, target.id, finalPrice);
              applyResult(res);
              if (res.ok) setActiveTab('garage');
            },
          }}
          playerMoney={state.money}
          onClose={() => setBuyChatTarget(null)}
        />
      )}

      {sellChatTarget && (
        <NegotiationModal
          mode={{
            kind: 'sell',
            car: sellChatTarget.car,
            askingPrice: sellChatTarget.listing.askingPrice,
            offer: sellChatTarget.offer,
            onAccept: (finalPrice) => {
              const { car, offer } = sellChatTarget;
              setSellChatTarget(null);
              applyResult(completeSale(state, car.id, offer.id, finalPrice));
            },
            onReject: () => {
              const { car, offer } = sellChatTarget;
              setSellChatTarget(null);
              setState(rejectBuyerOffer(state, car.id, offer.id));
            },
          }}
          playerMoney={state.money}
          onClose={() => setSellChatTarget(null)}
        />
      )}
    </div>
  );
}

export default App;
