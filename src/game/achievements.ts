/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  AchievementCategory,
  AchievementDef,
  AchievementRarity,
  AchievementsSaveData,
  CharacterId,
  NightId,
  RoomId,
  SecretCharacterId,
} from './types';

export const ACHIEVEMENTS_SCHEMA_VERSION = 1;

export const MAIN_EXPLORABLE_ROOMS: RoomId[] = [
  'office',
  'hall',
  'kitchen',
  'bathroom',
  'meowl_room',
  'storage',
  'corridor',
  'mateo_room',
];

export const ACHIEVEMENT_CATEGORY_ORDER: AchievementCategory[] = [
  'progression',
  'survival',
  'exploration',
  'characters',
  'skill',
  'secrets',
];

export const ACHIEVEMENT_CATEGORY_LABELS: Record<AchievementCategory, string> = {
  progression: 'Progressão',
  survival: 'Sobrevivência',
  exploration: 'Exploração',
  characters: 'Personagens',
  skill: 'Habilidade',
  secrets: 'Segredos',
};

export const ACHIEVEMENT_RARITY_LABELS: Record<AchievementRarity, string> = {
  common: 'Comum',
  rare: 'Rara',
  epic: 'Épica',
  legendary: 'Lendária',
};

export const ACHIEVEMENT_RARITY_COLORS: Record<
  AchievementRarity,
  { border: string; badge: string; text: string; glow: string; bar: string }
> = {
  common: {
    border: 'border-zinc-500/45',
    badge: 'bg-zinc-800/90 text-zinc-200 border-zinc-500/40',
    text: 'text-zinc-200',
    glow: 'from-zinc-700/15 to-transparent',
    bar: 'bg-zinc-400',
  },
  rare: {
    border: 'border-sky-400/50',
    badge: 'bg-sky-950/90 text-sky-300 border-sky-400/45',
    text: 'text-sky-300',
    glow: 'from-sky-500/18 to-transparent',
    bar: 'bg-sky-400',
  },
  epic: {
    border: 'border-violet-400/55',
    badge: 'bg-violet-950/90 text-violet-300 border-violet-400/50',
    text: 'text-violet-300',
    glow: 'from-violet-500/20 to-transparent',
    bar: 'bg-violet-400',
  },
  legendary: {
    border: 'border-amber-400/65',
    badge: 'bg-amber-950/90 text-amber-300 border-amber-400/55',
    text: 'text-amber-300',
    glow: 'from-amber-500/22 to-transparent',
    bar: 'bg-amber-400',
  },
};

/**
 * 30 conquistas oficiais 100% vinculadas a mecânicas reais do MEME SWEET SHOP.
 * Nenhuma conquista depende de funcionalidade inexistente ou pode ser obtida por abrir menus.
 */
export const ACHIEVEMENT_DEFS: AchievementDef[] = [
  // === PROGRESSÃO (5) ===
  {
    id: 'first_night',
    title: 'Primeira Noite',
    description: 'Sobreviva à Noite 1 até às 6:00 AM.',
    category: 'progression',
    rarity: 'common',
    icon: 'moon',
  },
  {
    id: 'survivor_3',
    title: 'Sobrevivente',
    description: 'Complete 3 noites oficiais diferentes.',
    category: 'progression',
    rarity: 'rare',
    icon: 'shield',
    goal: 3,
    progressKey: 'official_nights_won',
    progressKind: 'set',
  },
  {
    id: 'end_of_dawn',
    title: 'O Fim da Madrugada',
    description: 'Conclua a Noite 5 até às 6:00 AM.',
    category: 'progression',
    rarity: 'legendary',
    icon: 'crown',
  },
  {
    id: 'campaign_complete',
    title: 'Mestre do Turno',
    description: 'Conclua todas as 5 noites oficiais na campanha.',
    category: 'progression',
    rarity: 'legendary',
    icon: 'medal',
    goal: 5,
    progressKey: 'official_nights_won',
    progressKind: 'set',
  },
  {
    id: 'custom_challenger',
    title: 'Noite Sob Medida',
    description: 'Sobreviva até às 6:00 AM em uma Noite Personalizada.',
    category: 'progression',
    rarity: 'rare',
    icon: 'sliders',
  },

  // === SOBREVIVÊNCIA (4) ===
  {
    id: 'still_alive',
    title: 'Ainda Estou Vivo',
    description: 'Chegue às 6:00 AM em qualquer noite sem morrer.',
    category: 'survival',
    rarity: 'common',
    icon: 'heart_pulse',
  },
  {
    id: 'order_master',
    title: 'Pedido Entregue',
    description: 'Conclua o Pedido das 3:00 AM dentro do prazo.',
    category: 'survival',
    rarity: 'rare',
    icon: 'clock',
  },
  {
    id: 'close_call',
    title: 'Por Um Fio',
    description: 'Termine uma noite com saúde em 30% ou menos sem morrer.',
    category: 'survival',
    rarity: 'epic',
    icon: 'flame',
  },
  {
    id: 'well_kept',
    title: 'Turno Impecável',
    description: 'Vença uma noite com saúde, fome e sede acima de 50% e banheiro abaixo de 65%.',
    category: 'survival',
    rarity: 'epic',
    icon: 'sparkles',
  },

  // === EXPLORAÇÃO (5) ===
  {
    id: 'explorer',
    title: 'Explorador',
    description: 'Visite todos os 8 ambientes principais do estabelecimento.',
    category: 'exploration',
    rarity: 'rare',
    icon: 'compass',
    goal: MAIN_EXPLORABLE_ROOMS.length,
    progressKey: 'rooms_visited',
    progressKind: 'set',
  },
  {
    id: 'storage_hunter',
    title: 'Vasculhador do Depósito',
    description: 'Vasculhe todos os 7 recipientes diferentes do Depósito.',
    category: 'exploration',
    rarity: 'common',
    icon: 'search',
    goal: 7,
    progressKey: 'storage_searched',
    progressKind: 'set',
  },
  {
    id: 'crowbar_finder',
    title: 'Ferramenta Certa',
    description: 'Encontre e recolha o pé de cabra escondido na loja.',
    category: 'exploration',
    rarity: 'rare',
    icon: 'wrench',
  },
  {
    id: 'detective',
    title: 'Detetive',
    description: 'Encontre e inspecione o Crachá NASA do Mateo O. Algo.',
    category: 'exploration',
    rarity: 'rare',
    icon: 'badge',
  },
  {
    id: 'cam_watcher',
    title: 'Vigilante das Câmeras',
    description: 'Observe 6 câmeras de segurança diferentes durante as noites.',
    category: 'exploration',
    rarity: 'common',
    icon: 'camera',
    goal: 6,
    progressKey: 'cameras_viewed',
    progressKind: 'set',
  },

  // === PERSONAGENS (9) ===
  {
    id: 'dont_look_back',
    title: 'Não Olhe Para Trás',
    description: 'Escape do evento giratório do OIIAIOIIIAI.',
    category: 'characters',
    rarity: 'common',
    icon: 'cat_spin',
  },
  {
    id: 'trash_friend',
    title: 'Amigo da Lixeira',
    description: 'Alimente a Lixeira Freddy Fazbear com lixo para torná-la aliada.',
    category: 'characters',
    rarity: 'rare',
    icon: 'trash_bear',
  },
  {
    id: 'freddy_wall_survive',
    title: 'Encarando a Parede',
    description: 'Sobreviva ao ataque da Lixeira Freddy encarando uma parede até o 2º grito.',
    category: 'characters',
    rarity: 'rare',
    icon: 'wall_eye',
  },
  {
    id: 'toilet_fearless',
    title: 'Sem Medo do Banheiro',
    description: 'Supere um encontro com o Skibidi Toilet na luta ou na descarga.',
    category: 'characters',
    rarity: 'common',
    icon: 'toilet',
  },
  {
    id: 'eyes_open',
    title: 'Olhos Abertos',
    description: 'Identifique e afaste o Smurf Cat quando surgir em uma câmera.',
    category: 'characters',
    rarity: 'rare',
    icon: 'mushroom',
  },
  {
    id: 'twelve_nuggets',
    title: 'Doze Nuggets',
    description: 'Escolha um nugget seguro com o GEGAGEDIGEDAGEDAGO disfarçado na bandeja.',
    category: 'characters',
    rarity: 'common',
    icon: 'nugget',
  },
  {
    id: 'cat_fed',
    title: 'Gato Alimentado',
    description: 'Alimente Meowl corretamente usando Nuggets em seu quarto.',
    category: 'characters',
    rarity: 'common',
    icon: 'wing_cat',
  },
  {
    id: 'keys_recovered',
    title: 'Chaves Recuperadas',
    description: 'Recupere a chave roubada pelo Mateo O. Algo.',
    category: 'characters',
    rarity: 'rare',
    icon: 'key',
  },
  {
    id: 'elephant_defeated',
    title: 'Elefante Derrotado',
    description: 'Vença o Strawberry Elephant em combate.',
    category: 'characters',
    rarity: 'epic',
    icon: 'elephant',
  },

  // === HABILIDADE (3) ===
  {
    id: 'nugget_streak',
    title: 'Olho de Águia',
    description: 'Resolva corretamente o desafio dos 12 nuggets com impostor 3 vezes.',
    category: 'skill',
    rarity: 'epic',
    icon: 'target',
    goal: 3,
    progressKey: 'nugget_impostor_wins',
    progressKind: 'counter',
  },
  {
    id: 'clean_crowbar_ko',
    title: 'Golpe Decisivo',
    description: 'Derrote o Strawberry Elephant usando o pé de cabra.',
    category: 'skill',
    rarity: 'rare',
    icon: 'hammer',
  },
  {
    id: 'veteran_survivor',
    title: 'Veterano das Ameaças',
    description: 'Supere encontros de 6 entidades diferentes da loja.',
    category: 'skill',
    rarity: 'epic',
    icon: 'medal',
    goal: 6,
    progressKey: 'threats_overcome',
    progressKind: 'set',
  },

  // === SECRETAS (4 — ocultas até desbloqueio!) ===
  {
    id: 'did_you_see_that',
    title: 'Você Viu Aquilo?',
    description: 'Você encontrou A Aparição e a viu se desfazer na escuridão.',
    category: 'secrets',
    rarity: 'epic',
    icon: 'ghost',
    secret: true,
  },
  {
    id: 'not_normal_shake',
    title: 'Não Era Um Milkshake Normal',
    description: 'Você bebeu um Milkshake contaminado e despertou a anomalia roxa do Grimace.',
    category: 'secrets',
    rarity: 'rare',
    icon: 'shake',
    secret: true,
  },
  {
    id: 'silent_discipline',
    title: 'Silêncio e Escuridão',
    description: 'Você permaneceu imóvel com a lanterna desligada até dissipar A Aparição.',
    category: 'secrets',
    rarity: 'epic',
    icon: 'eye_off',
    secret: true,
  },
  {
    id: 'hidden_note',
    title: 'Recado nas Caixas',
    description: 'Você encontrou o bilhete misterioso escondido no Depósito.',
    category: 'secrets',
    rarity: 'rare',
    icon: 'note',
    secret: true,
  },

  // === 7 PERSONAGENS SECRETOS (NUNCA revelados antes da descoberta!) ===
  {
    id: 'secret_troll_face',
    title: 'Troll Face',
    description: 'Você encarou o sorriso travesso e desarmou a armadilha do Troll Face.',
    category: 'secrets',
    rarity: 'epic',
    icon: 'collector_star',
    secret: true,
  },
  {
    id: 'secret_cara_po',
    title: 'Cara Virando Pó',
    description: 'Você encontrou o Cara Virando Pó e testemunhou sua manifestação se desfazer em cinzas.',
    category: 'secrets',
    rarity: 'epic',
    icon: 'collector_star',
    secret: true,
  },
  {
    id: 'secret_nyan_cat',
    title: 'Nyan Cat',
    description: 'Você presenciou o raríssimo voo luminoso do Nyan Cat cruzando a loja.',
    category: 'secrets',
    rarity: 'legendary',
    icon: 'collector_star',
    secret: true,
  },
  {
    id: 'secret_doge',
    title: 'Doge',
    description: 'Você encontrou e cumprimentou Doge durante o turno da madrugada.',
    category: 'secrets',
    rarity: 'rare',
    icon: 'collector_star',
    secret: true,
  },
  {
    id: 'secret_pepe_frog',
    title: 'Pepe the Frog',
    description: 'Você encontrou Pepe the Frog em silêncio e ofereceu um momento de conforto.',
    category: 'secrets',
    rarity: 'rare',
    icon: 'collector_star',
    secret: true,
  },
  {
    id: 'secret_cheems',
    title: 'Cheems',
    description: 'Você encontrou Cheems observando em silêncio e recebeu um presente inesperado.',
    category: 'secrets',
    rarity: 'rare',
    icon: 'collector_star',
    secret: true,
  },
  {
    id: 'secret_big_knuckles',
    title: 'Big Knuckles',
    description: 'Você encontrou Big Knuckles patrulhando a loja e indicou o caminho.',
    category: 'secrets',
    rarity: 'epic',
    icon: 'collector_star',
    secret: true,
  },
  {
    id: 'secret_gatola_cartola',
    title: 'Gatola da Cartola',
    description: 'Você chegou ao final falso das 6:00 AM na Noite 6 e despertou o 8º personagem secreto.',
    category: 'secrets',
    rarity: 'legendary',
    icon: 'nightmare_skull',
    secret: true,
  },
  {
    id: 'gatola_defeated',
    title: 'O Mestre Perdeu',
    description: 'Derrote o Gatola da Cartola na batalha final ao som de "O Prêmio é Sua Vida".',
    category: 'secrets',
    rarity: 'legendary',
    icon: 'nightmare_flame',
    secret: true,
  },
  {
    id: 'impossible_collector',
    title: 'O Colecionador do Impossível',
    description: 'Encontre todos os 8 personagens secretos escondidos em MEME SWEET SHOP.',
    category: 'secrets',
    rarity: 'legendary',
    icon: 'collector_star',
    goal: 8,
    progressKey: 'secrets_found',
    progressKind: 'set',
  },

  // === NIGHTMARE NIGHT (NOITE 6) ===
  {
    id: 'nightmare_begins',
    title: 'Pesadelo Começou',
    description: 'Desbloqueie a sexta noite especial: NIGHTMARE NIGHT.',
    category: 'progression',
    rarity: 'epic',
    icon: 'nightmare_skull',
  },
  {
    id: 'nightmare_survivor',
    title: 'Sobrevivente do Pesadelo',
    description: 'Sobreviva à NIGHTMARE NIGHT (Noite 6) até às 6:00 AM.',
    category: 'progression',
    rarity: 'legendary',
    icon: 'nightmare_flame',
  },
  {
    id: 'no_mercy',
    title: 'Sem Misericórdia',
    description: 'Conclua a sexta noite (NIGHTMARE NIGHT) sem morrer na tentativa.',
    category: 'skill',
    rarity: 'legendary',
    icon: 'nightmare_shield',
  },
  {
    id: 'know_your_moves',
    title: 'Conheço Seus Movimentos',
    description: 'Supere 5 desafios das versões Nightmare durante a sexta noite.',
    category: 'skill',
    rarity: 'epic',
    icon: 'nightmare_skull',
    goal: 5,
    progressKey: 'nightmare_challenges',
    progressKind: 'counter',
  },
];

export type AchievementGameEvent =
  | {
      type: 'night_victory';
      nightId: NightId;
      health: number;
      hunger: number;
      thirst: number;
      bathroom: number;
      nightmareCleanRun?: boolean;
    }
  | { type: 'order_completed' }
  | { type: 'room_visited'; room: RoomId }
  | { type: 'storage_searched'; containerId: string }
  | { type: 'crowbar_picked' }
  | { type: 'mateo_clue_found' }
  | { type: 'camera_viewed'; camId: string }
  | { type: 'oiia_escaped' }
  | { type: 'freddy_ally' }
  | { type: 'freddy_wall_survived' }
  | { type: 'skibidi_overcome' }
  | { type: 'smurf_repelled' }
  | { type: 'nugget_safe_with_impostor' }
  | { type: 'meowl_fed' }
  | { type: 'mateo_key_recovered' }
  | { type: 'strawberry_defeated'; usedCrowbar: boolean }
  | { type: 'apparition_dissolved'; obeyed: boolean }
  | { type: 'grimace_shake_drunk' }
  | { type: 'hidden_note_found' }
  | { type: 'secret_discovered'; secretId: SecretCharacterId }
  | { type: 'gatola_defeated' }
  | { type: 'nightmare_unlocked' }
  | { type: 'nightmare_challenge_overcome' };

export function createDefaultAchievementsData(): AchievementsSaveData {
  return {
    version: ACHIEVEMENTS_SCHEMA_VERSION,
    unlocked: {},
    counters: {},
    sets: {},
  };
}

export function normalizeAchievementsData(raw: unknown): AchievementsSaveData {
  if (!raw || typeof raw !== 'object') return createDefaultAchievementsData();
  const obj = raw as Partial<AchievementsSaveData>;
  const validIds = new Set(ACHIEVEMENT_DEFS.map((a) => a.id));

  const unlocked: AchievementsSaveData['unlocked'] = {};
  if (obj.unlocked && typeof obj.unlocked === 'object') {
    for (const [id, rec] of Object.entries(obj.unlocked)) {
      if (validIds.has(id) && rec && typeof rec === 'object' && typeof rec.unlockedAt === 'string') {
        unlocked[id] = { unlockedAt: rec.unlockedAt };
      }
    }
  }

  const counters: Record<string, number> = {};
  if (obj.counters && typeof obj.counters === 'object') {
    for (const [k, v] of Object.entries(obj.counters)) {
      if (typeof v === 'number' && Number.isFinite(v) && v >= 0) {
        counters[k] = Math.floor(v);
      }
    }
  }

  const sets: Record<string, string[]> = {};
  if (obj.sets && typeof obj.sets === 'object') {
    for (const [k, arr] of Object.entries(obj.sets)) {
      if (Array.isArray(arr)) {
        sets[k] = Array.from(new Set(arr.filter((x): x is string => typeof x === 'string')));
      }
    }
  }

  return {
    version: ACHIEVEMENTS_SCHEMA_VERSION,
    unlocked,
    counters,
    sets,
  };
}

function addSetMember(sets: Record<string, string[]>, key: string, member: string): boolean {
  const prev = sets[key] ?? [];
  if (prev.includes(member)) return false;
  sets[key] = [...prev, member];
  return true;
}

function incCounter(counters: Record<string, number>, key: string, by = 1): number {
  const next = (counters[key] ?? 0) + by;
  counters[key] = next;
  return next;
}

function unlockById(
  unlocked: AchievementsSaveData['unlocked'],
  newlyUnlocked: AchievementDef[],
  id: string,
  nowIso: string
): void {
  if (unlocked[id]) return;
  const def = ACHIEVEMENT_DEFS.find((d) => d.id === id);
  if (!def) return;
  unlocked[id] = { unlockedAt: nowIso };
  newlyUnlocked.push(def);
}

/**
 * Processa um evento real do jogo, atualiza contadores/conjuntos progressivos e
 * retorna as novas conquistas desbloqueadas (sem nunca duplicar desbloqueios).
 */
export function applyAchievementEvent(
  prev: AchievementsSaveData,
  event: AchievementGameEvent,
  nowIso = new Date().toISOString()
): { nextData: AchievementsSaveData; newlyUnlocked: AchievementDef[]; changed: boolean } {
  const unlocked = { ...prev.unlocked };
  const counters = { ...prev.counters };
  const sets: Record<string, string[]> = {};
  for (const [k, v] of Object.entries(prev.sets)) sets[k] = [...v];

  const newlyUnlocked: AchievementDef[] = [];
  let stateChanged = false;

  const trackThreat = (threatKey: string) => {
    if (addSetMember(sets, 'threats_overcome', threatKey)) stateChanged = true;
    if ((sets.threats_overcome?.length ?? 0) >= 6) {
      unlockById(unlocked, newlyUnlocked, 'veteran_survivor', nowIso);
    }
  };

  switch (event.type) {
    case 'night_victory': {
      unlockById(unlocked, newlyUnlocked, 'still_alive', nowIso);
      if (event.nightId === 'custom') {
        unlockById(unlocked, newlyUnlocked, 'custom_challenger', nowIso);
      } else if (event.nightId === 6) {
        unlockById(unlocked, newlyUnlocked, 'nightmare_begins', nowIso);
        unlockById(unlocked, newlyUnlocked, 'nightmare_survivor', nowIso);
        if (event.nightmareCleanRun) {
          unlockById(unlocked, newlyUnlocked, 'no_mercy', nowIso);
        }
      } else {
        if (addSetMember(sets, 'official_nights_won', String(event.nightId))) stateChanged = true;
        if (event.nightId === 1) unlockById(unlocked, newlyUnlocked, 'first_night', nowIso);
        if (event.nightId === 5) {
          unlockById(unlocked, newlyUnlocked, 'end_of_dawn', nowIso);
          unlockById(unlocked, newlyUnlocked, 'nightmare_begins', nowIso);
        }
        const wonCount = sets.official_nights_won?.length ?? 0;
        if (wonCount >= 3) unlockById(unlocked, newlyUnlocked, 'survivor_3', nowIso);
        if (wonCount >= 5) unlockById(unlocked, newlyUnlocked, 'campaign_complete', nowIso);
      }
      if (event.health <= 30) {
        unlockById(unlocked, newlyUnlocked, 'close_call', nowIso);
      }
      if (event.health > 50 && event.hunger > 50 && event.thirst > 50 && event.bathroom < 65) {
        unlockById(unlocked, newlyUnlocked, 'well_kept', nowIso);
      }
      break;
    }
    case 'order_completed':
      unlockById(unlocked, newlyUnlocked, 'order_master', nowIso);
      break;
    case 'room_visited': {
      if (MAIN_EXPLORABLE_ROOMS.includes(event.room)) {
        if (addSetMember(sets, 'rooms_visited', event.room)) stateChanged = true;
        if ((sets.rooms_visited?.length ?? 0) >= MAIN_EXPLORABLE_ROOMS.length) {
          unlockById(unlocked, newlyUnlocked, 'explorer', nowIso);
        }
      }
      break;
    }
    case 'storage_searched': {
      if (addSetMember(sets, 'storage_searched', event.containerId)) stateChanged = true;
      if ((sets.storage_searched?.length ?? 0) >= 7) {
        unlockById(unlocked, newlyUnlocked, 'storage_hunter', nowIso);
      }
      break;
    }
    case 'crowbar_picked':
      unlockById(unlocked, newlyUnlocked, 'crowbar_finder', nowIso);
      break;
    case 'mateo_clue_found':
      unlockById(unlocked, newlyUnlocked, 'detective', nowIso);
      break;
    case 'camera_viewed': {
      if (addSetMember(sets, 'cameras_viewed', event.camId)) stateChanged = true;
      if ((sets.cameras_viewed?.length ?? 0) >= 6) {
        unlockById(unlocked, newlyUnlocked, 'cam_watcher', nowIso);
      }
      break;
    }
    case 'oiia_escaped':
      unlockById(unlocked, newlyUnlocked, 'dont_look_back', nowIso);
      trackThreat(CharacterId.OIIAIOIIIAI);
      break;
    case 'freddy_ally':
      unlockById(unlocked, newlyUnlocked, 'trash_friend', nowIso);
      trackThreat(CharacterId.LIXEIRA_FREDDY);
      break;
    case 'freddy_wall_survived':
      unlockById(unlocked, newlyUnlocked, 'freddy_wall_survive', nowIso);
      trackThreat(CharacterId.LIXEIRA_FREDDY);
      break;
    case 'skibidi_overcome':
      unlockById(unlocked, newlyUnlocked, 'toilet_fearless', nowIso);
      trackThreat(CharacterId.SKIBIDI_TOILET);
      break;
    case 'smurf_repelled':
      unlockById(unlocked, newlyUnlocked, 'eyes_open', nowIso);
      trackThreat(CharacterId.SMURF_CAT);
      break;
    case 'nugget_safe_with_impostor': {
      unlockById(unlocked, newlyUnlocked, 'twelve_nuggets', nowIso);
      const count = incCounter(counters, 'nugget_impostor_wins', 1);
      stateChanged = true;
      if (count >= 3) unlockById(unlocked, newlyUnlocked, 'nugget_streak', nowIso);
      trackThreat(CharacterId.GEGAGEDIGEDAGEDAGO);
      break;
    }
    case 'meowl_fed':
      unlockById(unlocked, newlyUnlocked, 'cat_fed', nowIso);
      trackThreat(CharacterId.MEOWL);
      break;
    case 'mateo_key_recovered':
      unlockById(unlocked, newlyUnlocked, 'keys_recovered', nowIso);
      trackThreat(CharacterId.MATEO_O_ALGO);
      break;
    case 'strawberry_defeated':
      unlockById(unlocked, newlyUnlocked, 'elephant_defeated', nowIso);
      if (event.usedCrowbar) unlockById(unlocked, newlyUnlocked, 'clean_crowbar_ko', nowIso);
      trackThreat(CharacterId.STRAWBERRY_ELEPHANT);
      break;
    case 'apparition_dissolved':
      unlockById(unlocked, newlyUnlocked, 'did_you_see_that', nowIso);
      if (event.obeyed) unlockById(unlocked, newlyUnlocked, 'silent_discipline', nowIso);
      trackThreat('apparition');
      break;
    case 'grimace_shake_drunk':
      unlockById(unlocked, newlyUnlocked, 'not_normal_shake', nowIso);
      break;
    case 'hidden_note_found':
      unlockById(unlocked, newlyUnlocked, 'hidden_note', nowIso);
      break;
    case 'secret_discovered': {
      const secretMap: Record<SecretCharacterId, string> = {
        troll_face: 'secret_troll_face',
        cara_virando_po: 'secret_cara_po',
        nyan_cat: 'secret_nyan_cat',
        doge: 'secret_doge',
        pepe_frog: 'secret_pepe_frog',
        cheems: 'secret_cheems',
        big_knuckles: 'secret_big_knuckles',
        gatola_cartola: 'secret_gatola_cartola',
      };
      unlockById(unlocked, newlyUnlocked, secretMap[event.secretId], nowIso);
      if (addSetMember(sets, 'secrets_found', event.secretId)) stateChanged = true;
      if ((sets.secrets_found?.length ?? 0) >= 8) {
        unlockById(unlocked, newlyUnlocked, 'impossible_collector', nowIso);
      }
      break;
    }
    case 'gatola_defeated':
      unlockById(unlocked, newlyUnlocked, 'gatola_defeated', nowIso);
      break;
    case 'nightmare_unlocked':
      unlockById(unlocked, newlyUnlocked, 'nightmare_begins', nowIso);
      break;
    case 'nightmare_challenge_overcome': {
      const count = incCounter(counters, 'nightmare_challenges', 1);
      stateChanged = true;
      if (count >= 5) unlockById(unlocked, newlyUnlocked, 'know_your_moves', nowIso);
      break;
    }
  }

  const changed = stateChanged || newlyUnlocked.length > 0;
  return {
    nextData: changed
      ? {
          version: ACHIEVEMENTS_SCHEMA_VERSION,
          unlocked,
          counters,
          sets,
        }
      : prev,
    newlyUnlocked,
    changed,
  };
}

/**
 * Garante coerência retroativa: se o jogador já venceu noites no save antes
 * do sistema de conquistas existir, popula o conjunto official_nights_won
 * (sem disparar falsos toasts ao abrir menus!).
 */
export function syncLegacyWinsIntoAchievements(
  data: AchievementsSaveData,
  completedNights: number[]
): AchievementsSaveData {
  if (completedNights.length === 0) return data;
  const officialOnly = completedNights.filter((n) => n >= 1 && n <= 5).map(String);
  if (officialOnly.length === 0) return data;
  const sets: Record<string, string[]> = { ...data.sets };
  const prevSet = sets.official_nights_won ?? [];
  const merged = Array.from(new Set([...prevSet, ...officialOnly])).sort();
  if (merged.length === prevSet.length) return data;
  sets.official_nights_won = merged;
  return { ...data, sets };
}

export interface AchievementProgressItem {
  def: AchievementDef;
  unlocked: boolean;
  unlockedAt: string | null;
  current: number;
  goal: number | null;
  hiddenSecret: boolean;
}

export function getAchievementsSummary(data: AchievementsSaveData): {
  unlockedCount: number;
  totalCount: number;
  percent: number;
  items: AchievementProgressItem[];
} {
  const items: AchievementProgressItem[] = ACHIEVEMENT_DEFS.map((def) => {
    const rec = data.unlocked[def.id];
    const unlocked = Boolean(rec);
    let current = unlocked ? (def.goal ?? 1) : 0;
    if (def.progressKey && def.goal) {
      current =
        def.progressKind === 'set'
          ? Math.min(def.goal, data.sets[def.progressKey]?.length ?? 0)
          : Math.min(def.goal, data.counters[def.progressKey] ?? 0);
    }
    return {
      def,
      unlocked,
      unlockedAt: rec?.unlockedAt ?? null,
      current,
      goal: def.goal ?? null,
      hiddenSecret: Boolean(def.secret && !unlocked),
    };
  });

  const unlockedCount = items.filter((i) => i.unlocked).length;
  const totalCount = items.length;
  const percent = totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0;
  return { unlockedCount, totalCount, percent, items };
}
