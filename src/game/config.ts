/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CharacterConfig, CharacterId, Keybinds, NightId, SecretCharacterId } from './types';

/**
 * Parâmetros globais das noites e do evento de pedido.
 * Duração travada em 6 minutos reais fixos (360s) para 12 AM -> 6 AM.
 * Pedido: começa às 3 AM e dura até 3 minutos reais (180s).
 */
export const NIGHT_CONFIG = {
  /** Duração real fixa de uma noite completa (12 AM às 6 AM), em segundos (6 minutos). */
  defaultNightDurationSec: 360,
  /** Hora de início do evento PEDIDO (3 = 3 AM). */
  orderStartHour: 3,
  /** Duração máxima real do evento PEDIDO, em segundos (3 minutos). */
  orderDurationSec: 180,
  /** Probabilidade de uma bebida ser contaminada com Grimace Shake fora do pedido. */
  baseShakeContaminationChance: 0.28,
  /** Probabilidade aumentada durante o evento de pedido das 3 AM. */
  orderShakeContaminationChance: 0.45,
  /** Máximo de milkshakes seguros seguidos antes de garantir um contaminado (evita bug de nunca acontecer). */
  maxSafeShakesBeforeContaminated: 3,
  /** Capacidade máxima de slots do inventário. */
  maxInventorySlots: 6,
  /** Raio de colisão do jogador em metros. */
  playerRadius: 0.34,
  /** Altura dos olhos em metros. */
  playerEyeHeight: 1.62,
  /** Velocidade base de caminhada (m/s). */
  walkSpeed: 4.35,
  /** Taxas de variação das necessidades por segundo (equilibradas para 6 min fixos de noite). */
  hungerDrainPerSec: 0.165,
  thirstDrainPerSec: 0.195,
  bathroomRisePerSec: 0.185,
};

export const DEFAULT_KEYBINDS: Keybinds = {
  forward: 'KeyW',
  backward: 'KeyS',
  left: 'KeyA',
  right: 'KeyD',
  interact: 'KeyE',
  inventory: 'KeyI',
  camera: 'KeyC',
  flashlight: 'KeyF',
  action: 'Space',
};

/**
 * Definição modular dos 9 personagens oficiais.
 * GEGAGEDIGEDAGEDAGO é o nugget com rosto do Roblox (não há personagem duplicado).
 */
export const CHARACTER_CONFIGS: Record<CharacterId, CharacterConfig> = {
  [CharacterId.OIIAIOIIIAI]: {
    id: CharacterId.OIIAIOIIIAI,
    name: 'OIIAIOIIIAI',
    shortName: 'OIIAIOIIIAI',
    role: 'Gato Giratório',
    description: 'Começa a girar inesperadamente. Tipo 1 persegue você pelo mapa (volte para a estação segura ou feche uma porta para ganhar tempo). Tipo 2 mira um alvo aleatório.',
    activeFromHour: 0,
    baseProbability: 0.45,
    allowedRooms: ['hall', 'office', 'kitchen', 'storage', 'corridor'],
    accentColor: '#f59e0b',
    params: {
      baseSpinSpeed: 6,
      maxSpinSpeed: 30,
      chaseSpeed: 2.35,
      escapeTimeSec: 18,
      type1Chance: 0.62,
    },
  },
  [CharacterId.LIXEIRA_FREDDY]: {
    id: CharacterId.LIXEIRA_FREDDY,
    name: 'Lixeira Freddy Fazbear',
    shortName: 'Lixeira Freddy',
    role: 'Aliado ou Inimigo',
    description: '50% de chance no evento de lixo. Alimente com lixo para virar aliado pelo restante da noite; caso contrário, olhe para uma parede próxima até o 2º grito "FRED FAZBEAR!".',
    activeFromHour: 0,
    baseProbability: 0.5,
    allowedRooms: ['office', 'hall', 'kitchen', 'storage', 'corridor'],
    accentColor: '#b45309',
    params: {
      trashSpawnChance: 0.5,
      screamWaitMinSec: 5.5,
      screamWaitMaxSec: 9.0,
      wallGraceSec: 2.8,
      wallLookMaxDist: 2.6,
    },
  },
  [CharacterId.SKIBIDI_TOILET]: {
    id: CharacterId.SKIBIDI_TOILET,
    name: 'Skibidi Toilet',
    shortName: 'Skibidi',
    role: 'Desafio do Banheiro',
    description: '75% de chance de surgir ao usar o banheiro. Lute observando o momento certo de atacar ou conclua os 3 estágios de pressão da descarga.',
    activeFromHour: 0,
    baseProbability: 0.75,
    allowedRooms: ['bathroom'],
    accentColor: '#38bdf8',
    params: {
      appearChance: 0.75,
      challengeTimeSec: 26,
      maxHp: 100,
      counterDamage: 14,
    },
  },
  [CharacterId.SMURF_CAT]: {
    id: CharacterId.SMURF_CAT,
    name: 'Smurf Cat',
    shortName: 'Smurf Cat',
    role: 'Intruso das Câmeras',
    description: '15% de chance de surgir discretamente no feed real das câmeras. Reaja no botão do monitor quando vê-lo na tela antes que o tempo acabe.',
    activeFromHour: 0,
    baseProbability: 0.15,
    allowedRooms: ['hall', 'kitchen', 'bathroom', 'storage', 'meowl_room', 'corridor', 'mateo_room'],
    accentColor: '#2563eb',
    params: {
      camSpawnChance: 0.15,
      reactionWindowSec: 6.2,
    },
  },
  [CharacterId.GEGAGEDIGEDAGEDAGO]: {
    id: CharacterId.GEGAGEDIGEDAGEDAGO,
    name: 'GEGAGEDIGEDAGEDAGO',
    shortName: 'Gegagedi Nugget',
    role: 'O Nugget com Rosto',
    description: 'O nugget com rosto do Roblox. Pode se disfarçar entre 12 nuggets bem parecidos na máquina de comida. Observe com atenção antes de escolher.',
    activeFromHour: 0,
    baseProbability: 0.55,
    allowedRooms: ['kitchen'],
    accentColor: '#eab308',
    params: {
      totalNuggets: 12,
      pickTimeSec: 11.5,
      disguiseChance: 0.72,
    },
  },
  [CharacterId.MEOWL]: {
    id: CharacterId.MEOWL,
    name: 'Meowl',
    shortName: 'Meowl',
    role: 'Quarto Próprio',
    description: 'Fica em seu quarto temático com floresta bege esperando Nuggets. Sua paciência cai aos poucos; observe seu comportamento e alimente-o a tempo.',
    activeFromHour: 0.25,
    baseProbability: 0.8,
    allowedRooms: ['meowl_room'],
    accentColor: '#a8a29e',
    params: {
      foodItem: 'nuggets',
      patienceDrainPerSec: 0.62,
      feedRestoreAmount: 58,
    },
  },
  [CharacterId.STRAWBERRY_ELEPHANT]: {
    id: CharacterId.STRAWBERRY_ELEPHANT,
    name: 'Strawberry Elephant',
    shortName: 'Strawberry',
    role: 'Chefe Perigoso',
    description: 'Elefante vermelho ameaçador. Cada soco tem 50% de acerto (errar tira 50% da vida) com tentativas limitadas. O pé-de-cabra escondido derrota-o muito mais rápido.',
    activeFromHour: 0.75,
    baseProbability: 0.45,
    allowedRooms: ['storage', 'hall', 'kitchen', 'corridor'],
    accentColor: '#e11d48',
    params: {
      maxHp: 100,
      punchChance: 0.5,
      punchDamage: 34,
      crowbarDamage: 100,
      missPenaltyHp: 50,
      maxAttempts: 6,
    },
  },
  [CharacterId.MATEO_O_ALGO]: {
    id: CharacterId.MATEO_O_ALGO,
    name: 'Mateo O. Algo',
    shortName: 'Mateo O. Algo',
    role: 'Sabotador de Chaves',
    description: 'Único humanoide em pé (polo azul-marinho NASA, calça cargo cáqui, relógio, botas e capacete espacial dourado ao lado). Rouba chaves e sabota portas deixando pistas sonoras e físicas — sempre com rota alternativa.',
    activeFromHour: 0.4,
    baseProbability: 0.5,
    allowedRooms: ['mateo_room', 'corridor', 'hall', 'storage', 'kitchen'],
    accentColor: '#94a3b8',
    params: {
      stealIntervalSec: 68,
      referenceImage: '/assets/aistudio/Captura_de_tela_2026-12-22_225354_47b65f60.png',
    },
  },
  [CharacterId.GRIMACE]: {
    id: CharacterId.GRIMACE,
    name: 'Grimace',
    shortName: 'Grimace',
    role: 'Anomalia do Shake',
    description: 'Distinto da bebida Grimace Shake. Tomar uma bebida contaminada distorce a realidade, pinta tudo de roxo, teleporta você e traz o Grimace.',
    activeFromHour: 0,
    baseProbability: 0.4,
    allowedRooms: ['grimace_void', 'kitchen'],
    accentColor: '#7c3aed',
    params: {
      sequenceDurationSec: 3.8,
    },
  },
};

export const CHARACTER_ORDER: CharacterId[] = [
  CharacterId.OIIAIOIIIAI,
  CharacterId.LIXEIRA_FREDDY,
  CharacterId.SKIBIDI_TOILET,
  CharacterId.SMURF_CAT,
  CharacterId.GEGAGEDIGEDAGEDAGO,
  CharacterId.MEOWL,
  CharacterId.STRAWBERRY_ELEPHANT,
  CharacterId.MATEO_O_ALGO,
  CharacterId.GRIMACE,
];

export interface NightRuleSet {
  personality: string;
  apparitionMinCooldown: number;
  apparitionMaxCooldown: number;
  apparitionCameraChance: number;
  apparitionFirstTutorial: boolean;
  maxSabotagedDoors: number;
  storageLootBudget: number;
  strawberrySignalHour: number;
  needDrainMult: number;
  meowlMult: number;
}

export const NIGHT_RULES: Record<Exclude<NightId, 'custom'>, NightRuleSet> = {
  1: {
    personality: 'Introdução e aprendizado dos ambientes',
    apparitionMinCooldown: 85,
    apparitionMaxCooldown: 140,
    apparitionCameraChance: 0.2,
    apparitionFirstTutorial: true,
    maxSabotagedDoors: 1,
    storageLootBudget: 4,
    strawberrySignalHour: 99,
    needDrainMult: 0.92,
    meowlMult: 0.85,
  },
  2: {
    personality: 'Novos padrões e chegada sinalizada do Strawberry Elephant',
    apparitionMinCooldown: 70,
    apparitionMaxCooldown: 120,
    apparitionCameraChance: 0.3,
    apparitionFirstTutorial: true,
    maxSabotagedDoors: 1,
    storageLootBudget: 4,
    strawberrySignalHour: 0.65,
    needDrainMult: 1.0,
    meowlMult: 1.0,
  },
  3: {
    personality: 'Combinação de ameaças: câmeras, pedido e rondas',
    apparitionMinCooldown: 58,
    apparitionMaxCooldown: 105,
    apparitionCameraChance: 0.42,
    apparitionFirstTutorial: false,
    maxSabotagedDoors: 2,
    storageLootBudget: 3,
    strawberrySignalHour: 0.5,
    needDrainMult: 1.08,
    meowlMult: 1.12,
  },
  4: {
    personality: 'Encontros variados e pistas mais sutis',
    apparitionMinCooldown: 50,
    apparitionMaxCooldown: 90,
    apparitionCameraChance: 0.5,
    apparitionFirstTutorial: false,
    maxSabotagedDoors: 2,
    storageLootBudget: 3,
    strawberrySignalHour: 0.35,
    needDrainMult: 1.15,
    meowlMult: 1.22,
  },
  5: {
    personality: 'Noite final: sinergia intensa de todos os perigos',
    apparitionMinCooldown: 42,
    apparitionMaxCooldown: 78,
    apparitionCameraChance: 0.58,
    apparitionFirstTutorial: false,
    maxSabotagedDoors: 2,
    storageLootBudget: 2,
    strawberrySignalHour: 0.25,
    needDrainMult: 1.22,
    meowlMult: 1.32,
  },
  6: {
    personality: 'NIGHTMARE NIGHT: versões Nightmare, interferência e recursos escassos',
    apparitionMinCooldown: 38,
    apparitionMaxCooldown: 70,
    apparitionCameraChance: 0.62,
    apparitionFirstTutorial: false,
    maxSabotagedDoors: 3,
    storageLootBudget: 1,
    strawberrySignalHour: 0.14,
    needDrainMult: 1.34,
    meowlMult: 1.44,
  },
};

/**
 * Probabilidades e cooldowns configuráveis dos 7 personagens secretos.
 * USO ESTRITAMENTE INTERNO DO MOTOR — nunca exibir em menus, galeria ou tutoriais!
 */
export const SECRET_CHARACTER_RATES: Record<
  SecretCharacterId,
  { minCooldownSec: number; maxCooldownSec: number; chance: number; minHour: number }
> = {
  troll_face: { minCooldownSec: 55, maxCooldownSec: 95, chance: 0.42, minHour: 0.18 },
  cara_virando_po: { minCooldownSec: 45, maxCooldownSec: 85, chance: 0.48, minHour: 0.22 },
  nyan_cat: { minCooldownSec: 95, maxCooldownSec: 175, chance: 0.28, minHour: 0.45 },
  doge: { minCooldownSec: 65, maxCooldownSec: 115, chance: 0.38, minHour: 0.12 },
  pepe_frog: { minCooldownSec: 70, maxCooldownSec: 125, chance: 0.36, minHour: 0.25 },
  cheems: { minCooldownSec: 68, maxCooldownSec: 120, chance: 0.38, minHour: 0.15 },
  big_knuckles: { minCooldownSec: 78, maxCooldownSec: 138, chance: 0.33, minHour: 0.35 },
  gatola_cartola: { minCooldownSec: 9999, maxCooldownSec: 9999, chance: 0, minHour: 1 },
};

/** Presets de agressividade (0–20) das 5 noites oficiais. */
export const NIGHT_PRESETS: Record<Exclude<NightId, 'custom'>, {
  title: string;
  subtitle: string;
  levels: Record<CharacterId, number>;
}> = {
  1: {
    title: 'Noite 1',
    subtitle: 'Introdução às mecânicas, ambientes e primeiros encontros',
    levels: {
      [CharacterId.OIIAIOIIIAI]: 4,
      [CharacterId.LIXEIRA_FREDDY]: 5,
      [CharacterId.SKIBIDI_TOILET]: 8,
      [CharacterId.SMURF_CAT]: 4,
      [CharacterId.GEGAGEDIGEDAGEDAGO]: 7,
      [CharacterId.MEOWL]: 4,
      [CharacterId.STRAWBERRY_ELEPHANT]: 0,
      [CharacterId.MATEO_O_ALGO]: 3,
      [CharacterId.GRIMACE]: 6,
    },
  },
  2: {
    title: 'Noite 2',
    subtitle: 'Novos padrões e chegada sinalizada do Strawberry Elephant',
    levels: {
      [CharacterId.OIIAIOIIIAI]: 7,
      [CharacterId.LIXEIRA_FREDDY]: 8,
      [CharacterId.SKIBIDI_TOILET]: 11,
      [CharacterId.SMURF_CAT]: 7,
      [CharacterId.GEGAGEDIGEDAGEDAGO]: 10,
      [CharacterId.MEOWL]: 8,
      [CharacterId.STRAWBERRY_ELEPHANT]: 6,
      [CharacterId.MATEO_O_ALGO]: 7,
      [CharacterId.GRIMACE]: 9,
    },
  },
  3: {
    title: 'Noite 3',
    subtitle: 'Combinação de ameaças, câmeras, som e gestão de recursos',
    levels: {
      [CharacterId.OIIAIOIIIAI]: 10,
      [CharacterId.LIXEIRA_FREDDY]: 11,
      [CharacterId.SKIBIDI_TOILET]: 13,
      [CharacterId.SMURF_CAT]: 10,
      [CharacterId.GEGAGEDIGEDAGEDAGO]: 13,
      [CharacterId.MEOWL]: 11,
      [CharacterId.STRAWBERRY_ELEPHANT]: 10,
      [CharacterId.MATEO_O_ALGO]: 10,
      [CharacterId.GRIMACE]: 12,
    },
  },
  4: {
    title: 'Noite 4',
    subtitle: 'Encontros variados, sabotagens e pistas mais sutis',
    levels: {
      [CharacterId.OIIAIOIIIAI]: 14,
      [CharacterId.LIXEIRA_FREDDY]: 14,
      [CharacterId.SKIBIDI_TOILET]: 16,
      [CharacterId.SMURF_CAT]: 13,
      [CharacterId.GEGAGEDIGEDAGEDAGO]: 15,
      [CharacterId.MEOWL]: 14,
      [CharacterId.STRAWBERRY_ELEPHANT]: 14,
      [CharacterId.MATEO_O_ALGO]: 13,
      [CharacterId.GRIMACE]: 14,
    },
  },
  5: {
    title: 'Noite 5',
    subtitle: 'Desafio máximo combinando os 9 memes oficiais',
    levels: {
      [CharacterId.OIIAIOIIIAI]: 17,
      [CharacterId.LIXEIRA_FREDDY]: 17,
      [CharacterId.SKIBIDI_TOILET]: 18,
      [CharacterId.SMURF_CAT]: 16,
      [CharacterId.GEGAGEDIGEDAGEDAGO]: 18,
      [CharacterId.MEOWL]: 17,
      [CharacterId.STRAWBERRY_ELEPHANT]: 17,
      [CharacterId.MATEO_O_ALGO]: 16,
      [CharacterId.GRIMACE]: 17,
    },
  },
  6: {
    title: 'NIGHTMARE NIGHT',
    subtitle: 'Sexta noite especial com versões Nightmare dos 9 personagens',
    levels: {
      [CharacterId.OIIAIOIIIAI]: 19,
      [CharacterId.LIXEIRA_FREDDY]: 19,
      [CharacterId.SKIBIDI_TOILET]: 20,
      [CharacterId.SMURF_CAT]: 18,
      [CharacterId.GEGAGEDIGEDAGEDAGO]: 20,
      [CharacterId.MEOWL]: 19,
      [CharacterId.STRAWBERRY_ELEPHANT]: 19,
      [CharacterId.MATEO_O_ALGO]: 19,
      [CharacterId.GRIMACE]: 19,
    },
  },
};

export function createDefaultCustomLevels(): Record<CharacterId, number> {
  return {
    [CharacterId.OIIAIOIIIAI]: 10,
    [CharacterId.LIXEIRA_FREDDY]: 10,
    [CharacterId.SKIBIDI_TOILET]: 10,
    [CharacterId.SMURF_CAT]: 10,
    [CharacterId.GEGAGEDIGEDAGEDAGO]: 10,
    [CharacterId.MEOWL]: 10,
    [CharacterId.STRAWBERRY_ELEPHANT]: 10,
    [CharacterId.MATEO_O_ALGO]: 10,
    [CharacterId.GRIMACE]: 10,
  };
}

export function formatGameTime(gameHour: number): string {
  const clamped = Math.max(0, Math.min(6, gameHour));
  const totalMinutes = Math.floor(clamped * 60);
  const hour24 = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  const displayHour = hour24 === 0 ? 12 : hour24;
  if (hour24 >= 6) return '6:00 AM';
  return `${displayHour}:${String(mins).padStart(2, '0')} AM`;
}

export function formatCountdown(sec: number): string {
  const s = Math.max(0, Math.ceil(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}
