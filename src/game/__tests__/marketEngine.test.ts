import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  calculateMarketValue,
  generateOlxListings,
  generateShadowListings,
} from '../carGenerator';
import { CAR_MODELS } from '../catalog';
import {
  acquireShadowCar,
  advanceDay,
  buyOlxCar,
  completeSale,
  createInitialState,
  evaluateBuyNegotiation,
  evaluateSellNegotiation,
  forgeVin,
  inspectOlxListing,
  listCarOnOlx,
  repairCar,
  rollbackMileage,
  washCar,
} from '../marketEngine';
import type { CarInstance } from '../types';

function makeSampleCar(overrides: Partial<CarInstance> = {}): CarInstance {
  return {
    id: 'car-test-1',
    modelId: 'subaru-impreza-wrx',
    brand: 'Subaru',
    name: 'Impreza WRX',
    carClass: 'sedan',
    year: 2012,
    image: './images/cars/subaru-impreza-wrx.jpg',
    colorHex: '#2563eb',
    colorName: 'Синій Сапфір',
    plate: 'AA 1234 AB',
    realMileage: 120000,
    displayedMileage: 120000,
    condition: 60,
    cleanliness: 40,
    tuningLevel: 0,
    isStolen: false,
    vinClean: true,
    mileageRolledBack: false,
    inspected: true,
    purchasePrice: 5000,
    daysHeld: 0,
    ...overrides,
  };
}

describe('catalog', () => {
  it('contains 30 real cars including luxury and supercar brands with local photos on disk', () => {
    expect(CAR_MODELS).toHaveLength(30);

    const brands = new Set(CAR_MODELS.map((m) => m.brand));
    expect(brands.has('Rolls-Royce')).toBe(true);
    expect(brands.has('Cadillac')).toBe(true);
    expect(brands.has('Mercedes-Maybach')).toBe(true);
    expect(brands.has('Ferrari')).toBe(true);
    expect(brands.has('Lamborghini')).toBe(true);

    const publicDir = path.resolve(process.cwd(), 'public');
    for (const model of CAR_MODELS) {
      expect(model.image.startsWith('./images/cars/')).toBe(true);
      const rel = model.image.replace(/^\.\//, '');
      const fullPath = path.join(publicDir, rel);
      expect(fs.existsSync(fullPath), `Missing image for ${model.id}: ${fullPath}`).toBe(true);
    }
  });
});

describe('carGenerator', () => {
  it('calculates higher market value for better condition, cleanliness, and tuning', () => {
    const rough = makeSampleCar({ condition: 45, cleanliness: 30, tuningLevel: 0 });
    const clean = makeSampleCar({ condition: 100, cleanliness: 100, tuningLevel: 0 });
    const tuned = makeSampleCar({ condition: 100, cleanliness: 100, tuningLevel: 2 });

    expect(calculateMarketValue(clean)).toBeGreaterThan(calculateMarketValue(rough));
    expect(calculateMarketValue(tuned)).toBeGreaterThan(calculateMarketValue(clean));
  });

  it('values Rolls-Royce Phantom VIII in luxury range and penalizes uncleaned stolen status', () => {
    const cleanRolls = makeSampleCar({
      modelId: 'rolls-royce-phantom',
      brand: 'Rolls-Royce',
      name: 'Phantom VIII',
      carClass: 'luxury',
      year: 2022,
      image: './images/cars/rolls-royce-phantom.jpg',
      condition: 95,
      cleanliness: 95,
      isStolen: true,
      vinClean: true,
    });
    const dirtyRolls = { ...cleanRolls, vinClean: false };

    expect(calculateMarketValue(cleanRolls)).toBeGreaterThan(100000);
    expect(calculateMarketValue(dirtyRolls)).toBeLessThan(calculateMarketValue(cleanRolls));
  });

  it('generates OLX and Shadow listings with real images and starter/aspirational mix', () => {
    const olx = generateOlxListings(1, 3.5, 12);
    const shadow = generateShadowListings(1, 6);

    expect(olx).toHaveLength(12);
    expect(olx.every((l) => !l.isShadow && l.car.image.startsWith('./images/cars/'))).toBe(true);
    expect(
      olx.some((l) => ['luxury', 'supercar', 'sports'].includes(l.car.carClass))
    ).toBe(true);

    expect(shadow).toHaveLength(6);
    expect(
      shadow.every(
        (l) => l.isShadow && l.car.isStolen && !l.car.vinClean && l.car.image.startsWith('./images/cars/')
      )
    ).toBe(true);
  });
});

describe('marketEngine', () => {
  it('inspects an OLX listing and deducts inspection cost', () => {
    const state = createInitialState();
    const target = state.olxListings[0];
    const res = inspectOlxListing(state, target.id);

    expect(res.ok).toBe(true);
    expect(res.state.money).toBe(state.money - 150);
    expect(res.state.olxListings.find((l) => l.id === target.id)?.car.inspected).toBe(true);
  });

  it('handles STO wash, repair, rollback, and VIN forging', () => {
    const stolenCar = makeSampleCar({
      isStolen: true,
      vinClean: false,
      condition: 65,
      cleanliness: 35,
    });
    let state = {
      ...createInitialState(),
      money: 20000,
      garage: [stolenCar],
    };

    const washRes = washCar(state, stolenCar.id);
    expect(washRes.ok).toBe(true);
    state = washRes.state;
    expect(state.garage[0].cleanliness).toBe(100);

    const repairRes = repairCar(state, stolenCar.id);
    expect(repairRes.ok).toBe(true);
    state = repairRes.state;
    expect(state.garage[0].condition).toBe(100);

    const rollbackRes = rollbackMileage(state, stolenCar.id);
    expect(rollbackRes.ok).toBe(true);
    state = rollbackRes.state;
    expect(state.garage[0].mileageRolledBack).toBe(true);
    expect(state.garage[0].displayedMileage).toBeLessThan(stolenCar.realMileage);

    const vinRes = forgeVin(state, stolenCar.id);
    expect(vinRes.ok).toBe(true);
    state = vinRes.state;
    expect(state.garage[0].vinClean).toBe(true);
    expect(state.policeHeat).toBe(8);
  });

  it('evaluates buy and sell negotiations properly', () => {
    const state = createInitialState();
    const listing = state.olxListings[0];

    const buyRes = evaluateBuyNegotiation(listing, listing.askingPrice, 80, 'polite');
    expect(buyRes.newPrice).toBeLessThanOrEqual(listing.askingPrice);

    const car = makeSampleCar({ condition: 95, cleanliness: 95 });
    const sellRes = evaluateSellNegotiation(
      car,
      10000,
      {
        id: 'off-1',
        buyerName: 'Тест',
        buyerType: 'normal',
        offerPrice: 8500,
        patience: 80,
        message: 'Беру',
        resolved: false,
      },
      'meet_half'
    );
    expect(sellRes.newPrice).toBeGreaterThanOrEqual(8500);
  });

  it('buys a car, lists on OLX, advances day, and triggers sting on uncleaned undercover sale', () => {
    let state = { ...createInitialState(), money: 50000 };
    const olxTarget = state.olxListings.find((l) => l.askingPrice <= 15000) ?? state.olxListings[0];
    const buyRes = buyOlxCar(state, olxTarget.id, Math.min(olxTarget.askingPrice, 15000));
    expect(buyRes.ok).toBe(true);
    state = buyRes.state;
    expect(state.garage).toHaveLength(1);

    const shadowTarget = state.shadowListings[0];
    const stealRes = acquireShadowCar(state, shadowTarget.id, true);
    expect(stealRes.ok).toBe(true);
    state = stealRes.state;
    expect(state.garage).toHaveLength(2);
    expect(state.policeHeat).toBe(10);

    const stolenId = state.garage[1].id;
    const listRes = listCarOnOlx(state, stolenId, 12000, false);
    expect(listRes.ok).toBe(true);
    state = listRes.state;

    const dayRes = advanceDay(state);
    expect(dayRes.state.day).toBe(2);
    expect(dayRes.state.policeHeat).toBeGreaterThan(10);

    const listing = dayRes.state.playerListings[0];
    const stingState = {
      ...dayRes.state,
      playerListings: [
        {
          ...listing,
          offers: [
            {
              id: 'cop-offer',
              buyerName: 'Детектив',
              buyerType: 'undercover' as const,
              offerPrice: 12000,
              patience: 100,
              message: 'Без торгу',
              resolved: false,
            },
          ],
        },
      ],
    };
    const stingRes = completeSale(stingState, stolenId, 'cop-offer', 12000);
    expect(stingRes.ok).toBe(false);
    expect(stingRes.state.garage.some((c) => c.id === stolenId)).toBe(false);
  });
});
