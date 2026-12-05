import {
  BUYER_MESSAGES,
  BUYER_NAMES,
  CAR_COLORS,
  CAR_MODELS,
  OLX_DESCRIPTIONS_BY_SELLER,
  OLX_TITLES_BY_SELLER,
  SELLER_NAMES,
  SHADOW_DESCRIPTIONS,
  SHADOW_TITLES,
} from './catalog';
import type {
  BuyerOffer,
  BuyerType,
  CarClass,
  CarInstance,
  CarModel,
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
  const region = pick(['LS', 'BC', 'KA', 'SA']);
  return `${region} ${num} ${l1}${l2}`;
}

/**
 * Deterministic fair market value based on model, age, condition,
 * cleanliness, displayed mileage, tuning level, and stolen status.
 */
export function calculateMarketValue(car: CarInstance): number {
  const model = CAR_MODELS.find((m) => m.id === car.modelId);
  const base = model ? model.basePrice : 10000;

  // Age modifier (newer years inside range are worth slightly more)
  const midYear = model ? (model.yearRange[0] + model.yearRange[1]) / 2 : 2014;
  const ageFactor = 1 + Math.max(-0.18, Math.min(0.22, (car.year - midYear) * 0.02));

  // Condition modifier: 100% -> 1.15x, 50% -> 0.72x, 20% -> 0.45x
  const conditionFactor = 0.28 + (car.condition / 100) * 0.87;

  // Cleanliness modifier: dirty car loses up to 10% perceived value
  const cleanFactor = 0.90 + (car.cleanliness / 100) * 0.12;

  // Mileage modifier: lower displayed mileage raises price slightly
  const mileagePenalty = Math.min(0.25, (car.displayedMileage / 250000) * 0.18);
  const mileageFactor = 1.06 - mileagePenalty;

  // Tuning bonus: +9% per tuning level
  const tuningFactor = 1 + car.tuningLevel * 0.09;

  // Uncleaned stolen car sells for less on open market if flagged
  const stolenFactor = car.isStolen && !car.vinClean ? 0.65 : 1.0;

  const raw =
    base * ageFactor * conditionFactor * cleanFactor * mileageFactor * tuningFactor * stolenFactor;
  return Math.max(450, roundPrice(raw));
}

function allowedClassesForProgress(day: number, reputation: number): CarClass[] {
  const classes: CarClass[] = ['economy', 'sedan'];
  if (day >= 2 || reputation >= 3.3) classes.push('suv', 'muscle');
  if (day >= 4 || reputation >= 3.8) classes.push('sports');
  if (day >= 7 || reputation >= 4.2) classes.push('supercar');
  return classes;
}

function buildCarInstance(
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

export function generateOlxListings(day: number, reputation: number, count = 9): MarketListing[] {
  const allowed = allowedClassesForProgress(day, reputation);
  const pool = CAR_MODELS.filter((m) => allowed.includes(m.carClass));
  const listings: MarketListing[] = [];

  for (let i = 0; i < count; i++) {
    const model = pick(pool.length > 0 ? pool : CAR_MODELS);
    const sellerRoll = Math.random();
    let sellerType: SellerType = 'normal';
    if (sellerRoll < 0.22) sellerType = 'grandpa';
    else if (sellerRoll < 0.55) sellerType = 'normal';
    else if (sellerRoll < 0.85) sellerType = 'flipper';
    else sellerType = 'shady';

    const realMileage = randInt(38, 235) * 1000;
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

    // Calculate seller asking price relative to fair value (with deals & overpriced traps)
    const fairWithoutStolen = calculateMarketValue({ ...car, vinClean: true });
    let multiplier = 1.0;
    if (sellerType === 'grandpa') multiplier = randInt(76, 94) / 100; // Great deals
    else if (sellerType === 'normal') multiplier = randInt(84, 106) / 100;
    else if (sellerType === 'flipper') multiplier = randInt(96, 118) / 100;
    else if (sellerType === 'shady') multiplier = randInt(55, 78) / 100;

    const askingPrice = Math.max(600, roundPrice(fairWithoutStolen * multiplier));

    listings.push({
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
    });
  }

  // Sort TOP listings slightly higher
  return listings.sort((a, b) => Number(b.isTop) - Number(a.isTop));
}

export function generateShadowListings(day: number, count = 4): MarketListing[] {
  // Shadow market offers juicy cars earlier!
  const allowed: CarClass[] = ['economy', 'sedan', 'suv', 'muscle'];
  if (day >= 2) allowed.push('sports');
  if (day >= 4) allowed.push('supercar');

  const pool = CAR_MODELS.filter((m) => allowed.includes(m.carClass));
  const listings: MarketListing[] = [];

  for (let i = 0; i < count; i++) {
    const model = pick(pool);
    const realMileage = randInt(15, 130) * 1000;
    const car = buildCarInstance(model, {
      isStolen: true,
      condition: randInt(58, 96),
      cleanliness: randInt(40, 90),
      realMileage,
      displayedMileage: realMileage,
      mileageRolledBack: false,
      inspected: true, // You know what you're stealing from the shadow lead
    });

    const cleanValue = calculateMarketValue({ ...car, vinClean: true });
    // Cost of the shadow tip / lockpick tools / spotter fee (20% - 35% of clean value)
    const tipPrice = Math.max(300, roundPrice(cleanValue * (randInt(20, 35) / 100)));

    listings.push({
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
    });
  }

  return listings;
}

export function generateOffersForListing(
  car: CarInstance,
  listing: PlayerListing,
  reputation: number
): BuyerOffer[] {
  const fairValue = calculateMarketValue({ ...car, vinClean: true });
  const priceRatio = listing.askingPrice / Math.max(1, fairValue);

  // Too overpriced? Fewer offers
  let offerCount = listing.isTop ? randInt(2, 3) : randInt(1, 2);
  if (priceRatio > 1.38) offerCount = Math.random() < 0.4 ? 1 : 0;

  const repBonus = (reputation - 3.0) * 0.04; // -0.08 to +0.08
  const offers: BuyerOffer[] = [];

  for (let i = 0; i < offerCount; i++) {
    let buyerType: BuyerType = 'normal';
    const roll = Math.random();

    // If the car is stolen and VIN is NOT forged, significant chance of undercover cop!
    if (car.isStolen && !car.vinClean && roll < 0.38) {
      buyerType = 'undercover';
    } else if (roll < 0.35) {
      buyerType = 'budget';
    } else if (roll < 0.78) {
      buyerType = 'normal';
    } else {
      buyerType = 'collector';
    }

    let offerFactor = 0.9;
    if (buyerType === 'budget') offerFactor = randInt(72, 86) / 100;
    else if (buyerType === 'normal') offerFactor = randInt(86, 98) / 100;
    else if (buyerType === 'collector') offerFactor = randInt(96, 112) / 100;
    else if (buyerType === 'undercover') offerFactor = 1.0; // Pays full asking price without haggling!

    const targetOffer =
      buyerType === 'undercover'
        ? listing.askingPrice
        : Math.min(
            roundPrice(listing.askingPrice * 1.04),
            roundPrice(fairValue * (offerFactor + repBonus))
          );

    offers.push({
      id: generateUid('offer'),
      buyerName: pick(BUYER_NAMES[buyerType]),
      buyerType,
      offerPrice: Math.max(300, targetOffer),
      patience: buyerType === 'undercover' ? 100 : randInt(65, 95),
      message: pick(BUYER_MESSAGES[buyerType]),
      resolved: false,
    });
  }

  return offers;
}
