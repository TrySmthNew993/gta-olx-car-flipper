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

  // Age modifier (newer years inside range are worth slightly more)
  const midYear = model ? (model.yearRange[0] + model.yearRange[1]) / 2 : 2016;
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
  if (day >= 3 || reputation >= 3.6) classes.push('sports');
  if (day >= 4 || reputation >= 3.9) classes.push('luxury', 'supercar');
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

  const realMileage = randInt(25, 225) * 1000;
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
  const aspirationalPool = CAR_MODELS.filter(
    (m) => m.carClass === 'luxury' || m.carClass === 'supercar' || m.carClass === 'sports'
  );
  const allowed = allowedClassesForProgress(day, reputation);
  const progressPool = CAR_MODELS.filter((m) => allowed.includes(m.carClass));

  const chosenModels: CarModel[] = [];
  // Guarantee at least 3 starter-friendly models & 3 aspirational luxury/supercar models
  const starterNeeded = Math.min(3, count);
  const aspirationalNeeded = Math.min(3, Math.max(0, count - starterNeeded));

  for (let i = 0; i < starterNeeded; i++) {
    chosenModels.push(pick(starterPool));
  }
  for (let i = 0; i < aspirationalNeeded; i++) {
    chosenModels.push(pick(aspirationalPool));
  }
  while (chosenModels.length < count) {
    chosenModels.push(pick(progressPool.length > 0 ? progressPool : CAR_MODELS));
  }

  const listings = chosenModels.map((model) => createOlxListingFromModel(model));
  // Sort TOP listings slightly higher
  return listings.sort((a, b) => Number(b.isTop) - Number(a.isTop));
}

function createShadowListingFromModel(model: CarModel, maxTipPrice?: number): MarketListing {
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
  let tipPrice = Math.max(300, roundPrice(cleanValue * (randInt(20, 34) / 100)));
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

export function generateShadowListings(day: number, count = 6): MarketListing[] {
  const starterShadowPool = CAR_MODELS.filter(
    (m) => m.carClass === 'economy' || m.carClass === 'sedan'
  );
  const midShadowPool = CAR_MODELS.filter(
    (m) => m.carClass === 'suv' || m.carClass === 'muscle' || m.carClass === 'sports'
  );
  const eliteShadowPool = CAR_MODELS.filter(
    (m) => m.carClass === 'luxury' || m.carClass === 'supercar'
  );

  const listings: MarketListing[] = [];
  if (count >= 1) {
    listings.push(createShadowListingFromModel(pick(starterShadowPool), 4500));
  }
  if (count >= 2) {
    listings.push(createShadowListingFromModel(pick(midShadowPool)));
  }
  if (count >= 3) {
    listings.push(createShadowListingFromModel(pick(eliteShadowPool)));
  }

  const fullPool =
    day >= 2
      ? [...starterShadowPool, ...midShadowPool, ...eliteShadowPool]
      : [...starterShadowPool, ...midShadowPool, ...eliteShadowPool];

  while (listings.length < count) {
    listings.push(createShadowListingFromModel(pick(fullPool)));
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

  let offerCount = listing.isTop ? randInt(2, 3) : randInt(1, 2);
  if (priceRatio > 1.38) offerCount = Math.random() < 0.4 ? 1 : 0;

  const repBonus = (reputation - 3.0) * 0.04;
  const offers: BuyerOffer[] = [];

  for (let i = 0; i < offerCount; i++) {
    let buyerType: BuyerType = 'normal';
    const roll = Math.random();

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
    else if (buyerType === 'undercover') offerFactor = 1.0;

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
