import { ArrowLeft, ArrowRight, ArrowUp, Check, Home } from 'lucide-react';
import { GAME_CONFIG, TurnDirection } from '../../config/gameConfig';
import { useGameStore } from '../../store/gameStore';

function TurnIcon({ dir }: { dir: TurnDirection }) {
  if (dir === 'Left') return <ArrowLeft className="h-4 w-4" strokeWidth={2} />;
  if (dir === 'Right') return <ArrowRight className="h-4 w-4" strokeWidth={2} />;
  return <ArrowUp className="h-4 w-4" strokeWidth={2} />;
}

export function MapView() {
  const route = useGameStore((s) => s.route);
  const currentTurnIndex = useGameStore((s) => s.currentTurnIndex);

  return (
    <section className="flex flex-1 flex-col justify-between gap-4 overflow-y-auto p-4">
      <div className="space-y-1">
        <h2 className="text-lg font-semibold text-text">Route Home</h2>
        <p className="text-xs text-danger">
          GPS active: +{GAME_CONFIG.MAP_EXTRA_DRAIN_PER_SECOND.toFixed(2)}%/s
          extra drain
        </p>
      </div>

      <ol className="flex flex-col gap-2">
        {route.map((dir, index) => {
          const isDone = index < currentTurnIndex;
          const isCurrent = index === currentTurnIndex;
          return (
            <li
              key={index}
              className={`flex min-h-[44px] items-center justify-between rounded-[12px] border px-4 py-2 transition-colors duration-200 ease-out ${
                isCurrent
                  ? 'border-accent bg-surface text-text'
                  : 'border-border bg-surface text-muted'
              }`}
            >
              <span className="font-mono text-xs">
                Turn {index + 1}
              </span>
              <div className="flex items-center gap-2 text-sm font-semibold">
                {isDone ? (
                  <>
                    <Check className="h-4 w-4 text-accent" strokeWidth={2} />
                    <span className="text-muted line-through">{dir}</span>
                  </>
                ) : (
                  <>
                    <TurnIcon dir={dir} />
                    <span className={isCurrent ? 'text-accent' : 'text-text'}>
                      {dir}
                    </span>
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      <div className="flex items-center justify-between rounded-[12px] border border-border bg-surface px-4 py-3 text-xs text-muted">
        <span>Memorize and switch back to Walk</span>
        <Home className="h-4 w-4 text-muted" strokeWidth={2} />
      </div>
    </section>
  );
}
