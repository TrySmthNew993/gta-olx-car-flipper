import type { BuyerType, CarClass, CarColor, CarModel, SellerType } from './types';

export const CAR_CLASS_LABELS: Record<CarClass, string> = {
  economy: 'Економ',
  sedan: 'Седан',
  suv: 'Позашляховик',
  muscle: 'Маслкар',
  sports: 'Спорткар',
  supercar: 'Суперкар',
};

export const CAR_MODELS: CarModel[] = [
  // Economy
  { id: 'blista-compact', brand: 'Karin', name: 'Blista Compact', carClass: 'economy', basePrice: 3200, yearRange: [1998, 2008] },
  { id: 'asea', brand: 'Declasse', name: 'Asea', carClass: 'economy', basePrice: 4100, yearRange: [2004, 2013] },
  { id: 'panto', brand: 'Benefactor', name: 'Panto', carClass: 'economy', basePrice: 4800, yearRange: [2010, 2018] },

  // Sedan
  { id: 'sultan', brand: 'Karin', name: 'Sultan', carClass: 'sedan', basePrice: 9500, yearRange: [2005, 2015] },
  { id: 'schafter', brand: 'Benefactor', name: 'Schafter V12', carClass: 'sedan', basePrice: 14500, yearRange: [2011, 2019] },
  { id: 'tailgater', brand: 'Obey', name: 'Tailgater S', carClass: 'sedan', basePrice: 12800, yearRange: [2012, 2021] },

  // SUV
  { id: 'baller', brand: 'Gallivanter', name: 'Baller ST', carClass: 'suv', basePrice: 18500, yearRange: [2014, 2022] },
  { id: 'granger', brand: 'Declasse', name: 'Granger 3600', carClass: 'suv', basePrice: 15900, yearRange: [2010, 2019] },
  { id: 'dubsta', brand: 'Benefactor', name: 'Dubsta 4x4', carClass: 'suv', basePrice: 22000, yearRange: [2013, 2022] },

  // Muscle
  { id: 'gauntlet', brand: 'Bravado', name: 'Gauntlet Classic', carClass: 'muscle', basePrice: 16500, yearRange: [1972, 2016] },
  { id: 'dominator', brand: 'Vapid', name: 'Dominator GTX', carClass: 'muscle', basePrice: 21500, yearRange: [2014, 2022] },
  { id: 'sabre', brand: 'Declasse', name: 'Sabre Turbo', carClass: 'muscle', basePrice: 13200, yearRange: [1978, 2009] },

  // Sports
  { id: 'elegy', brand: 'Annis', name: 'Elegy RH8', carClass: 'sports', basePrice: 29000, yearRange: [2013, 2022] },
  { id: 'comet', brand: 'Pfister', name: 'Comet S2', carClass: 'sports', basePrice: 36000, yearRange: [2015, 2023] },
  { id: 'banshee', brand: 'Bravado', name: 'Banshee 900R', carClass: 'sports', basePrice: 33500, yearRange: [2011, 2021] },

  // Supercar
  { id: 'infernus', brand: 'Pegassi', name: 'Infernus', carClass: 'supercar', basePrice: 68000, yearRange: [2012, 2020] },
  { id: 'turismo', brand: 'Grotti', name: 'Turismo R', carClass: 'supercar', basePrice: 82000, yearRange: [2015, 2023] },
  { id: 'adder', brand: 'Truffade', name: 'Adder', carClass: 'supercar', basePrice: 105000, yearRange: [2014, 2022] },
];

export const CAR_COLORS: CarColor[] = [
  { hex: '#e11d48', name: 'Червоний Вайнвуд' },
  { hex: '#2563eb', name: 'Синій Сапфір' },
  { hex: '#10b981', name: 'Смарагдовий Гроув' },
  { hex: '#f59e0b', name: 'Таксі Голд' },
  { hex: '#f8fafc', name: 'Перлинний Білий' },
  { hex: '#334155', name: 'Графіт Лос-Сантос' },
  { hex: '#9333ea', name: 'Фіолетовий Баллас' },
  { hex: '#18181b', name: 'Глянцевий Чорний' },
];

export const SELLER_NAMES: Record<SellerType, string[]> = {
  grandpa: ['Дід Петро з Вайнвуду', 'Микола Іванович', 'Пан Василь (пенсіонер)', 'Дядько Гриша'],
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
    'Продаю у звʼязку з переїздом у Ліберті-Сіті',
    'Доглянуте авто, вкладень не потребує',
  ],
  flipper: [
    'ІДЕАЛ! НЕ БИТА НЕ ФАРБОВАНА 100%',
    'Шок-ціна! Повна комплектація, сів і полетів',
    'Свіжопригнана з Вайс-Сіті, без пробігу по ямах',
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
    'Тримав у сухому гаражі на Рокфорд-Гіллз. Мастило міняв щовесни. Посередникам та площадкам не турбувати!',
    'Їздила бабуся на дачу раз на місяць. Салон не прокурений, пахне валерʼянкою та новою гумою.',
  ],
  normal: [
    'Всі розхідники поміняні тиждень тому. Є дрібні подряпини від парковки біля супермаркету, але їде бадьоро.',
    'Потребує хіба що мийки після дощу. Реальному покупцю скину на каву та повний бак.',
  ],
  flipper: [
    'Стан нового авто! Жодного підкрасу (прилад забув вдома). Пробіг чесний, відповідаю! Хто шукає халяву — гортайте далі.',
    'Тільки після полірування та хімчистки. Усі зазори рівні, двигун шепоче. За такі гроші кращої не знайдете!',
  ],
  shady: [
    'Машина вогонь, але документи десь у колишньої. Забираєте як є, на перевірки по базам часу немає. Розрахунок на місці.',
    'Терміново потрібні гроші на адвоката. Номери можу зняти, VIN трохи затертий від часу. Писати тільки в чат.',
  ],
};

export const SHADOW_TITLES: string[] = [
  'Наводка: стоїть без охорони біля порту',
  'Замовлення: «забули» ключі біля казино',
  'Нічний улов: елітна парковка без камер',
  'Злив від механіка: тачка з відкритим гаражем',
  'Гаряча позиція: кинута на узбіччі траси',
];

export const SHADOW_DESCRIPTIONS: string[] = [
  'Маячок наче не активний, але краще довго не тримати в гаражі без перебивки VIN.',
  'Сигналізація стара, три піни на замку. Забираєш сьогодні — маржа твоя.',
  'Власник полетів у Ліберті-Сіті на тиждень. Тачка чистий жир, але в орієнтуванні зʼявиться за пару годин.',
  'Копи в цьому районі зараз ліниві, проте без зміни номерів на OLX краще не світити.',
];

export const BUYER_NAMES: Record<BuyerType, string[]> = {
  budget: ['Студент Тарас', 'Доставщик Льоха', 'Жора Економ', 'Таксист Степан'],
  normal: ['Олександр', 'Катерина', 'Богдан С.', 'Юрій Д.'],
  collector: ['Мажор Денис', 'Колекціонер Влад', 'Бізнесмен Ігор', 'Бос з Вайнвуду'],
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
    'Шукаю саме таку модель у колекцію. Моя пропозиція нижче.',
  ],
  undercover: [
    'Готовий забрати без торгу прямо зараз! Можете показати техпаспорт і VIN на місці?',
    'Беру миттєво за вашою ціною, головне щоб по базах усе було чисто. Де зустрінемось?',
  ],
};
