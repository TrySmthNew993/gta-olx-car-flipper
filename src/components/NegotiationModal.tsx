import React, { useState } from 'react';
import { MessageSquare, ShieldAlert, ThumbsUp, X } from 'lucide-react';
import { evaluateBuyNegotiation, evaluateSellNegotiation } from '../game/marketEngine';
import type {
  BuyerOffer,
  BuyTactic,
  CarInstance,
  MarketListing,
  SellTactic,
} from '../game/types';

type NegotiationMode =
  | {
      kind: 'buy';
      listing: MarketListing;
      onAccept: (finalPrice: number) => void;
    }
  | {
      kind: 'sell';
      car: CarInstance;
      askingPrice: number;
      offer: BuyerOffer;
      onAccept: (finalPrice: number) => void;
      onReject: () => void;
    };

interface ChatLine {
  sender: 'npc' | 'player';
  text: string;
}

export const NegotiationModal: React.FC<{
  mode: NegotiationMode;
  playerMoney: number;
  onClose: () => void;
}> = ({ mode, playerMoney, onClose }) => {
  const initialPrice = mode.kind === 'buy' ? mode.listing.askingPrice : mode.offer.offerPrice;
  const initialPatience = mode.kind === 'buy' ? 85 : mode.offer.patience;
  const npcName = mode.kind === 'buy' ? mode.listing.sellerName : mode.offer.buyerName;
  const initialNpcMessage =
    mode.kind === 'buy'
      ? `Вітаю! Продаю ${mode.listing.car.brand} ${mode.listing.car.name} (${mode.listing.car.year}). Ціна $${mode.listing.askingPrice.toLocaleString()}. Що скажете?`
      : mode.offer.message;

  const [currentPrice, setCurrentPrice] = useState(initialPrice);
  const [patience, setPatience] = useState(initialPatience);
  const [status, setStatus] = useState<'active' | 'accepted' | 'rejected'>('active');
  const [chat, setChat] = useState<ChatLine[]>([{ sender: 'npc', text: initialNpcMessage }]);

  const handleBuyTactic = (tactic: BuyTactic, playerLine: string) => {
    if (mode.kind !== 'buy' || status !== 'active') return;
    const res = evaluateBuyNegotiation(mode.listing, currentPrice, patience, tactic);
    setChat((prev) => [
      ...prev,
      { sender: 'player', text: playerLine },
      { sender: 'npc', text: res.reply },
    ]);
    setCurrentPrice(res.newPrice);
    setPatience(res.newPatience);
    if (res.accepted) setStatus('accepted');
    if (res.rejected) setStatus('rejected');
  };

  const handleSellTactic = (tactic: SellTactic, playerLine: string) => {
    if (mode.kind !== 'sell' || status !== 'active') return;
    const res = evaluateSellNegotiation(
      mode.car,
      mode.askingPrice,
      { ...mode.offer, offerPrice: currentPrice, patience },
      tactic
    );
    setChat((prev) => [
      ...prev,
      { sender: 'player', text: playerLine },
      { sender: 'npc', text: res.reply },
    ]);
    setCurrentPrice(res.newPrice);
    setPatience(res.newPatience);
    if (res.accepted) setStatus('accepted');
    if (res.rejected) setStatus('rejected');
  };

  const canAfford = mode.kind === 'buy' ? playerMoney >= currentPrice : true;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/80 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="safe-bottom flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl border border-slate-700 bg-slate-900 shadow-2xl sm:rounded-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/80 px-4 py-3.5 sm:px-5 sm:py-4">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <div className="shrink-0 rounded-xl bg-teal-500/20 p-2 text-teal-400">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h3 className="truncate font-bold text-white">Чат OLX • {npcName}</h3>
              <p className="truncate text-xs text-slate-400">
                {mode.kind === 'buy'
                  ? `${mode.listing.car.brand} ${mode.listing.car.name}`
                  : `${mode.car.brand} ${mode.car.name} (ваша ціна $${mode.askingPrice.toLocaleString()})`}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Price & Patience Bar */}
        <div className="grid grid-cols-2 gap-4 border-b border-slate-800 bg-slate-900/80 px-4 py-2.5 sm:px-5 sm:py-3">
          <div>
            <span className="text-[11px] uppercase tracking-wider text-slate-400">Поточна ціна</span>
            <p className="font-mono text-lg font-extrabold text-emerald-400 sm:text-xl">
              ${currentPrice.toLocaleString()}
            </p>
          </div>
          <div>
            <div className="mb-1 flex justify-between text-[11px] text-slate-400">
              <span>Терпіння</span>
              <span>{patience}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className={`h-full transition-all ${
                  patience > 50 ? 'bg-teal-400' : patience > 25 ? 'bg-amber-400' : 'bg-rose-500'
                }`}
                style={{ width: `${patience}%` }}
              />
            </div>
          </div>
        </div>

        {/* Warning for hot car */}
        {mode.kind === 'sell' && mode.car.isStolen && !mode.car.vinClean && (
          <div className="flex items-center gap-2 border-b border-rose-500/30 bg-rose-950/40 px-4 py-2 text-xs text-rose-200 sm:px-5">
            <ShieldAlert className="h-4 w-4 shrink-0 text-rose-400" />
            <span>Обережно: авто в угоні без перебитого VIN! Покупець може виявитись копом.</span>
          </div>
        )}

        {/* Chat Log */}
        <div className="flex-1 space-y-2.5 overflow-y-auto p-4 sm:p-5">
          {chat.map((line, i) => (
            <div
              key={i}
              className={`flex ${line.sender === 'player' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm ${
                  line.sender === 'player'
                    ? 'bg-teal-500 font-medium text-slate-950'
                    : 'bg-slate-800 text-slate-100'
                }`}
              >
                {line.text}
              </div>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="space-y-3 border-t border-slate-800 bg-slate-950/70 p-3.5 sm:p-4">
          {status === 'active' && mode.kind === 'buy' && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() =>
                    handleBuyTactic('polite', 'Вітаю! Дуже подобається авто, може зробите невелику знижку?')
                  }
                  className="min-h-[44px] rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
                >
                  Ввічливо попросити (-8%)
                </button>
                <button
                  onClick={() =>
                    handleBuyTactic('nitpick', 'Бачу підфарбоване крило і гума лиса, тут мінімум на скидку!')
                  }
                  className="min-h-[44px] rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
                >
                  Причепитись до стану
                </button>
                <button
                  onClick={() =>
                    handleBuyTactic('cash_now', 'Заберу сьогодні готівкою без зайвих питань, скиньте 10%!')
                  }
                  className="min-h-[44px] rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-amber-300 hover:bg-slate-700"
                >
                  Готівка прямо зараз (-10%)
                </button>
                <button
                  onClick={() =>
                    handleBuyTactic('lowball', 'Брат, даю по-братськи на 28% менше, не пошкодуєш!')
                  }
                  className="min-h-[44px] rounded-xl border border-rose-500/30 bg-rose-950/40 px-3 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-900/50"
                >
                  Жорсткий демпінг (-28%)
                </button>
              </div>
              <button
                onClick={() => mode.onAccept(currentPrice)}
                disabled={!canAfford}
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ThumbsUp className="h-4 w-4" />
                {canAfford
                  ? `Купити зараз за $${currentPrice.toLocaleString()}`
                  : `Не вистачає коштів ($${currentPrice.toLocaleString()})`}
              </button>
            </>
          )}

          {status === 'active' && mode.kind === 'sell' && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() =>
                    handleSellTactic('sweet_talk', 'Тачка лялечка, щойно з детейлінгу! Докиньте ще трохи.')
                  }
                  className="min-h-[44px] rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
                >
                  Нахвалити авто (+8%)
                </button>
                <button
                  onClick={() =>
                    handleSellTactic('meet_half', 'Давайте зійдемося рівно посередині, і по руках?')
                  }
                  className="min-h-[44px] rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-teal-300 hover:bg-slate-700"
                >
                  Зійтися посередині
                </button>
                <button
                  onClick={() =>
                    handleSellTactic('firm', `Ціна без торгу — $${mode.askingPrice.toLocaleString()}, нижче не віддам.`)
                  }
                  className="min-h-[44px] rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-amber-300 hover:bg-slate-700"
                >
                  Тримати свою ціну
                </button>
                <button
                  onClick={() =>
                    handleSellTactic('pressure', 'Вже їдуть ще двоє дивитись, беріть дорожче або па!')
                  }
                  className="min-h-[44px] rounded-xl border border-rose-500/30 bg-rose-950/40 px-3 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-900/50"
                >
                  Натиснути на покупця
                </button>
              </div>
              <button
                onClick={() => mode.onAccept(currentPrice)}
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-emerald-400"
              >
                <ThumbsUp className="h-4 w-4" />
                Продати за ${currentPrice.toLocaleString()}
              </button>
            </>
          )}

          {status === 'accepted' && (
            <button
              onClick={() => mode.onAccept(currentPrice)}
              disabled={!canAfford}
              className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-sm font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
            >
              <ThumbsUp className="h-4 w-4" />
              {mode.kind === 'buy'
                ? canAfford
                  ? `Підтвердити купівлю за $${currentPrice.toLocaleString()}`
                  : `Не вистачає грошей ($${currentPrice.toLocaleString()})`
                : `Завершити продаж за $${currentPrice.toLocaleString()}`}
            </button>
          )}

          {status === 'rejected' && (
            <button
              onClick={() => {
                if (mode.kind === 'sell') mode.onReject();
                onClose();
              }}
              className="min-h-[46px] w-full rounded-xl bg-slate-800 py-3 text-sm font-bold text-slate-200 hover:bg-slate-700"
            >
              Закрити чат
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
