import React from 'react';
import { AlertTriangle, MessageSquare, Sparkles, Tag, Trash2, UserCheck } from 'lucide-react';
import type { BuyerOffer, CarInstance, PlayerListing } from '../game/types';
import { CarVisual } from './CarVisual';

interface MyListingsViewProps {
  garage: CarInstance[];
  listings: PlayerListing[];
  onUnlist: (carId: string) => void;
  onOpenSellChat: (car: CarInstance, listing: PlayerListing, offer: BuyerOffer) => void;
  onRejectOffer: (carId: string, offerId: string) => void;
}

export const MyListingsView: React.FC<MyListingsViewProps> = ({
  garage,
  listings,
  onUnlist,
  onOpenSellChat,
  onRejectOffer,
}) => {
  if (listings.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-12 text-center">
        <Tag className="mx-auto mb-2 h-8 w-8 text-slate-600" />
        <p className="text-sm font-semibold text-slate-300">Активних оголошень на OLX поки немає</p>
        <p className="mt-1 text-xs text-slate-500">
          Зайдіть у «Мій Гараж», підготуйте авто та натисніть «Виставити на OLX».
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {listings.map((listing) => {
        const car = garage.find((c) => c.id === listing.carId);
        if (!car) return null;

        return (
          <div
            key={listing.carId}
            className="rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:p-5"
          >
            <div className="grid grid-cols-1 gap-5 md:grid-cols-[260px_1fr]">
              <div>
                <CarVisual car={car} compact />
                <div className="mt-3 flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-white">
                      {car.brand} {car.name}
                    </h3>
                    <p className="text-xs text-slate-400">На OLX днів: {listing.daysListed}</p>
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-lg font-extrabold text-emerald-400">
                      ${listing.askingPrice.toLocaleString()}
                    </span>
                    {listing.isTop && (
                      <span className="mt-0.5 flex items-center justify-end gap-1 text-[10px] font-bold text-teal-400">
                        <Sparkles className="h-3 w-3" /> ТОП-оголошення
                      </span>
                    )}
                  </div>
                </div>

                {car.isStolen && !car.vinClean && (
                  <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-950/50 p-2.5 text-[11px] text-rose-200">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
                    <span>Авто в розшуку! Зніміть з публікації та перебийте VIN у гаражі.</span>
                  </div>
                )}

                <button
                  onClick={() => onUnlist(car.id)}
                  className="mt-3 flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Зняти з публікації
                </button>
              </div>

              {/* Buyer Offers */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Повідомлення від покупців ({listing.offers.length})
                </h4>

                {listing.offers.length === 0 ? (
                  <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-6 text-center text-xs text-slate-400">
                    Покупці ще не написали. Натисніть «Наступний день», щоб отримати нові заявки.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {listing.offers.map((offer) => (
                      <div
                        key={offer.id}
                        className="flex flex-col justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/75 p-3.5 sm:flex-row sm:items-center"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <UserCheck className="h-4 w-4 text-teal-400" />
                            <span className="text-sm font-bold text-white">{offer.buyerName}</span>
                            <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-xs font-bold text-emerald-400">
                              Пропонує ${offer.offerPrice.toLocaleString()}
                            </span>
                            {offer.instantAccept && (
                              <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                                Без торгу!
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-300">«{offer.message}»</p>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <button
                            onClick={() => onOpenSellChat(car, listing, offer)}
                            className="flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-teal-500 px-3.5 py-2 text-xs font-bold text-slate-950 transition hover:bg-teal-400 sm:flex-initial"
                          >
                            <MessageSquare className="h-3.5 w-3.5" />
                            Торг / Продати
                          </button>
                          <button
                            onClick={() => onRejectOffer(car.id, offer.id)}
                            className="min-h-[42px] rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-400 hover:text-rose-300"
                          >
                            Ігнор
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
