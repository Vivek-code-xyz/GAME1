import { create } from 'zustand';
import {
  AppId,
  GAME_CONFIG,
  TURN_DIRECTIONS,
  TurnDirection,
} from '../config/gameConfig';

export type Screen = 'start' | 'game' | 'result';
export type GameOutcome = 'won' | 'lost' | null;
export type LegStatus = 'choosing' | 'walking' | 'wrong_walking';
export type DrainSource = 'Idle' | 'Map' | 'Notifications' | 'Voice Note' | 'Cab';

export type Interruption =
  | {
      id: string;
      kind: 'useless';
      sender: string;
      title: string;
      detail: string;
      opened: boolean;
    }
  | {
      id: string;
      kind: 'voice';
      sender: string;
      title: string;
      revealedTurnIndex: number | null;
      revealedDirection: TurnDirection | null;
    }
  | {
      id: string;
      kind: 'cab';
      step: 1 | 2;
    };

export interface NotificationLogItem {
  id: string;
  sender: string;
  message: string;
  time: string;
}

const USELESS_POOL = [
  {
    sender: 'FlashDeal',
    title: 'Midnight 15% off sneakers!',
    detail: 'Offer expires in 2 hours. Code: NIGHT15.',
  },
  {
    sender: 'Group Chat',
    title: 'Alex sent 3 photos',
    detail: 'Just blurry photos of a late-night kebab.',
  },
  {
    sender: 'System Update',
    title: 'OS 18.4 ready to install',
    detail: 'Connect to Wi-Fi and charger to update.',
  },
];

const VOICE_SENDERS = ['Sam', 'Maya', 'Jordan'];

function generateRoute(): TurnDirection[] {
  return Array.from({ length: GAME_CONFIG.TOTAL_TURNS }, () => {
    const idx = Math.floor(Math.random() * TURN_DIRECTIONS.length);
    return TURN_DIRECTIONS[idx];
  });
}

function readBestScore(): number | null {
  try {
    const raw = window.localStorage.getItem(GAME_CONFIG.STORAGE_BEST_SCORE_KEY);
    if (!raw) return null;
    const parsed = Number.parseFloat(raw);
    return Number.isFinite(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function writeBestScore(value: number): void {
  try {
    window.localStorage.setItem(
      GAME_CONFIG.STORAGE_BEST_SCORE_KEY,
      value.toFixed(2)
    );
  } catch {
    // Ignore storage errors in restricted environments
  }
}

function readHasPlayed(): boolean {
  try {
    return window.localStorage.getItem(GAME_CONFIG.STORAGE_HAS_PLAYED_KEY) === '1';
  } catch {
    return false;
  }
}

function markHasPlayed(): void {
  try {
    window.localStorage.setItem(GAME_CONFIG.STORAGE_HAS_PLAYED_KEY, '1');
  } catch {
    // Ignore storage errors
  }
}

function formatClockTime(elapsedSeconds: number): string {
  const totalMinutes =
    GAME_CONFIG.START_TIME_MINUTES + Math.floor(elapsedSeconds / 60);
  const hours = Math.floor(totalMinutes / 60) % 24;
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

function initialDrainMap(): Record<DrainSource, number> {
  return {
    Idle: 0,
    Map: 0,
    Notifications: 0,
    'Voice Note': 0,
    Cab: 0,
  };
}

interface GameState {
  screen: Screen;
  activeApp: AppId;
  battery: number;
  brightness: number;
  route: TurnDirection[];
  currentTurnIndex: number;
  legStatus: LegStatus;
  legElapsed: number;
  wrongTurns: number;
  lastWalkFeedback: string | null;
  elapsedSeconds: number;
  outcome: GameOutcome;
  drainBySource: Record<DrainSource, number>;
  lastCostFlash: { amount: number; id: number } | null;

  activeInterruption: Interruption | null;
  nextInterruptionAt: number;
  interruptionCounter: number;
  revealedTurns: Record<number, TurnDirection>;
  cabUsed: boolean;
  notificationLog: NotificationLogItem[];

  bestBattery: number | null;
  hasPlayed: boolean;

  startGame: () => void;
  resetGame: () => void;
  setActiveApp: (app: AppId) => void;
  setBrightness: (value: number) => void;
  chooseTurn: (dir: TurnDirection) => void;
  tick: (dtSeconds: number) => void;

  openUselessInterruption: () => void;
  playVoiceNote: () => void;
  dismissInterruption: () => void;
  startCabCall: () => void;
  answerCabQuestion: () => void;
  clearCostFlash: (id: number) => void;
}

function finishRound(
  state: GameState,
  outcome: 'won' | 'lost',
  battery: number
): Partial<GameState> {
  markHasPlayed();
  let bestBattery = state.bestBattery;
  if (outcome === 'won' && (bestBattery === null || battery > bestBattery)) {
    bestBattery = Number(battery.toFixed(2));
    writeBestScore(bestBattery);
  }
  return {
    battery,
    outcome,
    screen: 'result',
    activeInterruption: null,
    bestBattery,
    hasPlayed: true,
  };
}

function applyDiscreteCost(
  state: GameState,
  cost: number,
  source: DrainSource
): {
  nextBattery: number;
  drainBySource: Record<DrainSource, number>;
  lastCostFlash: { amount: number; id: number };
} {
  const nextBattery = Math.max(0, state.battery - cost);
  const actualCost = state.battery - nextBattery;
  return {
    nextBattery,
    drainBySource: {
      ...state.drainBySource,
      [source]: state.drainBySource[source] + actualCost,
    },
    lastCostFlash: {
      amount: cost,
      id: Date.now() + Math.random(),
    },
  };
}

export const useGameStore = create<GameState>((set) => ({
  screen: 'start',
  activeApp: 'home',
  battery: GAME_CONFIG.INITIAL_BATTERY,
  brightness: GAME_CONFIG.DEFAULT_BRIGHTNESS,
  route: generateRoute(),
  currentTurnIndex: 0,
  legStatus: 'choosing',
  legElapsed: 0,
  wrongTurns: 0,
  lastWalkFeedback: null,
  elapsedSeconds: 0,
  outcome: null,
  drainBySource: initialDrainMap(),
  lastCostFlash: null,

  activeInterruption: null,
  nextInterruptionAt: GAME_CONFIG.INTERRUPTION_FIRST_DELAY_SECONDS,
  interruptionCounter: 0,
  revealedTurns: {},
  cabUsed: false,
  notificationLog: [],

  bestBattery: readBestScore(),
  hasPlayed: readHasPlayed(),

  startGame: () =>
    set({
      screen: 'game',
      activeApp: 'home',
      battery: GAME_CONFIG.INITIAL_BATTERY,
      brightness: GAME_CONFIG.DEFAULT_BRIGHTNESS,
      route: generateRoute(),
      currentTurnIndex: 0,
      legStatus: 'choosing',
      legElapsed: 0,
      wrongTurns: 0,
      lastWalkFeedback: null,
      elapsedSeconds: 0,
      outcome: null,
      drainBySource: initialDrainMap(),
      lastCostFlash: null,
      activeInterruption: null,
      nextInterruptionAt: GAME_CONFIG.INTERRUPTION_FIRST_DELAY_SECONDS,
      interruptionCounter: 0,
      revealedTurns: {},
      cabUsed: false,
      notificationLog: [
        {
          id: 'sys-1',
          sender: 'System',
          message: 'Battery at 1.00%. Low power mode unavailable.',
          time: formatClockTime(0),
        },
      ],
    }),

  resetGame: () =>
    set({
      screen: 'start',
      activeApp: 'home',
      activeInterruption: null,
      outcome: null,
    }),

  setActiveApp: (app) => set({ activeApp: app }),

  setBrightness: (value) =>
    set({
      brightness: Math.min(
        GAME_CONFIG.MAX_BRIGHTNESS,
        Math.max(GAME_CONFIG.MIN_BRIGHTNESS, value)
      ),
    }),

  chooseTurn: (dir) =>
    set((state) => {
      if (state.screen !== 'game' || state.legStatus !== 'choosing') {
        return state;
      }
      const expected = state.route[state.currentTurnIndex];
      if (dir === expected) {
        return {
          legStatus: 'walking',
          legElapsed: 0,
          lastWalkFeedback: `Walking (${dir})...`,
        };
      }
      return {
        legStatus: 'wrong_walking',
        legElapsed: 0,
        wrongTurns: state.wrongTurns + 1,
        lastWalkFeedback: `Wrong turn (${dir}) — repeating leg`,
      };
    }),

  tick: (dtSeconds) =>
    set((state) => {
      if (state.screen !== 'game') return state;

      const idleDrain =
        GAME_CONFIG.IDLE_DRAIN_PER_SECOND *
        (state.brightness / 100) *
        dtSeconds;
      const mapDrain =
        state.activeApp === 'map'
          ? GAME_CONFIG.MAP_EXTRA_DRAIN_PER_SECOND * dtSeconds
          : 0;

      const nextBattery = Math.max(0, state.battery - idleDrain - mapDrain);
      const nextElapsed = state.elapsedSeconds + dtSeconds;
      const nextDrainBySource: Record<DrainSource, number> = {
        ...state.drainBySource,
        Idle: state.drainBySource.Idle + idleDrain,
        Map: state.drainBySource.Map + mapDrain,
      };

      if (nextBattery <= 0) {
        return {
          ...finishRound(state, 'lost', 0),
          elapsedSeconds: nextElapsed,
          drainBySource: nextDrainBySource,
        };
      }

      let {
        currentTurnIndex,
        legStatus,
        legElapsed,
        lastWalkFeedback,
        activeInterruption,
        nextInterruptionAt,
        interruptionCounter,
        notificationLog,
      } = state;

      if (legStatus !== 'choosing') {
        legElapsed += dtSeconds;
        if (legElapsed >= GAME_CONFIG.LEG_DURATION_SECONDS) {
          if (legStatus === 'walking') {
            const nextTurn = currentTurnIndex + 1;
            if (nextTurn >= GAME_CONFIG.TOTAL_TURNS) {
              return {
                ...finishRound(state, 'won', nextBattery),
                currentTurnIndex: nextTurn,
                legStatus: 'choosing',
                legElapsed: 0,
                elapsedSeconds: nextElapsed,
                drainBySource: nextDrainBySource,
              };
            }
            currentTurnIndex = nextTurn;
            legStatus = 'choosing';
            legElapsed = 0;
            lastWalkFeedback = null;
          } else {
            // Wrong turn repeats the leg
            legStatus = 'choosing';
            legElapsed = 0;
            lastWalkFeedback = 'Back at the same junction. Try again.';
          }
        }
      }

      // Spawn at most one interruption at a time
      if (activeInterruption === null && nextElapsed >= nextInterruptionAt) {
        const count = interruptionCounter + 1;
        const isVoice = count % 2 === 0;
        const id = `int-${count}`;

        if (isVoice) {
          const sender = VOICE_SENDERS[count % VOICE_SENDERS.length];
          activeInterruption = {
            id,
            kind: 'voice',
            sender,
            title: `${sender} sent a voice note`,
            revealedTurnIndex: null,
            revealedDirection: null,
          };
          notificationLog = [
            {
              id,
              sender,
              message: 'Voice note (0:04)',
              time: formatClockTime(nextElapsed),
            },
            ...notificationLog,
          ];
        } else {
          const item = USELESS_POOL[count % USELESS_POOL.length];
          activeInterruption = {
            id,
            kind: 'useless',
            sender: item.sender,
            title: item.title,
            detail: item.detail,
            opened: false,
          };
          notificationLog = [
            {
              id,
              sender: item.sender,
              message: item.title,
              time: formatClockTime(nextElapsed),
            },
            ...notificationLog,
          ];
        }

        interruptionCounter = count;
        nextInterruptionAt = nextElapsed + GAME_CONFIG.INTERRUPTION_INTERVAL_SECONDS;
      }

      return {
        battery: nextBattery,
        elapsedSeconds: nextElapsed,
        drainBySource: nextDrainBySource,
        currentTurnIndex,
        legStatus,
        legElapsed,
        lastWalkFeedback,
        activeInterruption,
        nextInterruptionAt,
        interruptionCounter,
        notificationLog,
      };
    }),

  openUselessInterruption: () =>
    set((state) => {
      if (
        state.screen !== 'game' ||
        state.activeInterruption?.kind !== 'useless' ||
        state.activeInterruption.opened
      ) {
        return state;
      }

      const { nextBattery, drainBySource, lastCostFlash } = applyDiscreteCost(
        state,
        GAME_CONFIG.USELESS_NOTIFICATION_COST,
        'Notifications'
      );

      if (nextBattery <= 0) {
        return {
          ...finishRound(state, 'lost', 0),
          drainBySource,
          lastCostFlash,
        };
      }

      return {
        battery: nextBattery,
        drainBySource,
        lastCostFlash,
        activeInterruption: {
          ...state.activeInterruption,
          opened: true,
        },
      };
    }),

  playVoiceNote: () =>
    set((state) => {
      if (
        state.screen !== 'game' ||
        state.activeInterruption?.kind !== 'voice' ||
        state.activeInterruption.revealedDirection !== null
      ) {
        return state;
      }

      const { nextBattery, drainBySource, lastCostFlash } = applyDiscreteCost(
        state,
        GAME_CONFIG.VOICE_NOTE_COST,
        'Voice Note'
      );

      if (nextBattery <= 0) {
        return {
          ...finishRound(state, 'lost', 0),
          drainBySource,
          lastCostFlash,
        };
      }

      // Reveal the current turn if unrevealed, else next unrevealed turn
      let targetIndex = state.currentTurnIndex;
      if (state.revealedTurns[targetIndex] !== undefined) {
        for (let i = state.currentTurnIndex; i < GAME_CONFIG.TOTAL_TURNS; i++) {
          if (state.revealedTurns[i] === undefined) {
            targetIndex = i;
            break;
          }
        }
      }

      const dir = state.route[targetIndex];
      return {
        battery: nextBattery,
        drainBySource,
        lastCostFlash,
        revealedTurns: {
          ...state.revealedTurns,
          [targetIndex]: dir,
        },
        activeInterruption: {
          ...state.activeInterruption,
          revealedTurnIndex: targetIndex,
          revealedDirection: dir,
        },
      };
    }),

  dismissInterruption: () =>
    set((state) => {
      if (state.activeInterruption?.kind === 'cab') {
        // Cab already charged on call; allow closing if needed
        return { activeInterruption: null };
      }
      return { activeInterruption: null };
    }),

  startCabCall: () =>
    set((state) => {
      if (
        state.screen !== 'game' ||
        state.cabUsed ||
        state.activeInterruption !== null
      ) {
        return state;
      }

      const { nextBattery, drainBySource, lastCostFlash } = applyDiscreteCost(
        state,
        GAME_CONFIG.CAB_CALL_COST,
        'Cab'
      );

      if (nextBattery <= 0) {
        return {
          ...finishRound(state, 'lost', 0),
          drainBySource,
          lastCostFlash,
        };
      }

      return {
        battery: nextBattery,
        drainBySource,
        lastCostFlash,
        activeInterruption: {
          id: 'cab-call',
          kind: 'cab',
          step: 1,
        },
      };
    }),

  answerCabQuestion: () =>
    set((state) => {
      if (
        state.screen !== 'game' ||
        state.activeInterruption?.kind !== 'cab'
      ) {
        return state;
      }

      if (state.activeInterruption.step === 1) {
        return {
          activeInterruption: {
            ...state.activeInterruption,
            step: 2,
          },
        };
      }

      const nextTurn = state.currentTurnIndex + GAME_CONFIG.CAB_SKIP_LEGS;
      if (nextTurn >= GAME_CONFIG.TOTAL_TURNS) {
        return {
          ...finishRound(state, 'won', state.battery),
          currentTurnIndex: GAME_CONFIG.TOTAL_TURNS,
          legStatus: 'choosing',
          legElapsed: 0,
          cabUsed: true,
        };
      }

      return {
        currentTurnIndex: nextTurn,
        legStatus: 'choosing',
        legElapsed: 0,
        lastWalkFeedback: `Cab skipped ${GAME_CONFIG.CAB_SKIP_LEGS} legs!`,
        cabUsed: true,
        activeInterruption: null,
      };
    }),

  clearCostFlash: (id) =>
    set((state) =>
      state.lastCostFlash?.id === id ? { lastCostFlash: null } : state
    ),
}));
