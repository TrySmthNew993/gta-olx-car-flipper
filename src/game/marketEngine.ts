import {
  ACHIEVEMENT_DEFINITIONS,
  CAR_COLORS,
  CAR_MODELS,
  CAREER_ORIGINS,
  PERK_DEFINITIONS,
} from './catalog';
import {
  buildCarInstance,
  calculateMarketValue,
  generateAuctionLots,
  generateContract,
  generateOffersForListing,
  generateOlxListings,
  generateShadowListings,
  generateUid,
  rollMarketEvent,
  roundPrice,
} from './carGenerator';
import { getHeistPlan } from './heistEngine';
import type {
  ActionResult,
  AuctionLot,
  BuyerOffer,
  BuyTactic,
  CarColor,
  CareerOrigin,
  CareerOriginId,
  CarInstance,
  Contract,
  DealershipState,
  GameLogEntry,
  MarketListing,
  NegotiationResponse,
  PerkId,
  PlayerState,
  SellTactic,
} from './types';

export const STORAGE_KEY = 'gta_olx_save_v3';
export const INSPECT_COST = 150;
export const WASH_COST = 120;
export const ROLLBACK_COST = 250;
export const TOP_LISTING_COST = 300;
export const REPAINT_COST = 400;
export const SECOND_LIFE_COST = 1500;
export const DEALERSHIP_OPEN_COST = 100000;
export const DEALERSHIP_REVOKED_OPEN_COST = 250000;
export const DEALERSHIP_WEEKLY_UPKEEP_RATE = 0.3;
export const DEALERSHIP_REOPEN_FEE = 25000;
export const DEALERSHIP_HEAT_CONFISCATION_RATE = 0.8;
export const PRESTIGE_NET_WORTH_TARGET = 5000000;
export const DEALS_PER_DAY = 2;

export function isDealershipActive(state: PlayerState): boolean {
  return state.dealership?.status === 'active';
}

export const DEALERSHIP_LEVEL_INFO: Record<
  number,
  { level: number; title: string; maxBasePrice: number; upgradeCost: number | null }
> = {
  1: { level: 1, title: 'Базовий дилер', maxBasePrice: 45000, upgradeCost: 120000 },
  2: { level: 2, title: 'Преміум-центр', maxBasePrice: 180000, upgradeCost: 450000 },
  3: { level: 3, title: 'Елітний бутік', maxBasePrice: 1500000, upgradeCost: 1200000 },
  4: { level: 4, title: 'Гіперкар-монополіст', maxBasePrice: 10000000, upgradeCost: null },
};

export function getDealershipLevelInfo(level: number) {
  const clamped = Math.max(1, Math.min(4, level || 1));
  return DEALERSHIP_LEVEL_INFO[clamped];
}

export function getDealershipUpgradeCost(currentLevel: number): number | null {
  return getDealershipLevelInfo(currentLevel).upgradeCost;
}

function applyDealershipHeatClosure(
  dealership: DealershipState,
  money: number,
  nextHeat: number
): { dealership: DealershipState; money: number; confiscated: number; closed: boolean } {
  if (dealership?.status === 'active' && nextHeat >= 100) {
    const confiscated = Math.round(money * DEALERSHIP_HEAT_CONFISCATION_RATE);
    return {
      dealership: { ...dealership, status: 'closed_heat' },
      money: Math.max(0, money - confiscated),
      confiscated,
      closed: true,
    };
  }
  return { dealership, money, confiscated: 0, closed: false };
}

export function getFactoryCarPrice(model: { basePrice: number }): number {
  return roundPrice(model.basePrice * 0.95);
}

export function getOriginConfig(originId: CareerOriginId): CareerOrigin {
  return CAREER_ORIGINS.find((o) => o.id === originId) ?? CAREER_ORIGINS[0];
}

export function getEffectiveOlxAskingPrice(
  listing: MarketListing,
  originId: CareerOriginId,
  dealershipActive = false
): number {
  const markup = getOriginConfig(originId).olxBuyMarkup;
  const dealershipDisc = dealershipActive ? 0.8 : 1.0;
  return roundPrice(listing.askingPrice * markup * dealershipDisc);
}

export function getEffectiveShadowAskingPrice(
  listing: MarketListing,
  state: PlayerState
): number {
  const mult = isDealershipActive(state) ? 1.2 : 1.0;
  return roundPrice(listing.askingPrice * mult);
}

export function getEffectiveSellBonus(state: PlayerState): number {
  const origin = getOriginConfig(state.origin);
  const prestigeBonus = (state.prestigeLevel ?? 0) * 0.1;
  if (origin.earlySellPenalty !== 0 && state.stats.carsSold < 3 && state.day < 5) {
    return origin.earlySellPenalty + prestigeBonus;
  }
  return origin.sellPriceBonus + prestigeBonus;
}

export function getStoDiscount(state: PlayerState): number {
  const originBonus = getOriginConfig(state.origin).stoDiscountBonus;
  const perkBonus = state.perks.includes('sto_discount') ? 0.25 : 0;
  const eventBonus = state.activeEvent?.stoDiscount ?? 0;
  return Math.max(-0.35, Math.min(0.65, originBonus + perkBonus + eventBonus));
}

export function getHeatMultiplier(state: PlayerState): number {
  const originMult = getOriginConfig(state.origin).heatMultiplier;
  const perkMult = state.perks.includes('police_insider') ? 0.7 : 1.0;
  const eventMult = state.activeEvent?.heatMultiplier ?? 1.0;
  const dealershipMult = isDealershipActive(state) ? 1.2 : 1.0;
  return originMult * perkMult * eventMult * dealershipMult;
}

export function getEffectiveInspectCost(state: PlayerState): number {
  return state.perks.includes('free_vin') ? 0 : INSPECT_COST;
}

export function getEffectiveWashCost(state: PlayerState): number {
  return roundPrice(WASH_COST * (1 - getStoDiscount(state)));
}

export function getEffectiveRepaintCost(state: PlayerState): number {
  return roundPrice(REPAINT_COST * (1 - getStoDiscount(state)));
}

export function getGarageUpgradeCost(currentCapacity: number): number | null {
  if (currentCapacity === 2) return 4500;
  if (currentCapacity === 4) return 11000;
  if (currentCapacity === 6) return 22000;
  return null;
}

export function getRepairCost(car: CarInstance, discount = 0): number {
  if (car.condition >= 100) return 0;
  const fairBase = calculateMarketValue({ ...car, condition: 100, vinClean: true });
  const missingRatio = (100 - car.condition) / 100;
  return Math.max(120, roundPrice(fairBase * missingRatio * 0.28 * (1 - discount)));
}

export function getTuningCost(car: CarInstance, discount = 0): number {
  if (car.tuningLevel >= 3) return 0;
  const fairBase = calculateMarketValue({ ...car, tuningLevel: 0, vinClean: true });
  return Math.max(300, roundPrice(fairBase * (0.08 + car.tuningLevel * 0.04) * (1 - discount)));
}

export function getForgeVinCost(car: CarInstance): number {
  const fairBase = calculateMarketValue({ ...car, vinClean: true });
  return Math.max(400, roundPrice(fairBase * 0.16));
}

export function getBribeCost(heat: number, hasInsider = false, money = 0): number {
  const base = Math.max(400, roundPrice(heat * 35 + money * 0.04));
  return hasInsider ? roundPrice(base * 0.7) : base;
}

export function getPoliceStars(heat: number): number {
  if (heat <= 0) return 0;
  if (heat < 20) return 1;
  if (heat < 40) return 2;
  if (heat < 60) return 3;
  if (heat < 80) return 4;
  return 5;
}

export function getNetWorth(state: PlayerState): number {
  const garageVal = state.garage.reduce((sum, car) => sum + calculateMarketValue(car), 0);
  return state.money + garageVal;
}

function appendLog(
  logs: GameLogEntry[],
  day: number,
  type: GameLogEntry['type'],
  text: string
): GameLogEntry[] {
  const entry: GameLogEntry = {
    id: generateUid('log'),
    day,
    type,
    text,
  };
  return [entry, ...logs].slice(0, 80);
}

function evaluateAchievements(
  state: PlayerState,
  extra?: { stolenSecurityLevel?: number }
): { state: PlayerState; unlockedTitles: string[] } {
  const unlocked = new Set(state.achievements);
  let money = state.money;
  let logs = state.historyLog;
  const newlyUnlocked: string[] = [];

  const check = (id: string, condition: boolean) => {
    if (unlocked.has(id) || !condition) return;
    const def = ACHIEVEMENT_DEFINITIONS.find((a) => a.id === id);
    if (!def) return;
    unlocked.add(id);
    money += def.rewardMoney;
    newlyUnlocked.push(`${def.title} (+$${def.rewardMoney.toLocaleString()})`);
    logs = appendLog(
      logs,
      state.day,
      'profit',
      `Досягнення «${def.title}» відкрито! Премія +$${def.rewardMoney.toLocaleString()}.`
    );
  };

  check('first_flip', state.stats.carsSold >= 1);
  check('five_sales', state.stats.carsSold >= 5);
  check('shadow_fox', state.stats.heistsWon >= 3);
  check('vip_heist', (extra?.stolenSecurityLevel ?? 0) >= 4);
  check('luxury_dealer', state.stats.luxurySold >= 1);
  check('supercar_king', state.stats.supercarsSold >= 1);
  check('contract_pro', state.stats.contractsCompleted >= 3);
  check('hundred_k', money >= 100000);

  if (newlyUnlocked.length === 0) return { state, unlockedTitles: [] };
  return {
    unlockedTitles: newlyUnlocked,
    state: {
      ...state,
      money,
      achievements: Array.from(unlocked),
      historyLog: logs,
    },
  };
}

function recordDealAndMaybeAdvanceDay(result: ActionResult): ActionResult {
  if (!result.ok) return result;
  const nextDeals = (result.state.dealsToday ?? 0) + 1;
  if (nextDeals < DEALS_PER_DAY) {
    return {
      ...result,
      state: {
        ...result.state,
        dealsToday: nextDeals,
      },
    };
  }
  const dayRes = advanceDay({ ...result.state, dealsToday: 0 });
  return {
    ...result,
    state: dayRes.state,
    message: `${result.message} • Виконано ${DEALS_PER_DAY}/${DEALS_PER_DAY} угоди за день — настав День ${dayRes.state.day}!`,
    eventType: dayRes.eventType === 'danger' ? 'danger' : result.eventType,
  };
}

export function createInitialState(
  originId: CareerOriginId = 'honest',
  prestigeLevel = 0
): PlayerState {
  const day = 1;
  const origin = getOriginConfig(originId);
  const activeEvent = rollMarketEvent(day);
  const contracts: Contract[] = [
    generateContract(day, origin.startReputation),
    generateContract(day, origin.startReputation),
    generateContract(day, origin.startReputation),
  ];

  return {
    money: origin.startMoney + prestigeLevel * 2000,
    day,
    reputation: origin.startReputation,
    policeHeat: 0,
    garageCapacity: origin.startGarageCapacity + prestigeLevel,
    origin: origin.id,
    shadowUnlocked: !origin.startsWithShadowLocked,
    secretModeUnlocked: false,
    scandalDaysLeft: 0,
    prestigeLevel,
    dealsToday: 0,
    bribedToday: false,
    dealership: {
      status: origin.startsWithDealership ? 'active' : 'locked',
      level: 1,
      daysUntilRent: 7,
      openCost: DEALERSHIP_OPEN_COST,
    },
    activeEvent,
    contracts,
    perks: [...origin.startPerks],
    secondLifeCharges: 0,
    achievements: [],
    garage: [],
    playerListings: [],
    olxListings: generateOlxListings(day, origin.startReputation, 12),
    shadowListings: generateShadowListings(day, 6, activeEvent.shadowDiscount ?? 0),
    auctionLots: generateAuctionLots(day, 3),
    stats: {
      carsSold: 0,
      totalProfit: 0,
      stolenSold: 0,
      raidsSurvived: 0,
      contractsCompleted: 0,
      heistsWon: 0,
      heistsFailed: 0,
      luxurySold: 0,
      supercarsSold: 0,
      bestDealProfit: 0,
    },
    historyLog: [
      {
        id: generateUid('log'),
        day: 1,
        type: 'info',
        text: `Старт карʼєри «${origin.title}»! Баланс $${origin.startMoney.toLocaleString()}, гараж на ${origin.startGarageCapacity} авто.`,
      },
    ],
  };
}

export function inspectOlxListing(state: PlayerState, listingId: string): ActionResult {
  const cost = getEffectiveInspectCost(state);
  if (state.money < cost) {
    return {
      state,
      ok: false,
      message: `Недостатньо коштів для огляду ($${cost}).`,
      eventType: 'warning',
    };
  }

  const listing = state.olxListings.find((l) => l.id === listingId);
  if (!listing) {
    return { state, ok: false, message: 'Оголошення не знайдено.', eventType: 'warning' };
  }
  if (listing.car.inspected) {
    return { state, ok: false, message: 'Це авто вже перевірено по базі та на СТО.', eventType: 'info' };
  }

  const updatedListings = state.olxListings.map((l) =>
    l.id === listingId ? { ...l, car: { ...l.car, inspected: true } } : l
  );

  const car = listing.car;
  const alerts: string[] = [];
  if (car.isStolen) alerts.push('УВАГА: авто в базі розшуку!');
  if (car.mileageRolledBack) alerts.push(`скручений пробіг (реальний ${car.realMileage.toLocaleString()} км)`);
  if (car.condition < 55) alerts.push(`приховані пошкодження (стан ${car.condition}%)`);

  const summary =
    alerts.length > 0
      ? `Перевірка ${car.brand} ${car.name}: виявлено ${alerts.join(', ')}.`
      : `Перевірка ${car.brand} ${car.name}: документи чисті, стан ${car.condition}%.`;

  return {
    ok: true,
    message: summary,
    eventType: car.isStolen ? 'danger' : alerts.length > 0 ? 'warning' : 'info',
    state: {
      ...state,
      money: state.money - cost,
      olxListings: updatedListings,
      historyLog: appendLog(state.historyLog, state.day, car.isStolen ? 'warning' : 'info', summary),
    },
  };
}

export function evaluateBuyNegotiation(
  listing: MarketListing,
  currentOffer: number,
  currentPatience: number,
  tactic: BuyTactic,
  proposedPrice?: number
): NegotiationResponse {
  const minFloorMultiplier =
    listing.sellerType === 'grandpa'
      ? 0.80
      : listing.sellerType === 'normal'
      ? 0.83
      : listing.sellerType === 'flipper'
      ? 0.90
      : 0.78;
  const sellerMinPrice = roundPrice(listing.askingPrice * minFloorMultiplier);

  if (tactic === 'polite') {
    const target = proposedPrice ? roundPrice(proposedPrice) : roundPrice(currentOffer * 0.92);
    if (target >= sellerMinPrice) {
      return {
        accepted: true,
        rejected: false,
        newPrice: target,
        newPatience: currentPatience,
        reply: `Добре, ви ввічлива людина. За $${target.toLocaleString()} забирайте!`,
      };
    }
    const counter = roundPrice((currentOffer + sellerMinPrice) / 2);
    const nextPatience = Math.max(0, currentPatience - 14);
    if (nextPatience <= 0) {
      return {
        accepted: false,
        rejected: true,
        newPrice: currentOffer,
        newPatience: 0,
        reply: 'Вибачте, але за такі гроші я краще сам буду їздити. Угоду скасовано.',
      };
    }
    return {
      accepted: false,
      rejected: false,
      newPrice: counter,
      newPatience: nextPatience,
      reply: `Та ні, $${target.toLocaleString()} — замало. Давайте хоча б $${counter.toLocaleString()}?`,
    };
  }

  if (tactic === 'nitpick') {
    const drop = Math.max(100, roundPrice(listing.askingPrice * 0.08));
    const nextPrice = Math.max(sellerMinPrice, roundPrice(currentOffer - drop));
    const nextPatience = Math.max(0, currentPatience - 22);
    if (nextPatience <= 0) {
      return {
        accepted: false,
        rejected: true,
        newPrice: currentOffer,
        newPatience: 0,
        reply: 'Ідіть шукайте ідеал в автосалоні! Більше не продаю вам.',
      };
    }
    if (nextPrice <= sellerMinPrice && Math.random() < 0.65) {
      return {
        accepted: true,
        rejected: false,
        newPrice: nextPrice,
        newPatience: nextPatience,
        reply: `Ох, бачу ви з прибором прийшли... Гаразд, забирайте за $${nextPrice.toLocaleString()}.`,
      };
    }
    return {
      accepted: false,
      rejected: false,
      newPrice: nextPrice,
      newPatience: nextPatience,
      reply: `Ну добре, є нюанси по кузову. Скидаю до $${nextPrice.toLocaleString()}, і це майже межа.`,
    };
  }

  if (tactic === 'cash_now') {
    const quickPrice = roundPrice(currentOffer * 0.90);
    if (quickPrice >= sellerMinPrice * 0.96) {
      return {
        accepted: true,
        rejected: false,
        newPrice: quickPrice,
        newPatience: currentPatience,
        reply: `Готівка прямо зараз — це аргумент! Домовились на $${quickPrice.toLocaleString()}.`,
      };
    }
    const nextPatience = Math.max(0, currentPatience - 18);
    if (nextPatience <= 0) {
      return {
        accepted: false,
        rejected: true,
        newPrice: currentOffer,
        newPatience: 0,
        reply: 'Гроші люблять тишу, але не нахабство. До побачення.',
      };
    }
    const counter = roundPrice(Math.max(sellerMinPrice, currentOffer * 0.94));
    return {
      accepted: false,
      rejected: false,
      newPrice: counter,
      newPatience: nextPatience,
      reply: `Якщо реально сьогодні приїдете з кешем — віддам за $${counter.toLocaleString()}.`,
    };
  }

  // lowball
  const aggressiveTarget = proposedPrice ? roundPrice(proposedPrice) : roundPrice(currentOffer * 0.72);
  if (aggressiveTarget >= sellerMinPrice) {
    return {
      accepted: true,
      rejected: false,
      newPrice: aggressiveTarget,
      newPatience: currentPatience,
      reply: `Жорстко торгуєтесь, але мені терміново треба гроші. Забирайте за $${aggressiveTarget.toLocaleString()}.`,
    };
  }
  const nextPatience = Math.max(0, currentPatience - 38);
  if (nextPatience <= 0) {
    return {
      accepted: false,
      rejected: true,
      newPrice: currentOffer,
      newPatience: 0,
      reply: 'Заберуть перекупи, але не за копійки! Чорний список.',
    };
  }
  return {
    accepted: false,
    rejected: false,
    newPrice: roundPrice(currentOffer * 0.95),
    newPatience: nextPatience,
    reply: `Ви жартуєте? $${aggressiveTarget.toLocaleString()}?! Моя ціна $${roundPrice(currentOffer * 0.95).toLocaleString()}.`,
  };
}

export function buyOlxCar(
  state: PlayerState,
  listingId: string,
  agreedPrice: number
): ActionResult {
  if (state.garage.length >= state.garageCapacity) {
    return {
      state,
      ok: false,
      message: 'Гараж переповнений! Продайте авто або розширте гараж.',
      eventType: 'warning',
    };
  }
  if (state.money < agreedPrice) {
    return {
      state,
      ok: false,
      message: `Не вистачає грошей! Потрібно $${agreedPrice.toLocaleString()}.`,
      eventType: 'warning',
    };
  }

  const listing = state.olxListings.find((l) => l.id === listingId && !l.sold);
  if (!listing) {
    return { state, ok: false, message: 'Авто вже продано або знято з публікації.', eventType: 'warning' };
  }

  const boughtCar: CarInstance = {
    ...listing.car,
    purchasePrice: agreedPrice,
    daysHeld: 0,
  };

  const logMsg = `Куплено ${boughtCar.brand} ${boughtCar.name} (${boughtCar.year}) на OLX за $${agreedPrice.toLocaleString()}.`;

  return recordDealAndMaybeAdvanceDay({
    ok: true,
    message: logMsg,
    eventType: 'profit',
    state: {
      ...state,
      money: state.money - agreedPrice,
      garage: [...state.garage, boughtCar],
      olxListings: state.olxListings.map((l) => (l.id === listingId ? { ...l, sold: true } : l)),
      historyLog: appendLog(state.historyLog, state.day, 'info', logMsg),
    },
  });
}

export function startShadowHeist(state: PlayerState, listingId: string): ActionResult {
  if (!state.shadowUnlocked) {
    return {
      state,
      ok: false,
      message: 'Тіньовий чат ще заблоковано! Продавайте авто на OLX, щоб отримати інвайт від покупця.',
      eventType: 'warning',
    };
  }
  const listing = state.shadowListings.find((l) => l.id === listingId && !l.sold);
  if (!listing) {
    return { state, ok: false, message: 'Тіньова наводка вже неактуальна.', eventType: 'warning' };
  }

  if (state.garage.length >= state.garageCapacity) {
    return {
      state,
      ok: false,
      message: 'Гараж переповнений! Звільніть місце перед перегоном.',
      eventType: 'warning',
    };
  }

  const effectiveAsking = getEffectiveShadowAskingPrice(listing, state);
  if (state.money < effectiveAsking) {
    return {
      state,
      ok: false,
      message: `Не вистачає $${effectiveAsking.toLocaleString()} на наводку та спорядження.`,
      eventType: 'warning',
    };
  }

  const msg = `Оплачено $${effectiveAsking.toLocaleString()} за наводку на ${listing.car.brand} ${listing.car.name}. Почато злом!`;
  return {
    ok: true,
    message: msg,
    eventType: 'info',
    state: {
      ...state,
      money: state.money - effectiveAsking,
      shadowListings: state.shadowListings.map((l) => (l.id === listingId ? { ...l, sold: true } : l)),
      historyLog: appendLog(state.historyLog, state.day, 'info', msg),
    },
  };
}

export function acquireShadowCar(
  state: PlayerState,
  listingId: string,
  success: boolean,
  alreadyPaid = false
): ActionResult {
  const listing = state.shadowListings.find((l) =>
    alreadyPaid ? l.id === listingId : l.id === listingId && !l.sold
  );
  if (!listing) {
    return { state, ok: false, message: 'Тіньова наводка вже неактуальна.', eventType: 'warning' };
  }

  const plan = getHeistPlan(listing.car, state.perks.includes('pro_cracker'));
  const heatMult = getHeatMultiplier(state);
  const effectiveAsking = getEffectiveShadowAskingPrice(listing, state);

  if (!success) {
    const heatGain = Math.max(5, Math.round(plan.heatOnFail * heatMult));
    const nextHeat = Math.min(100, state.policeHeat + heatGain);
    const lostMoney = alreadyPaid ? 0 : Math.min(state.money, effectiveAsking);
    const afterAskingMoney = state.money - lostMoney;
    const closure = applyDealershipHeatClosure(state.dealership, afterAskingMoney, nextHeat);
    const msg = `Захист (${plan.label}) спрацював! Гроші за наводку ($${effectiveAsking.toLocaleString()}) втрачено, машину не вдалось викрасти (+${heatGain}% розшуку).${
      closure.closed
        ? ` Автосалон закрито через 100% підозри — конфісковано 80% балансу (-$${closure.confiscated.toLocaleString()})!`
        : ''
    }`;
    return {
      ok: false,
      message: msg,
      eventType: 'danger',
      state: {
        ...state,
        money: closure.money,
        policeHeat: nextHeat,
        dealership: closure.dealership,
        shadowListings: state.shadowListings.map((l) => (l.id === listingId ? { ...l, sold: true } : l)),
        stats: {
          ...state.stats,
          heistsFailed: state.stats.heistsFailed + 1,
        },
        historyLog: appendLog(state.historyLog, state.day, 'danger', msg),
      },
    };
  }

  if (state.garage.length >= state.garageCapacity) {
    return {
      state,
      ok: false,
      message: 'Гараж переповнений! Звільніть місце перед перегоном.',
      eventType: 'warning',
    };
  }

  if (!alreadyPaid && state.money < effectiveAsking) {
    return {
      state,
      ok: false,
      message: `Не вистачає $${effectiveAsking.toLocaleString()} на наводку та спорядження.`,
      eventType: 'warning',
    };
  }

  const heatGain = Math.max(4, Math.round(plan.heatOnSuccess * heatMult));
  const nextHeat = Math.min(100, state.policeHeat + heatGain);
  const afterAskingMoney = alreadyPaid ? state.money : state.money - effectiveAsking;
  const closure = applyDealershipHeatClosure(state.dealership, afterAskingMoney, nextHeat);
  const stolenCar: CarInstance = {
    ...listing.car,
    purchasePrice: effectiveAsking,
    daysHeld: 0,
  };
  const msg = `Успішний перегін (Рівень захисту ${plan.securityLevel}/4)! ${stolenCar.brand} ${stolenCar.name} вже у гаражі (+${heatGain}% розшуку). Перебийте VIN!${
    closure.closed
      ? ` УВАГА: Автосалон закрито через 100% підозри — конфісковано 80% балансу (-$${closure.confiscated.toLocaleString()})!`
      : ''
  }`;

  const nextStateBase: PlayerState = {
    ...state,
    money: closure.money,
    policeHeat: nextHeat,
    dealership: closure.dealership,
    garage: [...state.garage, stolenCar],
    shadowListings: state.shadowListings.map((l) => (l.id === listingId ? { ...l, sold: true } : l)),
    stats: {
      ...state.stats,
      heistsWon: state.stats.heistsWon + 1,
    },
    historyLog: appendLog(state.historyLog, state.day, 'warning', msg),
  };

  const achResult = evaluateAchievements(nextStateBase, {
    stolenSecurityLevel: plan.securityLevel,
  });

  return recordDealAndMaybeAdvanceDay({
    ok: true,
    message:
      achResult.unlockedTitles.length > 0
        ? `${msg} Відкрито: ${achResult.unlockedTitles.join(', ')}`
        : msg,
    eventType: 'warning',
    state: achResult.state,
  });
}

function updateGarageCar(
  state: PlayerState,
  carId: string,
  updater: (car: CarInstance) => CarInstance
): CarInstance[] {
  return state.garage.map((c) => (c.id === carId ? updater(c) : c));
}

export function washCar(state: PlayerState, carId: string): ActionResult {
  const car = state.garage.find((c) => c.id === carId);
  if (!car) return { state, ok: false, message: 'Авто не знайдено в гаражі.' };
  if (car.cleanliness >= 100) return { state, ok: false, message: 'Авто вже блищить!' };

  const cost = getEffectiveWashCost(state);
  if (state.money < cost) {
    return { state, ok: false, message: `Потрібно $${cost} для мийки та полірування.`, eventType: 'warning' };
  }

  const msg = `Мийка та хімчистка ${car.brand} ${car.name} завершена (-$${cost}).`;
  return {
    ok: true,
    message: msg,
    eventType: 'info',
    state: {
      ...state,
      money: state.money - cost,
      garage: updateGarageCar(state, carId, (c) => ({ ...c, cleanliness: 100 })),
      historyLog: appendLog(state.historyLog, state.day, 'info', msg),
    },
  };
}

export function repairCar(state: PlayerState, carId: string): ActionResult {
  const car = state.garage.find((c) => c.id === carId);
  if (!car) return { state, ok: false, message: 'Авто не знайдено в гаражі.' };
  if (car.condition >= 100) return { state, ok: false, message: 'Двигун і кузов вже в ідеалі!' };

  const cost = getRepairCost(car, getStoDiscount(state));
  if (state.money < cost) {
    return { state, ok: false, message: `На ремонт потрібно $${cost.toLocaleString()}.`, eventType: 'warning' };
  }

  const msg = `Капітальний ремонт ${car.brand} ${car.name} виконано за $${cost.toLocaleString()}.`;
  return {
    ok: true,
    message: msg,
    eventType: 'info',
    state: {
      ...state,
      money: state.money - cost,
      garage: updateGarageCar(state, carId, (c) => ({ ...c, condition: 100 })),
      historyLog: appendLog(state.historyLog, state.day, 'info', msg),
    },
  };
}

export function tuneCar(state: PlayerState, carId: string): ActionResult {
  const car = state.garage.find((c) => c.id === carId);
  if (!car) return { state, ok: false, message: 'Авто не знайдено в гаражі.' };
  if (car.tuningLevel >= 3) return { state, ok: false, message: 'Досягнуто максимального рівня тюнінгу!' };

  const cost = getTuningCost(car, getStoDiscount(state));
  if (state.money < cost) {
    return { state, ok: false, message: `На тюнінг потрібно $${cost.toLocaleString()}.`, eventType: 'warning' };
  }

  const nextLevel = car.tuningLevel + 1;
  const msg = `Встановлено тюнінг Stage ${nextLevel} на ${car.brand} ${car.name} (-$${cost.toLocaleString()}).`;
  return {
    ok: true,
    message: msg,
    eventType: 'profit',
    state: {
      ...state,
      money: state.money - cost,
      garage: updateGarageCar(state, carId, (c) => ({ ...c, tuningLevel: nextLevel })),
      historyLog: appendLog(state.historyLog, state.day, 'info', msg),
    },
  };
}

export function repaintCar(state: PlayerState, carId: string, color?: CarColor): ActionResult {
  const car = state.garage.find((c) => c.id === carId);
  if (!car) return { state, ok: false, message: 'Авто не знайдено в гаражі.' };

  const cost = getEffectiveRepaintCost(state);
  if (state.money < cost) {
    return { state, ok: false, message: `Перефарбування коштує $${cost}.`, eventType: 'warning' };
  }

  const alternatives = CAR_COLORS.filter((c) => c.hex !== car.colorHex);
  const nextColor = color ?? alternatives[Math.floor(Math.random() * alternatives.length)];
  const heatReduction = car.isStolen && !car.vinClean ? 5 : 2;
  const nextHeat = Math.max(0, state.policeHeat - heatReduction);

  const msg = `${car.brand} ${car.name} перефарбовано у «${nextColor.name}» (-$${cost}, -${heatReduction}% розшуку).`;
  return {
    ok: true,
    message: msg,
    eventType: 'info',
    state: {
      ...state,
      money: state.money - cost,
      policeHeat: nextHeat,
      garage: updateGarageCar(state, carId, (c) => ({
        ...c,
        colorHex: nextColor.hex,
        colorName: nextColor.name,
        cleanliness: Math.max(c.cleanliness, 85),
      })),
      historyLog: appendLog(state.historyLog, state.day, 'info', msg),
    },
  };
}

export function rollbackMileage(state: PlayerState, carId: string): ActionResult {
  const car = state.garage.find((c) => c.id === carId);
  if (!car) return { state, ok: false, message: 'Авто не знайдено в гаражі.' };
  if (car.mileageRolledBack) {
    return { state, ok: false, message: 'Пробіг вже скручено! Сильніше палитись не можна.' };
  }
  if (state.money < ROLLBACK_COST) {
    return { state, ok: false, message: `Скрутка пробігу коштує $${ROLLBACK_COST}.`, eventType: 'warning' };
  }

  const newDisplayed = Math.max(12000, Math.round((car.displayedMileage * 0.6) / 1000) * 1000);
  const msg = `Скручено одометр на ${car.brand} ${car.name}: ${car.displayedMileage.toLocaleString()} → ${newDisplayed.toLocaleString()} км.`;
  return {
    ok: true,
    message: msg,
    eventType: 'warning',
    state: {
      ...state,
      money: state.money - ROLLBACK_COST,
      garage: updateGarageCar(state, carId, (c) => ({
        ...c,
        displayedMileage: newDisplayed,
        mileageRolledBack: true,
      })),
      historyLog: appendLog(state.historyLog, state.day, 'warning', msg),
    },
  };
}

export function forgeVin(state: PlayerState, carId: string): ActionResult {
  const car = state.garage.find((c) => c.id === carId);
  if (!car) return { state, ok: false, message: 'Авто не знайдено в гаражі.' };
  if (!car.isStolen || car.vinClean) {
    return { state, ok: false, message: 'Цьому авто не потрібна перебивка VIN.' };
  }

  const cost = getForgeVinCost(car);
  if (state.money < cost) {
    return { state, ok: false, message: `Перебивка VIN коштує $${cost.toLocaleString()}.`, eventType: 'warning' };
  }

  const heatAdd = Math.max(3, Math.round(8 * getHeatMultiplier(state)));
  const nextHeat = Math.min(100, state.policeHeat + heatAdd);
  const msg = `VIN та номери ${car.brand} ${car.name} перебито за $${cost.toLocaleString()}! Тепер по базах авто чисте (+${heatAdd}% розшуку).`;

  return {
    ok: true,
    message: msg,
    eventType: 'warning',
    state: {
      ...state,
      money: state.money - cost,
      policeHeat: nextHeat,
      garage: updateGarageCar(state, carId, (c) => ({
        ...c,
        vinClean: true,
        plate: `KA ${Math.floor(1000 + Math.random() * 8999)} OK`,
      })),
      historyLog: appendLog(state.historyLog, state.day, 'warning', msg),
    },
  };
}

export function upgradeGarage(state: PlayerState): ActionResult {
  const cost = getGarageUpgradeCost(state.garageCapacity);
  if (cost === null) {
    return { state, ok: false, message: 'Гараж вже розширено до максимуму (8 місць).' };
  }
  if (state.money < cost) {
    return { state, ok: false, message: `Для розширення гаража потрібно $${cost.toLocaleString()}.`, eventType: 'warning' };
  }

  const nextCapacity = state.garageCapacity + 2;
  const msg = `Гараж розширено до ${nextCapacity} паркомісць (-$${cost.toLocaleString()})!`;
  return {
    ok: true,
    message: msg,
    eventType: 'profit',
    state: {
      ...state,
      money: state.money - cost,
      garageCapacity: nextCapacity,
      historyLog: appendLog(state.historyLog, state.day, 'profit', msg),
    },
  };
}

export function buyPerk(state: PlayerState, perkId: PerkId): ActionResult {
  if (state.perks.includes(perkId)) {
    return { state, ok: false, message: 'Це покращення вже придбане.' };
  }
  const perk = PERK_DEFINITIONS.find((p) => p.id === perkId);
  if (!perk) {
    return { state, ok: false, message: 'Покращення не знайдено.' };
  }
  if (state.money < perk.cost) {
    return {
      state,
      ok: false,
      message: `Для купівлі «${perk.title}» потрібно $${perk.cost.toLocaleString()}.`,
      eventType: 'warning',
    };
  }

  const msg = `Придбано покращення: «${perk.title}» (-$${perk.cost.toLocaleString()})!`;
  return {
    ok: true,
    message: msg,
    eventType: 'profit',
    state: {
      ...state,
      money: state.money - perk.cost,
      perks: [...state.perks, perkId],
      historyLog: appendLog(state.historyLog, state.day, 'profit', msg),
    },
  };
}

export function buySecondLife(state: PlayerState): ActionResult {
  if (state.money < SECOND_LIFE_COST) {
    return {
      state,
      ok: false,
      message: `Для купівлі «Друге Життя» потрібно $${SECOND_LIFE_COST.toLocaleString()}.`,
      eventType: 'warning',
    };
  }

  const nextCharges = state.secondLifeCharges + 1;
  const msg = `Придбано заряд «Друге Життя» (-$${SECOND_LIFE_COST.toLocaleString()}). У запасі: ${nextCharges} шт.`;
  return {
    ok: true,
    message: msg,
    eventType: 'profit',
    state: {
      ...state,
      money: state.money - SECOND_LIFE_COST,
      secondLifeCharges: nextCharges,
      historyLog: appendLog(state.historyLog, state.day, 'profit', msg),
    },
  };
}

export function consumeSecondLife(state: PlayerState): ActionResult {
  if (state.secondLifeCharges <= 0) {
    return {
      state,
      ok: false,
      message: 'Немає зарядів «Друге Життя».',
      eventType: 'warning',
    };
  }

  const nextCharges = state.secondLifeCharges - 1;
  const msg = `Спрацювало «Друге Життя» — другий шанс на злом! Залишилось: ${nextCharges} шт.`;
  return {
    ok: true,
    message: msg,
    eventType: 'info',
    state: {
      ...state,
      secondLifeCharges: nextCharges,
      historyLog: appendLog(state.historyLog, state.day, 'info', msg),
    },
  };
}

export function listCarOnOlx(
  state: PlayerState,
  carId: string,
  askingPrice: number,
  isTop: boolean
): ActionResult {
  const car = state.garage.find((c) => c.id === carId);
  if (!car) return { state, ok: false, message: 'Авто не знайдено в гаражі.' };
  if (state.playerListings.some((l) => l.carId === carId)) {
    return { state, ok: false, message: 'Це авто вже виставлено на OLX.' };
  }

  const topFee = isTop ? TOP_LISTING_COST : 0;
  if (state.money < topFee) {
    return { state, ok: false, message: `Недостатньо грошей для ТОП-оголошення ($${TOP_LISTING_COST}).`, eventType: 'warning' };
  }

  const cleanAsking = Math.max(400, roundPrice(askingPrice));
  const newListing = {
    carId,
    askingPrice: cleanAsking,
    isTop,
    daysListed: 0,
    offers: [] as BuyerOffer[],
  };
  const origin = getOriginConfig(state.origin);
  const immediateOffers = generateOffersForListing(car, newListing, state.reputation, {
    activeEvent: state.activeEvent,
    hasVipShowroom: state.perks.includes('vip_showroom'),
    originSellBonus: getEffectiveSellBonus(state),
    offerCountDelta: origin.offerCountDelta,
    dealershipActive: isDealershipActive(state),
    scandalActive: (state.scandalDaysLeft ?? 0) > 0,
  });
  newListing.offers = immediateOffers;

  const msg = `Виставлено ${car.brand} ${car.name} на OLX за $${cleanAsking.toLocaleString()}${isTop ? ' (ТОП)' : ''}.`;
  return {
    ok: true,
    message: msg,
    eventType: 'info',
    state: {
      ...state,
      money: state.money - topFee,
      playerListings: [...state.playerListings, newListing],
      historyLog: appendLog(state.historyLog, state.day, 'info', msg),
    },
  };
}

export function unlistCarFromOlx(state: PlayerState, carId: string): PlayerState {
  return {
    ...state,
    playerListings: state.playerListings.filter((l) => l.carId !== carId),
  };
}

export function evaluateSellNegotiation(
  car: CarInstance,
  askingPrice: number,
  offer: BuyerOffer,
  tactic: SellTactic
): NegotiationResponse {
  if (offer.buyerType === 'undercover') {
    return {
      accepted: true,
      rejected: false,
      newPrice: offer.offerPrice,
      newPatience: 100,
      reply: 'Супер! Готовий зустрітись та закрити угоду прямо зараз.',
    };
  }

  const fairValue = calculateMarketValue({ ...car, vinClean: true });
  const ceilingMultiplier =
    offer.buyerType === 'collector' ? 1.16 : offer.buyerType === 'normal' ? 1.04 : 0.90;
  const maxBuyerPrice = roundPrice(Math.min(askingPrice * 1.05, fairValue * ceilingMultiplier));

  if (tactic === 'firm') {
    if (askingPrice <= maxBuyerPrice) {
      return {
        accepted: true,
        rejected: false,
        newPrice: askingPrice,
        newPatience: offer.patience,
        reply: `Ви переконливі. Забираю за вашою ціною $${askingPrice.toLocaleString()}!`,
      };
    }
    const nextPatience = Math.max(0, offer.patience - 30);
    if (nextPatience <= 0) {
      return {
        accepted: false,
        rejected: true,
        newPrice: offer.offerPrice,
        newPatience: 0,
        reply: 'Дуже дорого, пошукаю інший варіант на OLX.',
      };
    }
    const bumped = roundPrice(Math.min(maxBuyerPrice, (offer.offerPrice + askingPrice) / 2));
    return {
      accepted: false,
      rejected: false,
      newPrice: bumped,
      newPatience: nextPatience,
      reply: `Останнє слово — можу підняти до $${bumped.toLocaleString()}.`,
    };
  }

  if (tactic === 'meet_half') {
    const mid = roundPrice((offer.offerPrice + askingPrice) / 2);
    if (mid <= maxBuyerPrice) {
      return {
        accepted: true,
        rejected: false,
        newPrice: mid,
        newPatience: offer.patience,
        reply: `Компроміс влаштовує! Забираю за $${mid.toLocaleString()}.`,
      };
    }
    const nextPatience = Math.max(0, offer.patience - 16);
    if (nextPatience <= 0) {
      return {
        accepted: false,
        rejected: true,
        newPrice: offer.offerPrice,
        newPatience: 0,
        reply: 'Все одно за межами мого бюджету. Па!',
      };
    }
    const bumped = roundPrice(Math.min(maxBuyerPrice, offer.offerPrice * 1.04));
    return {
      accepted: false,
      rejected: false,
      newPrice: bumped,
      newPatience: nextPatience,
      reply: `Давайте ще трохи вниз. $${bumped.toLocaleString()} — більше не потягну.`,
    };
  }

  if (tactic === 'sweet_talk') {
    const target = roundPrice(Math.min(askingPrice, offer.offerPrice * 1.08));
    if (target <= maxBuyerPrice && Math.random() < 0.78) {
      return {
        accepted: true,
        rejected: false,
        newPrice: target,
        newPatience: offer.patience,
        reply: `Тачка реально вогонь після такого опису! Беру за $${target.toLocaleString()}.`,
      };
    }
    const nextPatience = Math.max(0, offer.patience - 12);
    if (nextPatience <= 0) {
      return {
        accepted: false,
        rejected: true,
        newPrice: offer.offerPrice,
        newPatience: 0,
        reply: 'Красиві слова, але бюджет є бюджет. Відмовляюсь.',
      };
    }
    return {
      accepted: false,
      rejected: false,
      newPrice: roundPrice(Math.min(maxBuyerPrice, offer.offerPrice * 1.05)),
      newPatience: nextPatience,
      reply: `Звучить класно! Підкину ще трохи — $${roundPrice(Math.min(maxBuyerPrice, offer.offerPrice * 1.05)).toLocaleString()}.`,
    };
  }

  // pressure
  const pushPrice = roundPrice(offer.offerPrice * 1.11);
  if (pushPrice <= maxBuyerPrice && Math.random() < 0.55) {
    return {
      accepted: true,
      rejected: false,
      newPrice: pushPrice,
      newPatience: offer.patience,
      reply: `Окей, не хочу втратити тачку! Беру за $${pushPrice.toLocaleString()}.`,
    };
  }
  const nextPatience = Math.max(0, offer.patience - 36);
  if (nextPatience <= 0) {
    return {
      accepted: false,
      rejected: true,
      newPrice: offer.offerPrice,
      newPatience: 0,
      reply: 'Такий пресинг мені не підходить. Шукайте іншого лоха!',
    };
  }
  return {
    accepted: false,
    rejected: false,
    newPrice: offer.offerPrice,
    newPatience: nextPatience,
    reply: `Не тисніть на мене, я можу просто взяти інше авто. Ціна $${offer.offerPrice.toLocaleString()}.`,
  };
}

function doesContractMatchSale(contract: Contract, car: CarInstance, profit: number): boolean {
  if (contract.completed) return false;
  switch (contract.type) {
    case 'sell_any':
      return car.condition >= (contract.minCondition ?? 0);
    case 'sell_class':
      return car.carClass === contract.targetClass;
    case 'sell_tuned':
      return car.tuningLevel >= (contract.minTuning ?? 1);
    case 'sell_clean_stolen':
      return car.isStolen && car.vinClean;
    case 'profit_deal':
      return profit >= (contract.minProfit ?? 1000);
    default:
      return false;
  }
}

export function completeSale(
  state: PlayerState,
  carId: string,
  offerId: string,
  finalPrice: number
): ActionResult {
  const car = state.garage.find((c) => c.id === carId);
  const listing = state.playerListings.find((l) => l.carId === carId);
  const offer = listing?.offers.find((o) => o.id === offerId);

  if (!car || !listing || !offer) {
    return { state, ok: false, message: 'Угода більше недійсна.', eventType: 'warning' };
  }

  if (offer.buyerType === 'undercover' && car.isStolen && !car.vinClean) {
    const fine = Math.min(state.money, Math.max(800, roundPrice(finalPrice * 0.25)));
    const nextHeat = Math.min(100, state.policeHeat + 25);
    const nextRep = Math.max(1.0, Number((state.reputation - 0.5).toFixed(2)));
    const msg = `ПІДСТАВА КОПІВ! Покупець «${offer.buyerName}» виявився детективом. ${car.brand} ${car.name} конфісковано, штраф $${fine.toLocaleString()}!`;

    return {
      ok: false,
      message: msg,
      eventType: 'danger',
      state: {
        ...state,
        money: Math.max(0, state.money - fine),
        policeHeat: nextHeat,
        reputation: nextRep,
        garage: state.garage.filter((c) => c.id !== carId),
        playerListings: state.playerListings.filter((l) => l.carId !== carId),
        historyLog: appendLog(state.historyLog, state.day, 'danger', msg),
      },
    };
  }

  const profit = finalPrice - car.purchasePrice;
  let repDelta = profit > 0 ? 0.12 : 0.04;
  let extraWarning = '';

  if (car.mileageRolledBack && Math.random() < 0.45) {
    repDelta = -0.35;
    extraWarning = ' Але покупець виявив скручений пробіг і залишив гнівний відгук (-0.35★)!';
  }

  const heatDelta =
    car.isStolen && !car.vinClean ? Math.round(12 * getHeatMultiplier(state)) : 0;
  const nextHeat = Math.min(100, state.policeHeat + heatDelta);

  // Evaluate contracts progress
  let contractBonusMoney = 0;
  let contractBonusRep = 0;
  let completedContractsNow = 0;
  let logs = state.historyLog;

  const updatedContracts = state.contracts.map((contract) => {
    if (!doesContractMatchSale(contract, car, profit)) return contract;
    const nextProg = contract.progress + 1;
    if (nextProg >= contract.targetCount) {
      contractBonusMoney += contract.rewardMoney;
      contractBonusRep += contract.rewardRep;
      completedContractsNow += 1;
      logs = appendLog(
        logs,
        state.day,
        'profit',
        `Контракт «${contract.title}» виконано! Премія +$${contract.rewardMoney.toLocaleString()}.`
      );
      // Replace completed contract with a fresh one immediately
      return generateContract(state.day, state.reputation);
    }
    return { ...contract, progress: nextProg };
  });

  const nextRep = Math.max(
    1.0,
    Math.min(5.0, Number((state.reputation + repDelta + contractBonusRep).toFixed(2)))
  );

  const contractNote =
    completedContractsNow > 0
      ? ` + Контракт (+$${contractBonusMoney.toLocaleString()})!`
      : '';

  let shadowUnlocked = state.shadowUnlocked;
  let shadowUnlockNote = '';
  if (!shadowUnlocked && (Math.random() < 0.45 || state.stats.carsSold + 1 >= 3)) {
    shadowUnlocked = true;
    shadowUnlockNote = ' Покупець шепнув посилання — Тіньовий чат розблоковано!';
    logs = appendLog(
      logs,
      state.day,
      'warning',
      'Випадковий покупець надіслав закрите запрошення у Тіньовий чат! Тепер доступні наводки на викрадення.'
    );
  }

  const saleClosure = applyDealershipHeatClosure(
    state.dealership,
    state.money + finalPrice + contractBonusMoney,
    nextHeat
  );
  const closureNote = saleClosure.closed
    ? ` Автосалон закрито через 100% підозри — конфісковано 80% балансу (-$${saleClosure.confiscated.toLocaleString()})!`
    : '';

  const msg = `Продано ${car.brand} ${car.name} за $${finalPrice.toLocaleString()} (профіт ${
    profit >= 0 ? `+$${profit.toLocaleString()}` : `-$${Math.abs(profit).toLocaleString()}`
  }).${extraWarning}${contractNote}${shadowUnlockNote}${closureNote}`;

  logs = appendLog(logs, state.day, extraWarning || saleClosure.closed ? 'warning' : 'profit', msg);

  const nextStateBase: PlayerState = {
    ...state,
    money: saleClosure.money,
    reputation: nextRep,
    policeHeat: nextHeat,
    dealership: saleClosure.dealership,
    shadowUnlocked,
    contracts: updatedContracts,
    garage: state.garage.filter((c) => c.id !== carId),
    playerListings: state.playerListings.filter((l) => l.carId !== carId),
    stats: {
      ...state.stats,
      carsSold: state.stats.carsSold + 1,
      totalProfit: state.stats.totalProfit + profit + contractBonusMoney,
      stolenSold: state.stats.stolenSold + (car.isStolen ? 1 : 0),
      contractsCompleted: state.stats.contractsCompleted + completedContractsNow,
      luxurySold: state.stats.luxurySold + (car.carClass === 'luxury' ? 1 : 0),
      supercarsSold: state.stats.supercarsSold + (car.carClass === 'supercar' ? 1 : 0),
      bestDealProfit: Math.max(state.stats.bestDealProfit, profit),
    },
    historyLog: logs,
  };

  const achResult = evaluateAchievements(nextStateBase);

  return recordDealAndMaybeAdvanceDay({
    ok: true,
    message:
      achResult.unlockedTitles.length > 0
        ? `${msg} Досягнення: ${achResult.unlockedTitles.join(', ')}`
        : msg,
    eventType: extraWarning ? 'warning' : 'profit',
    state: achResult.state,
  });
}

export function rejectBuyerOffer(state: PlayerState, carId: string, offerId: string): PlayerState {
  return {
    ...state,
    playerListings: state.playerListings.map((l) =>
      l.carId === carId ? { ...l, offers: l.offers.filter((o) => o.id !== offerId) } : l
    ),
  };
}

export function bribePolice(state: PlayerState): ActionResult {
  if (state.policeHeat <= 0) {
    return { state, ok: false, message: 'Поліція вами зараз не цікавиться.' };
  }
  if (state.bribedToday) {
    return {
      state,
      ok: false,
      message: 'Сьогодні ви вже вирішували питання з копами — спробуйте завтра!',
      eventType: 'warning',
    };
  }
  const cost = getBribeCost(state.policeHeat, state.perks.includes('police_insider'), state.money);
  if (state.money < cost) {
    return {
      state,
      ok: false,
      message: `Для вирішення питання з копами потрібно $${cost.toLocaleString()}.`,
      eventType: 'warning',
    };
  }

  const nextHeat = Math.max(0, state.policeHeat - 38);
  const msg = `Звʼязки спрацювали: хабар $${cost.toLocaleString()} збив рівень розшуку до ${nextHeat}%.`;
  return {
    ok: true,
    message: msg,
    eventType: 'info',
    state: {
      ...state,
      money: state.money - cost,
      policeHeat: nextHeat,
      bribedToday: true,
      historyLog: appendLog(state.historyLog, state.day, 'info', msg),
    },
  };
}

export function advanceDay(state: PlayerState): ActionResult {
  const nextDay = state.day + 1;
  let logs = [...state.historyLog];
  let money = state.money;
  let garage = state.garage.map((c) => ({ ...c, daysHeld: c.daysHeld + 1 }));
  let playerListings = [...state.playerListings];
  let raidsSurvived = state.stats.raidsSurvived;

  const hotCars = garage.filter((c) => c.isStolen && !c.vinClean);
  let nextHeat =
    hotCars.length > 0
      ? Math.min(100, state.policeHeat + hotCars.length * 6)
      : Math.max(0, state.policeHeat - 8);

  const nextEvent = rollMarketEvent(nextDay);
  let dayAlert = `День ${nextDay} • Подія: ${nextEvent.title}.`;
  let eventType: ActionResult['eventType'] =
    nextEvent.kind === 'danger' ? 'warning' : nextEvent.kind === 'positive' ? 'profit' : 'info';

  if (nextHeat >= 60 && Math.random() < (nextHeat - 40) / 100) {
    if (hotCars.length > 0) {
      const target = hotCars[0];
      const fine = Math.min(money, 1200);
      money = Math.max(0, money - fine);
      garage = garage.filter((c) => c.id !== target.id);
      playerListings = playerListings.filter((l) => l.carId !== target.id);
      nextHeat = Math.max(15, nextHeat - 35);
      dayAlert = `ОБЛАВА НА ГАРАЖ! Поліція знайшла крадений ${target.brand} ${target.name} без перебитого VIN. Авто конфісковано, штраф $${fine.toLocaleString()}!`;
      eventType = 'danger';
      logs = appendLog(logs, nextDay, 'danger', dayAlert);
    } else {
      const fine = Math.min(money, 900);
      money = Math.max(0, money - fine);
      nextHeat = Math.max(10, nextHeat - 25);
      raidsSurvived += 1;
      dayAlert = `Поліцейський рейд у гараж! Нелегальних авто не знайшли, але виписали штраф $${fine.toLocaleString()} за старі орієнтування.`;
      eventType = 'warning';
      logs = appendLog(logs, nextDay, 'warning', dayAlert);
    }
  } else {
    logs = appendLog(logs, nextDay, 'info', dayAlert);
  }

  const origin = getOriginConfig(state.origin);
  if (origin.dailyGarageUpkeep > 0) {
    const upkeepPaid = Math.min(money, origin.dailyGarageUpkeep);
    money = Math.max(0, money - origin.dailyGarageUpkeep);
    if (upkeepPaid > 0) {
      logs = appendLog(
        logs,
        nextDay,
        'info',
        `Оренда елітного боксу на Печерську: -$${upkeepPaid.toLocaleString()}.`
      );
    }
  }

  const originSellBonus = getEffectiveSellBonus({ ...state, day: nextDay });
  const hasVipShowroom = state.perks.includes('vip_showroom');
  let dealership = state.dealership ?? { status: 'locked' as const, daysUntilRent: 7 };

  if (dealership.status === 'active') {
    if (nextHeat >= 100) {
      const closure = applyDealershipHeatClosure(dealership, money, nextHeat);
      dealership = closure.dealership;
      money = closure.money;
      const closeMsg = `Автосалон закрито через 100% підозри — конфісковано 80% балансу (-$${closure.confiscated.toLocaleString()})! Знизьте розшук нижче 40% та сплатіть $25,000 за повторне відкриття.`;
      dayAlert = `${dayAlert} ${closeMsg}`;
      eventType = 'danger';
      logs = appendLog(logs, nextDay, 'danger', closeMsg);
    } else {
      const nextDaysUntilRent = dealership.daysUntilRent - 1;
      if (nextDaysUntilRent <= 0) {
        const upkeep = Math.round(money * DEALERSHIP_WEEKLY_UPKEEP_RATE);
        money = Math.max(0, money - upkeep);
        dealership = { ...dealership, daysUntilRent: 7 };
        logs = appendLog(
          logs,
          nextDay,
          'info',
          `Обслуговування автосалону (30% бюджету): -$${upkeep.toLocaleString()}.`
        );
      } else {
        dealership = { ...dealership, daysUntilRent: nextDaysUntilRent };
      }
    }
  }

  const dealershipActive = dealership.status === 'active';
  const nextScandalDays = Math.max(0, (state.scandalDaysLeft ?? 0) - 1);

  playerListings = playerListings.map((listing) => {
    const car = garage.find((c) => c.id === listing.carId);
    if (!car) return listing;
    const newOffers = generateOffersForListing(car, listing, state.reputation, {
      activeEvent: nextEvent,
      hasVipShowroom,
      originSellBonus,
      offerCountDelta: origin.offerCountDelta,
      dealershipActive,
      scandalActive: nextScandalDays > 0,
    });
    const activeOld = listing.offers.filter((o) => !o.resolved).slice(0, 1);
    return {
      ...listing,
      daysListed: listing.daysListed + 1,
      offers: [...activeOld, ...newOffers].slice(0, 4),
    };
  });

  let shadowUnlocked = state.shadowUnlocked;
  const hasIncomingOffer = playerListings.some((l) => l.offers.length > 0);
  if (!shadowUnlocked && hasIncomingOffer && Math.random() < 0.35) {
    shadowUnlocked = true;
    const inviteMsg =
      'Один із випадкових покупців у чаті надіслав секретний інвайт — Тіньовий чат розблоковано!';
    dayAlert = `${dayAlert} ${inviteMsg}`;
    logs = appendLog(logs, nextDay, 'warning', inviteMsg);
  }

  const olxListings = generateOlxListings(nextDay, state.reputation, 12);
  const shadowListings = generateShadowListings(nextDay, 6, nextEvent.shadowDiscount ?? 0);
  const auctionLots = generateAuctionLots(nextDay, 3);

  let nextState: PlayerState = {
    ...state,
    day: nextDay,
    money,
    policeHeat: nextHeat,
    shadowUnlocked,
    scandalDaysLeft: nextScandalDays,
    dealsToday: 0,
    bribedToday: false,
    dealership,
    activeEvent: nextEvent,
    garage,
    playerListings,
    olxListings,
    shadowListings,
    auctionLots,
    stats: {
      ...state.stats,
      raidsSurvived,
    },
    historyLog: logs,
  };

  // Late-game / rich-player random crisis events (can affect even wealthy, established players)
  if (nextDay >= 4) {
    const eligibleCrises: CrisisEventId[] = [];
    if (nextState.stats.heistsWon > 0 || nextState.stats.stolenSold > 0) {
      eligibleCrises.push('past_heists_surfaced');
    }
    if (
      nextState.dealership?.status === 'active' &&
      (nextState.garage.some((c) => c.isStolen) || nextState.stats.stolenSold > 0)
    ) {
      eligibleCrises.push('dealership_illegal_raid');
    }
    if (getNetWorth(nextState) >= 80000 || nextState.money >= 60000) {
      eligibleCrises.push('tax_audit');
    }
    if (nextState.reputation >= 3.5 || nextState.stats.carsSold >= 5) {
      eligibleCrises.push('data_breach');
    }

    if (eligibleCrises.length > 0 && Math.random() < 0.2) {
      const picked = eligibleCrises[Math.floor(Math.random() * eligibleCrises.length)];
      const crisisRes = applyCrisisEvent(nextState, picked);
      nextState = crisisRes.state;
      dayAlert = crisisRes.message;
      eventType = crisisRes.eventType ?? 'danger';
    }
  }

  return {
    ok: true,
    message: dayAlert,
    eventType,
    state: nextState,
  };
}

export function unlockSecretMode(state: PlayerState): ActionResult {
  if (state.secretModeUnlocked) {
    return { state, ok: true, message: 'Секретний режим уже активовано!', eventType: 'info' };
  }
  const msg = 'Секретний тест-режим розблоковано! Доступний вибір балансу та будь-яких авто.';
  return {
    ok: true,
    message: msg,
    eventType: 'profit',
    state: {
      ...state,
      secretModeUnlocked: true,
      historyLog: appendLog(state.historyLog, state.day, 'profit', msg),
    },
  };
}

export function setSecretBalance(state: PlayerState, amount: number): ActionResult {
  const safeAmount = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : state.money;
  const msg = `[ТЕСТ] Баланс встановлено на $${safeAmount.toLocaleString()}.`;
  return {
    ok: true,
    message: msg,
    eventType: 'info',
    state: {
      ...state,
      money: safeAmount,
      historyLog: appendLog(state.historyLog, state.day, 'info', msg),
    },
  };
}

export function spawnSecretCar(state: PlayerState, modelId: string): ActionResult {
  const model = CAR_MODELS.find((m) => m.id === modelId);
  if (!model) {
    return { state, ok: false, message: 'Модель авто не знайдено.', eventType: 'warning' };
  }

  const car = buildCarInstance(model, {
    isStolen: false,
    condition: 100,
    cleanliness: 100,
    realMileage: 12000,
    displayedMileage: 12000,
    mileageRolledBack: false,
    inspected: true,
  });

  const nextGarage = [...state.garage, car];
  const nextCapacity = Math.max(state.garageCapacity, nextGarage.length);
  const msg = `[ТЕСТ] ${model.brand} ${model.name} додано в гараж!`;

  return {
    ok: true,
    message: msg,
    eventType: 'profit',
    state: {
      ...state,
      garage: nextGarage,
      garageCapacity: nextCapacity,
      historyLog: appendLog(state.historyLog, state.day, 'profit', msg),
    },
  };
}

export function openDealership(state: PlayerState): ActionResult {
  if (state.dealership?.status !== 'locked') {
    return { state, ok: false, message: 'Автосалон уже відкрито.', eventType: 'info' };
  }
  const openCost = state.dealership?.openCost ?? DEALERSHIP_OPEN_COST;
  if (state.money < openCost) {
    return {
      state,
      ok: false,
      message: `Для відкриття автосалону потрібно $${openCost.toLocaleString()}.`,
      eventType: 'warning',
    };
  }
  const msg = `Відкрито власний Автосалон (-$${openCost.toLocaleString()})! Знижка 20% на OLX, +20% до пропозицій та доступ до нових авто з фабрики!`;
  return {
    ok: true,
    message: msg,
    eventType: 'profit',
    state: {
      ...state,
      money: state.money - openCost,
      dealership: {
        status: 'active',
        level: state.dealership?.level ?? 1,
        daysUntilRent: 7,
        openCost,
      },
      historyLog: appendLog(state.historyLog, state.day, 'profit', msg),
    },
  };
}

export function payDealershipDebt(state: PlayerState): ActionResult {
  if (state.dealership?.status !== 'paused_debt') {
    return { state, ok: false, message: 'Боргу за обслуговування автосалону немає.', eventType: 'info' };
  }
  const upkeep = Math.round(state.money * DEALERSHIP_WEEKLY_UPKEEP_RATE);
  const msg = `Обслуговування автосалону (-$${upkeep.toLocaleString()}, 30% бюджету) сплачено — салон знову працює!`;
  return {
    ok: true,
    message: msg,
    eventType: 'profit',
    state: {
      ...state,
      money: Math.max(0, state.money - upkeep),
      dealership: { ...state.dealership, status: 'active', daysUntilRent: 7 },
      historyLog: appendLog(state.historyLog, state.day, 'profit', msg),
    },
  };
}

export function reopenDealership(state: PlayerState): ActionResult {
  if (state.dealership?.status !== 'closed_heat') {
    return { state, ok: false, message: 'Автосалон не закрито через підозру.', eventType: 'info' };
  }
  if (state.policeHeat >= 40) {
    return {
      state,
      ok: false,
      message: 'Спочатку знизьте підозру поліції нижче 40%!',
      eventType: 'warning',
    };
  }
  if (state.money < DEALERSHIP_REOPEN_FEE) {
    return {
      state,
      ok: false,
      message: `Для повторного відкриття автосалону потрібно $${DEALERSHIP_REOPEN_FEE.toLocaleString()}.`,
      eventType: 'warning',
    };
  }
  const msg = `Штраф $${DEALERSHIP_REOPEN_FEE.toLocaleString()} сплачено — Автосалон знову відкрито!`;
  return {
    ok: true,
    message: msg,
    eventType: 'profit',
    state: {
      ...state,
      money: state.money - DEALERSHIP_REOPEN_FEE,
      dealership: { ...state.dealership, status: 'active', daysUntilRent: 7 },
      historyLog: appendLog(state.historyLog, state.day, 'profit', msg),
    },
  };
}

export function upgradeDealership(state: PlayerState): ActionResult {
  if (!isDealershipActive(state)) {
    return { state, ok: false, message: 'Автосалон не активний.', eventType: 'warning' };
  }
  const currentLevel = state.dealership?.level ?? 1;
  const cost = getDealershipUpgradeCost(currentLevel);
  if (cost === null) {
    return { state, ok: false, message: 'Автосалон уже максимального 4-го рівня!', eventType: 'info' };
  }
  if (state.money < cost) {
    return {
      state,
      ok: false,
      message: `Для покращення автосалону до ${currentLevel + 1}-го рівня потрібно $${cost.toLocaleString()}.`,
      eventType: 'warning',
    };
  }
  const nextLevel = currentLevel + 1;
  const info = getDealershipLevelInfo(nextLevel);
  const msg = `Автосалон покращено до ${nextLevel}-го рівня («${info.title}»)! Відкрито фабричні авто до $${info.maxBasePrice.toLocaleString()}!`;
  return {
    ok: true,
    message: msg,
    eventType: 'profit',
    state: {
      ...state,
      money: state.money - cost,
      dealership: { ...state.dealership, level: nextLevel },
      historyLog: appendLog(state.historyLog, state.day, 'profit', msg),
    },
  };
}

export function buyFactoryCar(state: PlayerState, modelId: string): ActionResult {
  if (!isDealershipActive(state)) {
    return {
      state,
      ok: false,
      message: 'Автосалон не активний! Відкрийте або розблокуйте його у вкладці «Салон».',
      eventType: 'warning',
    };
  }
  if (state.garage.length >= state.garageCapacity) {
    return {
      state,
      ok: false,
      message: 'Гараж переповнений! Продайте або розширте гараж перед купівлею з фабрики.',
      eventType: 'warning',
    };
  }
  const model = CAR_MODELS.find((m) => m.id === modelId);
  if (!model) {
    return { state, ok: false, message: 'Модель авто не знайдено.', eventType: 'warning' };
  }

  const levelInfo = getDealershipLevelInfo(state.dealership?.level ?? 1);
  if (model.basePrice > levelInfo.maxBasePrice) {
    return {
      state,
      ok: false,
      message: `${model.brand} ${model.name} недоступна на ${levelInfo.level}-му рівні автосалону! Покращіть салон.`,
      eventType: 'warning',
    };
  }

  const price = getFactoryCarPrice(model);
  if (state.money < price) {
    return {
      state,
      ok: false,
      message: `Не вистачає $${price.toLocaleString()} для замовлення ${model.brand} ${model.name} з фабрики.`,
      eventType: 'warning',
    };
  }

  const factoryCar = buildCarInstance(model, {
    isStolen: false,
    condition: 100,
    cleanliness: 100,
    realMileage: 0,
    displayedMileage: 0,
    mileageRolledBack: false,
    inspected: true,
  });
  factoryCar.purchasePrice = price;

  const msg = `Доставлено з фабрики: новий ${model.brand} ${model.name} (0 км) за $${price.toLocaleString()}!`;
  return recordDealAndMaybeAdvanceDay({
    ok: true,
    message: msg,
    eventType: 'profit',
    state: {
      ...state,
      money: state.money - price,
      garage: [...state.garage, factoryCar],
      historyLog: appendLog(state.historyLog, state.day, 'profit', msg),
    },
  });
}

export type CrisisEventId =
  | 'past_heists_surfaced'
  | 'dealership_illegal_raid'
  | 'tax_audit'
  | 'data_breach';

export function applyCrisisEvent(state: PlayerState, crisisId: CrisisEventId): ActionResult {
  if (crisisId === 'past_heists_surfaced') {
    const confiscated = Math.round(state.money * 0.5);
    const nextMoney = Math.max(0, state.money - confiscated);
    const nextRep = Math.max(1.0, Number((state.reputation - 1.0).toFixed(2)));
    const nextHeat = Math.min(100, state.policeHeat + 25);
    const msg = `СКАНДАЛ: Спливло ваше минуле з викраденням авто! Конфісковано 50% бюджету (-$${confiscated.toLocaleString()}), рейтинг впав до ${nextRep.toFixed(1)}★, а на 4 дні покупці дають -20%!`;
    return {
      ok: true,
      message: msg,
      eventType: 'danger',
      state: {
        ...state,
        money: nextMoney,
        reputation: nextRep,
        policeHeat: nextHeat,
        scandalDaysLeft: Math.max(state.scandalDaysLeft ?? 0, 4),
        historyLog: appendLog(state.historyLog, state.day, 'danger', msg),
      },
    };
  }

  if (crisisId === 'dealership_illegal_raid') {
    const confiscated = Math.round(state.money * DEALERSHIP_HEAT_CONFISCATION_RATE);
    const nextMoney = Math.max(0, state.money - confiscated);
    const cleanGarage = state.garage.filter((c) => !c.isStolen);
    const seizedCount = state.garage.length - cleanGarage.length;
    const keptIds = new Set(cleanGarage.map((c) => c.id));
    const cleanListings = state.playerListings.filter((l) => keptIds.has(l.carId));
    const msg = `ОБШУК АВТОСАЛОНУ! Знайдено нелегальний слід: автосалон ПОВНІСТЮ ЗАКРИТО (новий коштуватиме $${DEALERSHIP_REVOKED_OPEN_COST.toLocaleString()}), конфісковано 80% балансу (-$${confiscated.toLocaleString()})${
      seizedCount > 0 ? ` та ${seizedCount} крадених авто` : ''
    }, розшук 100%!`;
    return {
      ok: true,
      message: msg,
      eventType: 'danger',
      state: {
        ...state,
        money: nextMoney,
        policeHeat: 100,
        garage: cleanGarage,
        playerListings: cleanListings,
        dealership: {
          status: 'locked',
          level: 1,
          daysUntilRent: 7,
          openCost: DEALERSHIP_REVOKED_OPEN_COST,
        },
        historyLog: appendLog(state.historyLog, state.day, 'danger', msg),
      },
    };
  }

  if (crisisId === 'tax_audit') {
    const tax = Math.round(state.money * 0.35);
    const nextMoney = Math.max(0, state.money - tax);
    const msg = `ПОДАТКОВА ПЕРЕВІРКА МІЛЬЙОНЕРА! Фінмоніторинг донарахував податок на розкіш: -35% кешу (-$${tax.toLocaleString()}).`;
    return {
      ok: true,
      message: msg,
      eventType: 'danger',
      state: {
        ...state,
        money: nextMoney,
        historyLog: appendLog(state.historyLog, state.day, 'danger', msg),
      },
    };
  }

  // data_breach
  const nextRep = Math.max(1.0, Number((state.reputation - 0.7).toFixed(2)));
  const msg = `ЗЛИВ БАЗИ КЛІЄНТІВ! У мережу потрапили скарги на скручений пробіг: рейтинг впав до ${nextRep.toFixed(1)}★, на 3 дні пропозиції -20%!`;
  return {
    ok: true,
    message: msg,
    eventType: 'warning',
    state: {
      ...state,
      reputation: nextRep,
      scandalDaysLeft: Math.max(state.scandalDaysLeft ?? 0, 3),
      historyLog: appendLog(state.historyLog, state.day, 'warning', msg),
    },
  };
}

export function getAuctionBidStep(lot: AuctionLot): number {
  return Math.max(250, roundPrice(lot.startBid * 0.12));
}

export function placeAuctionBid(state: PlayerState, lotId: string): ActionResult {
  const lot = (state.auctionLots ?? []).find((l) => l.id === lotId && !l.resolved);
  if (!lot) {
    return { state, ok: false, message: 'Цей аукціонний лот вже закрито.', eventType: 'warning' };
  }
  if (state.garage.length >= state.garageCapacity) {
    return {
      state,
      ok: false,
      message: 'Гараж переповнений! Звільніть місце перед участю в аукціоні.',
      eventType: 'warning',
    };
  }

  const step = getAuctionBidStep(lot);
  const nextBid = lot.highestBidder === 'none' ? lot.currentBid : lot.currentBid + step;
  if (state.money < nextBid) {
    return {
      state,
      ok: false,
      message: `Не вистачає $${nextBid.toLocaleString()} для ставки на аукціоні.`,
      eventType: 'warning',
    };
  }

  const botWillOutbid = lot.roundsLeft > 1 && nextBid + step <= lot.botMaxBid;
  if (botWillOutbid) {
    const botBid = nextBid + step;
    const updatedLots = state.auctionLots.map((l) =>
      l.id === lotId
        ? {
            ...l,
            currentBid: botBid,
            highestBidder: 'bot' as const,
            roundsLeft: l.roundsLeft - 1,
          }
        : l
    );
    const msg = `${lot.botName} перебив вашу ставку! Поточна ціна лота: $${botBid.toLocaleString()}.`;
    return {
      ok: true,
      message: msg,
      eventType: 'info',
      state: {
        ...state,
        auctionLots: updatedLots,
      },
    };
  }

  const wonCar: CarInstance = {
    ...lot.car,
    purchasePrice: nextBid,
    inspected: true,
    daysHeld: 0,
  };
  const updatedLots = state.auctionLots.map((l) =>
    l.id === lotId
      ? {
          ...l,
          currentBid: nextBid,
          highestBidder: 'player' as const,
          resolved: true,
        }
      : l
  );
  const surpriseNote = wonCar.isStolen
    ? ' СЮРПРИЗ: авто виявилось з проблемним VIN!'
    : wonCar.condition >= 85
    ? ' КРУТО: стан майже ідеальний!'
    : ' Потребує ремонту на СТО.';
  const msg = `Виграно сліпий аукціон за $${nextBid.toLocaleString()}! У гаражі: ${wonCar.brand} ${wonCar.name} (${wonCar.condition}%).${surpriseNote}`;

  return recordDealAndMaybeAdvanceDay({
    ok: true,
    message: msg,
    eventType: wonCar.isStolen ? 'warning' : 'profit',
    state: {
      ...state,
      money: state.money - nextBid,
      garage: [...state.garage, wonCar],
      auctionLots: updatedLots,
      historyLog: appendLog(state.historyLog, state.day, wonCar.isStolen ? 'warning' : 'profit', msg),
    },
  });
}

export function prestigeReset(state: PlayerState, originId: CareerOriginId): ActionResult {
  const netWorth = getNetWorth(state);
  if (netWorth < PRESTIGE_NET_WORTH_TARGET) {
    return {
      state,
      ok: false,
      message: `Для Престижу потрібен капітал $${PRESTIGE_NET_WORTH_TARGET.toLocaleString()}.`,
      eventType: 'warning',
    };
  }

  const nextPrestige = (state.prestigeLevel ?? 0) + 1;
  const fresh = createInitialState(originId, nextPrestige);
  const msg = `ПРЕСТИЖ ${nextPrestige} АКТИВОВАНО! Назавжди: +${nextPrestige * 10}% до цін продажу, +$${(
    nextPrestige * 2000
  ).toLocaleString()} старту та +${nextPrestige} слотів гаража!`;

  return {
    ok: true,
    message: msg,
    eventType: 'profit',
    state: {
      ...fresh,
      historyLog: appendLog(fresh.historyLog, 1, 'profit', msg),
    },
  };
}
