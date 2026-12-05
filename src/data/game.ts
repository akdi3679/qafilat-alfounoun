import type { IconName } from "./navigation";

export interface GameCard {
  id: string;
  icon: IconName;
}

export const gameCards: GameCard[] = [
  { id: "star", icon: "star" },
  { id: "sparkles", icon: "sparkles" },
  { id: "cookie", icon: "cookie" },
  { id: "gamepad", icon: "gamepad" },
  { id: "play", icon: "play" },
  { id: "globe", icon: "globe" },
  { id: "bag", icon: "bag" },
  { id: "tv", icon: "tv" },
];

export const gameDifficulties = [
  { id: "easy", pairs: 4, key: "levels.easy" },
  { id: "normal", pairs: 6, key: "levels.normal" },
  { id: "hard", pairs: 8, key: "levels.hard" },
] as const;

export type GameDifficulty = (typeof gameDifficulties)[number]["id"];

export const gameConfig = {
  flipBackDelayMs: 900,
  matchResolveMs: 380,
  soundEnabledByDefault: true,
  storageKey: "qafilat-game-best",
  defaultDifficulty: "normal" as GameDifficulty,
} as const;
