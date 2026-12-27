import { useState } from 'react';
import {
  BatteryWarning,
  Check,
  Home,
  RotateCcw,
  Share2,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { GAME_CONFIG } from '../../config/gameConfig';
import { DrainSource, useGameStore } from '../../store/gameStore';

function getBiggestDrain(drainBySource: Record<DrainSource, number>): {
  source: DrainSource;
  amount: number;
} {
  let topSource: DrainSource = 'Idle';
  let topAmount = -1;
  for (const [source, amount] of Object.entries(drainBySource) as [
    DrainSource,
    number,
  ][]) {
    if (amount > topAmount) {
      topAmount = amount;
      topSource = source;
    }
  }
  return { source: topSource, amount: Math.max(0, topAmount) };
}

export function ResultScreen() {
  const outcome = useGameStore((s) => s.outcome);
  const battery = useGameStore((s) => s.battery);
  const currentTurnIndex = useGameStore((s) => s.currentTurnIndex);
  const elapsedSeconds = useGameStore((s) => s.elapsedSeconds);
  const wrongTurns = useGameStore((s) => s.wrongTurns);
  const drainBySource = useGameStore((s) => s.drainBySource);
  const bestBattery = useGameStore((s) => s.bestBattery);
  const startGame = useGameStore((s) => s.startGame);

  const [copied, setCopied] = useState(false);

  const won = outcome === 'won';
  const turnsFromHome = Math.max(
    1,
    GAME_CONFIG.TOTAL_TURNS - currentTurnIndex
  );
  const headline = won
    ? `Got home with ${battery.toFixed(2)}% left`
    : `Died ${turnsFromHome} ${turnsFromHome === 1 ? 'turn' : 'turns'} from home`;

  const biggestDrain = getBiggestDrain(drainBySource);

  async function handleShare() {
    const summary = won
      ? `1% Battery: Got home with ${battery.toFixed(2)}% left in ${elapsedSeconds.toFixed(1)}s (${wrongTurns} wrong turns).`
      : `1% Battery: Died ${turnsFromHome} ${turnsFromHome === 1 ? 'turn' : 'turns'} from home after ${elapsedSeconds.toFixed(1)}s.`;

    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be unavailable in non-HTTPS contexts
      setCopied(false);
    }
  }

  return (
    <section className="flex flex-1 flex-col justify-between p-6">
      <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
        <div
          className={`flex h-16 w-16 items-center justify-center rounded-[12px] border border-border bg-surface ${
            won ? 'text-accent' : 'text-danger'
          }`}
        >
          {won ? (
            <Home className="h-8 w-8" strokeWidth={2} />
          ) : (
            <BatteryWarning className="h-8 w-8" strokeWidth={2} />
          )}
        </div>

        <div className="space-y-2">
          <h1 className="text-xl font-bold text-text">{headline}</h1>
          {bestBattery !== null && (
            <p className="font-mono text-xs text-muted">
              Best: {bestBattery.toFixed(2)}% left
            </p>
          )}
        </div>

        <div className="flex w-full flex-col gap-3 rounded-[12px] border border-border bg-surface p-4 text-left">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted">Time taken</span>
            <span className="font-mono text-sm font-semibold text-text">
              {elapsedSeconds.toFixed(1)}s
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted">Wrong turns</span>
            <span className="font-mono text-sm font-semibold text-text">
              {wrongTurns}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted">Biggest drain</span>
            <span className="font-mono text-sm font-semibold text-danger">
              {biggestDrain.source} (-{biggestDrain.amount.toFixed(2)}%)
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Button variant="primary" onClick={startGame} className="w-full">
          <RotateCcw className="h-4 w-4" strokeWidth={2} />
          <span>Retry</span>
        </Button>
        <Button variant="surface" onClick={handleShare} className="w-full">
          {copied ? (
            <Check className="h-4 w-4 text-accent" strokeWidth={2} />
          ) : (
            <Share2 className="h-4 w-4" strokeWidth={2} />
          )}
          <span>{copied ? 'Copied' : 'Share'}</span>
        </Button>
      </div>
    </section>
  );
}
