/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  createDefaultAchievementsData,
  normalizeAchievementsData,
  syncLegacyWinsIntoAchievements,
} from './achievements';
import { createDefaultCustomLevels, DEFAULT_KEYBINDS } from './config';
import { GameSettings, NightId, SavedProgress } from './types';

const STORAGE_KEY = 'meme_sweet_shop_save_v1';

/**
 * Normaliza a lista de noites vencidas para inteiros únicos entre 1 e 6 em ordem crescente.
 */
export function normalizeCompletedNights(raw: unknown): number[] {
  if (!Array.isArray(raw)) return [];
  const valid = new Set<number>();
  for (const item of raw) {
    if (typeof item === 'number' && Number.isInteger(item) && item >= 1 && item <= 6) {
      valid.add(item);
    }
  }
  return Array.from(valid).sort((a, b) => a - b);
}

/**
 * Calcula a maior noite liberada no sistema clássico sequencial:
 * - Começa com apenas a Noite 1 liberada.
 * - Vencer a Noite 1 libera a 2, vencer a 2 libera a 3, ..., vencer a 5 libera a 6 (NIGHTMARE NIGHT).
 */
export function isNightmareUnlocked(completedNights: number[], _flag?: boolean): boolean {
  const done = new Set(normalizeCompletedNights(completedNights));
  for (let prev = 1; prev <= 5; prev++) {
    if (!done.has(prev)) return false;
  }
  return true;
}

export function computeMaxUnlockedNight(completedNights: number[], _nightmareFlag?: boolean): number {
  const done = new Set(normalizeCompletedNights(completedNights));
  let max = 1;
  for (let n = 1; n <= 5; n++) {
    if (done.has(n)) max = n + 1;
    else break;
  }
  return Math.min(6, max);
}

/**
 * Verifica se determinada noite pode ser iniciada:
 * - Custom Night ('custom'): sempre liberada.
 * - Noite 1: sempre liberada.
 * - Noites 2 a 6: exige ter concluído todas as noites anteriores em ordem (1 -> 2 -> 3 -> 4 -> 5 -> 6).
 */
export function isNightUnlocked(
  nightId: NightId,
  completedNights: number[],
  _nightmareFlag?: boolean
): boolean {
  if (nightId === 'custom') return true;
  if (nightId === 1) return true;
  const done = new Set(normalizeCompletedNights(completedNights));
  if (nightId >= 2 && nightId <= 6) {
    for (let prev = 1; prev < nightId; prev++) {
      if (!done.has(prev)) return false;
    }
    return true;
  }
  return false;
}

export function getDefaultSettings(): GameSettings {
  return {
    volume: 0.72,
    muted: false,
    mouseSensitivity: 1.15,
    keybinds: { ...DEFAULT_KEYBINDS },
    narratorEnabled: true,
    narratorRate: 1.02,
  };
}

export function getDefaultProgress(): SavedProgress {
  return {
    maxUnlockedNight: 1,
    completedNights: [],
    customLevels: createDefaultCustomLevels(),
    settings: getDefaultSettings(),
    seenTutorials: [],
    seenNightTutorials: [],
    achievements: createDefaultAchievementsData(),
    nightmareUnlocked: false,
    preferredMode: '3d',
    gatolaDiscovered: false,
    gatolaDefeated: false,
  };
}

export function loadProgress(): SavedProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    const defaults = getDefaultProgress();
    const completedNights = normalizeCompletedNights(parsed.completedNights);
    const nightmareUnlocked = isNightmareUnlocked(completedNights, Boolean(parsed.nightmareUnlocked));
    const achievements = syncLegacyWinsIntoAchievements(
      normalizeAchievementsData(parsed.achievements),
      completedNights
    );
    return {
      maxUnlockedNight: computeMaxUnlockedNight(completedNights, nightmareUnlocked),
      completedNights,
      nightmareUnlocked,
      customLevels: {
        ...defaults.customLevels,
        ...(parsed.customLevels ?? {}),
      },
      settings: {
        ...defaults.settings,
        ...(parsed.settings ?? {}),
        keybinds: {
          ...defaults.settings.keybinds,
          ...(parsed.settings?.keybinds ?? {}),
        },
      },
      seenTutorials: Array.isArray(parsed.seenTutorials) ? parsed.seenTutorials : [],
      seenNightTutorials: Array.isArray(parsed.seenNightTutorials) ? parsed.seenNightTutorials : [],
      achievements,
      preferredMode: parsed.preferredMode === '2d' ? '2d' : '3d',
      gatolaDiscovered: Boolean(parsed.gatolaDiscovered),
      gatolaDefeated: Boolean(parsed.gatolaDefeated),
    };
  } catch {
    return getDefaultProgress();
  }
}

export function saveProgress(progress: SavedProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignora falhas de quota ou modo privado
  }
}

export function formatKeyLabel(code: string): string {
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  if (code === 'Space') return 'ESPAÇO';
  if (code === 'Tab') return 'TAB';
  if (code === 'ShiftLeft' || code === 'ShiftRight') return 'SHIFT';
  if (code === 'ControlLeft' || code === 'ControlRight') return 'CTRL';
  return code.toUpperCase();
}
