import { useEffect } from 'react';
import { Bell, Car, Volume2, X } from 'lucide-react';
import { GAME_CONFIG } from '../../config/gameConfig';
import { useGameStore } from '../../store/gameStore';

export function InterruptionBanner() {
  const activeInterruption = useGameStore((s) => s.activeInterruption);
  const openUselessInterruption = useGameStore(
    (s) => s.openUselessInterruption
  );
  const playVoiceNote = useGameStore((s) => s.playVoiceNote);
  const dismissInterruption = useGameStore((s) => s.dismissInterruption);
  const answerCabQuestion = useGameStore((s) => s.answerCabQuestion);

  useEffect(() => {
    if (!activeInterruption) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activeInterruption.kind !== 'cab') {
        dismissInterruption();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeInterruption, dismissInterruption]);

  if (!activeInterruption) return null;

  return (
    <div
      role="region"
      aria-label="Phone notification"
      className="animate-slide-down shrink-0 border-b border-border bg-surface px-4 py-3"
    >
      {activeInterruption.kind === 'useless' && (
        <div className="flex flex-col gap-2">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Bell className="h-4 w-4 shrink-0 text-accent" strokeWidth={2} />
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-text">
                  {activeInterruption.sender}
                </p>
                <p className="truncate text-xs text-muted">
                  {activeInterruption.opened
                    ? activeInterruption.detail
                    : activeInterruption.title}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={dismissInterruption}
              aria-label="Dismiss notification"
              className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[12px] text-muted transition-colors duration-200 ease-out hover:bg-bg hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer"
            >
              <X className="h-4 w-4" strokeWidth={2} />
            </button>
          </div>
          {!activeInterruption.opened && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={openUselessInterruption}
                className="min-h-[44px] flex-1 rounded-[12px] border border-border bg-bg px-3 py-2 text-xs font-semibold text-text transition-colors duration-200 ease-out hover:border-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer"
              >
                Open (-{GAME_CONFIG.USELESS_NOTIFICATION_COST.toFixed(2)}%)
              </button>
              <button
                type="button"
                onClick={dismissInterruption}
                className="min-h-[44px] rounded-[12px] border border-border bg-bg px-3 py-2 text-xs font-medium text-muted transition-colors duration-200 ease-out hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer"
              >
                Ignore
              </button>
            </div>
          )}
        </div>
      )}

      {activeInterruption.kind === 'voice' && (
        <div className="flex flex-col gap-2">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Volume2 className="h-4 w-4 shrink-0 text-accent" strokeWidth={2} />
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-text">
                  {activeInterruption.title}
                </p>
                <p className="text-xs text-muted">
                  {activeInterruption.revealedDirection !== null &&
                  activeInterruption.revealedTurnIndex !== null
                    ? `“Turn ${activeInterruption.revealedTurnIndex + 1} is ${activeInterruption.revealedDirection}!”`
                    : 'Play to reveal one turn on your route'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={dismissInterruption}
              aria-label="Dismiss voice note"
              className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[12px] text-muted transition-colors duration-200 ease-out hover:bg-bg hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer"
            >
              <X className="h-4 w-4" strokeWidth={2} />
            </button>
          </div>
          {activeInterruption.revealedDirection === null && (
            <button
              type="button"
              onClick={playVoiceNote}
              className="min-h-[44px] w-full rounded-[12px] border border-accent bg-accent px-3 py-2 text-xs font-semibold text-bg transition-opacity duration-200 ease-out hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer"
            >
              Play Voice Note (-{GAME_CONFIG.VOICE_NOTE_COST.toFixed(2)}%)
            </button>
          )}
        </div>
      )}

      {activeInterruption.kind === 'cab' && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <Car className="h-4 w-4 shrink-0 text-accent" strokeWidth={2} />
            <p className="text-xs font-semibold text-text">
              Cab Driver ({activeInterruption.step}/2)
            </p>
          </div>
          <p className="text-xs text-muted">
            {activeInterruption.step === 1
              ? '“Where are you waiting right now?”'
              : '“Paying by card or cash?”'}
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={answerCabQuestion}
              className="min-h-[44px] rounded-[12px] border border-border bg-bg px-3 py-2 text-xs font-semibold text-text transition-colors duration-200 ease-out hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer"
            >
              {activeInterruption.step === 1 ? 'Main Corner' : 'Card'}
            </button>
            <button
              type="button"
              onClick={answerCabQuestion}
              className="min-h-[44px] rounded-[12px] border border-border bg-bg px-3 py-2 text-xs font-semibold text-text transition-colors duration-200 ease-out hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer"
            >
              {activeInterruption.step === 1 ? 'Bus Stop' : 'Exact Cash'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
