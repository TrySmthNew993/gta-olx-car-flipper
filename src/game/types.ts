export type CarClass =
  | 'economy'
  | 'sedan'
  | 'suv'
  | 'muscle'
  | 'luxury'
  | 'sports'
  | 'supercar';

export interface CarModel {
  id: string;
  brand: string;
  name: string;
  carClass: CarClass;
  basePrice: number;
  yearRange: [number, number];
  image: string;
}

export interface CarColor {
  hex: string;
  name: string;
}

export interface CarInstance {
  id: string;
  modelId: string;
  brand: string;
  name: string;
  carClass: CarClass;
  year: number;
  image: string;
  colorHex: string;
  colorName: string;
  plate: string;
  realMileage: number;
  displayedMileage: number;
  condition: number; // 0-100
  cleanliness: number; // 0-100
  tuningLevel: number; // 0-3
  isStolen: boolean;
  vinClean: boolean;
  mileageRolledBack: boolean;
  inspected: boolean;
  purchasePrice: number;
  daysHeld: number;
}

export type SellerType = 'grandpa' | 'normal' | 'flipper' | 'shady';

export interface MarketListing {
  id: string;
  car: CarInstance;
  askingPrice: number;
  sellerName: string;
  sellerType: SellerType;
  title: string;
  description: string;
  isTop: boolean;
  isShadow: boolean;
  sold: boolean;
}

export interface AuctionLot {
  id: string;
  car: CarInstance;
  carClass: CarClass;
  hint: string;
  startBid: number;
  currentBid: number;
  botMaxBid: number;
  highestBidder: 'none' | 'player' | 'bot';
  botName: string;
  roundsLeft: number;
  resolved: boolean;
}

export type BuyerType = 'budget' | 'normal' | 'collector' | 'undercover';

export interface BuyerOffer {
  id: string;
  buyerName: string;
  buyerType: BuyerType;
  offerPrice: number;
  patience: number; // 0-100
  message: string;
  resolved: boolean;
  instantAccept?: boolean;
}

export interface PlayerListing {
  carId: string;
  askingPrice: number;
  isTop: boolean;
  daysListed: number;
  offers: BuyerOffer[];
}

export type LogEntryType = 'info' | 'profit' | 'warning' | 'danger';

export interface GameLogEntry {
  id: string;
  day: number;
  type: LogEntryType;
  text: string;
}

export type CareerOriginId = 'honest' | 'phantom' | 'pechersk' | 'hardcore' | 'dealer_heir';

export type PerkId =
  | 'sto_discount'
  | 'free_vin'
  | 'pro_cracker'
  | 'police_insider'
  | 'vip_showroom';

export interface CareerOrigin {
  id: CareerOriginId;
  title: string;
  subtitle: string;
  badge: string;
  description: string;
  startMoney: number;
  startReputation: number;
  startGarageCapacity: number;
  startPerks: PerkId[];
  stoDiscountBonus: number; // e.g. 0.25 = 25% off, -0.25 = 25% more expensive
  heatMultiplier: number; // e.g. 0.75 = 25% less heat
  sellPriceBonus: number; // e.g. 0.05 = +5% offers
  olxBuyMarkup: number; // e.g. 1.18 = +18% on white market
  offerCountDelta: number; // e.g. -1 = fewer buyers
  dailyGarageUpkeep: number; // e.g. 350 = daily rent
  startsWithShadowLocked: boolean;
  startsWithDealership?: boolean;
  requiresPrestige?: boolean;
  earlySellPenalty: number; // e.g. -0.15 early game penalty
  pros: string[];
  cons: string[];
}

export type MarketEventId =
  | 'calm'
  | 'luxury_boom'
  | 'sedan_rush'
  | 'suv_winter'
  | 'police_crackdown'
  | 'sto_sale'
  | 'shadow_night'
  | 'supercar_expo';

export interface MarketEvent {
  id: MarketEventId;
  title: string;
  description: string;
  kind: 'neutral' | 'positive' | 'danger';
  priceMultiplierByClass?: Partial<Record<CarClass, number>>;
  stoDiscount?: number;
  heatMultiplier?: number;
  shadowDiscount?: number;
}

export type ContractType =
  | 'sell_any'
  | 'sell_class'
  | 'sell_tuned'
  | 'sell_clean_stolen'
  | 'profit_deal';

export interface Contract {
  id: string;
  title: string;
  description: string;
  type: ContractType;
  targetClass?: CarClass;
  minCondition?: number;
  minTuning?: number;
  minProfit?: number;
  requireStolenClean?: boolean;
  targetCount: number;
  progress: number;
  rewardMoney: number;
  rewardRep: number;
  completed: boolean;
}

export interface PerkDefinition {
  id: PerkId;
  title: string;
  description: string;
  cost: number;
  icon: string;
}

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  rewardMoney: number;
}

export type HeistStageType =
  | 'lockpick'
  | 'key_clone'
  | 'alarm_wires'
  | 'ecu_pin'
  | 'gps_jammer'
  | 'ignition_sync';

export interface HeistPlan {
  securityLevel: 1 | 2 | 3 | 4;
  label: string;
  stages: HeistStageType[];
  totalSeconds: number;
  difficulty: number; // 1.0 - 4.0
  heatOnSuccess: number;
  heatOnFail: number;
}

export type AlarmSwitchMode = 'armed' | 'bypass' | 'off';

export interface AlarmChannel {
  id: string;
  label: string;
  colorHex: string;
  targetMode: 'bypass' | 'off';
  initialMode: AlarmSwitchMode;
}

export interface AlarmPuzzle {
  channels: AlarmChannel[];
  clue: string;
}

export interface EcuPuzzle {
  grid: string[]; // 9 hex codes
  targets: string[]; // ordered sequence to tap
  shuffleOnHit: boolean;
}

export interface PlayerStats {
  carsSold: number;
  totalProfit: number;
  stolenSold: number;
  raidsSurvived: number;
  contractsCompleted: number;
  heistsWon: number;
  heistsFailed: number;
  luxurySold: number;
  supercarsSold: number;
  bestDealProfit: number;
}

export type DealershipStatus = 'locked' | 'active' | 'paused_debt' | 'closed_heat';

export interface DealershipState {
  status: DealershipStatus;
  level: number; // 1 - 4
  daysUntilRent: number;
  openCost?: number;
}

export interface PlayerState {
  money: number;
  day: number;
  reputation: number; // 1.0 - 5.0
  policeHeat: number; // 0 - 100 (0-5 stars)
  garageCapacity: number;
  origin: CareerOriginId;
  shadowUnlocked: boolean;
  secretModeUnlocked: boolean;
  scandalDaysLeft: number;
  prestigeLevel: number;
  dealsToday: number;
  bribedToday: boolean;
  dealership: DealershipState;
  activeEvent: MarketEvent;
  contracts: Contract[];
  perks: PerkId[];
  secondLifeCharges: number;
  achievements: string[];
  garage: CarInstance[];
  playerListings: PlayerListing[];
  olxListings: MarketListing[];
  shadowListings: MarketListing[];
  auctionLots: AuctionLot[];
  stats: PlayerStats;
  historyLog: GameLogEntry[];
}

export interface NegotiationResponse {
  accepted: boolean;
  rejected: boolean;
  newPrice: number;
  newPatience: number;
  reply: string;
}

export type BuyTactic = 'polite' | 'nitpick' | 'cash_now' | 'lowball';
export type SellTactic = 'firm' | 'sweet_talk' | 'meet_half' | 'pressure';

export interface ActionResult {
  state: PlayerState;
  ok: boolean;
  message: string;
  eventType?: 'info' | 'profit' | 'warning' | 'danger';
}
