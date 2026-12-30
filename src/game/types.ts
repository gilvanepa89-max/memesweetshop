/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum GamePhase {
  MENU = 'MENU',
  PLAYING = 'PLAYING',
  JUMPSCARE = 'JUMPSCARE',
  GAME_OVER = 'GAME_OVER',
  VICTORY = 'VICTORY',
}

/** Os 9 personagens oficiais do MEME SWEET SHOP (GEGAGEDIGEDAGEDAGO = Nugget). */
export enum CharacterId {
  OIIAIOIIIAI = 'oiiaioiiiai',
  LIXEIRA_FREDDY = 'lixeira_freddy',
  SKIBIDI_TOILET = 'skibidi_toilet',
  SMURF_CAT = 'smurf_cat',
  GEGAGEDIGEDAGEDAGO = 'gegagedigedagedago',
  MEOWL = 'meowl',
  STRAWBERRY_ELEPHANT = 'strawberry_elephant',
  MATEO_O_ALGO = 'mateo_o_algo',
  GRIMACE = 'grimace',
}

export enum ItemType {
  NUGGETS = 'nuggets',
  WATER = 'water',
  MILKSHAKE = 'milkshake',
  CROWBAR = 'crowbar',
  KEY = 'key',
  TRASH = 'trash',
}

export type NightId = 1 | 2 | 3 | 4 | 5 | 6 | 'custom';

export type PlayMode = '3d' | '2d';

/** Os 8 personagens secretos (adicionais aos 9 oficiais — NUNCA revelados antes da descoberta). */
export type SecretCharacterId =
  | 'troll_face'
  | 'cara_virando_po'
  | 'nyan_cat'
  | 'doge'
  | 'pepe_frog'
  | 'cheems'
  | 'big_knuckles'
  | 'gatola_cartola';

export interface SecretEncounterHudState {
  active: boolean;
  /** Dica sutil sem revelar o nome do personagem secreto. */
  hint: string | null;
  progress: number; // 0..1
  tone: 'neutral' | 'alert' | 'calm';
  /** Intensidade de filtro visual sutil (ex.: arco-íris suave, cinza). */
  mood: 'none' | 'rainbow' | 'mono' | 'gold' | 'green' | 'crimson';
}

export type RoomId =
  | 'office'
  | 'hall'
  | 'kitchen'
  | 'bathroom'
  | 'meowl_room'
  | 'storage'
  | 'corridor'
  | 'mateo_room'
  | 'grimace_void';

export type CameraId =
  | 'cam_office'
  | 'cam_hall'
  | 'cam_kitchen'
  | 'cam_bathroom'
  | 'cam_meowl'
  | 'cam_storage'
  | 'cam_corridor'
  | 'cam_mateo';

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

export interface InventoryItem {
  id: string;
  type: ItemType;
  label: string;
  quantity: number;
  /** Metadado oculto usado para distinguir o Grimace Shake sem mostrar aviso. */
  contaminated?: boolean;
  /** Chave vinculada a uma porta sabotada. */
  doorId?: string;
}

export interface Keybinds {
  forward: string;
  backward: string;
  left: string;
  right: string;
  interact: string;
  inventory: string;
  camera: string;
  flashlight: string;
  action: string;
}

export type GuardDevice = 'phone' | 'tablet' | 'pc';

export interface GameSettings {
  volume: number;
  muted: boolean;
  mouseSensitivity: number;
  keybinds: Keybinds;
  customFreddyAudioName?: string;
  narratorEnabled?: boolean;
  narratorRate?: number;
  guardDevice?: GuardDevice;
}

export type AchievementCategory =
  | 'progression'
  | 'survival'
  | 'exploration'
  | 'characters'
  | 'secrets'
  | 'skill';

export type AchievementRarity = 'common' | 'rare' | 'epic' | 'legendary';

export type AchievementIconKey =
  | 'moon'
  | 'heart_pulse'
  | 'shield'
  | 'crown'
  | 'sliders'
  | 'clock'
  | 'flame'
  | 'sparkles'
  | 'compass'
  | 'search'
  | 'wrench'
  | 'badge'
  | 'camera'
  | 'cat_spin'
  | 'trash_bear'
  | 'wall_eye'
  | 'toilet'
  | 'mushroom'
  | 'nugget'
  | 'wing_cat'
  | 'key'
  | 'elephant'
  | 'target'
  | 'hammer'
  | 'medal'
  | 'ghost'
  | 'shake'
  | 'eye_off'
  | 'note'
  | 'secret_lock'
  | 'nightmare_skull'
  | 'nightmare_flame'
  | 'nightmare_shield'
  | 'collector_star';

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  category: AchievementCategory;
  rarity: AchievementRarity;
  icon: AchievementIconKey;
  secret?: boolean;
  /** Meta numérica para conquistas progressivas (ex.: 3, 5, 6, 7, 8). */
  goal?: number;
  /** Chave de contador ou conjunto persistido que alimenta a barra de progresso. */
  progressKey?: string;
  progressKind?: 'counter' | 'set';
}

export interface AchievementUnlockRecord {
  unlockedAt: string; // ISO timestamp (pronto para futura sincronização entre dispositivos)
}

export interface AchievementsSaveData {
  version: number;
  unlocked: Record<string, AchievementUnlockRecord>;
  counters: Record<string, number>;
  sets: Record<string, string[]>;
}

export interface AchievementToastItem {
  id: string;
  title: string;
  description: string;
  rarity: AchievementRarity;
  icon: AchievementIconKey;
  secret?: boolean;
}

export type MateoAnimMode =
  | 'idle_stare'
  | 'walk'
  | 'steal_keys'
  | 'hide_object'
  | 'spotted'
  | 'jumpscare';

export interface SavedProgress {
  maxUnlockedNight: number;
  customLevels: Record<CharacterId, number>;
  completedNights: number[];
  settings: GameSettings;
  seenTutorials?: string[];
  seenNightTutorials?: number[];
  achievements?: AchievementsSaveData;
  /** True permanente após concluir a Noite 5 (desbloqueia NIGHTMARE NIGHT). */
  nightmareUnlocked?: boolean;
  /** Último modo selecionado no menu inicial ('3d' | '2d'). */
  preferredMode?: PlayMode;
  /** True quando o jogador descobre o 8º secreto (Gatola da Cartola) no final falso das 6:00 AM. */
  gatolaDiscovered?: boolean;
  /** True quando o jogador vence a batalha final contra o Gatola da Cartola. */
  gatolaDefeated?: boolean;
}

export interface CharacterConfig {
  id: CharacterId;
  name: string;
  shortName: string;
  role: string;
  description: string;
  /** Hora em que pode começar a agir (0 = 12 AM, 6 = 6 AM). */
  activeFromHour: number;
  baseProbability: number;
  allowedRooms: RoomId[];
  /** Cor temática usada apenas para detalhes e tela de Game Over. */
  accentColor: string;
  /** Configurações editáveis por personagem. */
  params: Record<string, number | string | boolean>;
}

export interface RoomDef {
  id: RoomId;
  name: string;
  shortLabel: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  height: number;
  floorColor: number;
  wallColor: number;
  ceilingColor: number;
  lightColor: number;
  lightIntensity: number;
  floorStyle: 'checker' | 'wood' | 'tile' | 'concrete' | 'void';
  wallStyle: 'pastel_stripe' | 'tile' | 'concrete' | 'velvet' | 'forest' | 'office_wood' | 'void';
}

export interface DoorDef {
  id: string;
  label: string;
  roomA: RoomId;
  roomB: RoomId;
  position: Vec3Tuple;
  rotationY: number;
  width: number;
  height: number;
  /** Impede sabotagem total de uma única rota crítica se true. */
  alwaysPassableBackup?: boolean;
}

export interface CameraDef {
  id: CameraId;
  label: string;
  room: RoomId;
  position: Vec3Tuple;
  lookAt: Vec3Tuple;
  fov: number;
  /** Ponto seguro e visível dentro do quadro da câmera para aparição discreta do Smurf Cat. */
  smurfSpot: Vec3Tuple;
  /** Ponto no mapa SVG (apenas referência visual). */
  pinX?: number;
  pinZ?: number;
}

export type InteractableKind =
  | 'bed_station'
  | 'nugget_machine'
  | 'water_dispenser'
  | 'milkshake_machine'
  | 'toilet'
  | 'meowl_bowl'
  | 'trash_pile'
  | 'lixeira_freddy'
  | 'crowbar_pickup'
  | 'key_pickup'
  | 'door'
  | 'strawberry_fight'
  | 'mateo_clue'
  | 'storage_container';

export interface StorageContainerDef {
  id: string;
  label: string;
  kind: 'locker' | 'crate' | 'drawer' | 'cabinet' | 'box';
  room: RoomId;
  position: Vec3Tuple;
  rotationY?: number;
}

export interface ApparitionSpotDef {
  id: string;
  label: string;
  room: RoomId;
  position: Vec3Tuple;
  lookTarget: Vec3Tuple;
  camId?: CameraId;
}

export interface ApparitionState {
  active: boolean;
  phase: 'hidden' | 'lurk' | 'warning' | 'scream' | 'dissolve' | 'chase';
  locationLabel: string;
  isTutorial: boolean;
  obeyProgress: number; // 0..1 (parado + lanterna desligada)
  dissolveRatio: number; // 0..1
  timeLeft: number;
  onCamera: boolean;
  camId: CameraId | null;
  jumpscareProgress: number;
}

export type DeathKind = 'character' | 'apparition' | 'hunger' | 'thirst' | 'bathroom' | 'health';

export type TutorialActionKind =
  | 'none'
  | 'move'
  | 'interact'
  | 'inventory'
  | 'camera'
  | 'flashlight'
  | 'storage';

export interface TutorialStepDef {
  id: string;
  title: string;
  body: string;
  actionKind: TutorialActionKind;
  goalLabel?: string;
  tip?: string;
  badge?: string;
  visualKind:
    | 'controls'
    | 'interact'
    | 'inventory'
    | 'camera'
    | 'vitals'
    | 'storage'
    | 'events'
    | 'strawberry'
    | 'combo'
    | 'sabotage'
    | 'advanced'
    | 'finale';
  image?: string;
}

export type DynamicTutorialId =
  | 'oiia'
  | 'freddy'
  | 'skibidi'
  | 'smurf'
  | 'gegagedi'
  | 'meowl'
  | 'strawberry'
  | 'mateo'
  | 'mateo_clue'
  | 'grimace_drink'
  | 'apparition'
  | 'storage'
  | 'order_3am';

export interface DynamicTutorialDef {
  id: DynamicTutorialId;
  title: string;
  subtitle: string;
  identify: string;
  signals: string;
  react: string;
  avoid: string;
  accentColor: string;
  image?: string;
  isApparition?: boolean;
  /** Se true, aparece no guia mesmo antes de ser encontrado; se false, permanece sem spoiler até o 1º encontro. */
  alwaysInGuide?: boolean;
}

export interface DynamicTutorialState {
  active: boolean;
  def: DynamicTutorialDef;
  isReplay: boolean;
}

export interface NightTutorialState {
  active: boolean;
  nightId: Exclude<NightId, 'custom'>;
  title: string;
  stepIndex: number;
  totalSteps: number;
  step: TutorialStepDef;
  stepCompleted: boolean;
  isReplay: boolean;
}

export interface InteractableDef {
  id: string;
  kind: InteractableKind;
  label: string;
  room: RoomId;
  position: Vec3Tuple;
  radius: number;
}

export interface NuggetOption {
  index: number;
  isImpostor: boolean;
  seed: number;
  tintOffset: number;
  scaleX: number;
  scaleY: number;
  rotationDeg: number;
  /** Sutil variação de posição de crosta/forma para parecer natural. */
  shapeVariant: number;
}

export interface NuggetEventState {
  active: boolean;
  options: NuggetOption[];
  hasImpostor: boolean;
  impostorIndex: number;
  timeLeft: number;
  maxTime: number;
}

export type SkibidiPhase = 'idle' | 'telegraph' | 'vulnerable' | 'attack';

export interface SkibidiEventState {
  active: boolean;
  mode: 'choose' | 'fight' | 'flush';
  enemyHp: number;
  maxHp: number;
  /** Luta baseada em timing/observação (impede vencer clicando rápido). */
  phase: SkibidiPhase;
  phaseTimer: number;
  strikeCursor: number;
  strikeDir: number;
  strikeSweetMin: number;
  strikeSweetMax: number;
  lastFeedback: string;
  combo: number;
  /** Descarga em 3 estágios de pressão consecutivos. */
  flushStage: number; // 1..3
  flushProgress: number; // 0..100
  flushTargetMin: number;
  flushTargetMax: number;
  indicatorPos: number;
  indicatorDir: number;
  indicatorSpeed: number;
  timeLeft: number;
  maxTime: number;
}

export interface StrawberryEventState {
  active: boolean;
  enemyHp: number;
  maxHp: number;
  attemptsLeft: number;
  maxAttempts: number;
  lastResult: string;
  hitsTaken: number;
  hasCrowbar: boolean;
  recoilAnim: number; // 0..1 visual feedback
}

export interface FreddyTrashState {
  active: boolean;
  isAlly: boolean;
  attacking: boolean;
  phase: 'idle' | 'waiting_trash' | 'scream_wait' | 'departed';
  shoutsHeard: number;
  lookingAtWall: boolean;
  timer: number;
  graceRemaining: number;
}

export interface OiiaEventState {
  active: boolean;
  type: 1 | 2;
  spinSpeed: number;
  timeLeft: number;
  maxTime: number;
  targetName: string;
  distanceToPlayer: number;
}

export interface GrimaceSequenceState {
  active: boolean;
  progress: number; // 0 -> 1 (tela roxa, distorção, teleporte, jumpscare)
  teleported: boolean;
}

export interface OrderEventState {
  active: boolean;
  completed: boolean;
  startHour: number;
  durationSec: number;
  timeLeft: number;
  requiresNuggets: boolean;
  requiresDrink: boolean;
  nuggetsDone: boolean;
  drinkDone: boolean;
}

export interface ActiveMemeSummary {
  id: CharacterId;
  shortName: string;
  status: 'calm' | 'roaming' | 'alert' | 'ally' | 'defeated';
}

export interface DoorStatusSummary {
  id: string;
  open: boolean;
  sabotaged: boolean;
}

export interface HudSnapshot {
  phase: GamePhase;
  nightId: NightId;
  gameHour: number; // 0.0 -> 6.0
  timeLabel: string; // "12:00 AM" .. "5:59 AM"
  elapsedSec: number;
  nightDurationSec: number;

  // Sobrevivência
  health: number;
  hunger: number;
  thirst: number;
  bathroom: number;
  inSafeStation: boolean;
  lookingAtWall: boolean;
  nearWall: boolean;
  flashlightOn: boolean;
  currentRoom: RoomId;
  currentRoomName: string;
  playerX: number;
  playerZ: number;
  playerYaw: number;

  // Portas (para o mapa real nas câmeras)
  doorStatuses: DoorStatusSummary[];

  // Inventário
  inventory: InventoryItem[];
  equippedSlot: number;
  inventoryOpen: boolean;

  // Câmeras
  cameraOpen: boolean;
  activeCameraId: CameraId;
  smurfVisibleOnCam: boolean;
  smurfCamId: CameraId | null;

  // Pedido 3 AM
  order: OrderEventState;

  // MS (identificador sem título adicional até definição final)
  memesSoltos: ActiveMemeSummary[];

  // Interação atual sob a mira
  promptText: string | null;
  pointerLocked: boolean;

  // Sub-eventos / Minijogos
  nuggetEvent: NuggetEventState;
  skibidiEvent: SkibidiEventState;
  strawberryEvent: StrawberryEventState;
  freddyTrash: FreddyTrashState;
  oiiaEvent: OiiaEventState;
  grimaceSeq: GrimaceSequenceState;
  meowlPatience: number; // 0..100
  meowlMood: 'calm' | 'hungry' | 'angry';
  // Pistas e Depósito
  mateoStolenKey: boolean;
  mateoClueAvailable: boolean;
  mateoClueText: string | null;
  mateoKeyRoomHint: RoomId | null;
  storageSearchedCount: number;
  storageTotalCount: number;
  storageIntroVisible: boolean;
  sabotagedDoorCount: number;
  trashPendingCount: number;

  // Entidade extra: A Aparição (manifestação secreta Cara Virando Pó)
  apparition: ApparitionState;

  // Estado genérico de encontro secreto (sem spoilers de nome!)
  secretEncounter: SecretEncounterHudState;

  // Estado visual especial da Noite 6 (NIGHTMARE NIGHT)
  isNightmare: boolean;
  nightmareInterference: number; // 0..1 interferência nas câmeras e ambiente
  nightmareIntensity: number; // 0..1 progressão de terror durante a noite

  // Áudio / Tensão / Alertas de necessidades
  heartbeatIntensity: number; // 0..1
  needWarning: string | null;
  nightPersonality: string;

  // Feedback breve diegético
  toastMessage: string | null;

  // Tutoriais por noite e contextuais dinâmicos
  nightTutorial: NightTutorialState | null;
  dynamicTutorial: DynamicTutorialState | null;
  tutorialPaused: boolean;
  seenTutorialIds: string[];
  seenNightTutorialIds: number[];

  // Jumpscare / Game Over
  killerId: CharacterId | null;
  killerName: string;
  deathKind: DeathKind;
  deathReason: string;
  jumpscareProgress: number;
}
