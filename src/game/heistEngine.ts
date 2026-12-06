import { calculateMarketValue } from './carGenerator';
import type {
  AlarmPuzzle,
  AlarmWire,
  CarInstance,
  EcuPuzzle,
  HeistPlan,
  HeistStageType,
} from './types';

export const HEIST_STAGE_LABELS: Record<HeistStageType, string> = {
  key_clone: 'Копія ключа',
  alarm_wires: 'Сигналізація',
  ecu_pin: 'Код ЕБУ',
  gps_jammer: 'GPS-глушник',
  lockpick: 'Замок',
  ignition_sync: 'Запалювання',
};

/**
 * Scales heist complexity, number of security mini-games (up to 6 at Tier 4),
 * global time limit, and police heat directly by the car's clean market value.
 */
export function getHeistPlan(car: CarInstance, hasProCracker = false): HeistPlan {
  const cleanValue = calculateMarketValue({ ...car, vinClean: true });

  if (cleanValue < 12000) {
    return {
      securityLevel: 1,
      label: 'Базовий захист',
      stages: ['lockpick', 'ignition_sync'],
      totalSeconds: hasProCracker ? 24 : 18,
      difficulty: hasProCracker ? 1.05 : 1.35,
      heatOnSuccess: 8,
      heatOnFail: 12,
    };
  }

  if (cleanValue < 35000) {
    return {
      securityLevel: 2,
      label: 'Смарт-ключ + Запалювання',
      stages: ['key_clone', 'lockpick', 'ignition_sync'],
      totalSeconds: hasProCracker ? 34 : 27,
      difficulty: hasProCracker ? 1.7 : 2.1,
      heatOnSuccess: 11,
      heatOnFail: 16,
    };
  }

  if (cleanValue < 85000) {
    return {
      securityLevel: 3,
      label: 'Іммобілайзер + ЕБУ',
      stages: ['key_clone', 'alarm_wires', 'ecu_pin', 'lockpick'],
      totalSeconds: hasProCracker ? 46 : 37,
      difficulty: hasProCracker ? 2.45 : 2.9,
      heatOnSuccess: 15,
      heatOnFail: 21,
    };
  }

  return {
    securityLevel: 4,
    label: 'VIP Супутниковий комплекс',
    stages: ['key_clone', 'alarm_wires', 'ecu_pin', 'gps_jammer', 'lockpick', 'ignition_sync'],
    totalSeconds: hasProCracker ? 64 : 52,
    difficulty: hasProCracker ? 3.2 : 3.7,
    heatOnSuccess: 20,
    heatOnFail: 26,
  };
}

export function generateKeySequence(length: number): number[] {
  const seq: number[] = [];
  for (let i = 0; i < length; i++) {
    seq.push(Math.floor(Math.random() * 4));
  }
  return seq;
}

const WIRE_POOL: AlarmWire[] = [
  { id: 'red', colorName: 'Червоний', colorHex: '#ef4444', label: 'Живлення сирени (+12V)' },
  { id: 'blue', colorName: 'Синій', colorHex: '#3b82f6', label: 'CAN-шина (шина даних)' },
  { id: 'yellow', colorName: 'Жовтий', colorHex: '#eab308', label: 'Іммобілайзер' },
  { id: 'green', colorName: 'Зелений', colorHex: '#22c55e', label: 'Датчик удару' },
  { id: 'purple', colorName: 'Фіолетовий', colorHex: '#a855f7', label: 'Реле стартера' },
  { id: 'white', colorName: 'Білий', colorHex: '#e2e8f0', label: 'Блок GSM-оповіщення' },
];

export function generateAlarmPuzzle(difficulty: number): AlarmPuzzle {
  const wireCount = difficulty >= 3.2 ? 6 : 5;
  const cutCount = difficulty >= 3.2 ? 4 : 3;

  const shuffled = [...WIRE_POOL].slice(0, wireCount).sort(() => Math.random() - 0.5);
  const targets = shuffled.slice(0, cutCount);
  const decoy = shuffled[cutCount];

  const orderNames = targets.map((w) => `«${w.colorName}»`).join(' → ');
  const clue = `Схема блоку: переріжте у точному порядку ${orderNames}. Не чіпайте «${decoy.colorName}» — це миттєва сирена!`;

  return {
    wires: shuffled,
    clue,
    requiredOrder: targets.map((w) => w.id),
  };
}

const HEX_POOL = [
  '4A',
  '9F',
  'C2',
  '0E',
  '7B',
  'D5',
  '3C',
  '81',
  'F0',
  '19',
  'A7',
  '6E',
  'B4',
  '2D',
  'E8',
];

export function generateEcuPuzzle(difficulty: number): EcuPuzzle {
  const grid = [...HEX_POOL].sort(() => Math.random() - 0.5).slice(0, 9);
  const targetCount = difficulty >= 3.2 ? 5 : 4;
  const targets = [...grid].sort(() => Math.random() - 0.5).slice(0, targetCount);

  return {
    grid,
    targets,
    shuffleOnHit: difficulty >= 3.2,
  };
}
