import { BatteryLow, Play } from 'lucide-react';
import { Button } from './ui/Button';
import { GAME_CONFIG } from '../config/gameConfig';
import { useGameStore } from '../store/gameStore';

export function StartScreen() {
  const startGame = useGameStore((s) => s.startGame);
  const hasPlayed = useGameStore((s) => s.hasPlayed);
  const bestBattery = useGameStore((s) => s.bestBattery);

  return (
    <section className="flex flex-1 flex-col justify-between p-6">
      <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-[12px] border border-border bg-surface text-accent">
          <BatteryLow className="h-8 w-8" strokeWidth={2} />
        </div>

        <div className="space-y-2">
          <h1 className="font-mono text-3xl font-bold tracking-tight text-text">
            1% Battery
          </h1>
          <p className="max-w-[260px] text-sm text-muted">
            Get through{' '}
            <span className="font-mono text-text">
              {GAME_CONFIG.TOTAL_TURNS} turns
            </span>{' '}
            home before your phone hits{' '}
            <span className="font-mono text-danger">0.00%</span>.
          </p>
          {bestBattery !== null && (
            <p className="font-mono text-xs text-accent">
              Best: {bestBattery.toFixed(2)}% left
            </p>
          )}
        </div>

        {!hasPlayed && (
          <div className="w-full space-y-2 rounded-[12px] border border-border bg-surface p-4 text-left text-xs text-muted">
            <p>1. Check Map to memorize the 5-turn route (costs extra power).</p>
            <p>2. Walk each junction from memory and dim brightness to save.</p>
            <p>3. Ignore junk alerts; use voice notes or a cab only if needed.</p>
          </div>
        )}
      </div>

      <Button variant="primary" onClick={startGame} className="w-full py-4 text-base">
        <Play className="h-4 w-4" strokeWidth={2} />
        <span>Unlock Phone</span>
      </Button>
    </section>
  );
}
