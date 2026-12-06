import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Cpu,
  KeyRound,
  Radio,
  Scissors,
  ShieldAlert,
  Timer,
  X,
} from 'lucide-react';
import {
  generateAlarmPuzzle,
  generateKeySequence,
  getHeistPlan,
  HEIST_STAGE_LABELS,
} from '../game/heistEngine';
import type { MarketListing } from '../game/types';

interface LockpickModalProps {
  listing: MarketListing;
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

  const currentStage = plan.stages[stageIdx];
  const isFinalStage = stageIdx >= plan.stages.length - 1;

  const triggerFail = (reason: string) => {
    if (failed) return;
    setFailed(true);
    setFailReason(reason);
    setTimeout(() => {
      onComplete(false);
    }, 950);
  };

  const advanceStage = () => {
    if (failed) return;
    if (isFinalStage) {
      onComplete(true);
    } else {
      setStageIdx((prev) => prev + 1);
    }
  };

  // ================= STAGE 1: KEY CLONE (RF SEQUENCE) =================
  const keyLength = plan.securityLevel >= 4 ? 5 : 4;
  const keySeq = useMemo(() => generateKeySequence(keyLength), [keyLength]);
  const [keyPhase, setKeyPhase] = useState<'showing' | 'input'>('showing');
  const [activePad, setActivePad] = useState<number | null>(null);
  const [keyInputIdx, setKeyInputIdx] = useState(0);
  const [keyTimeLeft, setKeyTimeLeft] = useState(hasProCracker ? 18 : 13);

  useEffect(() => {
    if (currentStage !== 'key_clone' || failed) return;

    const stepMs = Math.max(360, Math.round(580 - plan.difficulty * 55));
    const timers: number[] = [];

    keySeq.forEach((padId, idx) => {
      timers.push(
        window.setTimeout(() => {
          setActivePad(padId);
        }, 350 + idx * stepMs)
      );
      timers.push(
        window.setTimeout(() => {
          setActivePad(null);
        }, 350 + idx * stepMs + Math.round(stepMs * 0.65))
      );
    });

    timers.push(
      window.setTimeout(() => {
        setActivePad(null);
        setKeyPhase('input');
      }, 450 + keySeq.length * stepMs)
    );

    return () => timers.forEach((t) => clearTimeout(t));
  }, [currentStage, failed, keySeq, plan.difficulty, hasProCracker]);

  useEffect(() => {
    if (currentStage !== 'key_clone' || keyPhase !== 'input' || failed) return;
    const id = window.setInterval(() => {
      setKeyTimeLeft((t) => {
        if (t <= 1) {
          triggerFail('Час на копіювання смарт-ключа вийшов! Авто заблокувалося.');
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  });

  const handlePadTap = (padId: number) => {
    if (currentStage !== 'key_clone' || keyPhase !== 'input' || failed) return;
    setActivePad(padId);
    window.setTimeout(() => setActivePad(null), 160);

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

  // ================= STAGE 2: ALARM WIRES =================
  const alarmPuzzle = useMemo(() => generateAlarmPuzzle(plan.difficulty), [plan.difficulty]);
  const [cutWires, setCutWires] = useState<string[]>([]);
  const [wireTimeLeft, setWireTimeLeft] = useState(hasProCracker ? 20 : 15);

  useEffect(() => {
    if (currentStage !== 'alarm_wires' || failed) return;
    const id = window.setInterval(() => {
      setWireTimeLeft((t) => {
        if (t <= 1) {
          triggerFail('Сигналізація встигла передати тривогу на пульт охорони!');
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  });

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

  // ================= STAGE 3: GPS JAMMER =================
  const gpsTargets = useMemo(() => [42, 68, 28], []);
  const [gpsValues, setGpsValues] = useState<number[]>([15, 25, 82]);
  const [gpsTimeLeft, setGpsTimeLeft] = useState(hasProCracker ? 22 : 16);
  const gpsTolerance = hasProCracker ? 10 : 7;

  useEffect(() => {
    if (currentStage !== 'gps_jammer' || failed) return;
    const id = window.setInterval(() => {
      setGpsTimeLeft((t) => {
        if (t <= 1) {
          triggerFail('Супутник зафіксував координати авто! Поліція вже виїхала.');
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  });

  const isGpsLocked = (idx: number) => Math.abs(gpsValues[idx] - gpsTargets[idx]) <= gpsTolerance;
  const allGpsLocked = gpsValues.every((_, idx) => isGpsLocked(idx));

  // ================= STAGE 4: LOCKPICK TIMING =================
  const totalPins = plan.securityLevel >= 3 ? 4 : 3;
  const zoneWidth = Math.max(14, Math.round(28 - plan.difficulty * 3.5));
  const speed = 1.15 + plan.difficulty * 0.28;
  const pinZones = useMemo(() => [36, 54, 24, 48], []);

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
    const tick = () => {
      let next = cursorRef.current + dirRef.current * speed;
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

  const handleLockpickAttempt = () => {
    if (currentStage !== 'lockpick' || failed) return;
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
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && currentStage === 'lockpick') {
        e.preventDefault();
        handleLockpickAttempt();
      } else if (e.code === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/85 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="safe-bottom max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-rose-500/40 bg-slate-900 p-5 shadow-2xl shadow-rose-950/50 sm:rounded-2xl sm:p-6">
        {/* Header */}
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="rounded-xl bg-rose-500/20 p-2.5 text-rose-400">
              {currentStage === 'key_clone' ? (
                <Radio className="h-5 w-5" />
              ) : currentStage === 'alarm_wires' ? (
                <Scissors className="h-5 w-5" />
              ) : currentStage === 'gps_jammer' ? (
                <Cpu className="h-5 w-5" />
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
            </div>
          </div>
          <button
            onClick={onCancel}
            className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Multi-Stage Roadmap */}
        <div className="mb-5 flex flex-wrap gap-1.5">
          {plan.stages.map((st, idx) => {
            const done = idx < stageIdx;
            const active = idx === stageIdx;
            return (
              <div
                key={st}
                className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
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
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span>
                {keyPhase === 'showing'
                  ? 'Запамʼятайте послідовність сигналу ключа...'
                  : `Повторіть код ключа (${keyInputIdx}/${keySeq.length})`}
              </span>
              <span className="flex items-center gap-1 font-mono font-bold text-amber-300">
                <Timer className="h-3.5 w-3.5" /> {keyTimeLeft}с
              </span>
            </div>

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
                    className={`flex min-h-[72px] select-none flex-col items-center justify-center rounded-xl border p-3 transition ${
                      lit
                        ? 'border-teal-300 bg-teal-400 text-slate-950 shadow-lg shadow-teal-400/30 scale-[0.98]'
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
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span>Відключіть блок сигналізації</span>
              <span className="flex items-center gap-1 font-mono font-bold text-amber-300">
                <Timer className="h-3.5 w-3.5" /> {wireTimeLeft}с
              </span>
            </div>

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
                    className={`flex min-h-[46px] w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition ${
                      isCut
                        ? 'border-slate-800 bg-slate-950/50 opacity-40'
                        : 'border-slate-700 bg-slate-800 hover:border-slate-500 active:scale-[0.99]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="h-3.5 w-10 rounded-full border border-white/20"
                        style={{
                          backgroundColor: isCut ? '#334155' : wire.colorHex,
                        }}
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

        {/* STAGE 3: GPS JAMMER */}
        {!failed && currentStage === 'gps_jammer' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span>Налаштуйте 3 канали глушника у зелену зону</span>
              <span className="flex items-center gap-1 font-mono font-bold text-amber-300">
                <Timer className="h-3.5 w-3.5" /> {gpsTimeLeft}с
              </span>
            </div>

            <div className="space-y-3">
              {gpsValues.map((val, idx) => {
                const target = gpsTargets[idx];
                const locked = isGpsLocked(idx);
                return (
                  <div
                    key={idx}
                    className={`rounded-xl border p-3 ${
                      locked
                        ? 'border-emerald-500/50 bg-emerald-950/30'
                        : 'border-slate-800 bg-slate-950/70'
                    }`}
                  >
                    <div className="mb-2 flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-200">Канал #{idx + 1}</span>
                      <span
                        className={`font-mono font-bold ${
                          locked ? 'text-emerald-400' : 'text-amber-300'
                        }`}
                      >
                        {locked ? 'ЗАГЛУШЕНО ✓' : `${1500 + val} MHz`}
                      </span>
                    </div>

                    <div className="relative mb-2 h-3 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="absolute inset-y-0 bg-emerald-500/40"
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
              {allGpsLocked ? 'Заглушити супутник і йти далі' : 'Вирівняйте всі 3 канали'}
            </button>
          </div>
        )}

        {/* STAGE 4: LOCKPICK */}
        {!failed && currentStage === 'lockpick' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span>Пін {pinIndex + 1} з {totalPins} • Торкніться у зеленій зоні</span>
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

        {/* Footer risk info */}
        <div className="mt-4 flex items-center justify-between gap-2 rounded-lg bg-slate-950/70 p-2.5 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 shrink-0 text-amber-400" />
            <span>
              Успіх: +{plan.heatOnSuccess}% розшуку • Провал: +{plan.heatOnFail}% розшуку.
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
