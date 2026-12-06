import type {
  AchievementDefinition,
  BuyerType,
  CarClass,
  CarColor,
  CareerOrigin,
  CarModel,
  MarketEvent,
  PerkDefinition,
  SellerType,
} from './types';

export const CAR_CLASS_LABELS: Record<CarClass, string> = {
  economy: 'Економ',
  sedan: 'Седан',
  suv: 'Позашляховик',
  muscle: 'Маслкар',
  luxury: 'Люкс',
  sports: 'Спорткар',
  supercar: 'Суперкар',
};

export const CAR_MODELS: CarModel[] = [
  // Economy (4)
  {
    id: 'daewoo-lanos',
    brand: 'Daewoo',
    name: 'Lanos',
    carClass: 'economy',
    basePrice: 3100,
    yearRange: [2002, 2010],
    image: './images/cars/daewoo-lanos.jpg',
  },
  {
    id: 'honda-civic',
    brand: 'Honda',
    name: 'Civic',
    carClass: 'economy',
    basePrice: 3600,
    yearRange: [2008, 2016],
    image: './images/cars/honda-civic.jpg',
  },
  {
    id: 'vw-golf-4',
    brand: 'Volkswagen',
    name: 'Golf IV',
    carClass: 'economy',
    basePrice: 4300,
    yearRange: [1999, 2005],
    image: './images/cars/vw-golf-4.jpg',
  },
  {
    id: 'smart-fortwo',
    brand: 'Smart',
    name: 'Fortwo',
    carClass: 'economy',
    basePrice: 4900,
    yearRange: [2010, 2018],
    image: './images/cars/smart-fortwo.jpg',
  },

  // Sedan (8)
  {
    id: 'skoda-octavia-a7',
    brand: 'Škoda',
    name: 'Octavia A7',
    carClass: 'sedan',
    basePrice: 8400,
    yearRange: [2014, 2020],
    image: './images/cars/skoda-octavia-a7.jpg',
  },
  {
    id: 'subaru-impreza-wrx',
    brand: 'Subaru',
    name: 'Impreza WRX',
    carClass: 'sedan',
    basePrice: 9800,
    yearRange: [2005, 2015],
    image: './images/cars/subaru-impreza-wrx.jpg',
  },
  {
    id: 'toyota-camry-50',
    brand: 'Toyota',
    name: 'Camry XV50',
    carClass: 'sedan',
    basePrice: 11500,
    yearRange: [2012, 2017],
    image: './images/cars/toyota-camry-50.jpg',
  },
  {
    id: 'vw-passat-b8',
    brand: 'Volkswagen',
    name: 'Passat B8',
    carClass: 'sedan',
    basePrice: 12200,
    yearRange: [2015, 2021],
    image: './images/cars/vw-passat-b8.jpg',
  },
  {
    id: 'audi-a6',
    brand: 'Audi',
    name: 'A6 S-Line',
    carClass: 'sedan',
    basePrice: 13200,
    yearRange: [2011, 2019],
    image: './images/cars/audi-a6.jpg',
  },
  {
    id: 'mercedes-e63',
    brand: 'Mercedes-Benz',
    name: 'E63 AMG',
    carClass: 'sedan',
    basePrice: 15500,
    yearRange: [2011, 2019],
    image: './images/cars/mercedes-e63.jpg',
  },
  {
    id: 'bmw-3-series',
    brand: 'BMW',
    name: '330i G20',
    carClass: 'sedan',
    basePrice: 18900,
    yearRange: [2019, 2024],
    image: './images/cars/bmw-3-series.jpg',
  },
  {
    id: 'bmw-m5',
    brand: 'BMW',
    name: 'M5 F90',
    carClass: 'sedan',
    basePrice: 24000,
    yearRange: [2017, 2023],
    image: './images/cars/bmw-m5.jpg',
  },

  // SUV (8)
  {
    id: 'mazda-cx5',
    brand: 'Mazda',
    name: 'CX-5',
    carClass: 'suv',
    basePrice: 13800,
    yearRange: [2017, 2022],
    image: './images/cars/mazda-cx5.jpg',
  },
  {
    id: 'vw-tiguan',
    brand: 'Volkswagen',
    name: 'Tiguan',
    carClass: 'suv',
    basePrice: 14600,
    yearRange: [2016, 2022],
    image: './images/cars/vw-tiguan.jpg',
  },
  {
    id: 'toyota-rav4',
    brand: 'Toyota',
    name: 'RAV4 Hybrid',
    carClass: 'suv',
    basePrice: 16200,
    yearRange: [2018, 2023],
    image: './images/cars/toyota-rav4.jpg',
  },
  {
    id: 'chevrolet-suburban',
    brand: 'Chevrolet',
    name: 'Suburban',
    carClass: 'suv',
    basePrice: 17500,
    yearRange: [2012, 2021],
    image: './images/cars/chevrolet-suburban.jpg',
  },
  {
    id: 'range-rover-sport',
    brand: 'Land Rover',
    name: 'Range Rover Sport',
    carClass: 'suv',
    basePrice: 21000,
    yearRange: [2014, 2022],
    image: './images/cars/range-rover-sport.jpg',
  },
  {
    id: 'porsche-cayenne',
    brand: 'Porsche',
    name: 'Cayenne',
    carClass: 'suv',
    basePrice: 25500,
    yearRange: [2014, 2022],
    image: './images/cars/porsche-cayenne.jpg',
  },
  {
    id: 'bmw-x5',
    brand: 'BMW',
    name: 'X5 G05',
    carClass: 'suv',
    basePrice: 29500,
    yearRange: [2019, 2024],
    image: './images/cars/bmw-x5.jpg',
  },
  {
    id: 'mercedes-g63',
    brand: 'Mercedes-AMG',
    name: 'G 63',
    carClass: 'suv',
    basePrice: 36000,
    yearRange: [2015, 2023],
    image: './images/cars/mercedes-g63.jpg',
  },

  // Muscle (3)
  {
    id: 'chevrolet-camaro-ss',
    brand: 'Chevrolet',
    name: 'Camaro SS',
    carClass: 'muscle',
    basePrice: 17800,
    yearRange: [2012, 2021],
    image: './images/cars/chevrolet-camaro-ss.jpg',
  },
  {
    id: 'dodge-challenger',
    brand: 'Dodge',
    name: 'Challenger R/T',
    carClass: 'muscle',
    basePrice: 19500,
    yearRange: [2013, 2022],
    image: './images/cars/dodge-challenger.jpg',
  },
  {
    id: 'ford-mustang-gt',
    brand: 'Ford',
    name: 'Mustang GT',
    carClass: 'muscle',
    basePrice: 22500,
    yearRange: [2014, 2023],
    image: './images/cars/ford-mustang-gt.jpg',
  },

  // Luxury (11)
  {
    id: 'lexus-lx570',
    brand: 'Lexus',
    name: 'LX 570',
    carClass: 'luxury',
    basePrice: 44000,
    yearRange: [2016, 2022],
    image: './images/cars/lexus-lx570.jpg',
  },
  {
    id: 'tesla-model-s',
    brand: 'Tesla',
    name: 'Model S Plaid',
    carClass: 'luxury',
    basePrice: 49000,
    yearRange: [2021, 2024],
    image: './images/cars/tesla-model-s.jpg',
  },
  {
    id: 'cadillac-escalade',
    brand: 'Cadillac',
    name: 'Escalade',
    carClass: 'luxury',
    basePrice: 52000,
    yearRange: [2018, 2024],
    image: './images/cars/cadillac-escalade.jpg',
  },
  {
    id: 'mercedes-s580',
    brand: 'Mercedes-Benz',
    name: 'S 580 W223',
    carClass: 'luxury',
    basePrice: 62000,
    yearRange: [2021, 2024],
    image: './images/cars/mercedes-s580.jpg',
  },
  {
    id: 'porsche-panamera',
    brand: 'Porsche',
    name: 'Panamera Turbo',
    carClass: 'luxury',
    basePrice: 66000,
    yearRange: [2018, 2024],
    image: './images/cars/porsche-panamera.jpg',
  },
  {
    id: 'mercedes-maybach-s680',
    brand: 'Mercedes-Maybach',
    name: 'S 680',
    carClass: 'luxury',
    basePrice: 78000,
    yearRange: [2019, 2024],
    image: './images/cars/mercedes-maybach-s680.jpg',
  },
  {
    id: 'bentley-continental-gt',
    brand: 'Bentley',
    name: 'Continental GT',
    carClass: 'luxury',
    basePrice: 86000,
    yearRange: [2018, 2024],
    image: './images/cars/bentley-continental-gt.jpg',
  },
  {
    id: 'bentley-bentayga',
    brand: 'Bentley',
    name: 'Bentayga',
    carClass: 'luxury',
    basePrice: 98000,
    yearRange: [2019, 2024],
    image: './images/cars/bentley-bentayga.jpg',
  },
  {
    id: 'rolls-royce-cullinan',
    brand: 'Rolls-Royce',
    name: 'Cullinan',
    carClass: 'luxury',
    basePrice: 125000,
    yearRange: [2019, 2024],
    image: './images/cars/rolls-royce-cullinan.jpg',
  },
  {
    id: 'rolls-royce-ghost',
    brand: 'Rolls-Royce',
    name: 'Ghost',
    carClass: 'luxury',
    basePrice: 135000,
    yearRange: [2021, 2024],
    image: './images/cars/rolls-royce-ghost.jpg',
  },
  {
    id: 'rolls-royce-phantom',
    brand: 'Rolls-Royce',
    name: 'Phantom VIII',
    carClass: 'luxury',
    basePrice: 145000,
    yearRange: [2018, 2024],
    image: './images/cars/rolls-royce-phantom.jpg',
  },

  // Sports (4)
  {
    id: 'nissan-gtr-r35',
    brand: 'Nissan',
    name: 'GT-R R35',
    carClass: 'sports',
    basePrice: 34000,
    yearRange: [2013, 2022],
    image: './images/cars/nissan-gtr-r35.jpg',
  },
  {
    id: 'dodge-viper',
    brand: 'Dodge',
    name: 'Viper SRT',
    carClass: 'sports',
    basePrice: 42000,
    yearRange: [2013, 2017],
    image: './images/cars/dodge-viper.jpg',
  },
  {
    id: 'audi-r8',
    brand: 'Audi',
    name: 'R8 V10',
    carClass: 'sports',
    basePrice: 46000,
    yearRange: [2015, 2023],
    image: './images/cars/audi-r8.jpg',
  },
  {
    id: 'porsche-911-gt3',
    brand: 'Porsche',
    name: '911 GT3',
    carClass: 'sports',
    basePrice: 48000,
    yearRange: [2016, 2023],
    image: './images/cars/porsche-911-gt3.jpg',
  },

  // Supercar (8)
  {
    id: 'lamborghini-murcielago',
    brand: 'Lamborghini',
    name: 'Murciélago',
    carClass: 'supercar',
    basePrice: 74000,
    yearRange: [2004, 2010],
    image: './images/cars/lamborghini-murcielago.jpg',
  },
  {
    id: 'lamborghini-urus',
    brand: 'Lamborghini',
    name: 'Urus',
    carClass: 'supercar',
    basePrice: 84000,
    yearRange: [2019, 2024],
    image: './images/cars/lamborghini-urus.jpg',
  },
  {
    id: 'ferrari-458',
    brand: 'Ferrari',
    name: '458 Italia',
    carClass: 'supercar',
    basePrice: 88000,
    yearRange: [2010, 2015],
    image: './images/cars/ferrari-458.jpg',
  },
  {
    id: 'lamborghini-huracan',
    brand: 'Lamborghini',
    name: 'Huracán',
    carClass: 'supercar',
    basePrice: 92000,
    yearRange: [2015, 2023],
    image: './images/cars/lamborghini-huracan.jpg',
  },
  {
    id: 'mclaren-720s',
    brand: 'McLaren',
    name: '720S',
    carClass: 'supercar',
    basePrice: 105000,
    yearRange: [2018, 2023],
    image: './images/cars/mclaren-720s.jpg',
  },
  {
    id: 'ferrari-488',
    brand: 'Ferrari',
    name: '488 GTB',
    carClass: 'supercar',
    basePrice: 115000,
    yearRange: [2016, 2020],
    image: './images/cars/ferrari-488.jpg',
  },
  {
    id: 'ferrari-sf90',
    brand: 'Ferrari',
    name: 'SF90 Stradale',
    carClass: 'supercar',
    basePrice: 155000,
    yearRange: [2020, 2024],
    image: './images/cars/ferrari-sf90.jpg',
  },
  {
    id: 'bugatti-veyron',
    brand: 'Bugatti',
    name: 'Veyron 16.4',
    carClass: 'supercar',
    basePrice: 180000,
    yearRange: [2008, 2015],
    image: './images/cars/bugatti-veyron.jpg',
  },
];

export const CAREER_ORIGINS: CareerOrigin[] = [
  {
    id: 'honest',
    title: 'Чесний Перекуп',
    subtitle: 'Старт $6,500 • СТО -20%',
    badge: 'КЛАСИКА',
    description:
      'Свій майстер на СТО та хороша репутація серед клієнтів, але на старті немає виходу на кримінал.',
    startMoney: 6500,
    startReputation: 3.6,
    startGarageCapacity: 2,
    startPerks: [],
    stoDiscountBonus: 0.2,
    heatMultiplier: 1.0,
    sellPriceBonus: 0.04,
    olxBuyMarkup: 1.0,
    offerCountDelta: 0,
    dailyGarageUpkeep: 0,
    startsWithShadowLocked: true,
    earlySellPenalty: 0,
    pros: ['Знижка 20% на всі послуги СТО', '+4% до ціни пропозицій на OLX'],
    cons: ['Тіньовий чат закритий, поки випадковий покупець не надішле запрошення'],
  },
  {
    id: 'phantom',
    title: 'Нічний Угонщик',
    subtitle: 'Старт $5,500 • Програматор PRO',
    badge: 'ТІНЬ',
    description:
      'Профі нічних перегонів із програматором на старті, але на білому ринку вам не довіряють.',
    startMoney: 5500,
    startReputation: 3.2,
    startGarageCapacity: 2,
    startPerks: ['pro_cracker'],
    stoDiscountBonus: 0,
    heatMultiplier: 0.75,
    sellPriceBonus: -0.08,
    olxBuyMarkup: 1.18,
    offerCountDelta: -1,
    dailyGarageUpkeep: 0,
    startsWithShadowLocked: false,
    earlySellPenalty: 0,
    pros: ['Програматор PRO на старті + Тіньовий чат відкрито', '-25% до уваги поліції'],
    cons: ['На білому OLX авто на 18% дорожчі', 'Покупці пишуть рідше та дають на 8% менше'],
  },
  {
    id: 'pechersk',
    title: 'Мажор із Печерська',
    subtitle: 'Старт $16,000 • Гараж на 4 авто',
    badge: 'ПРЕМІУМ',
    description:
      'Батько подарував елітний бокс і капітал, але за статус доводиться платити щодня.',
    startMoney: 16000,
    startReputation: 3.9,
    startGarageCapacity: 4,
    startPerks: [],
    stoDiscountBonus: -0.25,
    heatMultiplier: 1.25,
    sellPriceBonus: 0.06,
    olxBuyMarkup: 1.0,
    offerCountDelta: 0,
    dailyGarageUpkeep: 350,
    startsWithShadowLocked: false,
    earlySellPenalty: 0,
    pros: ['Старт $16,000 і гараж на 4 місця', '+6% до ціни пропозицій на OLX'],
    cons: ['Оренда елітного боксу -$350/день', 'СТО дорожче на 25% і +25% до розшуку'],
  },
  {
    id: 'hardcore',
    title: 'Хардкор «З нуля»',
    subtitle: 'Старт $3,300 • Виклик профі',
    badge: 'ХАРДКОР',
    description:
      'Мінімальний бюджет і нуль довіри на старті. Прорвіться з самого дна до Rolls-Royce Phantom.',
    startMoney: 3300,
    startReputation: 3.1,
    startGarageCapacity: 2,
    startPerks: [],
    stoDiscountBonus: 0,
    heatMultiplier: 1.1,
    sellPriceBonus: 0.08,
    olxBuyMarkup: 1.0,
    offerCountDelta: 0,
    dailyGarageUpkeep: 0,
    startsWithShadowLocked: false,
    earlySellPenalty: -0.15,
    pros: ['Після 3 продажів (або з 5 дня) бонус +8% до угод'],
    cons: ['Старт лише $3,300', 'На початку покупці занижують ціну на 15%'],
  },
];

export const MARKET_EVENTS: MarketEvent[] = [
  {
    id: 'calm',
    title: 'Спокійний ринок',
    description: 'Звичайний день на автобазарі OLX без аномалій та облав.',
    kind: 'neutral',
  },
  {
    id: 'luxury_boom',
    title: 'Бум на Люкс (+18% до продажів)',
    description: 'Бізнесмени скуповують Rolls-Royce, Maybach, Cadillac і Bentley за підвищеними цінами!',
    kind: 'positive',
    priceMultiplierByClass: { luxury: 1.18 },
  },
  {
    id: 'sedan_rush',
    title: 'Попит на седани та кросовери (+14%)',
    description: 'Сьогодні покупці масово шукають надійні седани та SUV.',
    kind: 'positive',
    priceMultiplierByClass: { sedan: 1.14, suv: 1.14 },
  },
  {
    id: 'supercar_expo',
    title: 'Зліт суперкарів (+20% спорт/супер)',
    description: 'Колекціонери готові щедро платити за Ferrari, Lamborghini, Porsche та McLaren.',
    kind: 'positive',
    priceMultiplierByClass: { sports: 1.16, supercar: 1.2 },
  },
  {
    id: 'sto_sale',
    title: 'Акція на СТО (-35% на ремонт і тюнінг)',
    description: 'У знайомих майстрів знижки на всі роботи в гаражі протягом дня.',
    kind: 'positive',
    stoDiscount: 0.35,
  },
  {
    id: 'shadow_night',
    title: 'Тіньова ніч (-25% на наводки)',
    description: 'Інформатори віддають контакти на викрадення дешевше, але охорона не спить.',
    kind: 'neutral',
    shadowDiscount: 0.25,
  },
  {
    id: 'police_crackdown',
    title: 'Операція «Перехоплення» (+35% розшуку)',
    description: 'На дорогах посилені блокпости! Невдалий злом або угон додають значно більше зірок.',
    kind: 'danger',
    heatMultiplier: 1.35,
  },
];

export const PERK_DEFINITIONS: PerkDefinition[] = [
  {
    id: 'sto_discount',
    title: 'Власний бокс СТО',
    description: 'Постійна знижка 25% на мийку, ремонт, фарбування та тюнінг усіх авто.',
    cost: 4200,
    icon: 'wrench',
  },
  {
    id: 'free_vin',
    title: 'Доступ до бази МВС',
    description: 'Безкоштовний огляд і перевірка VIN-коду на OLX ($0 замість $150).',
    cost: 3000,
    icon: 'eye',
  },
  {
    id: 'pro_cracker',
    title: 'Програматор ключів PRO',
    description: 'Полегшує всі міні-ігри злому: ширші зелені зони, більше часу та менша швидкість.',
    cost: 6500,
    icon: 'key',
  },
  {
    id: 'police_insider',
    title: 'Своя людина у відділку',
    description: 'На 30% менше приросту розшуку та на 30% дешевше замʼяти справи з копами.',
    cost: 8000,
    icon: 'shield',
  },
  {
    id: 'vip_showroom',
    title: 'VIP-автомайданчик OLX',
    description: 'Покупці довіряють вам більше: +8% до пропозицій на всі авто й частіші колекціонери.',
    cost: 12000,
    icon: 'sparkles',
  },
];

export const ACHIEVEMENT_DEFINITIONS: AchievementDefinition[] = [
  {
    id: 'first_flip',
    title: 'Перший кеш',
    description: 'Успішно продати перше авто на OLX.',
    rewardMoney: 500,
  },
  {
    id: 'five_sales',
    title: 'Свій на автобазарі',
    description: 'Продати 5 автомобілів.',
    rewardMoney: 1500,
  },
  {
    id: 'shadow_fox',
    title: 'Тіньовий лис',
    description: 'Завершити 3 успішних викрадення у Тіньовому чаті.',
    rewardMoney: 2500,
  },
  {
    id: 'vip_heist',
    title: 'Привид ночі',
    description: 'Викрасти авто 4-го рівня захисту (VIP/Суперкар).',
    rewardMoney: 6000,
  },
  {
    id: 'luxury_dealer',
    title: 'Люкс-дилер',
    description: 'Продати хоча б одне авто класу «Люкс» (Rolls-Royce, Maybach, Cadillac, Bentley).',
    rewardMoney: 5000,
  },
  {
    id: 'supercar_king',
    title: 'Король суперкарів',
    description: 'Продати хоча б один Суперкар (Ferrari, Lamborghini, McLaren, Bugatti).',
    rewardMoney: 8000,
  },
  {
    id: 'contract_pro',
    title: 'Людина слова',
    description: 'Виконати 3 VIP-контракти.',
    rewardMoney: 4000,
  },
  {
    id: 'hundred_k',
    title: 'Автомагнат $100k',
    description: 'Накопичити $100,000 готівки на балансі.',
    rewardMoney: 10000,
  },
];

export function getCareerRank(netWorth: number): {
  title: string;
  nextTitle: string | null;
  nextThreshold: number | null;
} {
  if (netWorth < 12000) {
    return { title: 'Новачок з гаража', nextTitle: 'Знавець OLX', nextThreshold: 12000 };
  }
  if (netWorth < 35000) {
    return { title: 'Знавець OLX', nextTitle: 'Вправний перекуп', nextThreshold: 35000 };
  }
  if (netWorth < 90000) {
    return { title: 'Вправний перекуп', nextTitle: 'Люкс-дилер', nextThreshold: 90000 };
  }
  if (netWorth < 220000) {
    return { title: 'Люкс-дилер', nextTitle: 'Автомагнат столиці', nextThreshold: 220000 };
  }
  if (netWorth < 500000) {
    return { title: 'Автомагнат столиці', nextTitle: 'Легенда Автобазару', nextThreshold: 500000 };
  }
  return { title: 'Легенда Автобазару', nextTitle: null, nextThreshold: null };
}

export const CAR_COLORS: CarColor[] = [
  { hex: '#e11d48', name: 'Червоний Рубін' },
  { hex: '#2563eb', name: 'Синій Сапфір' },
  { hex: '#10b981', name: 'Смарагдовий Британець' },
  { hex: '#f59e0b', name: 'Золотий Металік' },
  { hex: '#f8fafc', name: 'Перлинний Білий' },
  { hex: '#334155', name: 'Графіт Мокрий Асфальт' },
  { hex: '#9333ea', name: 'Ультрафіолет' },
  { hex: '#18181b', name: 'Глянцевий Чорний' },
];

export const SELLER_NAMES: Record<SellerType, string[]> = {
  grandpa: ['Дід Петро з Печерська', 'Микола Іванович', 'Пан Василь (пенсіонер)', 'Дядько Гриша'],
  normal: ['Олег К.', 'Марина В.', 'Сергій Делівері', 'Віталій Авто', 'Ірина'],
  flipper: ['Макс Перекуп', 'Артур Автопідбір', 'Дімон Гараж', 'Слава СТО'],
  shady: ['Тихий Жора', 'Невідомий з порту', 'Сірий Кардинал', 'Коля Без Доків'],
};

export const OLX_TITLES_BY_SELLER: Record<SellerType, string[]> = {
  grandpa: [
    'Сів і поїхав, гаражне зберігання!',
    'Їздив дідусь по вихідних в АТБ',
    'Рідний пробіг, без підкрасів, торг біля капоту',
    'Авто вихідного дня, бережна експлуатація',
  ],
  normal: [
    'Терміновий продаж, живий стан',
    'Хороша тачка, обслуговувалась вчасно',
    'Продаю у звʼязку з переїздом за кордон',
    'Доглянуте авто, вкладень не потребує',
  ],
  flipper: [
    'ІДЕАЛ! НЕ БИТА НЕ ФАРБОВАНА 100%',
    'Шок-ціна! Повна комплектація, сів і полетів',
    'Свіжопригнана з Європи, без пробігу по ямах',
    'Цукерочка, перший хто подивиться — забере!',
  ],
  shady: [
    'ТЕРМІНОВО! Тільки сьогодні, без дурних питань',
    'Ціна нижче ринку, техпаспорт загубив при переїзді',
    'Продаж по техпаспорту, дзвонити після 22:00',
    'Можливий обмін на крипту або готівку ввечері',
  ],
};

export const OLX_DESCRIPTIONS_BY_SELLER: Record<SellerType, string[]> = {
  grandpa: [
    'Тримав у сухому підземному паркінгу. Мастило міняв щовесни. Посередникам та площадкам не турбувати!',
    'Їздила бабуся на дачу раз на місяць. Салон не прокурений, шкіра як нова.',
  ],
  normal: [
    'Всі розхідники поміняні тиждень тому. Є дрібні подряпини від парковки, але їде бадьоро.',
    'Потребує хіба що мийки після дощу. Реальному покупцю скину на каву та повний бак.',
  ],
  flipper: [
    'Стан нового авто! Жодного підкрасу (товщиномір забув вдома). Пробіг чесний, відповідаю!',
    'Тільки після полірування та хімчистки. Усі зазори рівні, двигун шепоче. За такі гроші кращої не знайдете!',
  ],
  shady: [
    'Машина вогонь, але документи десь у колишньої. Забираєте як є, на перевірки по базах часу немає. Розрахунок на місці.',
    'Терміново потрібні гроші на адвоката. Номери можу зняти, VIN трохи затертий від часу. Писати тільки в чат.',
  ],
};

export const SHADOW_TITLES: string[] = [
  'Наводка: стоїть без охорони біля порту',
  'Замовлення: «забули» ключі біля казино',
  'Нічний улов: елітна парковка без камер',
  'Злив від механіка: тачка з відкритим гаражем',
  'Гаряча позиція: кинута на підземному паркінгу',
];

export const SHADOW_DESCRIPTIONS: string[] = [
  'Маячок наче не активний, але краще довго не тримати в гаражі без перебивки VIN.',
  'Сигналізація серйозна — чим дорожча тачка, тим більше рівнів захисту доведеться зламати.',
  'Власник полетів у Монако на тиждень. Тачка чистий жир, але в орієнтуванні зʼявиться за пару годин.',
  'Охорона в цьому районі зараз лінива, проте без зміни номерів на OLX краще не світити.',
];

export const BUYER_NAMES: Record<BuyerType, string[]> = {
  budget: ['Студент Тарас', 'Доставщик Льоха', 'Жора Економ', 'Таксист Степан'],
  normal: ['Олександр', 'Катерина', 'Богдан С.', 'Юрій Д.'],
  collector: ['Мажор Денис', 'Колекціонер Влад', 'Бізнесмен Ігор', 'Бос із Конча-Заспи'],
  undercover: ['«Дмитро» (Цивільний)', '«Павло» (Покупець без торгу)', '«Андрій» (Просить VIN)'],
};

export const BUYER_MESSAGES: Record<BuyerType, string[]> = {
  budget: [
    'Брат, заберу хоч зараз, але бюджет обмежений. Скинеш трохи?',
    'Ціна космос, там напевно пів ходової міняти. Дам ось стільки.',
  ],
  normal: [
    'Добрий день! Машина сподобалась, готовий подивитись і забрати за адекватну ціну.',
    'Вітаю! Пропоную таку суму, гроші на руках.',
  ],
  collector: [
    'Цікавий екземпляр! Якщо стан відповідає опису — можу заплатити гідно.',
    'Шукаю саме таку модель у гараж. Моя пропозиція нижче.',
  ],
  undercover: [
    'Готовий забрати без торгу прямо зараз! Можете показати техпаспорт і VIN на місці?',
    'Беру миттєво за вашою ціною, головне щоб по базах усе було чисто. Де зустрінемось?',
  ],
};
