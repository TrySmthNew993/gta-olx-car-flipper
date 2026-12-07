import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  calculateMarketValue,
  generateOlxListings,
  generateShadowListings,
} from '../carGenerator';
import { CAR_MODELS, MARKET_EVENTS } from '../catalog';
import { generateAlarmPuzzle, generateEcuPuzzle, getHeistPlan } from '../heistEngine';
import {
  acquireShadowCar,
  advanceDay,
  applyCrisisEvent,
  bribePolice,
  buyFactoryCar,
  buyOlxCar,
  buyPerk,
  buySecondLife,
  completeSale,
  consumeSecondLife,
  createInitialState,
  DEALERSHIP_OPEN_COST,
  DEALERSHIP_REOPEN_FEE,
  DEALERSHIP_REVOKED_OPEN_COST,
  evaluateBuyNegotiation,
  evaluateSellNegotiation,
  forgeVin,
  getEffectiveInspectCost,
  getEffectiveOlxAskingPrice,
  getEffectiveSellBonus,
  getEffectiveShadowAskingPrice,
  getFactoryCarPrice,
  getBribeCost,
  getHeatMultiplier,
  getStoDiscount,
  inspectOlxListing,
  isDealershipActive,
  listCarOnOlx,
  openDealership,
  placeAuctionBid,
  prestigeReset,
  PRESTIGE_NET_WORTH_TARGET,
  reopenDealership,
  repairCar,
  rollbackMileage,
  setSecretBalance,
  spawnSecretCar,
  startShadowHeist,
  unlockSecretMode,
  upgradeDealership,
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
  it('contains 63 real cars including 18 luxury and 18 supercars/hypercars with local photos on disk', () => {
    expect(CAR_MODELS).toHaveLength(63);
    expect(CAR_MODELS.filter((m) => m.carClass === 'luxury')).toHaveLength(18);
    expect(CAR_MODELS.filter((m) => m.carClass === 'sedan')).toHaveLength(8);
    expect(CAR_MODELS.filter((m) => m.carClass === 'suv')).toHaveLength(8);
    expect(CAR_MODELS.filter((m) => m.carClass === 'supercar')).toHaveLength(18);
    expect(Math.max(...CAR_MODELS.map((m) => m.basePrice))).toBe(4500000);

    const brands = new Set(CAR_MODELS.map((m) => m.brand));
    expect(brands.has('Rolls-Royce')).toBe(true);
    expect(brands.has('Cadillac')).toBe(true);
    expect(brands.has('Mercedes-Maybach')).toBe(true);
    expect(brands.has('Ferrari')).toBe(true);
    expect(brands.has('Lamborghini')).toBe(true);
    expect(brands.has('McLaren')).toBe(true);

    const publicDir = path.resolve(process.cwd(), 'public');
    for (const model of CAR_MODELS) {
      expect(model.image.startsWith('./images/cars/')).toBe(true);
      const rel = model.image.replace(/^\.\//, '');
      const fullPath = path.join(publicDir, rel);
      expect(fs.existsSync(fullPath), `Missing image for ${model.id}: ${fullPath}`).toBe(true);
    }
  });
});

describe('heistEngine', () => {
  it('scales heist stages from 2 (cheap) up to 6 (VIP luxury/supercar) with single global timer', () => {
    const lanos = makeSampleCar({
      modelId: 'daewoo-lanos',
      brand: 'Daewoo',
      name: 'Lanos',
      carClass: 'economy',
      condition: 80,
    });
    const bmw3 = makeSampleCar({
      modelId: 'bmw-3-series',
      brand: 'BMW',
      name: '330i G20',
      carClass: 'sedan',
      year: 2021,
      condition: 90,
      cleanliness: 90,
    });
    const cadillac = makeSampleCar({
      modelId: 'cadillac-escalade',
      brand: 'Cadillac',
      name: 'Escalade',
      carClass: 'luxury',
      year: 2021,
      condition: 90,
      cleanliness: 90,
    });
    const rolls = makeSampleCar({
      modelId: 'rolls-royce-phantom',
      brand: 'Rolls-Royce',
      name: 'Phantom VIII',
      carClass: 'luxury',
      year: 2022,
      condition: 95,
      cleanliness: 95,
    });

    const p1 = getHeistPlan(lanos);
    const p2 = getHeistPlan(bmw3);
    const p3 = getHeistPlan(cadillac);
    const p4 = getHeistPlan(rolls);

    expect(p1.securityLevel).toBe(1);
    expect(p1.stages).toEqual(['lockpick', 'ignition_sync']);
    expect(p1.totalSeconds).toBeGreaterThan(0);

    expect(p2.securityLevel).toBe(2);
    expect(p2.stages).toEqual(['key_clone', 'lockpick', 'ignition_sync']);

    expect(p3.securityLevel).toBe(3);
    expect(p3.stages).toEqual(['key_clone', 'alarm_wires', 'ecu_pin', 'lockpick']);

    expect(p4.securityLevel).toBe(4);
    expect(p4.stages).toEqual([
      'key_clone',
      'alarm_wires',
      'ecu_pin',
      'gps_jammer',
      'lockpick',
      'ignition_sync',
    ]);
    expect(p4.stages).toHaveLength(6);

    const p4Pro = getHeistPlan(rolls, true);
    expect(p4Pro.difficulty).toBeLessThan(p4.difficulty);
    expect(p4Pro.totalSeconds).toBeGreaterThan(p4.totalSeconds);
  });

  it('generates valid alarm and ECU puzzles matching high difficulty', () => {
    const alarm = generateAlarmPuzzle(3.7);
    expect(alarm.channels).toHaveLength(5);
    expect(alarm.channels.every((ch) => ch.initialMode !== ch.targetMode)).toBe(true);
    expect(alarm.clue.length).toBeGreaterThan(10);

    const ecu = generateEcuPuzzle(3.7);
    expect(ecu.grid).toHaveLength(9);
    expect(new Set(ecu.grid).size).toBe(9);
    expect(ecu.targets).toHaveLength(5);
    expect(ecu.shuffleOnHit).toBe(true);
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

  it('generates OLX and Shadow listings with real images and tiered security', () => {
    const olx = generateOlxListings(1, 3.5, 12);
    const shadow = generateShadowListings(1, 6);

    expect(olx).toHaveLength(12);
    expect(olx.every((l) => !l.isShadow && l.car.image.startsWith('./images/cars/'))).toBe(true);
    expect(shadow).toHaveLength(6);
    expect(shadow.some((l) => getHeistPlan(l.car).securityLevel >= 3)).toBe(true);
  });
});

describe('marketEngine & replayability', () => {
  it('supports distinct career origins with unique pros/cons and business perks', () => {
    const honest = createInitialState('honest');
    expect(honest.shadowUnlocked).toBe(false);
    expect(getStoDiscount(honest)).toBeGreaterThan(0);
    const lockedHeist = startShadowHeist(honest, honest.shadowListings[0].id);
    expect(lockedHeist.ok).toBe(false);

    const phantom = createInitialState('phantom');
    expect(phantom.shadowUnlocked).toBe(true);
    expect(phantom.perks).toContain('pro_cracker');
    expect(phantom.money).toBe(5500);
    const olxListing = phantom.olxListings[0];
    expect(getEffectiveOlxAskingPrice(olxListing, 'phantom')).toBeGreaterThan(olxListing.askingPrice);
    expect(getEffectiveSellBonus(phantom)).toBeLessThan(0);

    const pechersk = createInitialState('pechersk');
    expect(pechersk.garageCapacity).toBe(4);
    expect(pechersk.money).toBe(16000);
    expect(getStoDiscount({ ...pechersk, activeEvent: MARKET_EVENTS[0] })).toBeLessThan(0);
    const day2Pechersk = advanceDay(pechersk).state;
    expect(day2Pechersk.money).toBe(16000 - 350);

    const hardcore = createInitialState('hardcore');
    expect(hardcore.money).toBe(3300);
    expect(getEffectiveSellBonus(hardcore)).toBe(-0.15);
    expect(
      getEffectiveSellBonus({ ...hardcore, stats: { ...hardcore.stats, carsSold: 3 } })
    ).toBe(0.08);

    const perkRes = buyPerk(pechersk, 'free_vin');
    expect(perkRes.ok).toBe(true);
    expect(getEffectiveInspectCost(perkRes.state)).toBe(0);
  });

  it('inspects an OLX listing and deducts inspection cost', () => {
    const state = createInitialState('honest');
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
      ...createInitialState('pechersk'),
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
    expect(state.policeHeat).toBeGreaterThan(0);
  });

  it('evaluates buy/sell negotiations and unlocks achievements + contracts on sale', () => {
    let state = { ...createInitialState('pechersk'), money: 80000 };
    const olxTarget = state.olxListings[0];
    const buyRes = evaluateBuyNegotiation(olxTarget, olxTarget.askingPrice, 80, 'polite');
    expect(buyRes.newPrice).toBeLessThanOrEqual(olxTarget.askingPrice);

    const purchase = buyOlxCar(state, olxTarget.id, Math.min(olxTarget.askingPrice, 20000));
    expect(purchase.ok).toBe(true);
    state = purchase.state;

    const sampleForSell = makeSampleCar({ condition: 95, cleanliness: 95 });
    const sellEval = evaluateSellNegotiation(
      sampleForSell,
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
    expect(sellEval.newPrice).toBeGreaterThanOrEqual(8500);

    const car = state.garage[0];
    // Ensure clean car sale triggers first_flip achievement
    state = {
      ...state,
      garage: [{ ...car, isStolen: false, vinClean: true }],
    };
    const listRes = listCarOnOlx(state, car.id, car.purchasePrice + 2000, false);
    state = listRes.state;
    const listing = state.playerListings[0];
    const safeOffer = {
      id: 'safe-offer',
      buyerName: 'Олександр',
      buyerType: 'normal' as const,
      offerPrice: car.purchasePrice + 2000,
      patience: 90,
      message: 'Купую',
      resolved: false,
    };
    state = {
      ...state,
      playerListings: [{ ...listing, offers: [safeOffer] }],
    };

    const saleRes = completeSale(state, car.id, 'safe-offer', car.purchasePrice + 2000);
    expect(saleRes.ok).toBe(true);
    expect(saleRes.state.achievements).toContain('first_flip');
    expect(saleRes.state.stats.carsSold).toBe(1);
  });

  it('deducts shadow tip upfront and keeps money spent on failure', () => {
    let state = { ...createInitialState('pechersk'), money: 50000 };
    const shadowTarget1 = state.shadowListings[0];
    const startRes1 = startShadowHeist(state, shadowTarget1.id);
    expect(startRes1.ok).toBe(true);
    expect(startRes1.state.money).toBe(50000 - shadowTarget1.askingPrice);
    state = startRes1.state;

    const stealRes = acquireShadowCar(state, shadowTarget1.id, true, true);
    expect(stealRes.ok).toBe(true);
    expect(stealRes.state.money).toBe(50000 - shadowTarget1.askingPrice);
    state = stealRes.state;
    expect(state.stats.heistsWon).toBe(1);
    expect(state.garage).toHaveLength(1);

    // Failed heist keeps money spent and gives no car
    const shadowTarget2 = state.shadowListings[1];
    const moneyBeforeFail = state.money;
    const startRes2 = startShadowHeist(state, shadowTarget2.id);
    expect(startRes2.ok).toBe(true);
    expect(startRes2.state.money).toBe(moneyBeforeFail - shadowTarget2.askingPrice);
    const failRes = acquireShadowCar(startRes2.state, shadowTarget2.id, false, true);
    expect(failRes.ok).toBe(false);
    expect(failRes.state.money).toBe(moneyBeforeFail - shadowTarget2.askingPrice);
    expect(failRes.state.garage).toHaveLength(1);
    expect(failRes.state.stats.heistsFailed).toBe(1);

    const dayRes = advanceDay(failRes.state);
    expect(dayRes.state.day).toBe(2);
    expect(dayRes.state.activeEvent).toBeDefined();
  });

  it('allows buying and consuming Second Life charges one at a time', () => {
    let state = createInitialState('pechersk');
    expect(state.secondLifeCharges).toBe(0);

    const buy1 = buySecondLife(state);
    expect(buy1.ok).toBe(true);
    expect(buy1.state.secondLifeCharges).toBe(1);

    const buy2 = buySecondLife(buy1.state);
    expect(buy2.ok).toBe(true);
    expect(buy2.state.secondLifeCharges).toBe(2);

    const used1 = consumeSecondLife(buy2.state);
    expect(used1.ok).toBe(true);
    expect(used1.state.secondLifeCharges).toBe(1);

    const used2 = consumeSecondLife(used1.state);
    expect(used2.ok).toBe(true);
    expect(used2.state.secondLifeCharges).toBe(0);

    const empty = consumeSecondLife(used2.state);
    expect(empty.ok).toBe(false);
    expect(empty.state.secondLifeCharges).toBe(0);
  });

  it('unlocks secret mode, sets custom balance, and spawns any car into garage', () => {
    const state = createInitialState('honest');
    expect(state.secretModeUnlocked).toBe(false);

    const unlocked = unlockSecretMode(state);
    expect(unlocked.ok).toBe(true);
    expect(unlocked.state.secretModeUnlocked).toBe(true);

    const rich = setSecretBalance(unlocked.state, 500000);
    expect(rich.ok).toBe(true);
    expect(rich.state.money).toBe(500000);

    const firstCarModel = CAR_MODELS[CAR_MODELS.length - 1];
    const spawned = spawnSecretCar(rich.state, firstCarModel.id);
    expect(spawned.ok).toBe(true);
    expect(spawned.state.garage).toHaveLength(1);
    expect(spawned.state.garage[0].modelId).toBe(firstCarModel.id);
    expect(spawned.state.garage[0].condition).toBe(100);
  });

  it('supports dealership opening, factory cars, discounts, black market markup, weekly rent, and 100% heat closure', () => {
    let state = createInitialState('honest');
    state = { ...state, money: 150000, shadowUnlocked: true };

    const openRes = openDealership(state);
    expect(openRes.ok).toBe(true);
    state = openRes.state;
    expect(state.money).toBe(150000 - DEALERSHIP_OPEN_COST);
    expect(isDealershipActive(state)).toBe(true);

    // -20% OLX discount & +20% Shadow markup + +20% heat multiplier
    const olx = state.olxListings[0];
    expect(getEffectiveOlxAskingPrice(olx, 'honest', true)).toBeLessThan(olx.askingPrice);
    const shadow = state.shadowListings[0];
    expect(getEffectiveShadowAskingPrice(shadow, state)).toBeGreaterThan(shadow.askingPrice);
    expect(getHeatMultiplier(state)).toBeCloseTo(1.2, 2);

    // Buy brand-new factory car (0 km, 100% condition, clean VIN)
    const model = CAR_MODELS[0];
    const factoryPrice = getFactoryCarPrice(model);
    const factoryRes = buyFactoryCar(state, model.id);
    expect(factoryRes.ok).toBe(true);
    state = factoryRes.state;
    expect(state.money).toBe(150000 - DEALERSHIP_OPEN_COST - factoryPrice);
    expect(state.garage[0].realMileage).toBe(0);
    expect(state.garage[0].condition).toBe(100);
    expect(state.garage[0].vinClean).toBe(true);

    // Weekly upkeep on day 7 takes 30% of player's budget
    state = { ...state, money: 100000, dealership: { status: 'active', level: 1, daysUntilRent: 1 } };
    const upkeepDay = advanceDay(state);
    expect(upkeepDay.state.dealership.status).toBe('active');
    expect(upkeepDay.state.dealership.daysUntilRent).toBe(7);
    expect(upkeepDay.state.money).toBe(70000);

    // Reaching 100% police heat closes dealership and confiscates 80% of balance
    const hotState = { ...upkeepDay.state, policeHeat: 100, money: 50000 };
    const heistFail = acquireShadowCar(hotState, hotState.shadowListings[0].id, false, true);
    expect(heistFail.state.dealership.status).toBe('closed_heat');
    expect(heistFail.state.money).toBe(10000);

    const blockedReopen = reopenDealership(heistFail.state);
    expect(blockedReopen.ok).toBe(false);

    const cooled = bribePolice({ ...heistFail.state, policeHeat: 35, money: DEALERSHIP_REOPEN_FEE });
    const reopened = reopenDealership({ ...cooled.state, policeHeat: 35, money: DEALERSHIP_REOPEN_FEE });
    expect(reopened.ok).toBe(true);
    expect(reopened.state.dealership.status).toBe('active');
  });

  it('applies late-game crisis events: past heists scandal (-50% money, -rep) and dealership illegal raid ($250k new cost + 80% fine)', () => {
    const base = { ...createInitialState('honest'), money: 200000, reputation: 4.5 };

    const pastCrisis = applyCrisisEvent(base, 'past_heists_surfaced');
    expect(pastCrisis.state.money).toBe(100000);
    expect(pastCrisis.state.reputation).toBe(3.5);
    expect(pastCrisis.state.scandalDaysLeft).toBe(4);

    const withDealer = {
      ...base,
      money: 100000,
      dealership: { status: 'active' as const, level: 1, daysUntilRent: 5, openCost: DEALERSHIP_OPEN_COST },
      garage: [makeSampleCar({ isStolen: true, vinClean: false })],
    };
    const raid = applyCrisisEvent(withDealer, 'dealership_illegal_raid');
    expect(raid.state.money).toBe(20000);
    expect(raid.state.policeHeat).toBe(100);
    expect(raid.state.garage).toHaveLength(0);
    expect(raid.state.dealership.status).toBe('locked');
    expect(raid.state.dealership.openCost).toBe(DEALERSHIP_REVOKED_OPEN_COST);
    expect(openDealership({ ...raid.state, money: 200000 }).ok).toBe(false);
    expect(openDealership({ ...raid.state, money: 250000 }).ok).toBe(true);
  });

  it('enforces progressive daily bribe limit, blind auction bidding, and Prestige New Game+', () => {
    const poorBribe = getBribeCost(50, false, 1000);
    const richBribe = getBribeCost(50, false, 1000000);
    expect(richBribe).toBeGreaterThan(poorBribe * 10);

    let state = { ...createInitialState('honest'), policeHeat: 60, money: 100000 };
    const b1 = bribePolice(state);
    expect(b1.ok).toBe(true);
    expect(b1.state.bribedToday).toBe(true);
    const b2 = bribePolice(b1.state);
    expect(b2.ok).toBe(false);

    // Blind auction: bidding until won adds car to garage
    state = { ...b1.state, money: 5000000 };
    const lot = state.auctionLots[0];
    let aucState = state;
    for (let i = 0; i < 4; i++) {
      const currentLot = aucState.auctionLots.find((l) => l.id === lot.id);
      if (!currentLot || currentLot.resolved) break;
      const bidRes = placeAuctionBid(aucState, lot.id);
      expect(bidRes.ok).toBe(true);
      aucState = bidRes.state;
    }
    expect(aucState.auctionLots.find((l) => l.id === lot.id)?.resolved).toBe(true);
    expect(aucState.garage.length).toBeGreaterThanOrEqual(1);

    // Prestige reset at $5,000,000+ unlocks 5th origin ('dealer_heir') with active dealership
    const prestigeReady = { ...aucState, money: PRESTIGE_NET_WORTH_TARGET };
    const presRes = prestigeReset(prestigeReady, 'dealer_heir');
    expect(presRes.ok).toBe(true);
    expect(presRes.state.prestigeLevel).toBe(1);
    expect(presRes.state.dealership.status).toBe('active');
    expect(presRes.state.dealership.level).toBe(1);
    expect(presRes.state.garageCapacity).toBe(5); // 4 + 1
    expect(getEffectiveSellBonus(presRes.state)).toBeCloseTo(0.15, 2); // 0.05 dealer_heir + 0.10 prestige

    // Dealership levels gate expensive factory cars until upgraded
    const divoAttempt = buyFactoryCar({ ...presRes.state, money: 10000000 }, 'bugatti-divo');
    expect(divoAttempt.ok).toBe(false);

    let lvState = { ...presRes.state, money: 10000000 };
    lvState = upgradeDealership(lvState).state; // level 2
    lvState = upgradeDealership(lvState).state; // level 3
    lvState = upgradeDealership(lvState).state; // level 4
    expect(lvState.dealership.level).toBe(4);
    const divoSuccess = buyFactoryCar(lvState, 'bugatti-divo');
    expect(divoSuccess.ok).toBe(true);
  });

  it('automatically advances to the next day after 2 completed deals', () => {
    let state = { ...createInitialState('honest'), money: 200000, garageCapacity: 4 };
    expect(state.day).toBe(1);
    expect(state.dealsToday).toBe(0);

    // Deal 1: buy first OLX car -> stays on Day 1, dealsToday becomes 1
    const deal1 = buyOlxCar(state, state.olxListings[0].id, state.olxListings[0].askingPrice);
    expect(deal1.ok).toBe(true);
    expect(deal1.state.day).toBe(1);
    expect(deal1.state.dealsToday).toBe(1);

    // Deal 2: buy second OLX car -> auto-advances to Day 2 and resets dealsToday to 0
    state = deal1.state;
    const deal2 = buyOlxCar(state, state.olxListings[1].id, state.olxListings[1].askingPrice);
    expect(deal2.ok).toBe(true);
    expect(deal2.state.day).toBe(2);
    expect(deal2.state.dealsToday).toBe(0);
  });
});
