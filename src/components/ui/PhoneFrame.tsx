import type { ReactNode } from 'react';
import { GAME_CONFIG } from '../../config/gameConfig';
import { useGameStore } from '../../store/gameStore';

interface PhoneFrameProps {
  children: ReactNode;
}

export function PhoneFrame({ children }: PhoneFrameProps) {
  const brightness = useGameStore((s) => s.brightness);
  const screen = useGameStore((s) => s.screen);

  const normalized =
    (brightness - GAME_CONFIG.MIN_BRIGHTNESS) /
    (GAME_CONFIG.MAX_BRIGHTNESS - GAME_CONFIG.MIN_BRIGHTNESS);
  const visualBrightness =
    screen === 'game'
      ? GAME_CONFIG.MIN_VISUAL_BRIGHTNESS +
        normalized * (1 - GAME_CONFIG.MIN_VISUAL_BRIGHTNESS)
      : 1;

  return (
    <div className="flex min-h-[100dvh] w-full items-center justify-center bg-bg sm:p-4">
      <main
        style={{ filter: `brightness(${visualBrightness.toFixed(3)})` }}
        className="flex h-[100dvh] w-full flex-col overflow-hidden bg-bg text-text transition-[filter] duration-200 ease-out sm:h-[812px] sm:max-h-[92dvh] sm:w-[390px] sm:rounded-[12px] sm:border sm:border-border"
      >
        {children}
      </main>
    </div>
  );
}
