import { Bell, Car, Footprints, MapPin, Sun } from 'lucide-react';
import { GAME_CONFIG } from '../config/gameConfig';
import { useGameStore } from '../store/gameStore';

export function HomeScreen() {
  const currentTurnIndex = useGameStore((s) => s.currentTurnIndex);
  const elapsedSeconds = useGameStore((s) => s.elapsedSeconds);
  const brightness = useGameStore((s) => s.brightness);
  const cabUsed = useGameStore((s) => s.cabUsed);
  const activeInterruption = useGameStore((s) => s.activeInterruption);
  const notificationsCount = useGameStore((s) => s.notificationLog.length);
  const setActiveApp = useGameStore((s) => s.setActiveApp);
  const setBrightness = useGameStore((s) => s.setBrightness);
  const startCabCall = useGameStore((s) => s.startCabCall);

  const turnsLeft = GAME_CONFIG.TOTAL_TURNS - currentTurnIndex;
  const idleRate = (
    GAME_CONFIG.IDLE_DRAIN_PER_SECOND *
    (brightness / 100)
  ).toFixed(4);

  return (
    <section className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
      <div className="flex items-baseline justify-between border-b border-border pb-4">
        <div>
          <p className="text-xs text-muted">Turns remaining</p>
          <p className="font-mono text-2xl font-bold text-text">
            {turnsLeft} / {GAME_CONFIG.TOTAL_TURNS}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted">Elapsed</p>
          <p className="font-mono text-base font-medium text-text">
            {elapsedSeconds.toFixed(1)}s
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2 rounded-[12px] border border-border bg-surface p-4">
        <div className="flex items-center justify-between">
          <label
            htmlFor="brightness-slider"
            className="flex items-center gap-2 text-xs font-semibold text-text"
          >
            <Sun className="h-4 w-4 text-accent" strokeWidth={2} />
            <span>Brightness</span>
          </label>
          <span className="font-mono text-xs text-muted">
            {brightness}% ({idleRate}%/s)
          </span>
        </div>
        <input
          id="brightness-slider"
          type="range"
          min={GAME_CONFIG.MIN_BRIGHTNESS}
          max={GAME_CONFIG.MAX_BRIGHTNESS}
          step={5}
          value={brightness}
          onChange={(e) => setBrightness(Number(e.target.value))}
          className="h-11 w-full accent-accent cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setActiveApp('walk')}
          className="flex min-h-[96px] flex-col items-start justify-between rounded-[12px] border border-border bg-surface p-4 text-left transition-colors duration-200 ease-out hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer"
        >
          <Footprints className="h-5 w-5 text-accent" strokeWidth={2} />
          <div>
            <p className="text-sm font-semibold text-text">Walk</p>
            <p className="text-xs text-muted">Next junction</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveApp('map')}
          className="flex min-h-[96px] flex-col items-start justify-between rounded-[12px] border border-border bg-surface p-4 text-left transition-colors duration-200 ease-out hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer"
        >
          <MapPin className="h-5 w-5 text-accent" strokeWidth={2} />
          <div>
            <p className="text-sm font-semibold text-text">Map</p>
            <p className="text-xs text-muted">+0.03%/s drain</p>
          </div>
        </button>

        <button
          type="button"
          onClick={startCabCall}
          disabled={cabUsed || activeInterruption !== null}
          className="flex min-h-[96px] flex-col items-start justify-between rounded-[12px] border border-border bg-surface p-4 text-left transition-colors duration-200 ease-out hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-40 cursor-pointer"
        >
          <Car className="h-5 w-5 text-accent" strokeWidth={2} />
          <div>
            <p className="text-sm font-semibold text-text">
              {cabUsed ? 'Cab Used' : 'Call Cab'}
            </p>
            <p className="text-xs text-muted">
              -{GAME_CONFIG.CAB_CALL_COST.toFixed(2)}%, skips{' '}
              {GAME_CONFIG.CAB_SKIP_LEGS} legs
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveApp('notifications')}
          className="flex min-h-[96px] flex-col items-start justify-between rounded-[12px] border border-border bg-surface p-4 text-left transition-colors duration-200 ease-out hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent cursor-pointer"
        >
          <div className="flex w-full items-center justify-between">
            <Bell className="h-5 w-5 text-accent" strokeWidth={2} />
            {notificationsCount > 0 && (
              <span className="font-mono text-xs font-semibold text-accent">
                {notificationsCount}
              </span>
            )}
          </div>
          <div>
            <p className="text-sm font-semibold text-text">Alerts</p>
            <p className="text-xs text-muted">Message log</p>
          </div>
        </button>
      </div>
    </section>
  );
}
