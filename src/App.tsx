import { useEffect, useState } from 'react';
import {
  Briefcase,
  Building2,
  Car,
  Flame,
  ShoppingBag,
  Skull,
  Tag,
} from 'lucide-react';
import { BusinessHubView } from './components/BusinessHubView';
import { DealershipView } from './components/DealershipView';
import { GarageView } from './components/GarageView';
import { LockpickModal } from './components/LockpickModal';
import { MyListingsView } from './components/MyListingsView';
import { NegotiationModal } from './components/NegotiationModal';
import { OlxMarketplace } from './components/OlxMarketplace';
import { OriginSelectModal } from './components/OriginSelectModal';
import { ShadowMarket } from './components/ShadowMarket';
import { TopHud } from './components/TopHud';
import {
  acquireShadowCar,
  advanceDay,
  bribePolice,
  buyFactoryCar,
  buyOlxCar,
  buyPerk,
  buySecondLife,
  completeSale,
  consumeSecondLife,
  createInitialState,
  forgeVin,
  getEffectiveInspectCost,
  getEffectiveOlxAskingPrice,
  getEffectiveShadowAskingPrice,
  getStoDiscount,
  inspectOlxListing,
  isDealershipActive,
  listCarOnOlx,
  openDealership,
  payDealershipDebt,
  placeAuctionBid,
  prestigeReset,
  rejectBuyerOffer,
  reopenDealership,
  repairCar,
  rollbackMileage,
  setSecretBalance,
  spawnSecretCar,
  startShadowHeist,
  STORAGE_KEY,
  tuneCar,
  unlistCarFromOlx,
  unlockSecretMode,
  upgradeDealership,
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

type TabKey = 'olx' | 'shadow' | 'garage' | 'listings' | 'dealership' | 'business';

function loadSavedState(): PlayerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as PlayerState;
    if (
      typeof parsed.money !== 'number' ||
      !Array.isArray(parsed.olxListings) ||
      !Array.isArray(parsed.contracts)
    ) {
      return createInitialState();
    }
    return {
      ...parsed,
      shadowUnlocked: parsed.shadowUnlocked ?? true,
      secretModeUnlocked: false,
      scandalDaysLeft: typeof parsed.scandalDaysLeft === 'number' ? parsed.scandalDaysLeft : 0,
      prestigeLevel: typeof parsed.prestigeLevel === 'number' ? parsed.prestigeLevel : 0,
      dealsToday: typeof parsed.dealsToday === 'number' ? parsed.dealsToday : 0,
      bribedToday: Boolean(parsed.bribedToday),
      auctionLots: Array.isArray(parsed.auctionLots) ? parsed.auctionLots : [],
      dealership: parsed.dealership
        ? { ...parsed.dealership, level: parsed.dealership.level ?? 1 }
        : { status: 'locked', level: 1, daysUntilRent: 7, openCost: 100000 },
      secondLifeCharges: typeof parsed.secondLifeCharges === 'number' ? parsed.secondLifeCharges : 0,
    };
  } catch {
    return createInitialState();
  }
}

export function App() {
  const [state, setState] = useState<PlayerState>(loadSavedState);
  const [activeTab, setActiveTab] = useState<TabKey>('olx');
  const [toast, setToast] = useState<{
    text: string;
    type: 'info' | 'profit' | 'warning' | 'danger';
  } | null>(null);
  const [lockpickTarget, setLockpickTarget] = useState<MarketListing | null>(null);
  const [buyChatTarget, setBuyChatTarget] = useState<MarketListing | null>(null);
  const [sellChatTarget, setSellChatTarget] = useState<{
    car: CarInstance;
    listing: PlayerListing;
    offer: BuyerOffer;
  } | null>(null);
  const [showOriginModal, setShowOriginModal] = useState(false);
  const [prestigeOriginModal, setPrestigeOriginModal] = useState(false);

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
  const hasProCracker = state.perks.includes('pro_cracker');
  const inspectCost = getEffectiveInspectCost(state);
  const stoDiscount = getStoDiscount(state);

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
      key: 'dealership',
      label: 'Автосалон',
      mobileLabel: 'Салон',
      icon: <Building2 className="h-4 w-4 text-amber-400" />,
    },
    {
      key: 'business',
      label: 'Бізнес і Контракти',
      mobileLabel: 'Бізнес',
      icon: <Briefcase className="h-4 w-4 text-amber-400" />,
      badge: state.contracts.length,
    },
  ];

  const eventBannerStyle =
    state.activeEvent.kind === 'danger'
      ? 'border-rose-500/40 bg-rose-950/35 text-rose-200'
      : state.activeEvent.kind === 'positive'
      ? 'border-emerald-500/35 bg-emerald-950/30 text-emerald-200'
      : 'border-slate-800 bg-slate-900/70 text-slate-300';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <TopHud
        state={state}
        onAdvanceDay={() => applyResult(advanceDay(state))}
        onBribePolice={() => applyResult(bribePolice(state))}
        onResetGame={() => setShowOriginModal(true)}
      />

      <main className="mx-auto max-w-7xl px-3 py-3 pb-24 sm:px-4 sm:py-5 md:pb-8">
        {/* Daily Market Event Banner */}
        <div
          className={`mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-xs ${eventBannerStyle}`}
        >
          <div className="flex items-center gap-2">
            <Flame className="h-3.5 w-3.5 shrink-0 text-amber-400" />
            <span>
              <strong className="font-bold">Подія дня: {state.activeEvent.title}.</strong>{' '}
              <span className="opacity-85">{state.activeEvent.description}</span>
            </span>
          </div>
          {state.scandalDaysLeft > 0 && (
            <span className="rounded bg-rose-500/20 px-2 py-0.5 font-bold text-rose-300">
              Скандал ({state.scandalDaysLeft} дн.): боти дають -20%
            </span>
          )}
          {stoDiscount > 0 ? (
            <span className="rounded bg-teal-500/20 px-2 py-0.5 font-bold text-teal-300">
              Знижка СТО -{Math.round(stoDiscount * 100)}%
            </span>
          ) : stoDiscount < 0 ? (
            <span className="rounded bg-rose-500/20 px-2 py-0.5 font-bold text-rose-300">
              Націнка СТО +{Math.round(Math.abs(stoDiscount) * 100)}%
            </span>
          ) : null}
        </div>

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
                      ? 'border border-rose-500/50 bg-rose-500/20 text-rose-300'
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
            auctionLots={state.auctionLots ?? []}
            playerMoney={state.money}
            inspectCost={inspectCost}
            originId={state.origin}
            dealershipActive={isDealershipActive(state)}
            garageFull={garageFull}
            onInspect={(id) => applyResult(inspectOlxListing(state, id))}
            onOpenBuyChat={(listing) => setBuyChatTarget(listing)}
            onPlaceAuctionBid={(lotId) => applyResult(placeAuctionBid(state, lotId))}
          />
        )}

        {activeTab === 'shadow' && (
          <ShadowMarket
            listings={state.shadowListings}
            playerMoney={state.money}
            garageFull={garageFull}
            hasProCracker={hasProCracker}
            shadowUnlocked={state.shadowUnlocked}
            dealershipActive={isDealershipActive(state)}
            onStartSteal={(listing) => {
              const res = startShadowHeist(state, listing.id);
              applyResult(res);
              if (res.ok) {
                setLockpickTarget({
                  ...listing,
                  askingPrice: getEffectiveShadowAskingPrice(listing, state),
                });
              }
            }}
          />
        )}

        {activeTab === 'garage' && (
          <GarageView
            garage={state.garage}
            garageCapacity={state.garageCapacity}
            playerListings={state.playerListings}
            playerMoney={state.money}
            stoDiscount={stoDiscount}
            onWash={(id) => applyResult(washCar(state, id))}
            onRepair={(id) => applyResult(repairCar(state, id))}
            onTune={(id) => applyResult(tuneCar(state, id))}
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

        {activeTab === 'dealership' && (
          <DealershipView
            state={state}
            onOpenDealership={() => applyResult(openDealership(state))}
            onPayDebt={() => applyResult(payDealershipDebt(state))}
            onReopenDealership={() => applyResult(reopenDealership(state))}
            onUpgradeDealership={() => applyResult(upgradeDealership(state))}
            onBuyFactoryCar={(modelId) => {
              const res = buyFactoryCar(state, modelId);
              applyResult(res);
              if (res.ok) setActiveTab('garage');
            }}
          />
        )}

        {activeTab === 'business' && (
          <BusinessHubView
            state={state}
            onBuyPerk={(perkId) => applyResult(buyPerk(state, perkId))}
            onBuySecondLife={() => applyResult(buySecondLife(state))}
            onTriggerPrestige={() => setPrestigeOriginModal(true)}
            onUnlockSecretMode={() => applyResult(unlockSecretMode(state))}
            onSetSecretBalance={(amount) => applyResult(setSecretBalance(state, amount))}
            onSpawnSecretCar={(modelId) => applyResult(spawnSecretCar(state, modelId))}
          />
        )}
      </main>

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav
        aria-label="Мобільна навігація"
        className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-slate-800 bg-slate-950/95 backdrop-blur-md md:hidden"
      >
        <div className="grid grid-cols-6">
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
          playerMoney={state.money}
          hasProCracker={hasProCracker}
          secondLifeCharges={state.secondLifeCharges}
          onConsumeSecondLife={() => {
            setState((prev) => consumeSecondLife(prev).state);
          }}
          onCancel={() => {
            setLockpickTarget(null);
            setToast({
              text: 'Злом перервано. Оплата за наводку не повертається.',
              type: 'warning',
            });
          }}
          onComplete={(success) => {
            const target = lockpickTarget;
            setLockpickTarget(null);
            setState((prev) => {
              const res = acquireShadowCar(prev, target.id, success, true);
              setToast({
                text: res.message,
                type: res.eventType ?? (res.ok ? 'info' : 'warning'),
              });
              if (res.ok) setActiveTab('garage');
              return res.state;
            });
          }}
        />
      )}

      {buyChatTarget && (
        <NegotiationModal
          mode={{
            kind: 'buy',
            listing: {
              ...buyChatTarget,
              askingPrice: getEffectiveOlxAskingPrice(
                buyChatTarget,
                state.origin,
                isDealershipActive(state)
              ),
            },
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

      {showOriginModal && (
        <OriginSelectModal
          prestigeUnlocked={(state.prestigeLevel ?? 0) >= 1}
          prestigeLevel={state.prestigeLevel ?? 0}
          onClose={() => setShowOriginModal(false)}
          onSelect={(originId, keepPrestige) => {
            const fresh = createInitialState(
              originId,
              keepPrestige ? (state.prestigeLevel ?? 0) : 0
            );
            setState(fresh);
            setShowOriginModal(false);
            setActiveTab('olx');
            setToast({ text: fresh.historyLog[0].text, type: 'info' });
          }}
          onFullReset={() => {
            try {
              localStorage.removeItem(STORAGE_KEY);
            } catch {
              // ignore storage errors
            }
            const fresh = createInitialState('honest', 0);
            setState(fresh);
            setShowOriginModal(false);
            setActiveTab('olx');
            setToast({
              text: 'Усі дані гравця повністю скинуто! Починаємо з чистого аркуша.',
              type: 'warning',
            });
          }}
        />
      )}

      {prestigeOriginModal && (
        <OriginSelectModal
          prestigeUnlocked={true}
          isPrestigeUpgrade={true}
          onClose={() => setPrestigeOriginModal(false)}
          onSelect={(originId) => {
            applyResult(prestigeReset(state, originId));
            setPrestigeOriginModal(false);
            setActiveTab('olx');
          }}
        />
      )}
    </div>
  );
}

export default App;
