import { Signal, Wifi } from 'lucide-react';
import { GAME_CONFIG } from '../../config/gameConfig';
import { BatteryIndicator } from '../../features/battery/BatteryIndicator';
import { useGameStore } from '../../store/gameStore';

function formatClock(elapsedSeconds: number): string {
  const totalMinutes =
    GAME_CONFIG.START_TIME_MINUTES + Math.floor(elapsedSeconds / 60);
  const hours = Math.floor(totalMinutes / 60) % 24;
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

export function StatusBar() {
  const elapsedSeconds = useGameStore((s) => s.elapsedSeconds);

  return (
    <header className="flex h-12 shrink-0 items-center justify-between border-b border-border bg-bg px-4">
      <span className="font-mono text-xs font-medium text-text">
        {formatClock(elapsedSeconds)}
      </span>
      <div className="flex items-center gap-3 text-muted">
        <Signal className="h-3.5 w-3.5" strokeWidth={2} />
        <Wifi className="h-3.5 w-3.5" strokeWidth={2} />
        <BatteryIndicator />
      </div>
    </header>
  );
}
