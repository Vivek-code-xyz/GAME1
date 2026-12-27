import { useEffect } from 'react';
import { Battery, BatteryLow, BatteryWarning } from 'lucide-react';
import { GAME_CONFIG } from '../../config/gameConfig';
import { useGameStore } from '../../store/gameStore';

export function BatteryIndicator() {
  const battery = useGameStore((s) => s.battery);
  const lastCostFlash = useGameStore((s) => s.lastCostFlash);
  const clearCostFlash = useGameStore((s) => s.clearCostFlash);

  useEffect(() => {
    if (!lastCostFlash) return;
    const id = lastCostFlash.id;
    const timer = window.setTimeout(() => {
      clearCostFlash(id);
    }, GAME_CONFIG.COST_FLASH_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [lastCostFlash, clearCostFlash]);

  const isDanger = battery <= GAME_CONFIG.DANGER_BATTERY_THRESHOLD;
  const shouldPulse =
    battery > 0 && battery < GAME_CONFIG.LOW_BATTERY_PULSE_THRESHOLD;
  const displayValue = `${battery.toFixed(2)}%`;

  const Icon =
    battery <= 0 ? Battery : isDanger ? BatteryWarning : BatteryLow;

  return (
    <div className="flex items-center gap-2">
      {lastCostFlash && (
        <span
          className="font-mono text-[11px] font-semibold text-danger"
          aria-live="polite"
        >
          -{lastCostFlash.amount.toFixed(2)}%
        </span>
      )}
      <div
        className={`flex items-center gap-1 font-mono text-xs font-medium transition-colors duration-200 ease-out ${
          isDanger ? 'text-danger' : 'text-text'
        } ${shouldPulse ? 'animate-pulse motion-reduce:animate-none' : ''}`}
        aria-label={`Battery ${displayValue}`}
      >
        <Icon className="h-4 w-4 shrink-0" strokeWidth={2} />
        <span>{displayValue}</span>
      </div>
    </div>
  );
}
