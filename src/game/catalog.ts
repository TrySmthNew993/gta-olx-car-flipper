import type { BuyerType, CarClass, CarColor, CarModel, SellerType } from './types';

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

  // Sedan (4)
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
    id: 'bmw-m5',
    brand: 'BMW',
    name: 'M5 F90',
    carClass: 'sedan',
    basePrice: 24000,
    yearRange: [2017, 2023],
    image: './images/cars/bmw-m5.jpg',
  },

  // SUV (4)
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

  // Luxury (5)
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
    id: 'rolls-royce-cullinan',
    brand: 'Rolls-Royce',
    name: 'Cullinan',
    carClass: 'luxury',
    basePrice: 125000,
    yearRange: [2019, 2024],
    image: './images/cars/rolls-royce-cullinan.jpg',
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

  // Supercar (6)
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
    id: 'ferrari-488',
    brand: 'Ferrari',
    name: '488 GTB',
    carClass: 'supercar',
    basePrice: 115000,
    yearRange: [2016, 2020],
    image: './images/cars/ferrari-488.jpg',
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
  'Сигналізація стара, три піни на замку. Забираєш сьогодні — маржа твоя.',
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
