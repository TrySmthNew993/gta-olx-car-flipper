import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Cpu,
  Flame,
  KeyRound,
  Radio,
  Scissors,
  ShieldAlert,
  Terminal,
  Timer,
  X,
} from 'lucide-react';
import {
  generateAlarmPuzzle,
  generateEcuPuzzle,
  generateKeySequence,
  getHeistPlan,
  HEIST_STAGE_LABELS,
} from '../game/heistEngine';
import type { MarketListing } from '../game/types';

interface LockpickModalProps {
  listing: MarketListing;
  playerMoney: number;
  hasProCracker?: boolean;
  onComplete: (success: boolean) => void;
  onCancel: () => void;
}

const RF_PADS = [
  { id: 0, label: '315 MHz', sub: 'Ключ A' },
  { id: 1, label: '433 MHz', sub: 'Ключ B' },
  { id: 2, label: '868 MHz', sub: 'Ключ C' },
  { id: 3, label: '2.4 GHz', sub: 'Ключ D' },
];

export const LockpickModal: React.FC<LockpickModalProps> = ({
  listing,
  playerMoney,
  hasProCracker = false,
  onComplete,
  onCancel,
}) => {
  const plan = useMemo(
    () => getHeistPlan(listing.car, hasProCracker),
    [listing.car, hasProCracker]
  );

  const [stageIdx, setStageIdx] = useState(0);
  const [failed, setFailed] = useState(false);
  const [failReason, setFailReason] = useState('');
  const failedRef = useRef(false);
  const completedRef = useRef(false);

  // ================= GLOBAL CONTINUOUS TIMER =================
  const totalMs = plan.totalSeconds * 1000;
  const [timeLeftMs, setTimeLeftMs] = useState(totalMs);
  const timeLeftRef = useRef(totalMs);

  const currentStage = plan.stages[stageIdx];
  const isFinalStage = stageIdx >= plan.stages.length - 1;

  const triggerFail = useCallback(
    (reason: string) => {
      if (failedRef.current || completedRef.current) return;
      failedRef.current = true;
      setFailed(true);
      setFailReason(reason);
      window.setTimeout(() => {
        onComplete(false);
      }, 950);
    },
    [onComplete]
  );

  const advanceStage = useCallback(() => {
    if (failedRef.current || completedRef.current) return;
    if (isFinalStage) {
      completedRef.current = true;
      onComplete(true);
    } else {
      setStageIdx((prev) => prev + 1);
    }
  }, [isFinalStage, onComplete]);

  // Global timer ticks continuously across all stages and NEVER resets
  useEffect(() => {
    if (failed) return;
    const id = window.setInterval(() => {
      if (failedRef.current || completedRef.current) return;
      const next = Math.max(0, timeLeftRef.current - 100);
      timeLeftRef.current = next;
      setTimeLeftMs(next);
      if (next <= 0) {
        triggerFail('Час вийшов! Охорона та поліція прибули на місце!');
      }
    }, 100);
    return () => clearInterval(id);
  }, [failed, triggerFail]);

  const timePct = Math.max(0, Math.min(100, (timeLeftMs / totalMs) * 100));
  const secondsDisplay = (timeLeftMs / 1000).toFixed(1);

  // ================= MINI-GAME 1: KEY CLONE (RF SEQUENCE) =================
  const keyLength = plan.securityLevel >= 4 ? 6 : 5;
  const keySeq = useMemo(() => generateKeySequence(keyLength), [keyLength]);
  const [keyPhase, setKeyPhase] = useState<'showing' | 'input'>('showing');
  const [activePad, setActivePad] = useState<number | null>(null);
  const [keyInputIdx, setKeyInputIdx] = useState(0);

  useEffect(() => {
    if (currentStage !== 'key_clone' || failed) return;

    const stepMs = Math.max(480, Math.round(680 - plan.difficulty * 48));
    const timers: number[] = [];

    keySeq.forEach((padId, idx) => {
      timers.push(
        window.setTimeout(() => {
          setActivePad(padId);
        }, 380 + idx * stepMs)
      );
      timers.push(
        window.setTimeout(() => {
          setActivePad(null);
        }, 380 + idx * stepMs + Math.round(stepMs * 0.68))
      );
    });

    timers.push(
      window.setTimeout(() => {
        setActivePad(null);
        setKeyPhase('input');
      }, 460 + keySeq.length * stepMs)
    );

    return () => timers.forEach((t) => clearTimeout(t));
  }, [currentStage, failed, keySeq, plan.difficulty]);

  const handlePadTap = (padId: number) => {
    if (currentStage !== 'key_clone' || keyPhase !== 'input' || failed) return;
    setActivePad(padId);
    window.setTimeout(() => setActivePad(null), 140);

    if (keySeq[keyInputIdx] !== padId) {
      triggerFail('Невірна RF-частота! Іммобілайзер увімкнув тривогу.');
      return;
    }
    const nextIdx = keyInputIdx + 1;
    if (nextIdx >= keySeq.length) {
      advanceStage();
    } else {
      setKeyInputIdx(nextIdx);
    }
  };

  // ================= MINI-GAME 2: ALARM WIRES =================
  const alarmPuzzle = useMemo(() => generateAlarmPuzzle(plan.difficulty), [plan.difficulty]);
  const [cutWires, setCutWires] = useState<string[]>([]);

  const handleCutWire = (wireId: string) => {
    if (currentStage !== 'alarm_wires' || failed || cutWires.includes(wireId)) return;
    const expected = alarmPuzzle.requiredOrder[cutWires.length];
    if (wireId !== expected) {
      triggerFail('Перерізано не той дріт! Сирена реве на весь район!');
      return;
    }
    const nextCut = [...cutWires, wireId];
    setCutWires(nextCut);
    if (nextCut.length >= alarmPuzzle.requiredOrder.length) {
      advanceStage();
    }
  };

  // ================= MINI-GAME 3: ECU PIN HEX MATRIX =================
  const initialEcu = useMemo(() => generateEcuPuzzle(plan.difficulty), [plan.difficulty]);
  const [ecuGrid, setEcuGrid] = useState<string[]>(initialEcu.grid);
  const [ecuIdx, setEcuIdx] = useState(0);

  const handleEcuTap = (code: string) => {
    if (currentStage !== 'ecu_pin' || failed) return;
    const expected = initialEcu.targets[ecuIdx];
    if (code !== expected) {
      triggerFail('Помилка інʼєкції в ЕБУ! Блок заблоковано назавжди!');
      return;
    }
    const nextIdx = ecuIdx + 1;
    if (nextIdx >= initialEcu.targets.length) {
      advanceStage();
    } else {
      setEcuIdx(nextIdx);
      if (initialEcu.shuffleOnHit) {
        setEcuGrid((prev) => [...prev].sort(() => Math.random() - 0.5));
      }
    }
  };

  // ================= MINI-GAME 4: GPS JAMMER (4 CHANNELS) =================
  const gpsTargets = useMemo(() => [36, 74, 24, 61], []);
  const [gpsValues, setGpsValues] = useState<number[]>([10, 22, 85, 14]);
  const gpsTolerance = hasProCracker ? 7 : 5;

  const isGpsLocked = (idx: number) => Math.abs(gpsValues[idx] - gpsTargets[idx]) <= gpsTolerance;
  const allGpsLocked = gpsValues.every((_, idx) => isGpsLocked(idx));

  // ================= MINI-GAME 5: LOCKPICK TIMING =================
  const totalPins = plan.securityLevel >= 3 ? 5 : 4;
  const zoneWidth = Math.max(13, Math.round(24 - plan.difficulty * 2.6));
  const speed = 1.25 + plan.difficulty * 0.24;
  const pinZones = useMemo(() => [34, 58, 22, 66, 42], []);

  const [pinIndex, setPinIndex] = useState(0);
  const [cursor, setCursor] = useState(10);
  const dirRef = useRef(1);
  const cursorRef = useRef(10);

  const currentZoneStart = pinZones[pinIndex] ?? 36;
  const currentZoneEnd = currentZoneStart + zoneWidth;

  useEffect(() => {
    if (currentStage !== 'lockpick' || failed) return;
    cursorRef.current = 10;
    dirRef.current = 1;
    let rafId = 0;
    let lastTime = performance.now();
    const tick = (now: number) => {
      const dtScale = Math.min(2.5, Math.max(0.25, (now - lastTime) / 16.667));
      lastTime = now;
      let next = cursorRef.current + dirRef.current * speed * dtScale;
      if (next >= 96) {
        next = 96;
        dirRef.current = -1;
      } else if (next <= 4) {
        next = 4;
        dirRef.current = 1;
      }
      cursorRef.current = next;
      setCursor(next);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [currentStage, failed, speed, pinIndex]);

  const handleLockpickAttempt = useCallback(() => {
    if (currentStage !== 'lockpick' || failedRef.current) return;
    const pos = cursorRef.current;
    if (pos >= currentZoneStart && pos <= currentZoneEnd) {
      if (pinIndex >= totalPins - 1) {
        advanceStage();
      } else {
        setPinIndex((prev) => prev + 1);
      }
    } else {
      triggerFail('ХРУСЬ! Відмичка зламалась у серцевині замка!');
    }
  }, [currentStage, currentZoneStart, currentZoneEnd, pinIndex, totalPins, advanceStage, triggerFail]);

  // ================= MINI-GAME 6: IGNITION HOTWIRE SYNC =================
  const totalSparks = plan.securityLevel >= 4 ? 3 : 2;
  const ignBandWidth = hasProCracker ? 17 : 13;
  const ignBands = useMemo(() => [62, 46, 70], []);
  const ignSpeed = 1.0 + plan.difficulty * 0.24;

  const [sparkIdx, setSparkIdx] = useState(0);
  const [ignVoltage, setIgnVoltage] = useState(0);
  const [holdingIgn, setHoldingIgn] = useState(false);
  const ignVoltageRef = useRef(0);

  const ignBandStart = ignBands[sparkIdx] ?? 58;
  const ignBandEnd = ignBandStart + ignBandWidth;

  useEffect(() => {
    if (currentStage !== 'ignition_sync' || !holdingIgn || failed) return;
    let rafId = 0;
    let lastTime = performance.now();
    const tick = (now: number) => {
      const dtScale = Math.min(2.5, Math.max(0.25, (now - lastTime) / 16.667));
      lastTime = now;
      const next = ignVoltageRef.current + ignSpeed * dtScale;
      ignVoltageRef.current = next;
      setIgnVoltage(Math.min(100, next));
      if (next >= 100) {
        setHoldingIgn(false);
        triggerFail('Перевантаження! Проводка запалювання згоріла!');
        return;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [currentStage, holdingIgn, failed, ignSpeed, triggerFail]);

  const startIgnitionHold = useCallback(() => {
    if (currentStage !== 'ignition_sync' || failedRef.current || holdingIgn) return;
    ignVoltageRef.current = 0;
    setIgnVoltage(0);
    setHoldingIgn(true);
  }, [currentStage, holdingIgn]);

  const releaseIgnitionHold = useCallback(() => {
    if (currentStage !== 'ignition_sync' || !holdingIgn || failedRef.current) return;
    setHoldingIgn(false);
    const v = ignVoltageRef.current;
    if (v >= ignBandStart && v <= ignBandEnd) {
      ignVoltageRef.current = 0;
      setIgnVoltage(0);
      if (sparkIdx >= totalSparks - 1) {
        advanceStage();
      } else {
        setSparkIdx((prev) => prev + 1);
      }
    } else {
      triggerFail(`Іскра не в нормі (${Math.round(v)}%)! Стартер заблокувався.`);
    }
  }, [
    currentStage,
    holdingIgn,
    ignBandStart,
    ignBandEnd,
    sparkIdx,
    totalSparks,
    advanceStage,
    triggerFail,
  ]);

  // Keyboard support
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        if (currentStage === 'lockpick') {
          handleLockpickAttempt();
        } else if (currentStage === 'ignition_sync' && !e.repeat) {
          startIgnitionHold();
        }
      } else if (e.code === 'Escape') {
        onCancel();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' && currentStage === 'ignition_sync') {
        e.preventDefault();
        releaseIgnitionHold();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [
    currentStage,
    handleLockpickAttempt,
    startIgnitionHold,
    releaseIgnitionHold,
    onCancel,
  ]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/85 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="safe-bottom max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-rose-500/40 bg-slate-900 p-5 shadow-2xl shadow-rose-950/50 sm:rounded-2xl sm:p-6">
        {/* Header */}
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="rounded-xl bg-rose-500/20 p-2.5 text-rose-400">
              {currentStage === 'key_clone' ? (
                <Radio className="h-5 w-5" />
              ) : currentStage === 'alarm_wires' ? (
                <Scissors className="h-5 w-5" />
              ) : currentStage === 'ecu_pin' ? (
                <Terminal className="h-5 w-5" />
              ) : currentStage === 'gps_jammer' ? (
                <Cpu className="h-5 w-5" />
              ) : currentStage === 'ignition_sync' ? (
                <Flame className="h-5 w-5" />
              ) : (
                <KeyRound className="h-5 w-5" />
              )}
            </div>
            <div>
              <h3 className="text-base font-bold text-white sm:text-lg">
                {listing.car.brand} {listing.car.name}
              </h3>
              <p className="text-xs text-amber-300">
                Захист {plan.securityLevel}/4 • {plan.label}
                {hasProCracker ? ' (PRO)' : ''}
              </p>
              <p className="text-[11px] text-slate-400">
                Знято за наводку: <span className="font-mono font-bold text-rose-300">-${listing.askingPrice.toLocaleString()}</span> • Баланс:{' '}
                <span className="font-mono font-bold text-emerald-300">${playerMoney.toLocaleString()}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onCancel}
            className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* SINGLE CONTINUOUS GLOBAL TIMER BAR */}
        <div
          className={`mb-4 rounded-xl border px-3.5 py-2.5 ${
            timeLeftMs < 8000
              ? 'border-rose-500/60 bg-rose-950/50 animate-pulse'
              : timeLeftMs < 16000
              ? 'border-amber-500/50 bg-amber-950/35'
              : 'border-slate-700 bg-slate-950/80'
          }`}
        >
          <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
            <span className="flex items-center gap-1.5 text-slate-300">
              <Timer className="h-4 w-4 text-rose-400" />
              Загальний таймер на всі {plan.stages.length} етапи (не скидається!)
            </span>
            <span
              className={`font-mono text-sm font-black ${
                timeLeftMs < 8000
                  ? 'text-rose-400'
                  : timeLeftMs < 16000
                  ? 'text-amber-300'
                  : 'text-teal-300'
              }`}
            >
              {secondsDisplay}с
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className={`h-full transition-all duration-100 ${
                timeLeftMs < 8000
                  ? 'bg-rose-500'
                  : timeLeftMs < 16000
                  ? 'bg-amber-400'
                  : 'bg-teal-400'
              }`}
              style={{ width: `${timePct}%` }}
            />
          </div>
        </div>

        {/* Multi-Stage Roadmap */}
        <div className="mb-5 flex flex-wrap gap-1.5">
          {plan.stages.map((st, idx) => {
            const done = idx < stageIdx;
            const active = idx === stageIdx;
            return (
              <div
                key={`${st}-${idx}`}
                className={`flex items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-bold transition sm:text-[11px] ${
                  done
                    ? 'border-emerald-500/40 bg-emerald-950/60 text-emerald-300'
                    : active
                    ? 'border-rose-400 bg-rose-500/20 text-white'
                    : 'border-slate-800 bg-slate-950 text-slate-500'
                }`}
              >
                {done && <CheckCircle2 className="h-3 w-3 text-emerald-400" />}
                <span>
                  {idx + 1}. {HEIST_STAGE_LABELS[st]}
                </span>
              </div>
            );
          })}
        </div>

        {/* Failed Banner */}
        {failed && (
          <div className="mb-4 rounded-xl border border-rose-500/60 bg-rose-950/70 p-4 text-center text-sm font-bold text-rose-200">
            {failReason}
          </div>
        )}

        {/* STAGE 1: KEY CLONE */}
        {!failed && currentStage === 'key_clone' && (
          <div className="space-y-4">
            <p className="text-xs font-medium text-slate-300">
              {keyPhase === 'showing'
                ? `Запамʼятайте ${keySeq.length} RF-імпульсів смарт-ключа...`
                : `Повторіть код смарт-ключа (${keyInputIdx}/${keySeq.length})`}
            </p>

            <div className="grid grid-cols-2 gap-2.5">
              {RF_PADS.map((pad) => {
                const lit = activePad === pad.id;
                return (
                  <button
                    key={pad.id}
                    type="button"
                    disabled={keyPhase === 'showing'}
                    onPointerDown={(e) => {
                      if (keyPhase !== 'input') return;
                      e.preventDefault();
                      handlePadTap(pad.id);
                    }}
                    className={`flex min-h-[70px] select-none flex-col items-center justify-center rounded-xl border p-3 transition ${
                      lit
                        ? 'scale-[0.98] border-teal-300 bg-teal-400 text-slate-950 shadow-lg shadow-teal-400/30'
                        : keyPhase === 'showing'
                        ? 'border-slate-800 bg-slate-950 text-slate-500'
                        : 'border-slate-700 bg-slate-800 text-white hover:border-teal-500/50 active:scale-95'
                    }`}
                  >
                    <span className="font-mono text-sm font-extrabold">{pad.label}</span>
                    <span className="text-[11px] opacity-80">{pad.sub}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STAGE 2: ALARM WIRES */}
        {!failed && currentStage === 'alarm_wires' && (
          <div className="space-y-3">
            <div className="rounded-xl border border-amber-500/40 bg-amber-950/30 p-3 text-xs font-medium text-amber-200">
              {alarmPuzzle.clue}
            </div>

            <div className="space-y-2">
              {alarmPuzzle.wires.map((wire) => {
                const isCut = cutWires.includes(wire.id);
                return (
                  <button
                    key={wire.id}
                    type="button"
                    disabled={isCut}
                    onClick={() => handleCutWire(wire.id)}
                    className={`flex min-h-[44px] w-full items-center justify-between rounded-xl border px-3.5 py-2 text-left transition ${
                      isCut
                        ? 'border-slate-800 bg-slate-950/50 opacity-40'
                        : 'border-slate-700 bg-slate-800 hover:border-slate-500 active:scale-[0.99]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="h-3.5 w-10 rounded-full border border-white/20"
                        style={{ backgroundColor: isCut ? '#334155' : wire.colorHex }}
                      />
                      <div>
                        <span className="block text-xs font-bold text-white">{wire.colorName}</span>
                        <span className="block text-[11px] text-slate-400">{wire.label}</span>
                      </div>
                    </div>
                    <span className="flex items-center gap-1 text-xs font-bold text-rose-300">
                      <Scissors className="h-3.5 w-3.5" />
                      {isCut ? 'Перерізано' : 'Різати'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STAGE 3: ECU PIN HEX MATRIX */}
        {!failed && currentStage === 'ecu_pin' && (
          <div className="space-y-4">
            <div className="rounded-xl border border-sky-500/30 bg-slate-950/80 p-3">
              <p className="mb-2 text-xs text-slate-400">
                Введіть байти доступу в ЕБУ по черзі
                {initialEcu.shuffleOnHit ? ' (матриця перемішується!)' : ''}:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {initialEcu.targets.map((code, idx) => {
                  const done = idx < ecuIdx;
                  const current = idx === ecuIdx;
                  return (
                    <span
                      key={`${code}-${idx}`}
                      className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-extrabold ${
                        done
                          ? 'border-emerald-500/40 bg-emerald-950/60 text-emerald-300 line-through'
                          : current
                          ? 'border-sky-400 bg-sky-500/25 text-white ring-2 ring-sky-400/40'
                          : 'border-slate-800 bg-slate-900 text-slate-500'
                      }`}
                    >
                      {code}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {ecuGrid.map((code) => (
                <button
                  key={code}
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    handleEcuTap(code);
                  }}
                  className="min-h-[54px] select-none rounded-xl border border-slate-700 bg-slate-800 font-mono text-base font-black text-slate-100 transition hover:border-sky-400 hover:bg-slate-700 active:scale-95"
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STAGE 4: GPS JAMMER (4 CHANNELS) */}
        {!failed && currentStage === 'gps_jammer' && (
          <div className="space-y-3">
            <p className="text-xs text-slate-300">
              Заглушіть усі 4 супутникові канали у вузьку зелену зону:
            </p>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {gpsValues.map((val, idx) => {
                const target = gpsTargets[idx];
                const locked = isGpsLocked(idx);
                return (
                  <div
                    key={idx}
                    className={`rounded-xl border p-2.5 ${
                      locked
                        ? 'border-emerald-500/50 bg-emerald-950/30'
                        : 'border-slate-800 bg-slate-950/70'
                    }`}
                  >
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-200">Канал #{idx + 1}</span>
                      <span
                        className={`font-mono text-[11px] font-bold ${
                          locked ? 'text-emerald-400' : 'text-amber-300'
                        }`}
                      >
                        {locked ? 'ОК ✓' : `${1500 + val} MHz`}
                      </span>
                    </div>

                    <div className="relative mb-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="absolute inset-y-0 bg-emerald-500/45"
                        style={{
                          left: `${Math.max(0, target - gpsTolerance)}%`,
                          width: `${gpsTolerance * 2}%`,
                        }}
                      />
                      <div
                        className="absolute inset-y-0 w-2 -translate-x-1/2 rounded-full bg-white"
                        style={{ left: `${val}%` }}
                      />
                    </div>

                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={val}
                      onChange={(e) => {
                        const nextVal = Number(e.target.value);
                        setGpsValues((prev) => prev.map((v, i) => (i === idx ? nextVal : v)));
                      }}
                      className="w-full accent-teal-400"
                    />
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              disabled={!allGpsLocked}
              onClick={advanceStage}
              className="min-h-[46px] w-full rounded-xl bg-emerald-500 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {allGpsLocked ? 'Заглушити супутник і йти далі' : 'Вирівняйте всі 4 канали'}
            </button>
          </div>
        )}

        {/* STAGE 5: LOCKPICK TIMING */}
        {!failed && currentStage === 'lockpick' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span>Пін {pinIndex + 1} з {totalPins} • Ловіть курсор у зеленій зоні</span>
            </div>

            <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${totalPins}, 1fr)` }}>
              {Array.from({ length: totalPins }).map((_, idx) => (
                <div
                  key={idx}
                  className={`h-2 rounded-full transition-all ${
                    idx < pinIndex
                      ? 'bg-emerald-400'
                      : idx === pinIndex
                      ? 'bg-amber-400 animate-pulse'
                      : 'bg-slate-800'
                  }`}
                />
              ))}
            </div>

            <div
              role="button"
              tabIndex={0}
              onPointerDown={(e) => {
                e.preventDefault();
                handleLockpickAttempt();
              }}
              className="relative h-14 w-full cursor-pointer select-none overflow-hidden rounded-xl border border-slate-700 bg-slate-950"
            >
              <div
                className="absolute inset-y-0 border-x-2 border-emerald-400 bg-emerald-500/30"
                style={{
                  left: `${currentZoneStart}%`,
                  width: `${zoneWidth}%`,
                }}
              />
              <div
                className="absolute inset-y-1 w-2.5 -translate-x-1/2 rounded-full bg-white shadow-lg"
                style={{ left: `${cursor}%` }}
              />
            </div>

            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                handleLockpickAttempt();
              }}
              className="min-h-[48px] w-full select-none rounded-xl bg-rose-500 py-3 text-sm font-bold text-white shadow-lg shadow-rose-500/20 transition hover:bg-rose-400 active:scale-95"
            >
              Зламати пін (Пробіл / Тап)
            </button>
          </div>
        )}

        {/* STAGE 6: IGNITION HOTWIRE SYNC */}
        {!failed && currentStage === 'ignition_sync' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span>Затисніть кнопку та відпустіть у зеленій зоні напруги</span>
              <span className="font-mono font-bold text-amber-300">
                Іскра {sparkIdx + 1}/{totalSparks}
              </span>
            </div>

            <div className="relative h-12 w-full overflow-hidden rounded-xl border border-slate-700 bg-slate-950">
              <div
                className="absolute inset-y-0 border-x-2 border-emerald-400 bg-emerald-500/30"
                style={{
                  left: `${ignBandStart}%`,
                  width: `${ignBandWidth}%`,
                }}
              />
              <div
                className={`h-full transition-none ${
                  ignVoltage >= ignBandStart && ignVoltage <= ignBandEnd
                    ? 'bg-emerald-400/75'
                    : ignVoltage > ignBandEnd
                    ? 'bg-rose-500/75'
                    : 'bg-amber-400/75'
                }`}
                style={{ width: `${ignVoltage}%` }}
              />
              <span className="absolute inset-0 flex items-center justify-center font-mono text-xs font-extrabold text-white drop-shadow">
                {Math.round(ignVoltage)}% напруги
              </span>
            </div>

            <button
              type="button"
              onPointerDown={(e) => {
                e.preventDefault();
                startIgnitionHold();
              }}
              onPointerUp={(e) => {
                e.preventDefault();
                releaseIgnitionHold();
              }}
              onPointerCancel={() => releaseIgnitionHold()}
              className={`min-h-[54px] w-full select-none rounded-xl py-3 text-sm font-extrabold transition ${
                holdingIgn
                  ? 'scale-[0.98] bg-amber-400 text-slate-950 shadow-lg shadow-amber-400/30'
                  : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
              }`}
            >
              {holdingIgn ? 'Тримайте... і ВІДПУСТІТЬ у зеленій зоні!' : 'Затиснути дроти (або Пробіл)'}
            </button>
          </div>
        )}

        {/* Footer risk info */}
        <div className="mt-4 flex items-center justify-between gap-2 rounded-lg bg-slate-950/70 p-2.5 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 shrink-0 text-amber-400" />
            <span>
              Гроші за наводку вже знято. Успіх: +{plan.heatOnSuccess}% • Провал: +{plan.heatOnFail}% розшуку.
            </span>
          </div>
          {!failed && (
            <button
              type="button"
              onClick={onCancel}
              className="shrink-0 font-semibold text-slate-300 hover:text-white"
            >
              Відійти
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
