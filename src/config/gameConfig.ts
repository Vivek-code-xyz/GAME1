export type AppId = 'home' | 'map' | 'walk' | 'notifications';
export type TurnDirection = 'Left' | 'Straight' | 'Right';

export const TURN_DIRECTIONS: readonly TurnDirection[] = [
  'Left',
  'Straight',
  'Right',
];

export const GAME_CONFIG = {
  // Battery
  INITIAL_BATTERY: 1.0,
  LOW_BATTERY_PULSE_THRESHOLD: 0.2,
  DANGER_BATTERY_THRESHOLD: 0.25,
  IDLE_DRAIN_PER_SECOND: 0.008,
  MAP_EXTRA_DRAIN_PER_SECOND: 0.03,

  // Brightness (30% to 100%)
  MIN_BRIGHTNESS: 30,
  MAX_BRIGHTNESS: 100,
  DEFAULT_BRIGHTNESS: 100,
  MIN_VISUAL_BRIGHTNESS: 0.55, // Keeps text/controls readable at 30%

  // Route & Walk
  TOTAL_TURNS: 5,
  LEG_DURATION_SECONDS: 6,

  // Interruption costs
  USELESS_NOTIFICATION_COST: 0.1,
  VOICE_NOTE_COST: 0.08,
  CAB_CALL_COST: 0.15,
  CAB_SKIP_LEGS: 2,

  // Timing
  TICK_INTERVAL_MS: 100,
  INTERRUPTION_FIRST_DELAY_SECONDS: 5,
  INTERRUPTION_INTERVAL_SECONDS: 11,
  COST_FLASH_DURATION_MS: 1600,
  START_TIME_MINUTES: 23 * 60 + 42,

  // Storage keys
  STORAGE_BEST_SCORE_KEY: 'one_percent_best_battery',
  STORAGE_HAS_PLAYED_KEY: 'one_percent_has_played',
} as const;
