import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  Filter,
  Gavel,
  HelpCircle,
  MessageSquare,
  Search,
  Sparkles,
} from 'lucide-react';
import { calculateMarketValue } from '../game/carGenerator';
import { CAR_CLASS_LABELS } from '../game/catalog';
import { getAuctionBidStep, getEffectiveOlxAskingPrice } from '../game/marketEngine';
import type { AuctionLot, CarClass, CareerOriginId, MarketListing } from '../game/types';
import { CarVisual } from './CarVisual';

interface OlxMarketplaceProps {
  listings: MarketListing[];
  auctionLots: AuctionLot[];
  playerMoney: number;
  inspectCost: number;
  originId: CareerOriginId;
  dealershipActive?: boolean;
  garageFull: boolean;
  onInspect: (listingId: string) => void;
  onOpenBuyChat: (listing: MarketListing) => void;
  onPlaceAuctionBid: (lotId: string) => void;
}

export const OlxMarketplace: React.FC<OlxMarketplaceProps> = ({
  listings,
  auctionLots,
  playerMoney,
  inspectCost,
  originId,
  dealershipActive = false,
  garageFull,
  onInspect,
  onOpenBuyChat,
  onPlaceAuctionBid,
}) => {
  const [marketMode, setMarketMode] = useState<'listings' | 'auction'>('listings');
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState<CarClass | 'all'>('all');
  const [sortBy, setSortBy] = useState<'default' | 'price_asc' | 'price_desc'>('default');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = listings.filter((l) => {
      if (classFilter !== 'all' && l.car.carClass !== classFilter) return false;
      if (!q) return true;
      return (
        l.car.brand.toLowerCase().includes(q) ||
        l.car.name.toLowerCase().includes(q) ||
        l.title.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'price_asc') {
      return [...list].sort(
        (a, b) =>
          getEffectiveOlxAskingPrice(a, originId, dealershipActive) -
          getEffectiveOlxAskingPrice(b, originId, dealershipActive)
      );
    }
    if (sortBy === 'price_desc') {
      return [...list].sort(
        (a, b) =>
          getEffectiveOlxAskingPrice(b, originId, dealershipActive) -
          getEffectiveOlxAskingPrice(a, originId, dealershipActive)
      );
    }
    return list;
  }, [listings, search, classFilter, sortBy, originId, dealershipActive]);

  const activeAuctions = auctionLots.filter((l) => !l.resolved).length;

  return (
    <div className="space-y-5">
      {/* Sub-mode switcher: OLX Listings vs Blind Auction */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setMarketMode('listings')}
          className={`flex min-h-[42px] items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition sm:text-sm ${
            marketMode === 'listings'
              ? 'border-teal-400 bg-teal-500/20 text-teal-200'
              : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
          }`}
        >
          <Search className="h-4 w-4" />
          <span>Оголошення OLX ({listings.filter((l) => !l.sold).length})</span>
        </button>
        <button
          type="button"
          onClick={() => setMarketMode('auction')}
          className={`flex min-h-[42px] items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition sm:text-sm ${
            marketMode === 'auction'
              ? 'border-amber-400 bg-amber-500/20 text-amber-200'
              : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
          }`}
        >
          <Gavel className="h-4 w-4" />
          <span>Сліпий Аукціон ({activeAuctions})</span>
        </button>
      </div>

      {marketMode === 'auction' ? (
        <div className="space-y-4">
          <div className="rounded-2xl border border-amber-500/35 bg-gradient-to-r from-amber-950/40 via-slate-900 to-slate-900 p-4">
            <h2 className="flex items-center gap-2 text-sm font-extrabold text-amber-200 sm:text-base">
              <Gavel className="h-5 w-5 text-amber-400" />
              Сліпий аукціон «Кіт у мішку»
            </h2>
            <p className="mt-1 text-xs text-slate-300">
              Стартова ціна значно нижча за ринок, але модель, пробіг, стан і чистота VIN приховані до перемоги. Торгуйтесь проти перекупів — лоти оновлюються щодня!
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {auctionLots.map((lot) => {
              const step = getAuctionBidStep(lot);
              const nextBid = lot.highestBidder === 'none' ? lot.currentBid : lot.currentBid + step;
              const canBid = !lot.resolved && !garageFull && playerMoney >= nextBid;
              return (
                <div
                  key={lot.id}
                  className={`flex flex-col justify-between rounded-2xl border p-4 transition ${
                    lot.resolved
                      ? 'border-emerald-500/40 bg-emerald-950/20'
                      : 'border-amber-500/35 bg-slate-900'
                  }`}
                >
                  <div>
                    <div className="flex h-36 flex-col items-center justify-center rounded-xl border border-dashed border-amber-500/40 bg-slate-950/90 p-4 text-center">
                      {lot.resolved ? (
                        <>
                          <CheckCircle2 className="h-8 w-8 text-emerald-400" />
                          <p className="mt-2 text-sm font-extrabold text-white">
                            {lot.car.brand} {lot.car.name} ({lot.car.year})
                          </p>
                          <p className="text-xs text-emerald-300">
                            {lot.car.condition}% стан • {lot.car.isStolen ? 'Брудний VIN!' : 'Чистий VIN'}
                          </p>
                        </>
                      ) : (
                        <>
                          <HelpCircle className="h-9 w-9 text-amber-400" />
                          <span className="mt-2 rounded-md border border-amber-500/30 bg-amber-500/15 px-2 py-0.5 text-[11px] font-bold text-amber-200">
                            Клас: {CAR_CLASS_LABELS[lot.carClass]}
                          </span>
                          <p className="mt-1.5 text-xs text-slate-400">Авто приховано до виграшу</p>
                        </>
                      )}
                    </div>

                    <p className="mt-3 text-xs font-medium text-amber-200">«{lot.hint}»</p>

                    <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-slate-950/75 p-2.5 text-xs">
                      <div>
                        <span className="block text-[10px] text-slate-400">Поточна ставка</span>
                        <span className="font-mono text-sm font-extrabold text-emerald-400">
                          ${lot.currentBid.toLocaleString()}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="block text-[10px] text-slate-400">Залишилось раундів</span>
                        <span className="font-mono text-sm font-bold text-white">
                          {lot.resolved ? 'Продано' : `${lot.roundsLeft} / 3`}
                        </span>
                      </div>
                    </div>

                    {lot.highestBidder === 'bot' && !lot.resolved && (
                      <p className="mt-2 text-[11px] font-semibold text-rose-300">
                        Перебив: {lot.botName}
                      </p>
                    )}
                  </div>

                  <div className="mt-4">
                    {lot.resolved ? (
                      <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/15 py-2.5 text-center text-xs font-bold text-emerald-300">
                        Ви виграли лот! Авто у гаражі
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={!canBid}
                        onClick={() => onPlaceAuctionBid(lot.id)}
                        className="min-h-[44px] w-full rounded-xl bg-amber-500 py-2.5 text-xs font-black text-slate-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {garageFull
                          ? 'Гараж переповнений'
                          : `Ставка $${nextBid.toLocaleString()}`}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <>
      {/* OLX Search & Filter Bar */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Пошук авто (Rolls-Royce, Ferrari, Maybach, BMW...)"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pl-10 pr-4 text-base text-white placeholder-slate-500 focus:border-teal-400 focus:outline-none sm:text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2">
              <Filter className="h-4 w-4 shrink-0 text-teal-400" />
              <select
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value as CarClass | 'all')}
                className="w-full bg-transparent text-base text-slate-200 focus:outline-none sm:text-sm"
              >
                <option value="all" className="bg-slate-900">Усі класи</option>
                {(Object.keys(CAR_CLASS_LABELS) as CarClass[]).map((c) => (
                  <option key={c} value={c} className="bg-slate-900">
                    {CAR_CLASS_LABELS[c]}
                  </option>
                ))}
              </select>
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'default' | 'price_asc' | 'price_desc')}
              className="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-base text-slate-200 focus:outline-none sm:text-sm"
            >
              <option value="default" className="bg-slate-900">За замовчуванням (ТОП)</option>
              <option value="price_asc" className="bg-slate-900">Спочатку дешевші</option>
              <option value="price_desc" className="bg-slate-900">Спочатку дорожчі</option>
            </select>
          </div>
        </div>
      </div>

      {/* Phantom Markup Notice */}
      {originId === 'phantom' && (
        <div className="rounded-xl border border-rose-500/35 bg-rose-950/35 px-4 py-2.5 text-xs text-rose-200">
          На білому ринку вам не довіряють («Нічний Угонщик»): продавці на OLX накидають +18% до ціни.
        </div>
      )}

      {/* Dealership Discount Notice */}
      {dealershipActive && (
        <div className="rounded-xl border border-emerald-500/35 bg-emerald-950/35 px-4 py-2.5 text-xs text-emerald-200">
          Активний Автосалон: діє дилерська знижка -20% на всі б/у автомобілі OLX!
        </div>
      )}

      {/* Listings Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((listing) => {
          const { car } = listing;
          const estValue = calculateMarketValue({ ...car, vinClean: true });
          return (
            <div
              key={listing.id}
              className={`flex flex-col justify-between rounded-2xl border p-4 transition ${
                listing.sold
                  ? 'border-slate-800/60 bg-slate-900/30 opacity-55'
                  : listing.isTop
                  ? 'border-teal-500/40 bg-slate-900 shadow-lg shadow-teal-950/30'
                  : 'border-slate-800 bg-slate-900 hover:border-slate-700'
              }`}
            >
              <div>
                <CarVisual car={car} compact />

                <div className="mt-3 flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-1.5">
                      {listing.isTop && (
                        <span className="inline-flex items-center gap-1 rounded bg-teal-400/20 px-1.5 py-0.5 text-[10px] font-bold uppercase text-teal-300">
                          <Sparkles className="h-3 w-3" /> ТОП
                        </span>
                      )}
                      <h3 className="font-bold text-white">
                        {car.brand} {car.name}
                      </h3>
                    </div>
                    <p className="mt-0.5 text-xs font-medium text-teal-300">{listing.title}</p>
                  </div>

                  <span className="shrink-0 font-mono text-lg font-extrabold text-emerald-400">
                    ${getEffectiveOlxAskingPrice(listing, originId, dealershipActive).toLocaleString()}
                  </span>
                </div>

                <p className="mt-2 line-clamp-2 text-xs text-slate-400">{listing.description}</p>

                {/* Car Meta */}
                <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-950/70 p-2.5 text-xs text-slate-300">
                  <div>
                    Пробіг:{' '}
                    <span className="font-semibold text-white">
                      {car.displayedMileage.toLocaleString()} км
                    </span>
                  </div>
                  <div>
                    Продавець: <span className="font-semibold text-slate-200">{listing.sellerName}</span>
                  </div>
                  {car.inspected ? (
                    <>
                      <div>
                        Реальний стан:{' '}
                        <span
                          className={`font-bold ${
                            car.condition >= 75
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
                        Ринкова:{' '}
                        <span className="font-mono font-bold text-sky-300">
                          ~${estValue.toLocaleString()}
                        </span>
                      </div>
                    </>
                  ) : (
                    <div className="col-span-2 text-[11px] text-slate-500">
                      Стан та VIN приховані — замовте огляд перед торгом!
                    </div>
                  )}
                </div>

                {/* Inspection alerts */}
                {car.inspected && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {car.isStolen ? (
                      <span className="inline-flex items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-950/60 px-2 py-1 text-[11px] font-semibold text-rose-300">
                        <AlertTriangle className="h-3.5 w-3.5" /> В угоні (брудний VIN!)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-950/40 px-2 py-1 text-[11px] font-semibold text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5" /> VIN чистий
                      </span>
                    )}
                    {car.mileageRolledBack && (
                      <span className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-950/50 px-2 py-1 text-[11px] font-semibold text-amber-300">
                        Скручений (реал {car.realMileage.toLocaleString()} км)
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="mt-4 flex items-center gap-2">
                {listing.sold ? (
                  <div className="w-full rounded-xl bg-slate-800 py-2 text-center text-xs font-bold text-slate-400">
                    ПРОДАНО
                  </div>
                ) : (
                  <>
                    <button
                      onClick={() => onInspect(listing.id)}
                      disabled={car.inspected || playerMoney < inspectCost}
                      className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <Eye className="h-3.5 w-3.5 text-sky-400" />
                      {car.inspected
                        ? 'Перевірено'
                        : inspectCost === 0
                        ? 'Огляд (МВС $0)'
                        : `Огляд ($${inspectCost})`}
                    </button>

                    <button
                      onClick={() => onOpenBuyChat(listing)}
                      disabled={garageFull}
                      className="flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-teal-500 px-3 py-2 text-xs font-bold text-slate-950 transition hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      {garageFull ? 'Гараж повний' : 'Написати / Торг'}
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
        </>
      )}
    </div>
  );
};
