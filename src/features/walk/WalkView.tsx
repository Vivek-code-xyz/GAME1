import { useEffect } from 'react';
import { ArrowLeft, ArrowRight, ArrowUp, Footprints } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { GAME_CONFIG, TurnDirection } from '../../config/gameConfig';
import { useGameStore } from '../../store/gameStore';

export function WalkView() {
  const currentTurnIndex = useGameStore((s) => s.currentTurnIndex);
  const legStatus = useGameStore((s) => s.legStatus);
  const legElapsed = useGameStore((s) => s.legElapsed);
  const lastWalkFeedback = useGameStore((s) => s.lastWalkFeedback);
  const revealedTurns = useGameStore((s) => s.revealedTurns);
  const chooseTurn = useGameStore((s) => s.chooseTurn);

  const isChoosing = legStatus === 'choosing';
  const remainingLegSeconds = Math.max(
    0,
    GAME_CONFIG.LEG_DURATION_SECONDS - legElapsed
  );
  const legProgressPct = Math.min(
    100,
    (legElapsed / GAME_CONFIG.LEG_DURATION_SECONDS) * 100
  );
  const revealedHint = revealedTurns[currentTurnIndex];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!isChoosing) return;
      if (e.target instanceof HTMLInputElement) return;
      const keyMap: Record<string, TurnDirection> = {
        ArrowLeft: 'Left',
        '1': 'Left',
        ArrowUp: 'Straight',
        '2': 'Straight',
        ArrowRight: 'Right',
        '3': 'Right',
      };
      const dir = keyMap[e.key];
      if (dir) {
        e.preventDefault();
        chooseTurn(dir);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isChoosing, chooseTurn]);

  return (
    <section className="flex flex-1 flex-col justify-between gap-4 p-4">
      <div className="flex items-baseline justify-between">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-text">
            Junction {currentTurnIndex + 1} of {GAME_CONFIG.TOTAL_TURNS}
          </h2>
          <p className="text-xs text-muted">
            {isChoosing
              ? 'Choose the next turn from memory'
              : `${GAME_CONFIG.LEG_DURATION_SECONDS}s leg in progress`}
          </p>
        </div>
        <span className="font-mono text-xs text-muted">
          {GAME_CONFIG.TOTAL_TURNS - currentTurnIndex} left
        </span>
      </div>

      <div className="flex flex-col gap-3 rounded-[12px] border border-border bg-surface p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-medium text-text">
            <Footprints
              className={`h-4 w-4 ${
                legStatus === 'wrong_walking' ? 'text-danger' : 'text-accent'
              }`}
              strokeWidth={2}
            />
            <span>
              {isChoosing
                ? 'At junction'
                : legStatus === 'wrong_walking'
                  ? 'Wrong turn — repeating'
                  : 'Walking leg'}
            </span>
          </div>
          <span className="font-mono text-lg font-bold text-text">
            {isChoosing ? '0.0s' : `${remainingLegSeconds.toFixed(1)}s`}
          </span>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-[12px] bg-bg">
          <div
            className={`h-full transition-all duration-100 ease-out ${
              legStatus === 'wrong_walking' ? 'bg-danger' : 'bg-accent'
            }`}
            style={{ width: `${isChoosing ? 0 : legProgressPct}%` }}
          />
        </div>

        {revealedHint && (
          <p className="font-mono text-xs text-accent">
            Voice note hint: Turn {currentTurnIndex + 1} is {revealedHint}
          </p>
        )}

        {!revealedHint && lastWalkFeedback && (
          <p
            className={`text-xs ${
              legStatus === 'wrong_walking' ? 'text-danger' : 'text-muted'
            }`}
          >
            {lastWalkFeedback}
          </p>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Button
          variant="surface"
          disabled={!isChoosing}
          onClick={() => chooseTurn('Left')}
          className="flex-col py-3"
          aria-label="Turn Left (key 1 or Left Arrow)"
        >
          <ArrowLeft className="h-5 w-5" strokeWidth={2} />
          <span className="text-xs">Left</span>
        </Button>
        <Button
          variant="surface"
          disabled={!isChoosing}
          onClick={() => chooseTurn('Straight')}
          className="flex-col py-3"
          aria-label="Go Straight (key 2 or Up Arrow)"
        >
          <ArrowUp className="h-5 w-5" strokeWidth={2} />
          <span className="text-xs">Straight</span>
        </Button>
        <Button
          variant="surface"
          disabled={!isChoosing}
          onClick={() => chooseTurn('Right')}
          className="flex-col py-3"
          aria-label="Turn Right (key 3 or Right Arrow)"
        >
          <ArrowRight className="h-5 w-5" strokeWidth={2} />
          <span className="text-xs">Right</span>
        </Button>
      </div>
    </section>
  );
}
