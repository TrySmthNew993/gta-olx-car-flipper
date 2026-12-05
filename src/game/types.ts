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

export type BuyerType = 'budget' | 'normal' | 'collector' | 'undercover';

export interface BuyerOffer {
  id: string;
  buyerName: string;
  buyerType: BuyerType;
  offerPrice: number;
  patience: number; // 0-100
  message: string;
  resolved: boolean;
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

export interface PlayerStats {
  carsSold: number;
  totalProfit: number;
  stolenSold: number;
  raidsSurvived: number;
}

export interface PlayerState {
  money: number;
  day: number;
  reputation: number; // 1.0 - 5.0
  policeHeat: number; // 0 - 100 (0-5 stars)
  garageCapacity: number;
  garage: CarInstance[];
  playerListings: PlayerListing[];
  olxListings: MarketListing[];
  shadowListings: MarketListing[];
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
