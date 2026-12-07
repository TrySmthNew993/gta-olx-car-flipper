import {
  BUYER_MESSAGES,
  BUYER_NAMES,
  CAR_CLASS_LABELS,
  CAR_COLORS,
  CAR_MODELS,
  MARKET_EVENTS,
  OLX_DESCRIPTIONS_BY_SELLER,
  OLX_TITLES_BY_SELLER,
  SELLER_NAMES,
  SHADOW_DESCRIPTIONS,
  SHADOW_TITLES,
} from './catalog';
import type {
  AuctionLot,
  BuyerOffer,
  BuyerType,
  CarClass,
  CarInstance,
  CarModel,
  Contract,
  MarketEvent,
  MarketListing,
  PlayerListing,
  SellerType,
} from './types';

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function roundPrice(value: number): number {
  if (value <= 500) return Math.max(100, Math.round(value / 25) * 25);
  return Math.round(value / 50) * 50;
}

export function generateUid(prefix = 'id'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function generatePlate(): string {
  const letters = 'ABCEHIKMOPTX';
  const l1 = letters[randInt(0, letters.length - 1)];
  const l2 = letters[randInt(0, letters.length - 1)];
  const num = randInt(1000, 9999);
  const region = pick(['AA', 'KA', 'BC', 'AE']);
  return `${region} ${num} ${l1}${l2}`;
}

/**
 * Deterministic fair market value based on model, age, condition,
 * cleanliness, displayed mileage, tuning level, and stolen status.
 */
export function calculateMarketValue(car: CarInstance): number {
  const model = CAR_MODELS.find((m) => m.id === car.modelId);
  const base = model ? model.basePrice : 10000;

  const midYear = model ? (model.yearRange[0] + model.yearRange[1]) / 2 : 2016;
  const ageFactor = 1 + Math.max(-0.18, Math.min(0.22, (car.year - midYear) * 0.02));
  const conditionFactor = 0.28 + (car.condition / 100) * 0.87;
  const cleanFactor = 0.9 + (car.cleanliness / 100) * 0.12;
  const mileagePenalty = Math.min(0.25, (car.displayedMileage / 250000) * 0.18);
  const mileageFactor = 1.06 - mileagePenalty;
  const tuningFactor = 1 + car.tuningLevel * 0.09;
  const stolenFactor = car.isStolen && !car.vinClean ? 0.65 : 1.0;

  const raw =
    base * ageFactor * conditionFactor * cleanFactor * mileageFactor * tuningFactor * stolenFactor;
  return Math.max(450, roundPrice(raw));
}

function allowedClassesForProgress(day: number, reputation: number): CarClass[] {
  const classes: CarClass[] = ['economy', 'sedan'];
  if (day >= 2 || reputation >= 3.3) classes.push('suv', 'muscle');
  if (day >= 3 || reputation >= 3.6) classes.push('sports');
  if (day >= 4 || reputation >= 3.9) classes.push('luxury', 'supercar');
  return classes;
}

export function buildCarInstance(
  model: CarModel,
  options: {
    isStolen: boolean;
    condition: number;
    cleanliness: number;
    realMileage: number;
    displayedMileage: number;
    mileageRolledBack: boolean;
    inspected?: boolean;
  }
): CarInstance {
  const color = pick(CAR_COLORS);
  const year = randInt(model.yearRange[0], model.yearRange[1]);

  return {
    id: generateUid('car'),
    modelId: model.id,
    brand: model.brand,
    name: model.name,
    carClass: model.carClass,
    year,
    image: model.image,
    colorHex: color.hex,
    colorName: color.name,
    plate: generatePlate(),
    realMileage: options.realMileage,
    displayedMileage: options.displayedMileage,
    condition: Math.max(15, Math.min(100, options.condition)),
    cleanliness: Math.max(10, Math.min(100, options.cleanliness)),
    tuningLevel: 0,
    isStolen: options.isStolen,
    vinClean: !options.isStolen,
    mileageRolledBack: options.mileageRolledBack,
    inspected: options.inspected ?? false,
    purchasePrice: 0,
    daysHeld: 0,
  };
}

function createOlxListingFromModel(model: CarModel): MarketListing {
  const sellerRoll = Math.random();
  let sellerType: SellerType = 'normal';
  if (sellerRoll < 0.22) sellerType = 'grandpa';
  else if (sellerRoll < 0.55) sellerType = 'normal';
  else if (sellerRoll < 0.85) sellerType = 'flipper';
  else sellerType = 'shady';

  const realMileage = randInt(22, 225) * 1000;
  let displayedMileage = realMileage;
  let mileageRolledBack = false;
  let condition = randInt(52, 95);
  let cleanliness = randInt(35, 95);
  let isStolen = false;

  if (sellerType === 'grandpa') {
    condition = randInt(70, 96);
    cleanliness = randInt(60, 95);
  } else if (sellerType === 'flipper') {
    cleanliness = randInt(82, 100);
    condition = randInt(40, 82);
    if (Math.random() < 0.45) {
      displayedMileage = Math.round(realMileage * 0.55);
      mileageRolledBack = true;
    }
  } else if (sellerType === 'shady') {
    condition = randInt(38, 86);
    cleanliness = randInt(25, 78);
    if (Math.random() < 0.55) {
      isStolen = true;
    }
  }

  const car = buildCarInstance(model, {
    isStolen,
    condition,
    cleanliness,
    realMileage,
    displayedMileage,
    mileageRolledBack,
  });

  const fairWithoutStolen = calculateMarketValue({ ...car, vinClean: true });
  let multiplier = 1.0;
  if (sellerType === 'grandpa') multiplier = randInt(76, 94) / 100;
  else if (sellerType === 'normal') multiplier = randInt(84, 106) / 100;
  else if (sellerType === 'flipper') multiplier = randInt(96, 118) / 100;
  else if (sellerType === 'shady') multiplier = randInt(55, 78) / 100;

  const askingPrice = Math.max(600, roundPrice(fairWithoutStolen * multiplier));

  return {
    id: generateUid('olx'),
    car,
    askingPrice,
    sellerName: pick(SELLER_NAMES[sellerType]),
    sellerType,
    title: pick(OLX_TITLES_BY_SELLER[sellerType]),
    description: pick(OLX_DESCRIPTIONS_BY_SELLER[sellerType]),
    isTop: sellerType === 'flipper' && Math.random() < 0.5,
    isShadow: false,
    sold: false,
  };
}

export function generateOlxListings(day: number, reputation: number, count = 12): MarketListing[] {
  const starterPool = CAR_MODELS.filter((m) => m.carClass === 'economy' || m.carClass === 'sedan');
  const midPool = CAR_MODELS.filter((m) => m.carClass === 'sedan' || m.carClass === 'suv');
  const aspirationalPool = CAR_MODELS.filter(
    (m) => m.carClass === 'luxury' || m.carClass === 'supercar' || m.carClass === 'sports'
  );
  const allowed = allowedClassesForProgress(day, reputation);
  const progressPool = CAR_MODELS.filter((m) => allowed.includes(m.carClass));

  const chosenModels: CarModel[] = [];
  const starterNeeded = Math.min(3, count);
  const midNeeded = Math.min(2, Math.max(0, count - starterNeeded));
  const aspirationalNeeded = Math.min(3, Math.max(0, count - starterNeeded - midNeeded));

  for (let i = 0; i < starterNeeded; i++) chosenModels.push(pick(starterPool));
  for (let i = 0; i < midNeeded; i++) chosenModels.push(pick(midPool));
  for (let i = 0; i < aspirationalNeeded; i++) chosenModels.push(pick(aspirationalPool));
  while (chosenModels.length < count) {
    chosenModels.push(pick(progressPool.length > 0 ? progressPool : CAR_MODELS));
  }

  const listings = chosenModels.map((model) => createOlxListingFromModel(model));
  return listings.sort((a, b) => Number(b.isTop) - Number(a.isTop));
}

function createShadowListingFromModel(
  model: CarModel,
  shadowDiscount = 0,
  maxTipPrice?: number
): MarketListing {
  const realMileage = randInt(12, 125) * 1000;
  const car = buildCarInstance(model, {
    isStolen: true,
    condition: randInt(58, 96),
    cleanliness: randInt(40, 90),
    realMileage,
    displayedMileage: realMileage,
    mileageRolledBack: false,
    inspected: true,
  });

  const cleanValue = calculateMarketValue({ ...car, vinClean: true });
  const discountMult = Math.max(0.5, 1 - shadowDiscount);
  let tipPrice = Math.max(300, roundPrice(cleanValue * (randInt(20, 32) / 100) * discountMult));
  if (maxTipPrice !== undefined) {
    tipPrice = Math.min(tipPrice, maxTipPrice);
  }

  return {
    id: generateUid('shadow'),
    car,
    askingPrice: tipPrice,
    sellerName: pick(SELLER_NAMES.shady),
    sellerType: 'shady',
    title: pick(SHADOW_TITLES),
    description: pick(SHADOW_DESCRIPTIONS),
    isTop: false,
    isShadow: true,
    sold: false,
  };
}

export function generateShadowListings(
  day: number,
  count = 6,
  shadowDiscount = 0
): MarketListing[] {
  const tier1Pool = CAR_MODELS.filter((m) => m.basePrice < 12000);
  const tier2Pool = CAR_MODELS.filter((m) => m.basePrice >= 12000 && m.basePrice < 35000);
  const tier3Pool = CAR_MODELS.filter((m) => m.basePrice >= 35000 && m.basePrice < 85000);
  const tier4Pool = CAR_MODELS.filter((m) => m.basePrice >= 85000);

  const listings: MarketListing[] = [];
  if (count >= 1) listings.push(createShadowListingFromModel(pick(tier1Pool), shadowDiscount, 3500));
  if (count >= 2) listings.push(createShadowListingFromModel(pick(tier2Pool), shadowDiscount));
  if (count >= 3) listings.push(createShadowListingFromModel(pick(tier3Pool), shadowDiscount));
  if (count >= 4) listings.push(createShadowListingFromModel(pick(tier4Pool), shadowDiscount));

  const fullPool = day >= 2 ? CAR_MODELS : [...tier1Pool, ...tier2Pool, ...tier3Pool, ...tier4Pool];
  while (listings.length < count) {
    listings.push(createShadowListingFromModel(pick(fullPool), shadowDiscount));
  }

  return listings;
}

export function generateOffersForListing(
  car: CarInstance,
  listing: PlayerListing,
  reputation: number,
  options?: {
    activeEvent?: MarketEvent;
    hasVipShowroom?: boolean;
    originSellBonus?: number;
    offerCountDelta?: number;
    dealershipActive?: boolean;
    scandalActive?: boolean;
  }
): BuyerOffer[] {
  const fairValue = calculateMarketValue({ ...car, vinClean: true });
  const eventMult = options?.activeEvent?.priceMultiplierByClass?.[car.carClass] ?? 1.0;
  const vipMult = options?.hasVipShowroom ? 1.08 : 1.0;
  const originMult = 1 + (options?.originSellBonus ?? 0);
  const dealershipMult = options?.dealershipActive ? 1.2 : 1.0;
  const scandalMult = options?.scandalActive ? 0.8 : 1.0;

  const adjustedValue =
    fairValue * eventMult * vipMult * originMult * dealershipMult * scandalMult;
  const priceRatio = listing.askingPrice / Math.max(1, adjustedValue);

  let offerCount = listing.isTop ? randInt(2, 3) : randInt(1, 2);
  if (options?.offerCountDelta) {
    offerCount = Math.max(0, offerCount + options.offerCountDelta);
    // Still give at least a 50% chance of 1 offer if reduced to 0 on a normal listing
    if (offerCount === 0 && priceRatio <= 1.25 && Math.random() < 0.5) {
      offerCount = 1;
    }
  }
  if (priceRatio > 1.38) offerCount = Math.random() < 0.4 ? 1 : 0;

  const repBonus = (reputation - 3.0) * 0.04;
  const collectorChanceShift = options?.hasVipShowroom ? 0.12 : 0;
  const offers: BuyerOffer[] = [];

  for (let i = 0; i < offerCount; i++) {
    let buyerType: BuyerType = 'normal';
    const roll = Math.random();

    if (car.isStolen && !car.vinClean && roll < 0.38) {
      buyerType = 'undercover';
    } else if (roll < Math.max(0.15, 0.35 - collectorChanceShift)) {
      buyerType = 'budget';
    } else if (roll < 0.78 - collectorChanceShift) {
      buyerType = 'normal';
    } else {
      buyerType = 'collector';
    }

    let offerFactor = 0.9;
    if (buyerType === 'budget') offerFactor = randInt(72, 86) / 100;
    else if (buyerType === 'normal') offerFactor = randInt(86, 98) / 100;
    else if (buyerType === 'collector') offerFactor = randInt(96, 112) / 100;
    else if (buyerType === 'undercover') offerFactor = 1.0;

    const canInstantBuy =
      Boolean(options?.dealershipActive) &&
      buyerType !== 'undercover' &&
      listing.askingPrice <= adjustedValue * 1.45 &&
      Math.random() < 0.35;

    const targetOffer =
      buyerType === 'undercover' || canInstantBuy
        ? listing.askingPrice
        : Math.min(
            roundPrice(listing.askingPrice * 1.04),
            roundPrice(adjustedValue * (offerFactor + repBonus))
          );

    offers.push({
      id: generateUid('offer'),
      buyerName: pick(BUYER_NAMES[buyerType]),
      buyerType,
      offerPrice: Math.max(300, targetOffer),
      patience: buyerType === 'undercover' ? 100 : randInt(65, 95),
      message: canInstantBuy
        ? `Офіційний автосалон! Беру без торгу за вашою ціною $${listing.askingPrice.toLocaleString()}.`
        : pick(BUYER_MESSAGES[buyerType]),
      resolved: false,
      instantAccept: canInstantBuy,
    });
  }

  return offers;
}

export function rollMarketEvent(day: number): MarketEvent {
  if (day <= 1) {
    // Day 1 starts with calm or a positive market event
    const friendly = MARKET_EVENTS.filter((e) => e.kind !== 'danger');
    return pick(friendly);
  }
  return pick(MARKET_EVENTS);
}

export function generateContract(day: number, reputation: number): Contract {
  const templates: (() => Contract)[] = [
    () => ({
      id: generateUid('ctr'),
      title: 'Швидкий обіг',
      description: 'Продайте 2 будь-які авто в хорошому стані (85%+).',
      type: 'sell_any',
      minCondition: 85,
      targetCount: 2,
      progress: 0,
      rewardMoney: 1800,
      rewardRep: 0.25,
      completed: false,
    }),
    () => {
      const targetClass: CarClass = pick(
        day >= 4 || reputation >= 3.9 ? ['sedan', 'suv', 'luxury', 'sports'] : ['sedan', 'suv']
      );
      const isHigh = targetClass === 'luxury' || targetClass === 'sports';
      return {
        id: generateUid('ctr'),
        title: `Запит дилера: ${CAR_CLASS_LABELS[targetClass]}`,
        description: `Продайте авто класу «${CAR_CLASS_LABELS[targetClass]}» на OLX.`,
        type: 'sell_class',
        targetClass,
        targetCount: 1,
        progress: 0,
        rewardMoney: isHigh ? 6500 : 2400,
        rewardRep: 0.3,
        completed: false,
      };
    },
    () => ({
      id: generateUid('ctr'),
      title: 'Тюнінг-ательє',
      description: 'Продайте авто з тюнінгом мінімум Stage 2.',
      type: 'sell_tuned',
      minTuning: 2,
      targetCount: 1,
      progress: 0,
      rewardMoney: 2800,
      rewardRep: 0.25,
      completed: false,
    }),
    () => ({
      id: generateUid('ctr'),
      title: 'Чистий слід',
      description: 'Продайте викрадене авто з перебитим VIN без підстави.',
      type: 'sell_clean_stolen',
      requireStolenClean: true,
      targetCount: 1,
      progress: 0,
      rewardMoney: 3500,
      rewardRep: 0.2,
      completed: false,
    }),
    () => {
      const targetProfit = day >= 5 ? 8000 : 2500;
      return {
        id: generateUid('ctr'),
        title: 'Жирний навар',
        description: `Заробіть не менше $${targetProfit.toLocaleString()} чистого профіту на одній угоді.`,
        type: 'profit_deal',
        minProfit: targetProfit,
        targetCount: 1,
        progress: 0,
        rewardMoney: Math.round(targetProfit * 0.7),
        rewardRep: 0.35,
        completed: false,
      };
    },
  ];

  return pick(templates)();
}

const AUCTION_HINTS = [
  'Конфіскат митниці — ключі є, але всередину не заглядали',
  'Спадщина з закритого підземного паркінгу',
  'Лот банкрута без техогляду (можливий сюрприз!)',
  'Закритий лот страхової — пробіг і стан приховані',
  'VIP-конфіскат без документів огляду',
];

const AUCTION_BOT_NAMES = [
  'Артём_АвтоБізнес',
  'Денис_ПерекупPRO',
  'Макс_Дилер',
  'Тарас_Гараж',
  'Олег_ЛюксАвто',
];

export function generateAuctionLots(day: number, count = 3): AuctionLot[] {
  const buckets: CarClass[][] = [
    ['economy', 'sedan', 'suv', 'muscle'],
    ['luxury', 'sports'],
    ['supercar', 'luxury'],
  ];

  const lots: AuctionLot[] = [];
  for (let i = 0; i < count; i++) {
    const allowed = buckets[i % buckets.length];
    const pool = CAR_MODELS.filter((m) => allowed.includes(m.carClass) && (day >= 3 || m.basePrice <= 180000));
    const model = pick(pool.length > 0 ? pool : CAR_MODELS);

    const isStolen = Math.random() < 0.25;
    const condition = randInt(32, 98);
    const cleanliness = randInt(25, 96);
    const realMileage = randInt(8, 210) * 1000;
    const car = buildCarInstance(model, {
      isStolen,
      condition,
      cleanliness,
      realMileage,
      displayedMileage: realMileage,
      mileageRolledBack: false,
      inspected: false,
    });

    const market = calculateMarketValue(car);
    const startBid = Math.max(500, roundPrice(market * (randInt(34, 46) / 100)));
    const botMaxBid = Math.max(startBid + 500, roundPrice(market * (randInt(58, 78) / 100)));

    lots.push({
      id: generateUid('auc'),
      car,
      carClass: model.carClass,
      hint: pick(AUCTION_HINTS),
      startBid,
      currentBid: startBid,
      botMaxBid,
      highestBidder: 'none',
      botName: pick(AUCTION_BOT_NAMES),
      roundsLeft: 3,
      resolved: false,
    });
  }

  return lots;
}
