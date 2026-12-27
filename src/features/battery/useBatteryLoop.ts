import { useEffect } from 'react';
import { GAME_CONFIG } from '../../config/gameConfig';
import { useGameStore } from '../../store/gameStore';

export function useBatteryLoop() {
  const screen = useGameStore((s) => s.screen);
  const tick = useGameStore((s) => s.tick);

  useEffect(() => {
    if (screen !== 'game') return;

    const id = window.setInterval(() => {
      tick(GAME_CONFIG.TICK_INTERVAL_MS / 1000);
    }, GAME_CONFIG.TICK_INTERVAL_MS);

    return () => window.clearInterval(id);
  }, [screen, tick]);
}
