import { calculateMarketValue } from './carGenerator';
import type { AlarmPuzzle, AlarmWire, CarInstance, HeistPlan, HeistStageType } from './types';

export const HEIST_STAGE_LABELS: Record<HeistStageType, string> = {
  key_clone: 'Копія ключа',
  alarm_wires: 'Сигналізація',
  gps_jammer: 'GPS-глушник',
  lockpick: 'Замок',
};

/**
 * Scales heist complexity, number of security mini-games, speed/difficulty,
 * and police heat directly by the car's clean market value.
 */
export function getHeistPlan(car: CarInstance, hasProCracker = false): HeistPlan {
  const cleanValue = calculateMarketValue({ ...car, vinClean: true });
  const ease = hasProCracker ? 0.45 : 0;

  if (cleanValue < 12000) {
    return {
      securityLevel: 1,
      label: 'Базовий замок',
      stages: ['lockpick'],
      difficulty: Math.max(0.85, 1.0 - ease * 0.3),
      heatOnSuccess: 8,
      heatOnFail: 12,
    };
  }

  if (cleanValue < 35000) {
    return {
      securityLevel: 2,
      label: 'Смарт-ключ + Замок',
      stages: ['key_clone', 'lockpick'],
      difficulty: Math.max(1.2, 1.8 - ease),
      heatOnSuccess: 11,
      heatOnFail: 16,
    };
  }

  if (cleanValue < 85000) {
    return {
      securityLevel: 3,
      label: 'Сигналізація + Ретранслятор',
      stages: ['key_clone', 'alarm_wires', 'lockpick'],
      difficulty: Math.max(1.7, 2.6 - ease),
      heatOnSuccess: 14,
      heatOnFail: 20,
    };
  }

  return {
    securityLevel: 4,
    label: 'Супутниковий захист VIP',
    stages: ['key_clone', 'alarm_wires', 'gps_jammer', 'lockpick'],
    difficulty: Math.max(2.3, 3.4 - ease),
    heatOnSuccess: 18,
    heatOnFail: 24,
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
];

export function generateAlarmPuzzle(difficulty: number): AlarmPuzzle {
  const wireCount = difficulty >= 2.8 ? 5 : 4;
  const cutCount = difficulty >= 2.8 ? 3 : 2;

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
