/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { AchievementGameEvent } from './achievements';
import { GameAudio } from './audio';
import {
  CharacterRuntime,
  createFreddyTrashRuntime,
  createGegagediRuntime,
  createGrimaceRuntime,
  createMateoRuntime,
  createMeowlRuntime,
  createOiiaRuntime,
  createSkibidiRuntime,
  createSmurfCatRuntime,
  createStrawberryRuntime,
} from './characters';
import {
  CHARACTER_CONFIGS,
  CHARACTER_ORDER,
  formatGameTime,
  NIGHT_CONFIG,
  NIGHT_PRESETS,
  NIGHT_RULES,
} from './config';
import {
  APPARITION_SPOTS,
  CAMERAS,
  CLUE_SPAWN_POINTS,
  CROWBAR_SPAWN_POINTS,
  getReachableRooms,
  getRoomAt,
  INTERACTABLES,
  KEY_SPAWN_POINTS,
  MATEO_CLUE_NAME,
  PLAYER_SPAWN,
  STORAGE_CONTAINERS,
  TRASH_SPAWN_POINTS,
  WAYPOINTS,
} from './mapData';
import {
  ApparitionModelHandle,
  applyMateoPose,
  buildApparition,
  createCharacterModel,
  createPlayerHands,
  PlayerHandsHandle,
} from './models';
import { applyNightmareVariant, removeNightmareVariant } from './nightmareModels';
import { SecretEncounterManager } from './secrets';
import { createGameTextures, GameTextureSet } from './textures';
import { DYNAMIC_TUTORIALS, NIGHT_TUTORIALS } from './tutorials';
import {
  ApparitionState,
  CameraId,
  CharacterId,
  DeathKind,
  DynamicTutorialId,
  DynamicTutorialState,
  GamePhase,
  GameSettings,
  HudSnapshot,
  InventoryItem,
  ItemType,
  NightId,
  NightTutorialState,
  NuggetOption,
  RoomId,
  SkibidiPhase,
} from './types';
import { buildProvisionalWorld, BuiltWorld } from './worldBuilder';

const _vec3 = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _ndcCenter = new THREE.Vector2(0, 0);

function detectSoftwareWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export class MemeSweetShopEngine {
  private container: HTMLElement;
  private onSnapshot: (snap: HudSnapshot) => void;
  private onAchievementEvent?: (event: AchievementGameEvent) => void;
  private lastVisitedRoom: RoomId | null = null;
  private currentApparitionObeyed = false;
  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private playerCamera: THREE.PerspectiveCamera;
  private securityCamera: THREE.PerspectiveCamera;
  private flashlight: THREE.SpotLight;
  private textures: GameTextureSet;
  private world: BuiltWorld;
  private hands: PlayerHandsHandle;
  private apparitionModel: ApparitionModelHandle;
  private secretManager!: SecretEncounterManager;
  private audio = new GameAudio();
  private raycaster = new THREE.Raycaster();
  private characters: Map<CharacterId, CharacterRuntime> = new Map();
  private customFreddyObjectUrl: string | null = null;

  private frameId = 0;
  private lastTime = 0;
  private elapsed = 0;
  private snapshotAccum = 0;
  private disposed = false;

  // Estado do jogo
  private phase: GamePhase = GamePhase.MENU;
  private nightId: NightId = 1;
  private isNightmare = false;
  private nightmareCleanRun = true;
  private nightmareInterference = 0;
  private nightmareBurstTimer = 11;
  private nightmarePulseTimer = 19;
  private aiLevels: Record<CharacterId, number> = { ...NIGHT_PRESETS[1].levels };
  private settings: GameSettings;
  private nightDurationSec = NIGHT_CONFIG.defaultNightDurationSec;
  private nightElapsedSec = 0;

  // Estado do jogador
  private playerPos = new THREE.Vector3(PLAYER_SPAWN.position.x, PLAYER_SPAWN.position.y, PLAYER_SPAWN.position.z);
  private yaw = PLAYER_SPAWN.yaw;
  private pitch = PLAYER_SPAWN.pitch;
  private inSafeStation = false;
  private lookingAtWall = false;
  private nearWall = false;
  private flashlightOn = true;
  private health = 100;
  private hunger = 92;
  private thirst = 94;
  private bathroom = 12;
  private stepAccum = 0;
  private virtualMoveX = 0;
  private virtualMoveZ = 0;
  private touchLookId: number | null = null;
  private lastTouchX = 0;
  private lastTouchY = 0;
  private punchAnim = 0;
  private interactAnim = 0;
  private flashlightAnim = 0;
  private screenShake = 0;
  private heartbeatIntensity = 0;
  private needWarning: string | null = null;
  private warnedHunger = false;
  private warnedCritHunger = false;
  private warnedThirst = false;
  private warnedCritThirst = false;
  private warnedBathroom = false;
  private warnedCritBath = false;
  private horrorCueTimer = 15;
  private horrorFlickerTimer = 0;
  private strawberrySignaled = false;

  // Pity-bag do Grimace Shake (evita bug de beber vários shakes e nunca disparar!)
  private safeShakesStreak = 0;

  // Input
  private keys = new Set<string>();
  private pointerLocked = false;
  private draggingLook = false;
  private lastPointerX = 0;
  private lastPointerY = 0;

  // Inventário
  private inventory: InventoryItem[] = [];
  private equippedSlot = 0;
  private inventoryOpen = false;
  private nextItemId = 1;

  // Câmeras
  private cameraOpen = false;
  private activeCameraId: CameraId = 'cam_hall';
  private smurfCamId: CameraId | null = null;

  // Pedido 3 AM (até 5 minutos reais)
  private order = {
    active: false,
    completed: false,
    startHour: NIGHT_CONFIG.orderStartHour,
    durationSec: NIGHT_CONFIG.orderDurationSec,
    timeLeft: NIGHT_CONFIG.orderDurationSec,
    requiresNuggets: true,
    requiresDrink: true,
    nuggetsDone: false,
    drinkDone: false,
  };

  // Sub-eventos / minijogos
  private nuggetEvent = {
    active: false,
    options: [] as NuggetOption[],
    hasImpostor: false,
    impostorIndex: -1,
    timeLeft: 0,
    maxTime: 11.5,
  };
  private skibidiEvent = {
    active: false,
    mode: 'choose' as 'choose' | 'fight' | 'flush',
    enemyHp: 100,
    maxHp: 100,
    phase: 'idle' as SkibidiPhase,
    phaseTimer: 0,
    strikeCursor: 0.15,
    strikeDir: 1,
    strikeSweetMin: 0.38,
    strikeSweetMax: 0.62,
    lastFeedback: '',
    combo: 0,
    flushStage: 1,
    flushProgress: 0,
    flushTargetMin: 0.34,
    flushTargetMax: 0.64,
    indicatorPos: 0.15,
    indicatorDir: 1,
    indicatorSpeed: 0.88,
    timeLeft: 26,
    maxTime: 26,
  };
  private strawberryEvent = {
    active: false,
    enemyHp: 100,
    maxHp: 100,
    attemptsLeft: 6,
    maxAttempts: 6,
    lastResult: '',
    hitsTaken: 0,
    hasCrowbar: false,
    recoilAnim: 0,
  };
  private grimaceSeq = {
    active: false,
    progress: 0,
    teleported: false,
  };

  // Itens / sabotagem / pistas no mapa
  private activeTrashIds = new Set<string>();
  private crowbarAvailable = true;
  private keyStolenAndDropped = false;
  private sabotagedDoorIds = new Set<string>();
  private mateoClueAvailable = false;
  private mateoClueText: string | null = null;
  private mateoClueHint = '';
  private mateoKeyRoomHint: RoomId | null = null;
  private mateoKeyRoomRevealed = false;

  // Depósito vasculhável
  private storageLoot = new Map<string, 'nuggets' | 'water' | 'milkshake' | 'clue' | 'empty'>();
  private storageSearched = new Set<string>();
  private storageLidOrigins = new Map<string, { x: number; y: number; z: number; ry: number }>();
  private storageIntroShown = false;
  private storageIntroTimer = 0;

  // Entidade extra: A Aparição
  private apparition: ApparitionState & {
    cooldown: number;
    spotId: string | null;
    seenTutorial: boolean;
    silenceTimer: number;
    pendingSpotId: string | null;
    pendingCamera: boolean;
  } = {
    active: false,
    phase: 'hidden',
    locationLabel: '',
    isTutorial: false,
    obeyProgress: 0,
    dissolveRatio: 0,
    timeLeft: 0,
    onCamera: false,
    camId: null,
    jumpscareProgress: 0,
    cooldown: 62,
    spotId: null,
    seenTutorial: false,
    silenceTimer: 0,
    pendingSpotId: null,
    pendingCamera: false,
  };

  // Tutoriais das 5 noites e tutoriais dinâmicos de primeiro encontro
  private nightTutorial: NightTutorialState | null = null;
  private dynamicTutorial: DynamicTutorialState | null = null;
  private seenDynamicTutorials = new Set<string>();
  private seenNightTutorials = new Set<number>();
  private tutMoveDist = 0;
  private externalPause = false;

  // Prompt & Toast & Jumpscare
  private promptText: string | null = null;
  private promptTarget: { id: string; kind: string } | null = null;
  private toastMessage: string | null = null;
  private toastTimer = 0;
  private killerId: CharacterId | null = null;
  private deathKind: DeathKind = 'character';
  private deathReason = '';
  private jumpscareProgress = 0;

  private boundKeyDown: (e: KeyboardEvent) => void;
  private boundKeyUp: (e: KeyboardEvent) => void;
  private boundMouseMove: (e: MouseEvent) => void;
  private boundMouseDown: (e: MouseEvent) => void;
  private boundMouseUp: () => void;
  private boundPointerLockChange: () => void;
  private boundResize: () => void;
  private boundContextLost: (e: Event) => void;
  private boundBlur: () => void;
  private boundTouchStart: (e: TouchEvent) => void;
  private boundTouchMove: (e: TouchEvent) => void;
  private boundTouchEnd: (e: TouchEvent) => void;

  constructor(
    container: HTMLElement,
    settings: GameSettings,
    onSnapshot: (snap: HudSnapshot) => void,
    initialSeenTutorials: string[] = [],
    initialSeenNightTutorials: number[] = []
  ) {
    this.container = container;
    this.settings = settings;
    this.onSnapshot = onSnapshot;
    initialSeenTutorials.forEach((id) => this.seenDynamicTutorials.add(id));
    initialSeenNightTutorials.forEach((n) => this.seenNightTutorials.add(n));
    this.isSoftwareGl = detectSoftwareWebGL();
    this.audio.setVolume(settings.volume, settings.muted);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    // Leve e estável em i3-1215U / Intel UHD (~30 FPS alvo)
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
    this.renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b0c12);
    this.scene.fog = new THREE.FogExp2(0x0b0c12, 0.04);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const hemi = new THREE.HemisphereLight(0xa4bbea, 0x45312c, 0.6);
    this.scene.add(hemi);

    const aspect = (container.clientWidth || window.innerWidth) / Math.max(1, container.clientHeight || window.innerHeight);
    this.playerCamera = new THREE.PerspectiveCamera(68, aspect, 0.08, 90);
    this.playerCamera.rotation.order = 'YXZ';
    this.securityCamera = new THREE.PerspectiveCamera(62, aspect, 0.1, 80);

    this.flashlight = new THREE.SpotLight(0xfff4d8, 22, 16, Math.PI / 5.2, 0.5, 1.4);
    this.flashlight.position.set(0, -0.05, 0);
    this.flashlight.target.position.set(0, -0.05, -4);
    this.playerCamera.add(this.flashlight, this.flashlight.target);
    this.scene.add(this.playerCamera);

    this.textures = createGameTextures(this.renderer.capabilities.getMaxAnisotropy());
    this.world = buildProvisionalWorld(this.scene, this.textures, this.isSoftwareGl);

    this.hands = createPlayerHands(this.textures);
    this.playerCamera.add(this.hands.group);

    this.world.storageContainers.forEach((sc, id) => {
      if (sc.lid) {
        this.storageLidOrigins.set(id, {
          x: sc.lid.position.x,
          y: sc.lid.position.y,
          z: sc.lid.position.z,
          ry: sc.lid.rotation.y,
        });
      }
    });

    this.apparitionModel = buildApparition(this.textures);
    this.apparitionModel.group.visible = false;
    this.scene.add(this.apparitionModel.group);

    this.secretManager = new SecretEncounterManager(this.scene, this.textures, this.audio);

    this.initCharacters();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.playerCamera);
    }

    this.boundKeyDown = (e) => this.handleKeyDown(e);
    this.boundKeyUp = (e) => this.keys.delete(e.code);
    this.boundMouseMove = (e) => this.handleMouseMove(e);
    this.boundMouseDown = (e) => this.handleMouseDown(e);
    this.boundMouseUp = () => {
      this.draggingLook = false;
    };
    this.boundPointerLockChange = () => {
      this.pointerLocked = document.pointerLockElement === this.renderer.domElement;
      this.emitSnapshot();
    };
    this.boundResize = () => this.handleResize();
    this.boundContextLost = (e) => e.preventDefault();
    this.boundBlur = () => {
      this.keys.clear();
      this.virtualMoveX = 0;
      this.virtualMoveZ = 0;
      this.draggingLook = false;
      this.touchLookId = null;
    };
    this.boundTouchStart = (e) => {
      if (this.phase !== GamePhase.PLAYING || this.cameraOpen || this.isModalOpen()) return;
      this.audio.unlock();
      if (this.touchLookId === null && e.changedTouches.length > 0) {
        const t = e.changedTouches[0];
        this.touchLookId = t.identifier;
        this.lastTouchX = t.clientX;
        this.lastTouchY = t.clientY;
      }
    };
    this.boundTouchMove = (e) => {
      if (this.phase !== GamePhase.PLAYING || this.cameraOpen || this.isModalOpen() || this.touchLookId === null) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        const t = e.changedTouches[i];
        if (t.identifier === this.touchLookId) {
          e.preventDefault();
          const dx = t.clientX - this.lastTouchX;
          const dy = t.clientY - this.lastTouchY;
          this.lastTouchX = t.clientX;
          this.lastTouchY = t.clientY;
          const sens = 0.0046 * this.settings.mouseSensitivity;
          this.yaw -= dx * sens;
          this.pitch = THREE.MathUtils.clamp(this.pitch - dy * sens, -1.15, 1.15);
          break;
        }
      }
    };
    this.boundTouchEnd = (e: TouchEvent) => {
      if (this.touchLookId === null) return;
      for (let i = 0; i < e.changedTouches.length; i++) {
        if (e.changedTouches[i].identifier === this.touchLookId) {
          this.touchLookId = null;
          break;
        }
      }
    };

    this.renderer.domElement.style.touchAction = 'none';
    window.addEventListener('keydown', this.boundKeyDown);
    window.addEventListener('keyup', this.boundKeyUp);
    window.addEventListener('mousemove', this.boundMouseMove);
    this.renderer.domElement.addEventListener('mousedown', this.boundMouseDown);
    window.addEventListener('mouseup', this.boundMouseUp);
    window.addEventListener('blur', this.boundBlur);
    document.addEventListener('pointerlockchange', this.boundPointerLockChange);
    window.addEventListener('resize', this.boundResize);
    window.addEventListener('orientationchange', this.boundResize);
    this.renderer.domElement.addEventListener('webglcontextlost', this.boundContextLost);
    this.renderer.domElement.addEventListener('touchstart', this.boundTouchStart, { passive: true });
    this.renderer.domElement.addEventListener('touchmove', this.boundTouchMove, { passive: false });
    this.renderer.domElement.addEventListener('touchend', this.boundTouchEnd, { passive: true });
    this.renderer.domElement.addEventListener('touchcancel', this.boundTouchEnd, { passive: true });

    this.lastTime = performance.now();
    this.emitSnapshot();
    this.loop();
  }

  private initCharacters(): void {
    const builders: [CharacterId, (m: ReturnType<typeof createCharacterModel>) => CharacterRuntime][] = [
      [CharacterId.OIIAIOIIIAI, createOiiaRuntime],
      [CharacterId.LIXEIRA_FREDDY, createFreddyTrashRuntime],
      [CharacterId.SKIBIDI_TOILET, createSkibidiRuntime],
      [CharacterId.SMURF_CAT, createSmurfCatRuntime],
      [CharacterId.GEGAGEDIGEDAGEDAGO, createGegagediRuntime],
      [CharacterId.MEOWL, createMeowlRuntime],
      [CharacterId.STRAWBERRY_ELEPHANT, createStrawberryRuntime],
      [CharacterId.MATEO_O_ALGO, createMateoRuntime],
      [CharacterId.GRIMACE, createGrimaceRuntime],
    ];
    for (const [id, factory] of builders) {
      const model = createCharacterModel(id, this.textures);
      this.scene.add(model.group);
      const rt = factory(model);
      rt.reset(this.aiLevels[id]);
      this.characters.set(id, rt);
      if (id === CharacterId.LIXEIRA_FREDDY) {
        model.group.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            obj.userData.interactId = 'lixeira_freddy';
            obj.userData.interactKind = 'lixeira_freddy';
            this.world.interactMeshes.push(obj);
          }
        });
      }
    }
  }

  public updateSettings(settings: GameSettings): void {
    this.settings = settings;
    this.audio.setVolume(settings.volume, settings.muted);
  }

  public setAchievementHandler(fn: (event: AchievementGameEvent) => void): void {
    this.onAchievementEvent = fn;
  }

  public playAchievementSound(): void {
    this.audio.playAchievementUnlock();
  }

  private emitAchievement(event: AchievementGameEvent): void {
    this.onAchievementEvent?.(event);
    if (
      this.isNightmare &&
      (event.type === 'smurf_repelled' ||
        event.type === 'nugget_safe_with_impostor' ||
        event.type === 'skibidi_overcome' ||
        event.type === 'strawberry_defeated' ||
        event.type === 'freddy_ally' ||
        event.type === 'freddy_wall_survived' ||
        event.type === 'oiia_escaped' ||
        event.type === 'meowl_fed' ||
        event.type === 'mateo_key_recovered')
    ) {
      this.onAchievementEvent?.({ type: 'nightmare_challenge_overcome' });
    }
  }

  public setCustomFreddyAudio(file: File | null): string | null {
    if (this.customFreddyObjectUrl) {
      URL.revokeObjectURL(this.customFreddyObjectUrl);
      this.customFreddyObjectUrl = null;
    }
    if (!file) {
      this.audio.setCustomFreddyAudio(null);
      this.settings = { ...this.settings, customFreddyAudioName: undefined };
      return null;
    }
    if (!file.type.startsWith('audio/')) {
      return null;
    }
    const url = URL.createObjectURL(file);
    this.customFreddyObjectUrl = url;
    this.audio.setCustomFreddyAudio(url);
    this.settings = { ...this.settings, customFreddyAudioName: file.name };
    return file.name;
  }

  private getCurrentNightRules() {
    if (this.nightId === 'custom') {
      return {
        personality: 'Personalizada: regras equilibradas com seus níveis de IA',
        apparitionMinCooldown: 55,
        apparitionMaxCooldown: 95,
        apparitionCameraChance: 0.4,
        apparitionFirstTutorial: false,
        maxSabotagedDoors: 2,
        storageLootBudget: 3,
        strawberrySignalHour: 0.4,
        needDrainMult: 1.0,
        meowlMult: 1.0,
      };
    }
    return NIGHT_RULES[this.nightId];
  }

  public startNight(
    nightId: NightId,
    customLevels?: Record<CharacterId, number>,
    nightDurationSec?: number,
    isRetry = false
  ): void {
    this.audio.unlock();
    this.nightId = nightId;
    this.isNightmare = nightId === 6;
    if (this.isNightmare) {
      if (!isRetry) this.nightmareCleanRun = true;
    } else {
      this.nightmareCleanRun = true;
    }
    this.nightmareInterference = 0;
    this.nightmareBurstTimer = 9 + Math.random() * 8;
    this.nightmarePulseTimer = 14 + Math.random() * 10;
    this.aiLevels =
      nightId === 'custom' && customLevels
        ? { ...customLevels }
        : { ...NIGHT_PRESETS[nightId === 'custom' ? 1 : nightId].levels };
    this.nightDurationSec = NIGHT_CONFIG.defaultNightDurationSec;
    this.nightElapsedSec = 0;

    this.playerPos.set(PLAYER_SPAWN.position.x, PLAYER_SPAWN.position.y, PLAYER_SPAWN.position.z);
    this.yaw = PLAYER_SPAWN.yaw;
    this.pitch = PLAYER_SPAWN.pitch;
    this.lastVisitedRoom = null;
    this.currentApparitionObeyed = false;
    this.inSafeStation = false;
    this.lookingAtWall = false;
    this.nearWall = false;
    this.flashlightOn = true;
    this.health = 100;
    this.hunger = 92;
    this.thirst = 94;
    this.bathroom = 12;
    this.punchAnim = 0;
    this.interactAnim = 0;
    this.flashlightAnim = 0;
    this.screenShake = 0;
    this.heartbeatIntensity = 0;
    this.needWarning = null;
    this.warnedHunger = false;
    this.warnedCritHunger = false;
    this.warnedThirst = false;
    this.warnedCritThirst = false;
    this.warnedBathroom = false;
    this.warnedCritBath = false;
    this.horrorCueTimer = 14 + Math.random() * 10;
    this.horrorFlickerTimer = 0;
    this.strawberrySignaled = false;
    this.safeShakesStreak = 0;
    this.audio.setTensionSilence(false);

    this.inventory = [
      { id: this.genId(), type: ItemType.KEY, label: 'Chave Mestra', quantity: 1 },
      { id: this.genId(), type: ItemType.NUGGETS, label: 'Nuggets', quantity: 1 },
    ];
    this.equippedSlot = 0;
    this.inventoryOpen = false;
    this.cameraOpen = false;
    this.activeCameraId = 'cam_hall';
    this.smurfCamId = null;

    this.order = {
      active: false,
      completed: false,
      startHour: NIGHT_CONFIG.orderStartHour,
      durationSec: NIGHT_CONFIG.orderDurationSec,
      timeLeft: NIGHT_CONFIG.orderDurationSec,
      requiresNuggets: true,
      requiresDrink: true,
      nuggetsDone: false,
      drinkDone: false,
    };

    this.nuggetEvent.active = false;
    this.audio.stopGameOverLine();
    this.audio.stopGatolaMusic();
    this.skibidiEvent.active = false;
    this.strawberryEvent.active = false;
    this.grimaceSeq = { active: false, progress: 0, teleported: false };
    this.killerId = null;
    this.deathKind = 'character';
    this.deathReason = '';
    this.jumpscareProgress = 0;

    // Reset A Aparição
    const rules = this.getCurrentNightRules();
    this.apparition = {
      active: false,
      phase: 'hidden',
      locationLabel: '',
      isTutorial: false,
      obeyProgress: 0,
      dissolveRatio: 0,
      timeLeft: 0,
      onCamera: false,
      camId: null,
      jumpscareProgress: 0,
      cooldown: rules.apparitionFirstTutorial
        ? 48 + Math.random() * 20
        : rules.apparitionMinCooldown + Math.random() * (rules.apparitionMaxCooldown - rules.apparitionMinCooldown) * 0.5,
      spotId: null,
      seenTutorial: false,
      silenceTimer: 0,
      pendingSpotId: null,
      pendingCamera: false,
    };
    this.apparitionModel.group.visible = false;
    this.apparitionModel.setDissolve(0, 0);

    // Seed loot equilibrado do Depósito (parte vazia, nunca trava itens obrigatórios!)
    this.storageSearched.clear();
    this.storageLoot.clear();
    this.storageIntroShown = false;
    this.storageIntroTimer = 0;
    const lootPool: ('nuggets' | 'water' | 'milkshake' | 'clue' | 'empty')[] = [];
    const budget = Math.min(STORAGE_CONTAINERS.length, rules.storageLootBudget);
    const candidates: ('nuggets' | 'water' | 'milkshake' | 'clue')[] = ['nuggets', 'water', 'milkshake', 'clue'];
    for (let i = 0; i < budget; i++) lootPool.push(candidates[i % candidates.length]);
    while (lootPool.length < STORAGE_CONTAINERS.length) lootPool.push('empty');
    for (let i = lootPool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [lootPool[i], lootPool[j]] = [lootPool[j], lootPool[i]];
    }
    STORAGE_CONTAINERS.forEach((sc, idx) => {
      this.storageLoot.set(sc.id, lootPool[idx]);
      const obj = this.world.storageContainers.get(sc.id);
      if (obj) {
        obj.highlightMat.emissiveIntensity = 0.42;
        obj.highlightMat.color.setHex(0xeab308);
        const orig = this.storageLidOrigins.get(sc.id);
        if (obj.lid && orig) {
          obj.lid.position.set(orig.x, orig.y, orig.z);
          obj.lid.rotation.y = orig.ry;
        }
      }
    });

    this.activeTrashIds.clear();
    this.world.trashMeshes.forEach((m) => (m.visible = false));
    this.crowbarAvailable = true;
    const cbSpot = CROWBAR_SPAWN_POINTS[Math.floor(Math.random() * CROWBAR_SPAWN_POINTS.length)];
    this.world.crowbarMesh.position.set(cbSpot.position.x, cbSpot.position.y, cbSpot.position.z);
    this.world.crowbarMesh.visible = true;

    this.keyStolenAndDropped = false;
    this.world.keyMesh.visible = false;
    this.mateoClueAvailable = false;
    this.mateoClueText = null;
    this.mateoClueHint = '';
    this.mateoKeyRoomHint = null;
    this.mateoKeyRoomRevealed = false;
    this.world.clueMesh.visible = false;

    this.sabotagedDoorIds.clear();
    this.world.doors.forEach((d) => {
      d.open = true;
      d.sabotaged = false;
      d.angle = Math.PI * 0.48;
      d.pivot.rotation.y = d.angle;
      d.indicatorMat.color.setHex(0x22c55e);
      d.indicatorMat.emissive.setHex(0x22c55e);
    });

    this.scene.fog = this.isNightmare
      ? new THREE.FogExp2(0x160711, 0.052)
      : new THREE.FogExp2(0x0b0c12, 0.04);
    this.scene.background = new THREE.Color(this.isNightmare ? 0x10050c : 0x0b0c12);
    this.playerCamera.fov = 68;
    this.playerCamera.updateProjectionMatrix();

    // Restaura luzes base antes de aplicar clima Nightmare
    this.world.ambientLights.forEach((pt) => {
      if (typeof pt.userData.__origColor !== 'number') {
        pt.userData.__origColor = pt.color.getHex();
        pt.userData.__origIntensity = pt.intensity;
      }
      pt.color.setHex(pt.userData.__origColor);
      pt.intensity = pt.userData.__origIntensity;
    });

    this.characters.forEach((ch) => {
      if (this.isNightmare) applyNightmareVariant(ch.id, ch.model);
      else removeNightmareVariant(ch.model);
      ch.reset(this.aiLevels[ch.id]);
    });

    this.secretManager.reset(this.isNightmare);

    this.phase = GamePhase.PLAYING;
    const nightLabel =
      nightId === 'custom'
        ? 'Noite Personalizada'
        : nightId === 6
          ? 'NIGHTMARE NIGHT'
          : `Noite ${nightId}`;
    this.showToast(`Início da ${nightLabel} — 12:00 AM`);
    this.syncHeldItem();
    this.dynamicTutorial = null;
    this.tutMoveDist = 0;
    if (nightId !== 'custom' && !this.seenNightTutorials.has(nightId)) {
      this.startNightTutorial(nightId, false);
    } else {
      this.nightTutorial = null;
    }
    this.emitSnapshot();
  }

  public isTutorialPaused(): boolean {
    return Boolean(this.nightTutorial?.active || this.dynamicTutorial?.active || this.externalPause);
  }

  public setExternalPause(paused: boolean): void {
    this.externalPause = paused;
    this.emitSnapshot();
  }

  public getAudio(): GameAudio {
    return this.audio;
  }

  public setVirtualMove(x: number, y: number): void {
    this.virtualMoveX = THREE.MathUtils.clamp(x, -1, 1);
    // No joystick, cima (y < 0) significa andar para frente (mz > 0)
    this.virtualMoveZ = THREE.MathUtils.clamp(-y, -1, 1);
  }

  public triggerInteract(): void {
    if (this.phase !== GamePhase.PLAYING || this.isModalOpen() || this.cameraOpen) return;
    this.audio.unlock();
    this.markTutorialAction('interact');
    this.interact();
  }

  public triggerFlashlight(): void {
    if (this.phase !== GamePhase.PLAYING) return;
    this.audio.unlock();
    this.flashlightOn = !this.flashlightOn;
    this.flashlightAnim = 1;
    this.markTutorialAction('flashlight');
    this.audio.playFlashlight();
    this.emitSnapshot();
  }

  public triggerPunch(): void {
    if (this.phase !== GamePhase.PLAYING || this.isModalOpen() || this.cameraOpen) return;
    this.audio.unlock();
    this.performPunchAction();
  }

  public openNightTutorial(nightId?: Exclude<NightId, 'custom'>): void {
    const target = nightId ?? (this.nightId === 'custom' ? 1 : this.nightId);
    this.audio.unlock();
    this.audio.playCluePickup();
    this.dynamicTutorial = null;
    this.startNightTutorial(target, true);
    this.emitSnapshot();
  }

  private startNightTutorial(nightId: Exclude<NightId, 'custom'>, isReplay: boolean): void {
    const def = NIGHT_TUTORIALS[nightId];
    if (!def || def.steps.length === 0) return;
    this.tutMoveDist = 0;
    this.nightTutorial = {
      active: true,
      nightId,
      title: def.title,
      stepIndex: 0,
      totalSteps: def.steps.length,
      step: def.steps[0],
      stepCompleted: def.steps[0].actionKind === 'none',
      isReplay,
    };
  }

  public nextNightTutorialStep(): void {
    if (!this.nightTutorial?.active) return;
    const def = NIGHT_TUTORIALS[this.nightTutorial.nightId];
    const nextIdx = this.nightTutorial.stepIndex + 1;
    this.audio.playUiClick(660);
    if (nextIdx >= def.steps.length) {
      this.seenNightTutorials.add(this.nightTutorial.nightId);
      this.nightTutorial = null;
      this.showToast(`Tutorial da Noite concluído! Bom turno.`);
    } else {
      const nextStep = def.steps[nextIdx];
      this.tutMoveDist = 0;
      this.nightTutorial = {
        ...this.nightTutorial,
        stepIndex: nextIdx,
        step: nextStep,
        stepCompleted: nextStep.actionKind === 'none',
      };
    }
    this.emitSnapshot();
  }

  public prevNightTutorialStep(): void {
    if (!this.nightTutorial?.active || this.nightTutorial.stepIndex <= 0) return;
    const def = NIGHT_TUTORIALS[this.nightTutorial.nightId];
    const prevIdx = this.nightTutorial.stepIndex - 1;
    const prevStep = def.steps[prevIdx];
    this.audio.playUiClick(480);
    this.nightTutorial = {
      ...this.nightTutorial,
      stepIndex: prevIdx,
      step: prevStep,
      stepCompleted: prevStep.actionKind === 'none',
    };
    this.emitSnapshot();
  }

  public skipNightTutorial(): void {
    if (!this.nightTutorial) return;
    this.seenNightTutorials.add(this.nightTutorial.nightId);
    this.nightTutorial = null;
    this.audio.playUiClick(400);
    this.emitSnapshot();
  }

  private triggerDynamicTutorial(id: DynamicTutorialId): void {
    if (this.seenDynamicTutorials.has(id)) return;
    if (this.phase !== GamePhase.PLAYING) return;
    // Não interrompe enquanto já houver outro tutorial aberto
    if (this.dynamicTutorial?.active || this.nightTutorial?.active) return;
    const def = DYNAMIC_TUTORIALS[id];
    if (!def) return;
    this.seenDynamicTutorials.add(id);
    this.dynamicTutorial = { active: true, def, isReplay: false };
    this.audio.playCluePickup();
    if (document.pointerLockElement) document.exitPointerLock();
    this.emitSnapshot();
  }

  public openDynamicTutorial(id: DynamicTutorialId): void {
    const def = DYNAMIC_TUTORIALS[id];
    if (!def) return;
    this.dynamicTutorial = { active: true, def, isReplay: true };
    this.audio.playUiClick(620);
    if (document.pointerLockElement) document.exitPointerLock();
    this.emitSnapshot();
  }

  public dismissDynamicTutorial(): void {
    if (!this.dynamicTutorial) return;
    this.dynamicTutorial = null;
    this.audio.playUiClick(520);
    this.emitSnapshot();
  }

  private markTutorialAction(kind: 'move' | 'interact' | 'inventory' | 'camera' | 'flashlight' | 'storage'): void {
    if (!this.nightTutorial?.active || this.nightTutorial.stepCompleted) return;
    if (this.nightTutorial.step.actionKind === kind) {
      this.nightTutorial = { ...this.nightTutorial, stepCompleted: true };
      this.audio.playPickup();
    }
  }

  public returnToMenu(): void {
    this.phase = GamePhase.MENU;
    this.cameraOpen = false;
    this.inventoryOpen = false;
    this.nuggetEvent.active = false;
    this.skibidiEvent.active = false;
    this.strawberryEvent.active = false;
    this.grimaceSeq.active = false;
    this.apparition.active = false;
    this.apparition.phase = 'hidden';
    this.apparitionModel.group.visible = false;
    for (const rt of this.characters.values()) {
      rt.reset(this.aiLevels[rt.id]);
    }
    this.nightTutorial = null;
    this.dynamicTutorial = null;
    this.audio.stopOiiaLoop();
    this.audio.stopSkibidiAudio();
    this.audio.stopGatolaMusic();
    this.audio.stopGameOverLine();
    this.audio.setTensionSilence(false);
    if (document.pointerLockElement) document.exitPointerLock();
    this.emitSnapshot();
  }

  public toggleCamera(): void {
    if (this.phase !== GamePhase.PLAYING || this.isModalOpen()) return;
    this.audio.unlock();
    this.audio.playCamStatic();
    this.cameraOpen = !this.cameraOpen;
    if (this.cameraOpen) {
      if (document.pointerLockElement) document.exitPointerLock();
      this.inventoryOpen = false;
      this.markTutorialAction('camera');
      this.emitAchievement({ type: 'camera_viewed', camId: this.activeCameraId });
      if (!this.isTutorialPaused()) this.maybeSpawnSmurfCat();
    }
    this.emitSnapshot();
  }

  public selectCamera(camId: CameraId): void {
    if (!this.cameraOpen) return;
    this.audio.playCamStatic();
    this.activeCameraId = camId;
    this.emitAchievement({ type: 'camera_viewed', camId });
    this.maybeSpawnSmurfCat();
    this.emitSnapshot();
  }

  /** Smurf Cat: 15% de chance usando coordenadas seguras validadas em mapData (nunca dentro da parede!). */
  private maybeSpawnSmurfCat(): void {
    const smurf = this.characters.get(CharacterId.SMURF_CAT);
    if (!smurf || this.aiLevels[CharacterId.SMURF_CAT] <= 0) return;
    if (smurf.state === 'alert') return;

    const chance = Number(CHARACTER_CONFIGS[CharacterId.SMURF_CAT].params.camSpawnChance ?? 0.15);
    if (Math.random() < chance) {
      const camDef = CAMERAS.find((c) => c.id === this.activeCameraId);
      if (!camDef || camDef.room === 'office') return;
      this.smurfCamId = camDef.id;
      smurf.room = camDef.room;
      smurf.position.set(camDef.smurfSpot.x, camDef.smurfSpot.y, camDef.smurfSpot.z);
      // Olha suavemente para a câmera de segurança
      const ang = Math.atan2(camDef.position.x - smurf.position.x, camDef.position.z - smurf.position.z);
      smurf.model.group.rotation.y = ang;
      smurf.visible = true;
      smurf.state = 'alert';
      smurf.timer = Math.max(
        4.2,
        Number(CHARACTER_CONFIGS[CharacterId.SMURF_CAT].params.reactionWindowSec ?? 6.2) -
          (this.aiLevels[CharacterId.SMURF_CAT] / 20) * 1.1
      );
      this.triggerDynamicTutorial('smurf');
    }
  }

  public repelSmurfCat(): void {
    const smurf = this.characters.get(CharacterId.SMURF_CAT);
    if (!smurf || smurf.state !== 'alert') return;
    this.audio.playUiClick(880);
    smurf.visible = false;
    smurf.state = 'calm';
    smurf.timer = 0;
    this.smurfCamId = null;
    this.emitAchievement({ type: 'smurf_repelled' });
    this.emitSnapshot();
  }

  public toggleInventory(): void {
    if (this.phase !== GamePhase.PLAYING) return;
    if (this.nuggetEvent.active || this.skibidiEvent.active || this.strawberryEvent.active || this.grimaceSeq.active) return;
    this.audio.playUiClick(520);
    this.inventoryOpen = !this.inventoryOpen;
    if (this.inventoryOpen) {
      this.cameraOpen = false;
      this.markTutorialAction('inventory');
      if (document.pointerLockElement) document.exitPointerLock();
    }
    this.emitSnapshot();
  }

  public selectSlot(index: number): void {
    if (index < 0 || index >= NIGHT_CONFIG.maxInventorySlots) return;
    this.equippedSlot = index;
    this.syncHeldItem();
    this.emitSnapshot();
  }

  public useItem(slotIndex: number): void {
    const item = this.inventory[slotIndex];
    if (!item || this.phase !== GamePhase.PLAYING) return;
    this.audio.unlock();

    if (item.type === ItemType.NUGGETS) {
      this.hunger = Math.min(100, this.hunger + 44);
      this.bathroom = Math.min(100, this.bathroom + 7);
      if (this.order.active) {
        this.order.nuggetsDone = true;
        this.checkOrderCompletion();
      }
      this.consumeItem(slotIndex);
      this.audio.playPickup();
      this.showToast('Você comeu Nuggets (+Fome).');
    } else if (item.type === ItemType.WATER) {
      this.thirst = Math.min(100, this.thirst + 48);
      this.bathroom = Math.min(100, this.bathroom + 17);
      if (this.order.active) {
        this.order.drinkDone = true;
        this.checkOrderCompletion();
      }
      this.consumeItem(slotIndex);
      this.audio.playPickup();
      this.showToast('Você bebeu Água (+Sede).');
    } else if (item.type === ItemType.MILKSHAKE) {
      if (item.contaminated) {
        this.consumeItem(slotIndex);
        this.inventoryOpen = false;
        this.cameraOpen = false;
        this.grimaceSeq = { active: true, progress: 0, teleported: false };
        this.emitAchievement({ type: 'grimace_shake_drunk' });
        this.audio.playGrimaceWarp();
      } else {
        this.thirst = Math.min(100, this.thirst + 42);
        this.hunger = Math.min(100, this.hunger + 22);
        this.bathroom = Math.min(100, this.bathroom + 15);
        if (this.order.active) {
          this.order.drinkDone = true;
          this.checkOrderCompletion();
        }
        this.consumeItem(slotIndex);
        this.audio.playPickup();
        this.showToast('Milkshake delicioso! (+Sede / +Fome)');
      }
    } else if (item.type === ItemType.CROWBAR) {
      this.equippedSlot = slotIndex;
      this.syncHeldItem();
      this.showToast('Pé de cabra equipado!');
    } else if (item.type === ItemType.KEY) {
      this.equippedSlot = slotIndex;
      this.syncHeldItem();
      this.showToast('Chave equipada. Use em uma porta sabotada.');
    } else if (item.type === ItemType.TRASH) {
      this.showToast('Leve o lixo até a Lixeira Freddy Fazbear no Salão.');
    }
    this.emitSnapshot();
  }

  public discardItem(slotIndex: number): void {
    if (!this.inventory[slotIndex]) return;
    this.inventory.splice(slotIndex, 1);
    if (this.equippedSlot >= this.inventory.length) this.equippedSlot = Math.max(0, this.inventory.length - 1);
    this.syncHeldItem();
    this.audio.playUiClick(360);
    this.emitSnapshot();
  }

  /** Escolha de um dos 12 nuggets (GEGAGEDIGEDAGEDAGO pode estar disfarçado). */
  public pickNugget(index: number): void {
    if (!this.nuggetEvent.active) return;
    const picked = this.nuggetEvent.options[index];
    this.nuggetEvent.active = false;
    if (!picked) return;

    if (this.nuggetEvent.hasImpostor && picked.isImpostor) {
      this.triggerJumpscare(
        CharacterId.GEGAGEDIGEDAGEDAGO,
        'Você pegou o GEGAGEDIGEDAGEDAGO disfarçado entre os 12 nuggets!'
      );
    } else {
      if (this.nuggetEvent.hasImpostor) {
        this.emitAchievement({ type: 'nugget_safe_with_impostor' });
        this.audio.playEscape(CharacterId.GEGAGEDIGEDAGEDAGO);
      }
      this.addItem(ItemType.NUGGETS, 'Nuggets');
      this.audio.playPickup();
      this.showToast('Nuggets guardados no inventário!');
    }
    this.emitSnapshot();
  }

  /** Escolha no banheiro: Luta com timing OU Descarga em 3 estágios de pressão. */
  public skibidiChoose(mode: 'fight' | 'flush'): void {
    if (!this.skibidiEvent.active) return;
    this.audio.playUiClick(600);
    this.skibidiEvent.mode = mode;
    if (mode === 'fight') {
      this.skibidiEvent.phase = 'telegraph';
      this.skibidiEvent.phaseTimer = 1.1;
      this.skibidiEvent.strikeCursor = 0.1;
      this.skibidiEvent.strikeDir = 1;
      this.skibidiEvent.lastFeedback = 'Observe o instante em que ele abrir a guarda!';
    } else {
      this.skibidiEvent.flushStage = 1;
      this.skibidiEvent.flushProgress = 0;
      this.skibidiEvent.indicatorPos = 0.1;
      this.skibidiEvent.indicatorDir = 1;
      this.skibidiEvent.indicatorSpeed = 0.85;
      this.skibidiEvent.flushTargetMin = 0.34;
      this.skibidiEvent.flushTargetMax = 0.64;
      this.skibidiEvent.lastFeedback = 'Estágio 1/3: Pressione na faixa azul!';
    }
    this.emitSnapshot();
  }

  /** Luta baseada em timing/observação (clicar sem parar toma contra-ataque!). */
  public skibidiFightHit(): void {
    if (!this.skibidiEvent.active || this.skibidiEvent.mode !== 'fight') return;
    const cfg = CHARACTER_CONFIGS[CharacterId.SKIBIDI_TOILET];
    const counterDmg = Number(cfg.params.counterDamage ?? 14);
    this.punchAnim = 1;

    if (this.skibidiEvent.phase === 'vulnerable') {
      const inSweet =
        this.skibidiEvent.strikeCursor >= this.skibidiEvent.strikeSweetMin &&
        this.skibidiEvent.strikeCursor <= this.skibidiEvent.strikeSweetMax;
      const dmg = inSweet ? 28 : 16;
      this.skibidiEvent.enemyHp = Math.max(0, this.skibidiEvent.enemyHp - dmg);
      this.skibidiEvent.combo = inSweet ? this.skibidiEvent.combo + 1 : 0;
      this.skibidiEvent.lastFeedback = inSweet ? `Golpe preciso! -${dmg}%` : `Acertou de raspão! -${dmg}%`;
      this.audio.playPunch(true);
      this.screenShake = 0.25;
      // Volta para telégrafo para impedir spam de clique
      this.skibidiEvent.phase = 'telegraph';
      this.skibidiEvent.phaseTimer = 1.0 + Math.random() * 0.55;
      if (this.skibidiEvent.enemyHp <= 0) {
        this.finishSkibidiVictory('Você acertou o timing e derrotou o Skibidi Toilet!');
      }
    } else {
      // Atacou cedo demais / durante o ataque inimigo -> leva contra-ataque!
      this.audio.playPunch(false);
      this.screenShake = 0.6;
      this.health = Math.max(0, this.health - counterDmg);
      this.skibidiEvent.combo = 0;
      this.skibidiEvent.lastFeedback = `Contra-ataque! Espere a janela verde! (-${counterDmg}% vida)`;
      if (this.health <= 0) {
        this.skibidiEvent.active = false;
        this.triggerJumpscare(CharacterId.SKIBIDI_TOILET, 'Você atacou fora de hora e foi derrotado pelo Skibidi Toilet!');
      }
    }
    this.emitSnapshot();
  }

  /** Descarga em 3 estágios consecutivos com velocidade crescente. */
  public skibidiFlushPress(): void {
    if (!this.skibidiEvent.active || this.skibidiEvent.mode !== 'flush') return;
    const p = this.skibidiEvent.indicatorPos;
    const inZone = p >= this.skibidiEvent.flushTargetMin && p <= this.skibidiEvent.flushTargetMax;
    if (inZone) {
      this.audio.playFlush();
      this.screenShake = 0.22;
      if (this.skibidiEvent.flushStage >= 3) {
        this.skibidiEvent.flushProgress = 100;
        this.finishSkibidiVictory('Descarga em 3 estágios concluída! Skibidi foi embora!');
      } else {
        this.skibidiEvent.flushStage += 1;
        this.skibidiEvent.flushProgress = (this.skibidiEvent.flushStage - 1) * 33;
        const zoneWidth = this.skibidiEvent.flushStage === 2 ? 0.24 : 0.19;
        const newMin = 0.12 + Math.random() * (0.76 - zoneWidth);
        this.skibidiEvent.flushTargetMin = newMin;
        this.skibidiEvent.flushTargetMax = newMin + zoneWidth;
        this.skibidiEvent.indicatorSpeed = this.skibidiEvent.flushStage === 2 ? 1.18 : 1.48;
        this.skibidiEvent.lastFeedback = `Pressão liberada! Estágio ${this.skibidiEvent.flushStage}/3!`;
      }
    } else {
      this.audio.playPunch(false);
      this.screenShake = 0.45;
      this.skibidiEvent.flushStage = Math.max(1, this.skibidiEvent.flushStage - 1);
      this.skibidiEvent.flushProgress = (this.skibidiEvent.flushStage - 1) * 33;
      this.skibidiEvent.timeLeft = Math.max(0.5, this.skibidiEvent.timeLeft - 2.4);
      this.health = Math.max(1, this.health - 6);
      this.skibidiEvent.indicatorSpeed = this.skibidiEvent.flushStage === 1 ? 0.85 : 1.18;
      this.skibidiEvent.lastFeedback = 'Falha na válvula! Pressão voltou um estágio!';
    }
    this.emitSnapshot();
  }

  private finishSkibidiVictory(msg: string): void {
    this.skibidiEvent.active = false;
    this.audio.stopSkibidiAudio();
    const sk = this.characters.get(CharacterId.SKIBIDI_TOILET);
    if (sk) {
      sk.visible = false;
      sk.state = 'calm';
    }
    this.bathroom = 4;
    this.audio.playEscape(CharacterId.SKIBIDI_TOILET);
    this.emitAchievement({ type: 'skibidi_overcome' });
    this.showToast(msg);
  }

  /** Combate contra Strawberry Elephant: HP persistente, tentativas limitadas e recuo 3D. */
  public strawberryPunch(): void {
    if (!this.strawberryEvent.active) return;
    if (this.strawberryEvent.attemptsLeft <= 0) return;

    this.punchAnim = 1;
    this.strawberryEvent.attemptsLeft -= 1;

    const cfg = CHARACTER_CONFIGS[CharacterId.STRAWBERRY_ELEPHANT];
    const hitChance = Number(cfg.params.punchChance ?? 0.5);
    const dmg = Number(cfg.params.punchDamage ?? 34);
    const missPenalty = Number(cfg.params.missPenaltyHp ?? 50);

    const se = this.characters.get(CharacterId.STRAWBERRY_ELEPHANT) as
      | (CharacterRuntime & { hp?: number; recoil?: number })
      | undefined;

    if (Math.random() < hitChance) {
      this.audio.playPunch(true);
      this.screenShake = 0.35;
      const newHp = Math.max(0, (se?.hp ?? this.strawberryEvent.enemyHp) - dmg);
      if (se) {
        se.hp = newHp;
        se.recoil = 1;
      }
      this.strawberryEvent.enemyHp = newHp;
      this.strawberryEvent.recoilAnim = 1;
      this.strawberryEvent.lastResult = `Acertou o soco! (-${dmg}% vida do elefante)`;
      if (newHp <= 0) {
        this.defeatStrawberry(false);
        this.emitSnapshot();
        return;
      }
    } else {
      this.audio.playPunch(false);
      this.screenShake = 0.72;
      this.strawberryEvent.hitsTaken += 1;
      this.health = Math.max(0, this.health - missPenalty);
      this.strawberryEvent.lastResult = `ERROU! Strawberry Elephant tirou ${missPenalty}% da sua vida!`;
      if (this.health <= 0) {
        this.strawberryEvent.active = false;
        this.triggerJumpscare(
          CharacterId.STRAWBERRY_ELEPHANT,
          'Você errou o soco e foi derrotado pelo Strawberry Elephant!'
        );
        this.emitSnapshot();
        return;
      }
    }

    if (this.strawberryEvent.attemptsLeft <= 0 && this.strawberryEvent.enemyHp > 0) {
      this.strawberryEvent.active = false;
      this.triggerJumpscare(
        CharacterId.STRAWBERRY_ELEPHANT,
        'Suas tentativas acabaram e o Strawberry Elephant avançou!'
      );
    }
    this.emitSnapshot();
  }

  public strawberryUseCrowbar(): void {
    if (!this.strawberryEvent.active) return;
    const idx = this.inventory.findIndex((i) => i.type === ItemType.CROWBAR);
    if (idx === -1) return;
    this.punchAnim = 1;
    this.screenShake = 0.55;
    this.audio.playPunch(true);
    const se = this.characters.get(CharacterId.STRAWBERRY_ELEPHANT) as
      | (CharacterRuntime & { hp?: number; recoil?: number })
      | undefined;
    if (se) {
      se.hp = 0;
      se.recoil = 1;
    }
    this.strawberryEvent.enemyHp = 0;
    this.strawberryEvent.lastResult = 'Pé de cabra acertou em cheio!';
    this.defeatStrawberry(true);
    this.emitSnapshot();
  }

  private defeatStrawberry(usedCrowbar: boolean): void {
    this.strawberryEvent.active = false;
    const se = this.characters.get(CharacterId.STRAWBERRY_ELEPHANT) as
      | (CharacterRuntime & { hp?: number })
      | undefined;
    if (se) {
      se.hp = 0;
      se.visible = false;
      se.state = 'defeated';
    }
    this.audio.playEscape(CharacterId.STRAWBERRY_ELEPHANT);
    this.emitAchievement({ type: 'strawberry_defeated', usedCrowbar });
    this.showToast('Strawberry Elephant derrotado! (Ele renascerá na próxima noite.)');
  }

  public leaveSafeStation(): void {
    this.inSafeStation = false;
    this.playerPos.set(0, NIGHT_CONFIG.playerEyeHeight, -0.25);
    this.emitSnapshot();
  }

  public requestPointerLock(): void {
    if (this.phase !== GamePhase.PLAYING || this.isModalOpen() || this.cameraOpen) return;
    this.audio.unlock();
    try {
      this.renderer.domElement.requestPointerLock?.();
    } catch {
      // Fallback de arrastar permanece ativo
    }
  }

  private isModalOpen(): boolean {
    return (
      this.inventoryOpen ||
      this.nuggetEvent.active ||
      this.skibidiEvent.active ||
      this.strawberryEvent.active ||
      this.grimaceSeq.active
    );
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if (e.code === this.settings.keybinds.inventory || e.code === 'Tab') {
      e.preventDefault();
      this.toggleInventory();
      return;
    }
    if (
      e.code === 'ArrowUp' ||
      e.code === 'ArrowDown' ||
      e.code === 'ArrowLeft' ||
      e.code === 'ArrowRight'
    ) {
      e.preventDefault();
    }
    this.keys.add(e.code);

    if (this.phase !== GamePhase.PLAYING) return;
    this.audio.unlock();

    // Suporte a Espaço no minijogo Skibidi
    if (e.code === 'Space' && this.skibidiEvent.active) {
      e.preventDefault();
      if (this.skibidiEvent.mode === 'fight') this.skibidiFightHit();
      else if (this.skibidiEvent.mode === 'flush') this.skibidiFlushPress();
      return;
    }

    if (this.dynamicTutorial?.active) {
      if (e.code === 'Enter' || e.code === 'Space' || e.code === 'Escape') {
        e.preventDefault();
        this.dismissDynamicTutorial();
      }
      return;
    }

    if (e.code === this.settings.keybinds.camera) {
      this.toggleCamera();
      return;
    }
    if (e.code === this.settings.keybinds.flashlight) {
      this.flashlightOn = !this.flashlightOn;
      this.flashlightAnim = 1;
      this.markTutorialAction('flashlight');
      this.audio.playFlashlight();
      this.emitSnapshot();
      return;
    }
    if (e.code === this.settings.keybinds.interact && !this.isModalOpen() && !this.cameraOpen) {
      this.markTutorialAction('interact');
      this.interact();
      return;
    }
    if (e.code === this.settings.keybinds.action && !this.isModalOpen() && !this.cameraOpen) {
      this.performPunchAction();
      return;
    }
    if (e.code.startsWith('Digit')) {
      const n = Number(e.code.slice(5)) - 1;
      if (n >= 0 && n < NIGHT_CONFIG.maxInventorySlots) this.selectSlot(n);
    }
  }

  private handleMouseMove(e: MouseEvent): void {
    if (this.phase !== GamePhase.PLAYING || this.cameraOpen || this.isModalOpen() || this.dynamicTutorial?.active) return;
    const sens = 0.0023 * this.settings.mouseSensitivity;
    if (this.pointerLocked) {
      this.yaw -= e.movementX * sens;
      this.pitch = THREE.MathUtils.clamp(this.pitch - e.movementY * sens, -1.15, 1.15);
    } else if (this.draggingLook) {
      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      this.yaw -= dx * sens * 1.35;
      this.pitch = THREE.MathUtils.clamp(this.pitch - dy * sens * 1.35, -1.15, 1.15);
    }
  }

  private handleMouseDown(e: MouseEvent): void {
    if (this.phase !== GamePhase.PLAYING || this.cameraOpen || this.isModalOpen()) return;
    this.audio.unlock();
    this.draggingLook = true;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    if (!this.pointerLocked) {
      this.requestPointerLock();
    } else {
      this.performPunchAction();
    }
  }

  private performPunchAction(): void {
    this.punchAnim = 1;
    const se = this.characters.get(CharacterId.STRAWBERRY_ELEPHANT) as
      | (CharacterRuntime & { hp?: number; maxHp?: number })
      | undefined;
    if (se && se.visible && se.state !== 'defeated' && this.playerPos.distanceTo(se.position) < 4.0) {
      const maxAttempts = Number(CHARACTER_CONFIGS[CharacterId.STRAWBERRY_ELEPHANT].params.maxAttempts ?? 6);
      this.strawberryEvent = {
        active: true,
        enemyHp: se.hp ?? 100,
        maxHp: se.maxHp ?? 100,
        attemptsLeft: maxAttempts,
        maxAttempts,
        lastResult: '',
        hitsTaken: 0,
        hasCrowbar: this.inventory.some((i) => i.type === ItemType.CROWBAR),
        recoilAnim: 0,
      };
      if (document.pointerLockElement) document.exitPointerLock();
      this.emitSnapshot();
    }
  }

  private interact(): void {
    if (this.inSafeStation) {
      this.leaveSafeStation();
      return;
    }

    const se = this.characters.get(CharacterId.STRAWBERRY_ELEPHANT);
    if (se && se.visible && se.state !== 'defeated' && this.playerPos.distanceTo(se.position) < 3.1) {
      this.performPunchAction();
      return;
    }

    if (
      this.secretManager.tryInteract(this.playerPos, {
        onDiscover: (sid) => this.emitAchievement({ type: 'secret_discovered', secretId: sid }),
        onEffect: (eff) => this.applySecretEffect(eff),
        onJumpscare: (msg) => this.showToast(msg),
      })
    ) {
      this.interactAnim = 1;
      return;
    }

    if (!this.promptTarget) return;
    const { id, kind } = this.promptTarget;
    this.interactAnim = 1;

    if (kind === 'bed_station') {
      this.inSafeStation = true;
      this.playerPos.set(0, 1.48, -1.6);
      this.showToast('Você está na estação principal (abrigo seguro). [E] para sair.');
      this.audio.playUiClick(480);
    } else if (kind === 'nugget_machine') {
      this.startNuggetSelection();
    } else if (kind === 'water_dispenser') {
      if (this.addItem(ItemType.WATER, 'Água')) {
        this.audio.playPickup();
        this.showToast('Garrafa de água coletada.');
      }
    } else if (kind === 'milkshake_machine') {
      // Sistema pity-bag: garante que o jogador experimente o Grimace Shake sem depender de azar extremo
      let contaminated = false;
      if (this.aiLevels[CharacterId.GRIMACE] > 0) {
        if (this.safeShakesStreak >= NIGHT_CONFIG.maxSafeShakesBeforeContaminated) {
          contaminated = true;
        } else {
          const chance = this.order.active
            ? NIGHT_CONFIG.orderShakeContaminationChance
            : NIGHT_CONFIG.baseShakeContaminationChance;
          contaminated = Math.random() < chance;
        }
      }
      if (contaminated) this.safeShakesStreak = 0;
      else this.safeShakesStreak += 1;

      if (this.addItem(ItemType.MILKSHAKE, 'Milkshake', contaminated)) {
        this.audio.playPickup();
        this.showToast('Milkshake coletado.');
        this.triggerDynamicTutorial('grimace_drink');
      }
    } else if (kind === 'toilet') {
      this.useBathroom();
    } else if (kind === 'meowl_bowl') {
      this.feedMeowl();
    } else if (kind === 'trash_pile') {
      const m = this.world.trashMeshes.get(id);
      if (m && m.visible && this.addItem(ItemType.TRASH, 'Saco de Lixo')) {
        m.visible = false;
        this.activeTrashIds.delete(id);
        this.audio.playPickup();
        this.showToast('Lixo recolhido! Leve até a Lixeira Freddy Fazbear.');
      }
    } else if (kind === 'lixeira_freddy') {
      const idx = this.inventory.findIndex((i) => i.type === ItemType.TRASH);
      const fr = this.characters.get(CharacterId.LIXEIRA_FREDDY) as CharacterRuntime & {
        isAlly?: boolean;
        phase?: string;
        attacking?: boolean;
      };
      if (idx !== -1) {
        this.consumeItem(idx);
        this.audio.playTrashFeed();
        if (fr) {
          fr.isAlly = true;
          fr.attacking = false;
          fr.phase = 'idle';
          fr.state = 'ally';
        }
        this.emitAchievement({ type: 'freddy_ally' });
        this.showToast('Lixeira Freddy Fazbear alimentada! Aliada pelo resto desta noite.');
      } else {
        this.showToast('Você precisa de um saco de lixo para alimentar a Lixeira Freddy.');
      }
    } else if (kind === 'crowbar_pickup') {
      if (this.crowbarAvailable && this.addItem(ItemType.CROWBAR, 'Pé de Cabra')) {
        this.crowbarAvailable = false;
        this.world.crowbarMesh.visible = false;
        this.audio.playPickup();
        this.emitAchievement({ type: 'crowbar_picked' });
        this.showToast('Pé de cabra encontrado! Útil contra o Strawberry Elephant.');
      }
    } else if (kind === 'key_pickup') {
      if (this.keyStolenAndDropped && this.addItem(ItemType.KEY, 'Chave Mestra')) {
        this.keyStolenAndDropped = false;
        this.world.keyMesh.visible = false;
        this.mateoClueText = null;
        this.mateoKeyRoomHint = null;
        this.mateoKeyRoomRevealed = false;
        this.audio.playPickup();
        this.audio.playMateoEscape();
        this.emitAchievement({ type: 'mateo_key_recovered' });
        this.showToast('Chave recuperada! Destranque a porta sabotada.');
      }
    } else if (kind === 'mateo_clue') {
      if (this.mateoClueAvailable) {
        this.mateoClueAvailable = false;
        this.world.clueMesh.visible = false;
        this.mateoKeyRoomRevealed = true;
        this.mateoClueText = `${MATEO_CLUE_NAME}: revela a pista da chave — ${this.mateoClueHint}. (Marcado com "?" nas câmeras!)`;
        this.audio.playCluePickup();
        this.emitAchievement({ type: 'mateo_clue_found' });
        this.showToast(this.mateoClueText);
        this.triggerDynamicTutorial('mateo_clue');
      }
    } else if (kind === 'storage_container') {
      this.searchStorageContainer(id);
    } else if (kind === 'door') {
      const d = this.world.doors.get(id);
      if (!d) return;
      if (d.sabotaged) {
        const keyIdx = this.inventory.findIndex((i) => i.type === ItemType.KEY);
        if (keyIdx !== -1) {
          d.sabotaged = false;
          d.open = true;
          d.indicatorMat.color.setHex(0x22c55e);
          d.indicatorMat.emissive.setHex(0x22c55e);
          this.sabotagedDoorIds.delete(id);
          this.audio.playPickup();
          this.audio.playDoorCreak(d.def.position);
          this.showToast(`${d.def.label} destrancada!`);
        } else {
          this.audio.playDoorLocked(d.def.position);
          this.showToast('Porta sabotada por Mateo O. Algo! Use o Corredor ou recupere a chave.');
        }
      } else {
        d.open = !d.open;
        this.audio.playDoorCreak(d.def.position);
      }
    }
    this.emitSnapshot();
  }

  private searchStorageContainer(id: string): void {
    if (this.storageSearched.has(id)) {
      this.showToast('Recipiente já vasculhado.');
      return;
    }
    const def = STORAGE_CONTAINERS.find((s) => s.id === id);
    const obj = this.world.storageContainers.get(id);
    this.storageSearched.add(id);

    if (obj) {
      obj.highlightMat.emissiveIntensity = 0.04;
      obj.highlightMat.color.setHex(0x64748b);
      if (obj.lid && def) {
        if (def.kind === 'locker' || def.kind === 'cabinet') {
          obj.lid.rotation.y = 0.85;
          obj.lid.position.x -= 0.14;
        } else if (def.kind === 'drawer') {
          obj.lid.position.z += 0.22;
        } else {
          obj.lid.position.y += 0.12;
          obj.lid.rotation.y = 0.28;
        }
      }
    }

    const loot = this.storageLoot.get(id) ?? 'empty';
    if (loot === 'empty') {
      this.audio.playContainerSearch(false);
      this.emitAchievement({ type: 'storage_searched', containerId: id });
      this.showToast(`${def?.label ?? 'Recipiente'}: vazio. Nem toda caixa guarda suprimentos.`);
      return;
    }

    if (loot === 'nuggets') {
      if (this.addItem(ItemType.NUGGETS, 'Nuggets')) {
        this.audio.playContainerSearch(true);
        this.emitAchievement({ type: 'storage_searched', containerId: id });
        this.showToast(`${def?.label ?? 'Recipiente'}: você encontrou Nuggets extras!`);
      } else {
        this.storageSearched.delete(id);
      }
    } else if (loot === 'water') {
      if (this.addItem(ItemType.WATER, 'Água')) {
        this.audio.playContainerSearch(true);
        this.emitAchievement({ type: 'storage_searched', containerId: id });
        this.showToast(`${def?.label ?? 'Recipiente'}: você encontrou Água!`);
      } else {
        this.storageSearched.delete(id);
      }
    } else if (loot === 'milkshake') {
      const contaminated = this.aiLevels[CharacterId.GRIMACE] > 0 && Math.random() < 0.25;
      if (this.addItem(ItemType.MILKSHAKE, 'Milkshake', contaminated)) {
        this.audio.playContainerSearch(true);
        this.emitAchievement({ type: 'storage_searched', containerId: id });
        this.showToast(`${def?.label ?? 'Recipiente'}: você encontrou um Milkshake!`);
      } else {
        this.storageSearched.delete(id);
      }
    } else if (loot === 'clue') {
      this.audio.playContainerSearch(true);
      this.emitAchievement({ type: 'storage_searched', containerId: id });
      if (this.keyStolenAndDropped && this.mateoKeyRoomHint) {
        this.mateoKeyRoomRevealed = true;
        this.mateoClueText = `${MATEO_CLUE_NAME} (anotação extra): chave vista ${this.mateoClueHint}.`;
        this.showToast(this.mateoClueText);
      } else {
        this.emitAchievement({ type: 'hidden_note_found' });
        this.showToast('Você achou um bilhete antigo: "Quando A Aparição surgir, pare e apague a lanterna [F]."');
      }
    }
  }

  private startNuggetSelection(): void {
    const cfg = CHARACTER_CONFIGS[CharacterId.GEGAGEDIGEDAGEDAGO];
    const total = Number(cfg.params.totalNuggets ?? 12);
    const hasImpostor =
      this.aiLevels[CharacterId.GEGAGEDIGEDAGEDAGO] > 0 &&
      Math.random() < Number(cfg.params.disguiseChance ?? 0.72);
    const impostorIndex = hasImpostor ? Math.floor(Math.random() * total) : -1;
    const options: NuggetOption[] = [];
    for (let i = 0; i < total; i++) {
      options.push({
        index: i,
        isImpostor: i === impostorIndex,
        seed: Math.random(),
        tintOffset: (Math.random() - 0.5) * 0.12,
        scaleX: 0.93 + Math.random() * 0.14,
        scaleY: 0.92 + Math.random() * 0.14,
        rotationDeg: (Math.random() - 0.5) * 18,
        shapeVariant: i % 4,
      });
    }
    const maxTime = Math.max(
      7.5,
      Number(cfg.params.pickTimeSec ?? 11.5) - (this.aiLevels[CharacterId.GEGAGEDIGEDAGEDAGO] / 20) * 2.0
    );
    this.nuggetEvent = {
      active: true,
      options,
      hasImpostor,
      impostorIndex,
      timeLeft: maxTime,
      maxTime,
    };
    if (document.pointerLockElement) document.exitPointerLock();
    this.triggerDynamicTutorial('gegagedi');
  }

  private useBathroom(): void {
    const cfg = CHARACTER_CONFIGS[CharacterId.SKIBIDI_TOILET];
    const chance = this.aiLevels[CharacterId.SKIBIDI_TOILET] > 0 ? Number(cfg.params.appearChance ?? 0.75) : 0;
    if (Math.random() < chance) {
      const sk = this.characters.get(CharacterId.SKIBIDI_TOILET);
      if (sk) {
        sk.visible = true;
        sk.state = 'alert';
      }
      const maxTime = Number(cfg.params.challengeTimeSec ?? 26);
      const maxHp = Number(cfg.params.maxHp ?? 100);
      this.skibidiEvent = {
        active: true,
        mode: 'choose',
        enemyHp: maxHp,
        maxHp,
        phase: 'idle',
        phaseTimer: 0,
        strikeCursor: 0.15,
        strikeDir: 1,
        strikeSweetMin: 0.38,
        strikeSweetMax: 0.62,
        lastFeedback: '',
        combo: 0,
        flushStage: 1,
        flushProgress: 0,
        flushTargetMin: 0.34,
        flushTargetMax: 0.64,
        indicatorPos: 0.12,
        indicatorDir: 1,
        indicatorSpeed: 0.85,
        timeLeft: maxTime,
        maxTime,
      };
      if (document.pointerLockElement) document.exitPointerLock();
      this.audio.playSkibidiTelegraph();
      this.triggerDynamicTutorial('skibidi');
      this.emitSnapshot();
    } else {
      this.bathroom = 4;
      this.audio.playFlush();
      this.showToast('Banheiro utilizado com tranquilidade.');
    }
  }

  private feedMeowl(): void {
    const meowl = this.characters.get(CharacterId.MEOWL) as CharacterRuntime & {
      patience?: number;
      mood?: 'calm' | 'hungry' | 'angry';
    };
    const cfg = CHARACTER_CONFIGS[CharacterId.MEOWL];
    const idx = this.inventory.findIndex((i) => i.type === ItemType.NUGGETS);
    if (idx === -1) {
      this.showToast('Meowl precisa de Nuggets! Busque na Cozinha.');
      return;
    }
    this.consumeItem(idx);
    if (meowl) {
      meowl.patience = Math.min(100, (meowl.patience ?? 0) + Number(cfg.params.feedRestoreAmount ?? 58));
      meowl.mood = 'calm';
      meowl.state = 'calm';
    }
    this.audio.playMeowlCall(meowl?.position);
    this.emitAchievement({ type: 'meowl_fed' });
    this.showToast('Meowl alimentado! Paciência restaurada.');
  }

  private spawnTrashEvent(): void {
    for (const sp of TRASH_SPAWN_POINTS) {
      if (Math.random() < 0.72) {
        const m = this.world.trashMeshes.get(sp.id);
        if (m) {
          m.visible = true;
          this.activeTrashIds.add(sp.id);
        }
      }
    }
  }

  /** Mateo O. Algo com garantia BFS anti-softlock: nunca prende chave atrás de porta sabotada. */
  private handleMateoSteal(): void {
    const currRoom = getRoomAt(this.playerPos.x, this.playerPos.z).id;
    const maxDoors = this.getCurrentNightRules().maxSabotagedDoors;

    // 1. Sabota no máximo maxDoors portas, evitando rotas alwaysPassableBackup
    if (this.sabotagedDoorIds.size < maxDoors) {
      const candidates = Array.from(this.world.doors.values()).filter(
        (d) => !d.sabotaged && !d.def.alwaysPassableBackup
      );
      if (candidates.length > 0) {
        const target = candidates[Math.floor(Math.random() * candidates.length)];
        target.sabotaged = true;
        target.open = false;
        target.indicatorMat.color.setHex(0xef4444);
        target.indicatorMat.emissive.setHex(0xef4444);
        this.sabotagedDoorIds.add(target.def.id);
        this.audio.playMateoClue(target.def.position);
        this.showToast(`Pista sonora! Mateo sabotou a ${target.def.label}.`);
      }
    }

    // 2. Rouba a chave e solta STRICTAMENTE em sala alcançável via BFS + deixa pista física (Crachá NASA do Mateo O. Algo)
    const keyIdx = this.inventory.findIndex((i) => i.type === ItemType.KEY);
    if (keyIdx !== -1 && !this.keyStolenAndDropped) {
      const reachable = getReachableRooms(currRoom, this.sabotagedDoorIds);
      const validSpots = KEY_SPAWN_POINTS.filter((sp) => reachable.has(sp.room));
      const spot =
        validSpots.length > 0
          ? validSpots[Math.floor(Math.random() * validSpots.length)]
          : KEY_SPAWN_POINTS[0];

      this.inventory.splice(keyIdx, 1);
      if (this.equippedSlot >= this.inventory.length) this.equippedSlot = Math.max(0, this.inventory.length - 1);
      this.syncHeldItem();

      this.world.keyMesh.position.set(spot.position.x, spot.position.y, spot.position.z);
      this.world.keyMesh.visible = true;
      this.keyStolenAndDropped = true;
      this.mateoClueHint = spot.hint;
      this.mateoKeyRoomHint = spot.room;
      this.mateoKeyRoomRevealed = false;

      // Deixa pista física luminosa em sala acessível
      const validClues = CLUE_SPAWN_POINTS.filter((c) => reachable.has(c.room));
      const clueSpot =
        validClues.length > 0
          ? validClues[Math.floor(Math.random() * validClues.length)]
          : CLUE_SPAWN_POINTS[0];
      this.world.clueMesh.position.set(clueSpot.position.x, clueSpot.position.y, clueSpot.position.z);
      this.world.clueMesh.visible = true;
      this.mateoClueAvailable = true;
      this.showToast(`Mateo roubou sua chave! Procure o ${MATEO_CLUE_NAME} para revelar onde ela está.`);
      this.triggerDynamicTutorial('mateo');
    }
  }

  private addItem(type: ItemType, label: string, contaminated = false): boolean {
    if (this.inventory.length >= NIGHT_CONFIG.maxInventorySlots) {
      this.showToast('Inventário cheio! Descarte ou use um item [I].');
      return false;
    }
    this.inventory.push({
      id: this.genId(),
      type,
      label,
      quantity: 1,
      contaminated: type === ItemType.MILKSHAKE ? contaminated : undefined,
    });
    this.syncHeldItem();
    return true;
  }

  private consumeItem(index: number): void {
    this.inventory.splice(index, 1);
    if (this.equippedSlot >= this.inventory.length) this.equippedSlot = Math.max(0, this.inventory.length - 1);
    this.syncHeldItem();
  }

  private syncHeldItem(): void {
    const it = this.inventory[this.equippedSlot];
    this.hands.updateHeldItem(it ? it.type : null, it?.contaminated);
  }

  private checkOrderCompletion(): void {
    if (this.order.nuggetsDone && this.order.drinkDone && !this.order.completed) {
      this.order.completed = true;
      this.order.active = false;
      this.emitAchievement({ type: 'order_completed' });
      this.showToast('PEDIDO das 3 AM concluído!');
    }
  }

  private applySecretEffect(eff: {
    healthDelta?: number;
    hungerDelta?: number;
    thirstDelta?: number;
    bathroomDelta?: number;
    grantNugget?: boolean;
    grantWater?: boolean;
    toast: string;
  }): void {
    if (eff.healthDelta) this.health = Math.max(0, Math.min(100, this.health + eff.healthDelta));
    if (eff.hungerDelta) this.hunger = Math.max(0, Math.min(100, this.hunger + eff.hungerDelta));
    if (eff.thirstDelta) this.thirst = Math.max(0, Math.min(100, this.thirst + eff.thirstDelta));
    if (eff.bathroomDelta) this.bathroom = Math.max(0, Math.min(100, this.bathroom + eff.bathroomDelta));
    if (eff.grantNugget) this.addItem(ItemType.NUGGETS, 'Nuggets');
    if (eff.grantWater) this.addItem(ItemType.WATER, 'Água');
    if (eff.toast) this.showToast(eff.toast);
  }

  private triggerJumpscare(id: CharacterId, reason: string): void {
    if (this.phase === GamePhase.JUMPSCARE || this.phase === GamePhase.GAME_OVER) return;
    if (this.isNightmare) this.nightmareCleanRun = false;
    this.phase = GamePhase.JUMPSCARE;
    this.killerId = id;
    this.deathKind = 'character';
    this.deathReason = reason;
    this.jumpscareProgress = 0;
    this.cameraOpen = false;
    this.inventoryOpen = false;
    this.nuggetEvent.active = false;
    this.skibidiEvent.active = false;
    this.strawberryEvent.active = false;
    this.grimaceSeq.active = false;
    this.apparition.active = false;
    this.apparitionModel.group.visible = false;
    this.audio.stopSkibidiAudio();
    this.audio.setTensionSilence(false);
    if (document.pointerLockElement) document.exitPointerLock();
    this.audio.playJumpscare(id);
    this.emitSnapshot();
  }

  private triggerApparitionJumpscare(): void {
    if (this.phase === GamePhase.JUMPSCARE || this.phase === GamePhase.GAME_OVER) return;
    if (this.isNightmare) this.nightmareCleanRun = false;
    this.phase = GamePhase.JUMPSCARE;
    this.killerId = null;
    this.deathKind = 'apparition';
    this.deathReason = 'Você não ficou imóvel nem apagou a lanterna [F] quando a presença surgiu.';
    this.jumpscareProgress = 0;
    this.apparition.active = true;
    this.apparition.phase = 'scream';
    this.apparition.jumpscareProgress = 0;
    this.cameraOpen = false;
    this.inventoryOpen = false;
    this.nuggetEvent.active = false;
    this.skibidiEvent.active = false;
    this.strawberryEvent.active = false;
    this.grimaceSeq.active = false;
    this.audio.stopSkibidiAudio();
    this.audio.setTensionSilence(false);
    this.apparitionModel.group.visible = true;
    this.apparitionModel.setDissolve(0.08, this.elapsed);
    if (document.pointerLockElement) document.exitPointerLock();
    this.audio.playApparitionJumpscare();
    this.emitSnapshot();
  }

  private triggerNeedGameOver(kind: Exclude<DeathKind, 'character' | 'apparition'>, reason: string): void {
    if (this.phase === GamePhase.JUMPSCARE || this.phase === GamePhase.GAME_OVER) return;
    if (this.isNightmare) this.nightmareCleanRun = false;
    this.phase = GamePhase.GAME_OVER;
    this.killerId = null;
    this.deathKind = kind;
    this.deathReason = reason;
    this.cameraOpen = false;
    this.inventoryOpen = false;
    this.nuggetEvent.active = false;
    this.skibidiEvent.active = false;
    this.strawberryEvent.active = false;
    this.grimaceSeq.active = false;
    this.apparition.active = false;
    this.apparitionModel.group.visible = false;
    this.audio.stopSkibidiAudio();
    this.audio.setTensionSilence(false);
    this.audio.playVitalWarning();
    if (document.pointerLockElement) document.exitPointerLock();
    this.emitSnapshot();
  }

  private triggerVictory(): void {
    this.phase = GamePhase.VICTORY;
    this.cameraOpen = false;
    this.inventoryOpen = false;
    if (document.pointerLockElement) document.exitPointerLock();
    this.audio.playVictory();
    this.emitAchievement({
      type: 'night_victory',
      nightId: this.nightId,
      health: Math.round(this.health),
      hunger: Math.round(this.hunger),
      thirst: Math.round(this.thirst),
      bathroom: Math.round(this.bathroom),
      nightmareCleanRun: this.isNightmare ? this.nightmareCleanRun : undefined,
    });
    if (this.nightId === 5) {
      this.emitAchievement({ type: 'nightmare_unlocked' });
    }
    this.emitSnapshot();
  }

  private showToast(msg: string): void {
    this.toastMessage = msg;
    this.toastTimer = 4.5;
  }

  private genId(): string {
    return `item_${this.nextItemId++}`;
  }

  private handleResize(): void {
    const w = this.container.clientWidth || window.innerWidth;
    const h = Math.max(1, this.container.clientHeight || window.innerHeight);
    this.playerCamera.aspect = w / h;
    this.playerCamera.updateProjectionMatrix();
    this.securityCamera.aspect = w / h;
    this.securityCamera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!('fenceSync' in gl)) {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private loop(): void {
    if (this.disposed) return;
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    this.elapsed += dt;

    this.stepSimulation(dt);
    this.renderFrame();

    if (this.isSoftwareGl) {
      this.afterDraw(() => this.loop());
    } else {
      this.frameId = requestAnimationFrame(() => this.loop());
    }
  }

  private isDoorBlockingLine(ax: number, az: number, bx: number, bz: number): boolean {
    for (const d of this.world.doors.values()) {
      if (d.open) continue;
      const c = d.collider;
      // Amostragem simples ao longo do segmento
      for (let t = 0.1; t <= 0.9; t += 0.2) {
        const px = ax + (bx - ax) * t;
        const pz = az + (bz - az) * t;
        if (px >= c.minX - 0.15 && px <= c.maxX + 0.15 && pz >= c.minZ - 0.15 && pz <= c.maxZ + 0.15) {
          return true;
        }
      }
    }
    return false;
  }

  private stepSimulation(dt: number): void {
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) this.toastMessage = null;
    }
    this.screenShake = Math.max(0, this.screenShake - dt * 2.2);

    // Animações ambientes do cenário (vazio roxo, poeira suspensa & luz do banheiro)
    this.world.voidOrbitGroup.rotation.y += dt * 0.45;
    this.world.ambientDustPoints.rotation.y += dt * 0.015;
    this.world.ambientDustPoints.position.y = Math.sin(this.elapsed * 0.35) * 0.08;
    if (this.world.bathFlickerLight) {
      const f = Math.sin(this.elapsed * 19.0) * Math.sin(this.elapsed * 7.3);
      this.world.bathFlickerLight.intensity = f > 0.72 ? 0.45 : 2.1;
    }

    if (this.phase === GamePhase.MENU) {
      this.playerCamera.position.set(
        Math.sin(this.elapsed * 0.22) * 0.55,
        1.58 + Math.sin(this.elapsed * 0.5) * 0.03,
        1.95
      );
      this.playerCamera.lookAt(Math.sin(this.elapsed * 0.14) * 0.25, 1.15, -2.1);
      this.world.bedLampLight.intensity = 5.4 + Math.sin(this.elapsed * 6.5) * 0.25;
      this.hands.group.visible = false;
      return;
    }

    this.hands.group.visible = !this.cameraOpen && this.phase === GamePhase.PLAYING;

    if (this.phase === GamePhase.JUMPSCARE) {
      this.jumpscareProgress = Math.min(1, this.jumpscareProgress + dt * 0.85);
      if (this.deathKind === 'apparition') {
        this.apparition.jumpscareProgress = this.jumpscareProgress;
        this.animateApparitionJumpscare(this.jumpscareProgress);
      } else if (this.killerId) {
        this.animateJumpscare(this.killerId, this.jumpscareProgress);
      }
      if (this.jumpscareProgress >= 1) {
        this.phase = GamePhase.GAME_OVER;
        this.apparitionModel.group.visible = false;
        this.audio.playGameOverLine(this.killerId, this.deathKind);
        this.emitSnapshot();
      }
      return;
    }

    if (this.phase !== GamePhase.PLAYING) return;

    // Sequência especial do Grimace Shake
    if (this.grimaceSeq.active) {
      this.grimaceSeq.progress +=
        dt / Number(CHARACTER_CONFIGS[CharacterId.GRIMACE].params.sequenceDurationSec ?? 3.8);
      const p = Math.min(1, this.grimaceSeq.progress);
      this.playerCamera.fov = 68 + Math.sin(p * Math.PI * 5) * 14 + p * 18;
      this.playerCamera.updateProjectionMatrix();
      if (p >= 0.48 && !this.grimaceSeq.teleported) {
        this.grimaceSeq.teleported = true;
        this.playerPos.set(46.0, NIGHT_CONFIG.playerEyeHeight, 47.4);
        this.yaw = 0;
        this.pitch = 0.04;
        this.scene.fog = new THREE.FogExp2(0x3b0764, 0.075);
      }
      this.playerCamera.position.copy(this.playerPos);
      this.playerCamera.rotation.set(
        this.pitch,
        this.yaw + Math.sin(this.elapsed * 18) * 0.04,
        Math.sin(this.elapsed * 12) * 0.08 * p
      );
      if (p >= 1) {
        this.grimaceSeq.active = false;
        this.triggerJumpscare(CharacterId.GRIMACE, 'Você bebeu o Grimace Shake contaminado e foi levado para o Grimace!');
      }
      this.snapshotAccum += dt;
      if (this.snapshotAccum >= 0.06) {
        this.snapshotAccum = 0;
        this.emitSnapshot();
      }
      return;
    }

    const tutorialPaused = this.isTutorialPaused();
    const rules = this.getCurrentNightRules();

    if (!tutorialPaused) {
      // Relógio da noite
      this.nightElapsedSec += dt;
    }
    const gameHour = (this.nightElapsedSec / this.nightDurationSec) * 6.0;
    if (!tutorialPaused && gameHour >= 6.0) {
      this.triggerVictory();
      return;
    }

    if (!tutorialPaused) {
      // Pedido das 3 AM
      if (!this.order.active && !this.order.completed && gameHour >= this.order.startHour) {
        this.order.active = true;
        this.order.timeLeft = this.order.durationSec;
        this.showToast('PEDIDO das 3 AM iniciado! Busque Nuggets e Bebida na Cozinha.');
        this.triggerDynamicTutorial('order_3am');
      }
      if (this.order.active) {
        this.order.timeLeft -= dt;
        if (this.order.timeLeft <= 0) {
          this.order.active = false;
          this.hunger = Math.max(10, this.hunger - 18);
          this.thirst = Math.max(10, this.thirst - 18);
          this.showToast('Tempo do PEDIDO esgotado! Suas necessidades pioraram.');
        }
      }

      // Chegada sinalizada do Strawberry Elephant (Noite 2+)
      if (
        !this.strawberrySignaled &&
        this.aiLevels[CharacterId.STRAWBERRY_ELEPHANT] > 0 &&
        gameHour >= rules.strawberrySignalHour
      ) {
        this.strawberrySignaled = true;
        const se = this.characters.get(CharacterId.STRAWBERRY_ELEPHANT);
        this.audio.playStrawberryArrival(se?.position);
        this.showToast('Passos pesados e um trombete grave ecoam pelo estabelecimento...');
        this.triggerDynamicTutorial('strawberry');
      }

      // Sobrevivência (todas as 4 condições podem encerrar a noite com avisos progressivos!)
      this.hunger = Math.max(0, this.hunger - NIGHT_CONFIG.hungerDrainPerSec * rules.needDrainMult * dt);
      this.thirst = Math.max(0, this.thirst - NIGHT_CONFIG.thirstDrainPerSec * rules.needDrainMult * dt);
      this.bathroom = Math.min(100, this.bathroom + NIGHT_CONFIG.bathroomRisePerSec * rules.needDrainMult * dt);
    }

    if (this.hunger <= 35 && !this.warnedHunger) {
      this.warnedHunger = true;
      this.audio.playVitalWarning();
      this.showToast('Fome baixa! Coma Nuggets antes de desmaiar.');
    }
    if (this.hunger <= 15 && !this.warnedCritHunger) {
      this.warnedCritHunger = true;
      this.audio.playVitalWarning();
      this.showToast('PERIGO: Fome crítica! Coma imediatamente!');
    }
    if (this.thirst <= 35 && !this.warnedThirst) {
      this.warnedThirst = true;
      this.audio.playVitalWarning();
      this.showToast('Sede baixa! Beba Água ou Milkshake.');
    }
    if (this.thirst <= 15 && !this.warnedCritThirst) {
      this.warnedCritThirst = true;
      this.audio.playVitalWarning();
      this.showToast('PERIGO: Sede crítica! Hidrate-se agora!');
    }
    if (this.bathroom >= 70 && !this.warnedBathroom) {
      this.warnedBathroom = true;
      this.audio.playVitalWarning();
      this.showToast('Vontade de ir ao banheiro aumentando!');
    }
    if (this.bathroom >= 88 && !this.warnedCritBath) {
      this.warnedCritBath = true;
      this.audio.playVitalWarning();
      this.showToast('PERIGO: Corra para o Banheiro agora!');
    }

    // Reseta flags se recuperou
    if (this.hunger > 45) { this.warnedHunger = false; this.warnedCritHunger = false; }
    if (this.thirst > 45) { this.warnedThirst = false; this.warnedCritThirst = false; }
    if (this.bathroom < 55) { this.warnedBathroom = false; this.warnedCritBath = false; }

    // Derrotas pelas 4 barras vitais
    if (this.health <= 0) {
      this.triggerNeedGameOver('health', 'Sua saúde chegou a 0% após os danos sofridos durante o turno.');
      return;
    }
    if (this.hunger <= 0) {
      this.triggerNeedGameOver('hunger', 'Você desmaiou de fome por não comer Nuggets a tempo.');
      return;
    }
    if (this.thirst <= 0) {
      this.triggerNeedGameOver('thirst', 'Você colapsou por desidratação durante a madrugada.');
      return;
    }
    if (this.bathroom >= 100) {
      this.triggerNeedGameOver('bathroom', 'Você não chegou ao Banheiro a tempo e abandonou seu posto!');
      return;
    }

    // Resumo curto da necessidade mais crítica
    if (this.health <= 25) this.needWarning = 'Saúde crítica!';
    else if (this.hunger <= 20) this.needWarning = 'Fome crítica — coma Nuggets';
    else if (this.thirst <= 20) this.needWarning = 'Sede crítica — beba Água';
    else if (this.bathroom >= 82) this.needWarning = 'Urgência — vá ao Banheiro';
    else this.needWarning = null;

    const speedMult = this.hunger < 18 || this.thirst < 18 ? 0.68 : this.bathroom > 88 ? 0.78 : 1.0;

    // Timer dos 12 nuggets (pausado durante qualquer tutorial!)
    if (!tutorialPaused && this.nuggetEvent.active) {
      this.nuggetEvent.timeLeft -= dt;
      if (this.nuggetEvent.timeLeft <= 0) {
        this.nuggetEvent.active = false;
        if (this.nuggetEvent.hasImpostor) {
          this.triggerJumpscare(
            CharacterId.GEGAGEDIGEDAGEDAGO,
            'Você demorou demais diante dos 12 nuggets e o GEGAGEDIGEDAGEDAGO atacou!'
          );
          return;
        }
        this.showToast('Tempo esgotado na máquina de nuggets.');
      }
    }

    // Simulação do minijogo Skibidi (pausada durante tutoriais!)
    if (!tutorialPaused && this.skibidiEvent.active) {
      this.skibidiEvent.timeLeft -= dt;
      if (this.skibidiEvent.mode === 'fight') {
        this.skibidiEvent.phaseTimer -= dt;
        this.skibidiEvent.strikeCursor += this.skibidiEvent.strikeDir * dt * 1.15;
        if (this.skibidiEvent.strikeCursor >= 1) {
          this.skibidiEvent.strikeCursor = 1;
          this.skibidiEvent.strikeDir = -1;
        } else if (this.skibidiEvent.strikeCursor <= 0) {
          this.skibidiEvent.strikeCursor = 0;
          this.skibidiEvent.strikeDir = 1;
        }
        if (this.skibidiEvent.phaseTimer <= 0) {
          if (this.skibidiEvent.phase === 'telegraph') {
            this.skibidiEvent.phase = 'vulnerable';
            this.skibidiEvent.phaseTimer = 1.45;
            this.skibidiEvent.lastFeedback = 'AGORA! Ataque na janela verde!';
            this.audio.playSkibidiTelegraph();
          } else if (this.skibidiEvent.phase === 'vulnerable') {
            this.skibidiEvent.phase = 'attack';
            this.skibidiEvent.phaseTimer = 0.65;
            this.skibidiEvent.lastFeedback = 'Skibidi avançou! Aguarde a próxima abertura!';
          } else {
            this.skibidiEvent.phase = 'telegraph';
            this.skibidiEvent.phaseTimer = 0.95 + Math.random() * 0.5;
          }
        }
      } else if (this.skibidiEvent.mode === 'flush') {
        this.skibidiEvent.indicatorPos +=
          this.skibidiEvent.indicatorDir * dt * this.skibidiEvent.indicatorSpeed;
        if (this.skibidiEvent.indicatorPos >= 1) {
          this.skibidiEvent.indicatorPos = 1;
          this.skibidiEvent.indicatorDir = -1;
        } else if (this.skibidiEvent.indicatorPos <= 0) {
          this.skibidiEvent.indicatorPos = 0;
          this.skibidiEvent.indicatorDir = 1;
        }
      }
      if (this.skibidiEvent.timeLeft <= 0) {
        this.skibidiEvent.active = false;
        this.triggerJumpscare(CharacterId.SKIBIDI_TOILET, 'Skibidi Toilet venceu o desafio no banheiro!');
        return;
      }
    }

    // Enquadramento 3D dramático durante combate contra Strawberry Elephant!
    if (this.strawberryEvent.active) {
      const se = this.characters.get(CharacterId.STRAWBERRY_ELEPHANT);
      if (se) {
        const dx = se.position.x - this.playerPos.x;
        const dz = se.position.z - this.playerPos.z;
        const targetYaw = Math.atan2(-dx, -dz);
        this.yaw = THREE.MathUtils.lerp(this.yaw, targetYaw, dt * 6);
        this.pitch = THREE.MathUtils.lerp(this.pitch, -0.04, dt * 6);
      }
      this.strawberryEvent.recoilAnim = Math.max(0, this.strawberryEvent.recoilAnim - dt * 3.5);
    }

    // Movimentação livre em primeira pessoa (permitida durante tutoriais de noite p/ interatividade, travada durante card dinâmico)
    let moving = false;
    if (!this.cameraOpen && !this.isModalOpen() && !this.inSafeStation && !this.dynamicTutorial?.active) {
      // Olhar suave pelas setas do teclado (facilita jogar em notebook/trackpad)
      const lookYawSpeed = 1.95;
      const lookPitchSpeed = 1.15;
      if (this.keys.has('ArrowLeft')) this.yaw += lookYawSpeed * dt;
      if (this.keys.has('ArrowRight')) this.yaw -= lookYawSpeed * dt;
      if (this.keys.has('ArrowUp')) this.pitch = THREE.MathUtils.clamp(this.pitch + lookPitchSpeed * dt, -1.15, 1.15);
      if (this.keys.has('ArrowDown')) this.pitch = THREE.MathUtils.clamp(this.pitch - lookPitchSpeed * dt, -1.15, 1.15);

      let mx = this.virtualMoveX;
      let mz = this.virtualMoveZ;
      if (this.keys.has(this.settings.keybinds.forward)) mz += 1;
      if (this.keys.has(this.settings.keybinds.backward)) mz -= 1;
      if (this.keys.has(this.settings.keybinds.left)) mx -= 1;
      if (this.keys.has(this.settings.keybinds.right)) mx += 1;

      if (Math.hypot(mx, mz) > 0.08) {
        moving = true;
        const len = Math.hypot(mx, mz);
        mx /= len;
        mz /= len;
        _forward.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
        _right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
        const step = NIGHT_CONFIG.walkSpeed * speedMult * dt;
        const nextX = this.playerPos.x + (_forward.x * mz + _right.x * mx) * step;
        const nextZ = this.playerPos.z + (_forward.z * mz + _right.z * mx) * step;
        this.applyCollisionMove(nextX, nextZ);

        if (this.nightTutorial?.active && this.nightTutorial.step.actionKind === 'move') {
          this.tutMoveDist += step;
          if (this.tutMoveDist >= 1.1) this.markTutorialAction('move');
        }

        this.stepAccum += dt;
        if (this.stepAccum >= 0.42) {
          this.stepAccum = 0;
          this.audio.playFootstep();
        }
      }
    }

    // Atualiza câmera + tremor sutil em impactos
    const shakeX = (Math.random() - 0.5) * this.screenShake * 0.09;
    const shakeY = (Math.random() - 0.5) * this.screenShake * 0.09;
    const bob = moving ? Math.sin(this.elapsed * 9.5) * 0.045 : Math.sin(this.elapsed * 1.6) * 0.008;
    this.playerCamera.position.set(this.playerPos.x + shakeX, this.playerPos.y + bob + shakeY, this.playerPos.z);
    this.playerCamera.rotation.set(this.pitch, this.yaw, 0);
    this.flashlight.intensity = this.flashlightOn ? 22 : 0;

    this.punchAnim = Math.max(0, this.punchAnim - dt * 4.5);
    this.interactAnim = Math.max(0, this.interactAnim - dt * 4.2);
    this.flashlightAnim = Math.max(0, this.flashlightAnim - dt * 5.2);
    const reachZ = -Math.sin(this.interactAnim * Math.PI) * 0.14;
    this.hands.leftHand.position.y =
      -0.28 +
      Math.sin(this.elapsed * (moving ? 9.5 : 1.6)) * (moving ? 0.025 : 0.006) -
      Math.sin(this.flashlightAnim * Math.PI) * 0.08;
    this.hands.leftHand.position.z = -0.52 + reachZ * 0.4;
    this.hands.rightHand.position.y =
      -0.28 - Math.sin(this.elapsed * (moving ? 9.5 : 1.6)) * (moving ? 0.025 : 0.006);
    this.hands.rightHand.position.z =
      -0.52 - Math.sin(this.punchAnim * Math.PI) * 0.28 + reachZ;

    // DETECÇÃO REAL DE PAREDE POR RAYCAST (funciona em QUALQUER sala e corrige o bug antigo!)
    const maxWallDist = Number(CHARACTER_CONFIGS[CharacterId.LIXEIRA_FREDDY].params.wallLookMaxDist ?? 2.6);
    this.raycaster.setFromCamera(_ndcCenter, this.playerCamera);
    this.raycaster.far = maxWallDist;
    const wallHits = this.raycaster.intersectObjects(this.world.wallMeshes, false);
    this.nearWall = wallHits.length > 0 && wallHits[0].distance <= maxWallDist;
    this.lookingAtWall = this.nearWall && Math.abs(this.pitch) < 0.72;

    // Portas articuladas
    this.world.doors.forEach((d) => {
      const targetAngle = d.open ? Math.PI * 0.48 : 0;
      d.angle = THREE.MathUtils.damp(d.angle, targetAngle, 9, dt);
      d.pivot.rotation.y = d.angle;
    });

    // Flutuação dos pickups
    if (this.world.crowbarMesh.visible) {
      this.world.crowbarMesh.rotation.y += dt * 0.9;
    }
    if (this.world.keyMesh.visible) {
      this.world.keyMesh.rotation.y += dt * 1.4;
      this.world.keyMesh.position.y = 0.95 + Math.sin(this.elapsed * 3) * 0.08;
    }
    if (this.world.clueMesh.visible) {
      this.world.clueMesh.rotation.y += dt * 1.6;
      this.world.clueMesh.position.y = 0.26 + Math.sin(this.elapsed * 3.8) * 0.06;
    }

    this.audio.updateListener(this.playerPos.x, this.playerPos.y, this.playerPos.z, this.yaw);

    // Atualiza os 9 módulos de IA independentes
    const currentRoom = getRoomAt(this.playerPos.x, this.playerPos.z);
    const activeCamDef = CAMERAS.find((c) => c.id === this.activeCameraId) ?? CAMERAS[1];
    const hasKey = this.inventory.some((i) => i.type === ItemType.KEY);
    const hasTrash = this.inventory.some((i) => i.type === ItemType.TRASH);
    const freddy = this.characters.get(CharacterId.LIXEIRA_FREDDY) as CharacterRuntime & {
      attacking?: boolean;
      phase?: string;
    };
    const meowl = this.characters.get(CharacterId.MEOWL) as CharacterRuntime & {
      patience?: number;
      mood?: 'calm' | 'hungry' | 'angry';
    };

    // Pilha de nuggets na tigela do Meowl reflete visualmente a paciência!
    this.world.meowlNuggetsMesh.visible = (meowl?.patience ?? 100) > 25;

    const tickCtx = {
      dt,
      elapsed: this.elapsed,
      gameHour,
      aiLevel: 0,
      playerPos: this.playerPos,
      currentRoom: currentRoom.id,
      inSafeStation: this.inSafeStation,
      lookingAtWall: this.lookingAtWall,
      cameraOpen: this.cameraOpen,
      activeCameraRoom: activeCamDef.room,
      hasKeyInInventory: hasKey,
      trashCollected: hasTrash,
      orderActive: this.order.active,
      isDoorBlockingLine: (ax: number, az: number, bx: number, bz: number) => this.isDoorBlockingLine(ax, az, bx, bz),
      onTriggerJumpscare: (id: CharacterId, reason: string) => this.triggerJumpscare(id, reason),
      onPlaySound: (kind: string, pos?: { x: number; y: number; z: number }, extra?: number) => {
        if (kind === 'oiia') this.audio.playOiiaSpinPulse(extra ?? 0.5, pos);
        else if (kind === 'fred_shout') this.audio.playFredFazbearShout(pos);
        else if (kind === 'meowl') this.audio.playMeowlCall(pos);
        else if (kind === 'mateo_clue') this.audio.playMateoClue(pos);
        else if (kind === 'mateo_spot') this.audio.playMateoSpotSting(pos);
        else if (kind === 'mateo_key_jingle') this.audio.playMateoKeyJingle(pos);
      },
      onSpawnTrash: () => this.spawnTrashEvent(),
      onStealKeyAndSabotage: () => this.handleMateoSteal(),
      onToast: (msg: string) => this.showToast(msg),
      onAchievement: (kind: 'oiia_escaped' | 'freddy_wall_survived') => {
        if (kind === 'oiia_escaped') this.audio.playEscape(CharacterId.OIIAIOIIIAI);
        this.emitAchievement({ type: kind });
      },
    };

    if (currentRoom.id !== this.lastVisitedRoom) {
      this.lastVisitedRoom = currentRoom.id;
      this.emitAchievement({ type: 'room_visited', room: currentRoom.id });
    }

    // Explicação curta na primeira entrada no Depósito
    if (currentRoom.id === 'storage' && !this.storageIntroShown) {
      this.storageIntroShown = true;
      this.storageIntroTimer = 9.0;
      this.showToast('Depósito: vasculhe armários, caixas e gavetas com [E] (opcional — alguns estão vazios).');
      this.triggerDynamicTutorial('storage');
    }
    if (currentRoom.id === 'meowl_room' && !tutorialPaused) {
      this.triggerDynamicTutorial('meowl');
    }
    if (this.storageIntroTimer > 0 && !tutorialPaused) {
      this.storageIntroTimer = Math.max(0, this.storageIntroTimer - dt);
    }

    const oiia = this.characters.get(CharacterId.OIIAIOIIIAI) as CharacterRuntime & {
      eventActive?: boolean;
      distanceToPlayer?: number;
    };

    if (!tutorialPaused) {
      // Atualiza entidade extra: A Aparição (manifestação secreta Cara Virando Pó)
      this.updateApparition(dt, moving, currentRoom.id, rules);

      // Atualiza encontros secretos (Troll Face, Nyan Cat, Doge, Pepe, Cheems, Big Knuckles)
      this.playerCamera.getWorldDirection(_forward);
      this.secretManager.update(
        {
          dt,
          elapsed: this.elapsed,
          gameHour,
          playerPos: this.playerPos,
          playerForward: _forward,
          currentRoom: currentRoom.id,
          flashlightOn: this.flashlightOn,
          cameraOpen: this.cameraOpen,
          activeCameraId: this.activeCameraId,
          isNightmare: this.isNightmare,
        },
        {
          onDiscover: (sid) => this.emitAchievement({ type: 'secret_discovered', secretId: sid }),
          onEffect: (eff) => this.applySecretEffect(eff),
          onJumpscare: (msg) => this.showToast(msg),
        }
      );

      // Atmosfera dinâmica da NIGHTMARE NIGHT (Noite 6)
      if (this.isNightmare) {
        const nInt = Math.max(0, Math.min(1, gameHour / 6));
        const fog = this.scene.fog;
        if (fog instanceof THREE.FogExp2 && !this.grimaceSeq.teleported) {
          const r = 0x16 + Math.round(nInt * 0x1f);
          const g = Math.max(4, 0x07 - Math.round(nInt * 3));
          const b = 0x11 + Math.round(nInt * 0x06);
          fog.color.setRGB(r / 255, g / 255, b / 255);
          fog.density = 0.048 + nInt * 0.018;
        }
        const flickerGlobal =
          Math.sin(this.elapsed * 13.5) * Math.sin(this.elapsed * 3.1) > 0.84 ? 0.55 : 1.0;
        this.world.ambientLights.forEach((pt, idx) => {
          if (typeof pt.userData.__origIntensity === 'number') {
            const crimsonTint = 0.45 + nInt * 0.35;
            pt.color.setHex(0xff3855).lerp(new THREE.Color(pt.userData.__origColor), 1 - crimsonTint);
            const pulse = 0.82 + Math.sin(this.elapsed * 1.4 + idx) * 0.14;
            pt.intensity = pt.userData.__origIntensity * pulse * flickerGlobal;
          }
        });

        this.nightmareBurstTimer -= dt;
        if (this.nightmareBurstTimer <= 0) {
          this.nightmareBurstTimer = 11 + Math.random() * 14 - nInt * 3;
          this.nightmareInterference = 0.65 + nInt * 0.35;
          if (this.cameraOpen) this.audio.playNightmareStaticBurst();
        } else {
          this.nightmareInterference = Math.max(0, this.nightmareInterference - dt * 0.65);
        }

        this.nightmarePulseTimer -= dt;
        if (this.nightmarePulseTimer <= 0) {
          this.nightmarePulseTimer = 18 + Math.random() * 18 - nInt * 5;
          this.audio.playNightmarePulse(nInt);
        }
      } else {
        this.nightmareInterference = 0;
      }

      // Sons espaciais aleatórios de terror (mais tensos ao longo da madrugada e nas noites altas)
      this.horrorFlickerTimer = Math.max(0, this.horrorFlickerTimer - dt);
      this.horrorCueTimer -= dt;
      if (this.horrorCueTimer <= 0 && !this.apparition.active) {
        const highNightBonus = typeof this.nightId === 'number' && this.nightId >= 4 ? 2.5 : 0;
        const baseInterval = 12 + Math.random() * 14 - gameHour * 0.9 - highNightBonus;
        this.horrorCueTimer = Math.max(6.5, baseInterval);
        const angle = Math.random() * Math.PI * 2;
        const dist = 4.5 + Math.random() * 6.5;
        const cuePos = {
          x: this.playerPos.x + Math.cos(angle) * dist,
          y: 1.4,
          z: this.playerPos.z + Math.sin(angle) * dist,
        };
        this.audio.playRandomHorrorCue(cuePos);
        const lateChance = gameHour >= 3 ? 0.34 : gameHour >= 1.5 ? 0.16 : 0.08;
        if (Math.random() < lateChance + (this.isNightmare ? 0.2 : 0)) {
          this.audio.playHorrorStinger(cuePos);
          this.horrorFlickerTimer = 0.45 + Math.random() * 0.4;
          this.screenShake = Math.max(this.screenShake, 0.14);
        } else if (Math.random() < 0.35) {
          this.horrorFlickerTimer = 0.25 + Math.random() * 0.25;
        }
      }

      // Batimento cardíaco dinâmico conforme proximidade real de perigo
      const se = this.characters.get(CharacterId.STRAWBERRY_ELEPHANT);
      let danger = 0;
      if (this.apparition.active && (this.apparition.phase === 'warning' || this.apparition.phase === 'chase')) {
        danger = Math.max(danger, this.apparition.phase === 'chase' ? 1 : 0.72);
      }
      if (freddy?.attacking) danger = Math.max(danger, 0.88);
      if (oiia?.eventActive && (oiia.distanceToPlayer ?? 99) < 8) {
        danger = Math.max(danger, 1 - (oiia.distanceToPlayer ?? 8) / 10);
      }
      if (se?.visible && se.state !== 'defeated') {
        const sd = this.playerPos.distanceTo(se.position);
        if (sd < 7) danger = Math.max(danger, 0.8 - sd / 10);
      }
      if (this.health <= 30 || this.hunger <= 20 || this.thirst <= 20 || this.bathroom >= 84) {
        danger = Math.max(danger, 0.62);
      }
      this.heartbeatIntensity = THREE.MathUtils.lerp(this.heartbeatIntensity, danger, dt * 3.5);
      this.audio.updateHeartbeat(this.heartbeatIntensity, dt);

      this.characters.forEach((ch) => {
        tickCtx.aiLevel = ch.id === CharacterId.MEOWL ? Math.round(this.aiLevels[ch.id] * rules.meowlMult) : this.aiLevels[ch.id];
        ch.update(tickCtx);
      });

      if (!oiia?.eventActive) {
        this.audio.stopOiiaLoop();
      }

      // Tutoriais dinâmicos no 1º encontro de eventos ativos
      if (oiia?.eventActive) this.triggerDynamicTutorial('oiia');
      if (freddy?.attacking || freddy?.phase === 'waiting_trash') this.triggerDynamicTutorial('freddy');
      if ((meowl?.patience ?? 100) < 55) this.triggerDynamicTutorial('meowl');
    } else {
      this.audio.stopOiiaLoop();
      this.heartbeatIntensity = THREE.MathUtils.lerp(this.heartbeatIntensity, 0, dt * 4);
    }

    this.updateRaycastPrompt();

    if (
      freddy?.attacking ||
      (this.apparition.active && this.apparition.phase === 'warning') ||
      this.horrorFlickerTimer > 0
    ) {
      this.world.bedLampLight.intensity = 1.4 + Math.random() * 4.8;
    } else {
      this.world.bedLampLight.intensity = 5.4 + Math.sin(this.elapsed * 5.5) * 0.2;
    }

    this.snapshotAccum += dt;
    if (this.snapshotAccum >= 0.085) {
      this.snapshotAccum = 0;
      this.emitSnapshot();
    }
  }

  private applyCollisionMove(nextX: number, nextZ: number): void {
    const r = NIGHT_CONFIG.playerRadius;
    const isBlocked = (tx: number, tz: number): boolean => {
      for (const c of this.world.colliders) {
        if (tx + r > c.minX && tx - r < c.maxX && tz + r > c.minZ && tz - r < c.maxZ) {
          return true;
        }
      }
      for (const d of this.world.doors.values()) {
        if (!d.open) {
          const c = d.collider;
          if (tx + r > c.minX && tx - r < c.maxX && tz + r > c.minZ && tz - r < c.maxZ) {
            return true;
          }
        }
      }
      return false;
    };
    if (!isBlocked(nextX, this.playerPos.z)) this.playerPos.x = nextX;
    if (!isBlocked(this.playerPos.x, nextZ)) this.playerPos.z = nextZ;
  }

  private updateRaycastPrompt(): void {
    if (this.cameraOpen || this.isModalOpen()) {
      this.promptText = null;
      this.promptTarget = null;
      return;
    }
    if (this.inSafeStation) {
      this.promptText = '[E] Sair da estação principal';
      this.promptTarget = { id: 'bed_station', kind: 'bed_station' };
      return;
    }
    const se = this.characters.get(CharacterId.STRAWBERRY_ELEPHANT);
    if (se && se.visible && se.state !== 'defeated' && this.playerPos.distanceTo(se.position) < 3.1) {
      this.promptText = '[E / Clique] Enfrentar Strawberry Elephant!';
      this.promptTarget = { id: 'strawberry_fight', kind: 'strawberry_fight' };
      return;
    }

    const secretPrompt = this.secretManager.getActivePrompt(this.playerPos);
    if (secretPrompt) {
      this.promptText = secretPrompt;
      this.promptTarget = null;
      return;
    }

    this.raycaster.setFromCamera(_ndcCenter, this.playerCamera);
    this.raycaster.far = 3.2;
    const wallHits = this.raycaster.intersectObjects(this.world.wallMeshes, false);
    const closestWallDist = wallHits.length > 0 ? wallHits[0].distance : Infinity;
    const hits = this.raycaster.intersectObjects(this.world.interactMeshes, false);
    for (const h of hits) {
      // Impede interagir através de paredes fechadas!
      if (h.distance > closestWallDist + 0.08) continue;
      if (!h.object.visible || !h.object.parent?.visible) continue;
      const id = h.object.userData.interactId as string | undefined;
      const kind = h.object.userData.interactKind as string | undefined;
      if (!id || !kind) continue;

      this.promptTarget = { id, kind };
      if (kind === 'trash_pile') this.promptText = '[E] Pegar saco de lixo';
      else if (kind === 'crowbar_pickup') this.promptText = '[E] Pegar pé de cabra';
      else if (kind === 'key_pickup') this.promptText = '[E] Recuperar chave';
      else if (kind === 'mateo_clue') this.promptText = `[E] Inspecionar ${MATEO_CLUE_NAME}`;
      else if (kind === 'storage_container') {
        const sc = STORAGE_CONTAINERS.find((x) => x.id === id);
        this.promptText = this.storageSearched.has(id)
          ? `${sc?.label ?? 'Recipiente'} (já vasculhado)`
          : `[E] Vasculhar ${sc?.label ?? 'Recipiente'}`;
      } else if (kind === 'door') {
        const d = this.world.doors.get(id);
        this.promptText = d?.sabotaged
          ? `[E] Destrancar ${d.def.label} (requer chave)`
          : `[E] ${d?.open ? 'Fechar' : 'Abrir'} ${d?.def.label ?? 'porta'}`;
      } else {
        const def = INTERACTABLES.find((x) => x.id === id);
        this.promptText = `[E] ${def?.label ?? 'Interagir'}`;
      }
      return;
    }
    this.promptText = null;
    this.promptTarget = null;
  }

  /** IA rara e justa da entidade extra: A Aparição (não substitui os 9 oficiais). */
  private updateApparition(
    dt: number,
    moving: boolean,
    currentRoom: RoomId,
    rules: ReturnType<MemeSweetShopEngine['getCurrentNightRules']>
  ): void {
    const app = this.apparition;

    // Cooldown até próxima aparição rara
    if (app.phase === 'hidden') {
      if (this.inSafeStation || this.isModalOpen()) return;
      app.cooldown -= dt;
      if (app.cooldown <= 0) {
        const wantCam = this.cameraOpen && Math.random() < rules.apparitionCameraChance;
        const candidates = wantCam
          ? APPARITION_SPOTS.filter((s) => s.camId === this.activeCameraId)
          : APPARITION_SPOTS.filter((s) => s.room !== currentRoom);
        const spot =
          (candidates.length > 0 ? candidates : APPARITION_SPOTS)[
            Math.floor(Math.random() * (candidates.length > 0 ? candidates.length : APPARITION_SPOTS.length))
          ];
        app.phase = 'lurk';
        app.silenceTimer = 1.6;
        app.pendingSpotId = spot.id;
        app.pendingCamera = wantCam && Boolean(spot.camId);
        this.audio.setTensionSilence(true);
      }
      return;
    }

    // Silêncio breve antes do encontro para criar tensão real
    if (app.phase === 'lurk') {
      app.silenceTimer -= dt;
      if (app.silenceTimer <= 0) {
        const spot = APPARITION_SPOTS.find((s) => s.id === app.pendingSpotId) ?? APPARITION_SPOTS[0];
        app.active = true;
        app.phase = 'warning';
        app.spotId = spot.id;
        app.locationLabel = spot.label;
        app.isTutorial = rules.apparitionFirstTutorial && !app.seenTutorial;
        app.seenTutorial = true;
        app.obeyProgress = 0;
        app.dissolveRatio = 0;
        app.timeLeft = app.isTutorial ? 10.5 : 7.5;
        app.onCamera = app.pendingCamera;
        app.camId = app.pendingCamera ? spot.camId ?? null : null;

        this.apparitionModel.group.position.set(spot.position.x, spot.position.y, spot.position.z);
        this.apparitionModel.group.lookAt(spot.lookTarget.x, spot.position.y, spot.lookTarget.z);
        this.apparitionModel.group.visible = true;
        this.apparitionModel.setDissolve(0, this.elapsed);
        this.audio.playApparitionSpawn(spot.position);
        this.showToast(
          app.isTutorial
            ? `A Aparição surgiu (${spot.label})! Fique parado e desligue a lanterna [F]!`
            : `Algo espectral surgiu (${spot.label})...`
        );
        this.triggerDynamicTutorial('apparition');
      }
      return;
    }

    if (app.phase === 'warning') {
      app.timeLeft -= dt;
      this.apparitionModel.group.lookAt(this.playerPos.x, this.apparitionModel.group.position.y, this.playerPos.z);
      this.apparitionModel.setDissolve(app.obeyProgress * 0.48, this.elapsed);
      // Tremor sutil preservando a pose "V" de braços abertos da imagem de referência
      this.apparitionModel.armL.rotation.z = Math.sin(this.elapsed * 14) * 0.06;
      this.apparitionModel.armR.rotation.z = -Math.sin(this.elapsed * 14) * 0.06;
      this.apparitionModel.head.rotation.z = Math.sin(this.elapsed * 11) * 0.035;

      const obeying = app.onCamera
        ? !this.cameraOpen || (!moving && !this.flashlightOn)
        : !moving && !this.flashlightOn;

      if (obeying) {
        app.obeyProgress = Math.min(1, app.obeyProgress + dt / 2.2);
        if (app.obeyProgress >= 1) {
          app.phase = 'dissolve';
          app.dissolveRatio = 0.48;
          this.currentApparitionObeyed = true;
          this.audio.playApparitionDissolve(this.apparitionModel.group.position);
          this.showToast('A Aparição se desfez em poeira...');
        }
      } else {
        app.obeyProgress = Math.max(0, app.obeyProgress - dt * 0.35);
      }

      if (app.timeLeft <= 0 && app.phase === 'warning') {
        if (app.isTutorial) {
          app.phase = 'dissolve';
          app.dissolveRatio = 0.35;
          this.currentApparitionObeyed = false;
          this.audio.playApparitionDissolve(this.apparitionModel.group.position);
          this.showToast('Dica: quando A Aparição surgir, pare de andar e desligue a lanterna [F]!');
        } else {
          app.phase = 'chase';
          this.audio.playApparitionDissolve(this.apparitionModel.group.position);
          this.cameraOpen = false;
        }
      }
      return;
    }

    if (app.phase === 'chase') {
      const toPlayer = _vec3.subVectors(this.playerPos, this.apparitionModel.group.position);
      toPlayer.y = 0;
      const dist = toPlayer.length();
      if (dist < 1.35) {
        this.triggerApparitionJumpscare();
        return;
      }
      toPlayer.normalize();
      this.apparitionModel.group.position.addScaledVector(toPlayer, dt * 8.2);
      this.apparitionModel.group.lookAt(this.playerPos.x, 0, this.playerPos.z);
      this.apparitionModel.armL.rotation.z = Math.sin(this.elapsed * 20) * 0.08;
      this.apparitionModel.armR.rotation.z = -Math.sin(this.elapsed * 20) * 0.08;
      this.apparitionModel.setDissolve(0.12, this.elapsed);
      return;
    }

    if (app.phase === 'dissolve') {
      app.dissolveRatio = Math.min(1, app.dissolveRatio + dt * 0.9);
      this.apparitionModel.setDissolve(app.dissolveRatio, this.elapsed);
      if (app.dissolveRatio >= 1) {
        app.active = false;
        app.phase = 'hidden';
        app.onCamera = false;
        app.camId = null;
        app.cooldown =
          rules.apparitionMinCooldown +
          Math.random() * (rules.apparitionMaxCooldown - rules.apparitionMinCooldown);
        this.apparitionModel.group.visible = false;
        this.audio.setTensionSilence(false);
        this.emitAchievement({ type: 'apparition_dissolved', obeyed: this.currentApparitionObeyed });
        this.emitAchievement({ type: 'secret_discovered', secretId: 'cara_virando_po' });
        this.currentApparitionObeyed = false;
      }
    }
  }

  private animateApparitionJumpscare(p: number): void {
    this.apparitionModel.group.visible = true;
    const camPos = this.playerCamera.position;
    this.playerCamera.getWorldDirection(_forward);
    const dist = THREE.MathUtils.lerp(2.0, 0.92, Math.min(1, p * 2.2));
    _vec3.copy(camPos).addScaledVector(_forward, dist);
    this.apparitionModel.group.position.set(
      _vec3.x + Math.sin(p * 60) * 0.08,
      camPos.y - 1.46 + Math.cos(p * 44) * 0.05,
      _vec3.z
    );
    this.apparitionModel.group.lookAt(camPos.x, this.apparitionModel.group.position.y, camPos.z);
    this.apparitionModel.armL.rotation.z = Math.sin(p * 32) * 0.09;
    this.apparitionModel.armR.rotation.z = -Math.sin(p * 32) * 0.09;
    this.apparitionModel.head.rotation.z = Math.sin(p * 26) * 0.06;
    this.apparitionModel.jaw.rotation.x = 0.25 + Math.sin(p * 28) * 0.14;
    this.apparitionModel.setDissolve(p * 0.35, this.elapsed);
    this.playerCamera.rotation.z = Math.sin(p * 56) * 0.095;
  }

  private animateJumpscare(id: CharacterId, p: number): void {
    const ch = this.characters.get(id);
    if (!ch) return;
    ch.model.group.visible = true;
    const camPos = this.playerCamera.position;
    this.playerCamera.getWorldDirection(_forward);
    const dist = THREE.MathUtils.lerp(1.9, 0.85, Math.min(1, p * 2.2));
    _vec3.copy(camPos).addScaledVector(_forward, dist);
    _vec3.y = camPos.y - 1.05;

    switch (id) {
      case CharacterId.OIIAIOIIIAI:
        _vec3.y += 0.3;
        ch.model.group.position.copy(_vec3);
        ch.model.group.rotation.y += 0.9;
        break;
      case CharacterId.LIXEIRA_FREDDY:
        ch.model.group.position.set(_vec3.x + Math.sin(p * 45) * 0.14, _vec3.y - 0.1, _vec3.z);
        ch.model.group.lookAt(camPos.x, ch.model.group.position.y, camPos.z);
        break;
      case CharacterId.SKIBIDI_TOILET:
        ch.model.group.position.set(_vec3.x, _vec3.y + Math.abs(Math.sin(p * 26)) * 0.28, _vec3.z);
        ch.model.group.lookAt(camPos.x, ch.model.group.position.y, camPos.z);
        break;
      case CharacterId.SMURF_CAT:
        ch.model.group.position.set(_vec3.x, _vec3.y + 0.45, _vec3.z);
        ch.model.group.scale.setScalar(1.35 + p * 0.9);
        ch.model.group.lookAt(camPos.x, ch.model.group.position.y, camPos.z);
        break;
      case CharacterId.GEGAGEDIGEDAGEDAGO:
        ch.model.group.position.set(_vec3.x, _vec3.y + 0.15, _vec3.z);
        ch.model.group.rotation.z = Math.sin(p * 32) * 0.35;
        ch.model.group.lookAt(camPos.x, ch.model.group.position.y, camPos.z);
        break;
      case CharacterId.MEOWL:
        ch.model.group.position.set(_vec3.x, _vec3.y + 0.2 + Math.sin(p * 20) * 0.2, _vec3.z);
        ch.model.group.lookAt(camPos.x, ch.model.group.position.y, camPos.z);
        break;
      case CharacterId.STRAWBERRY_ELEPHANT:
        ch.model.group.position.set(_vec3.x + Math.sin(p * 38) * 0.22, _vec3.y - 0.25, _vec3.z);
        ch.model.group.lookAt(camPos.x, ch.model.group.position.y, camPos.z);
        break;
      case CharacterId.MATEO_O_ALGO:
        ch.model.group.position.set(_vec3.x, _vec3.y - 0.15, _vec3.z);
        ch.model.group.rotation.y = Math.atan2(camPos.x - _vec3.x, camPos.z - _vec3.z);
        applyMateoPose(ch.model, 'jumpscare', this.elapsed);
        break;
      case CharacterId.GRIMACE:
        ch.model.group.position.set(_vec3.x, _vec3.y - 0.2 + Math.sin(p * 18) * 0.15, _vec3.z);
        ch.model.group.lookAt(camPos.x, ch.model.group.position.y, camPos.z);
        break;
    }
    this.playerCamera.rotation.z = Math.sin(p * 52) * 0.08;
  }

  private renderFrame(): void {
    if (this.cameraOpen && this.phase === GamePhase.PLAYING) {
      const def = CAMERAS.find((c) => c.id === this.activeCameraId) ?? CAMERAS[1];
      this.securityCamera.position.set(def.position.x, def.position.y, def.position.z);
      this.securityCamera.fov = def.fov;
      this.securityCamera.updateProjectionMatrix();
      this.securityCamera.lookAt(
        def.lookAt.x + Math.sin(this.elapsed * 0.35) * 0.35,
        def.lookAt.y,
        def.lookAt.z
      );
      this.renderer.render(this.scene, this.securityCamera);
    } else {
      this.renderer.render(this.scene, this.playerCamera);
    }
  }

  private emitSnapshot(): void {
    const gameHour = (this.nightElapsedSec / this.nightDurationSec) * 6.0;
    const room = getRoomAt(this.playerPos.x, this.playerPos.z);
    const freddy = this.characters.get(CharacterId.LIXEIRA_FREDDY) as CharacterRuntime & {
      isAlly?: boolean;
      attacking?: boolean;
      phase?: 'idle' | 'waiting_trash' | 'scream_wait' | 'departed';
      shoutsHeard?: number;
      graceTimer?: number;
    };
    const oiia = this.characters.get(CharacterId.OIIAIOIIIAI) as CharacterRuntime & {
      eventActive?: boolean;
      eventType?: 1 | 2;
      spinSpeed?: number;
      timeLeft?: number;
      maxTime?: number;
      targetName?: string;
      distanceToPlayer?: number;
    };
    const meowl = this.characters.get(CharacterId.MEOWL) as CharacterRuntime & {
      patience?: number;
      mood?: 'calm' | 'hungry' | 'angry';
    };
    const smurf = this.characters.get(CharacterId.SMURF_CAT);

    this.onSnapshot({
      phase: this.phase,
      nightId: this.nightId,
      gameHour,
      timeLabel: formatGameTime(gameHour),
      elapsedSec: this.nightElapsedSec,
      nightDurationSec: this.nightDurationSec,
      health: Math.round(this.health),
      hunger: Math.round(this.hunger),
      thirst: Math.round(this.thirst),
      bathroom: Math.round(this.bathroom),
      inSafeStation: this.inSafeStation,
      lookingAtWall: this.lookingAtWall,
      nearWall: this.nearWall,
      flashlightOn: this.flashlightOn,
      currentRoom: room.id,
      currentRoomName: room.name,
      playerX: this.playerPos.x,
      playerZ: this.playerPos.z,
      playerYaw: this.yaw,
      doorStatuses: Array.from(this.world.doors.values()).map((d) => ({
        id: d.def.id,
        open: d.open,
        sabotaged: d.sabotaged,
      })),
      inventory: [...this.inventory],
      equippedSlot: this.equippedSlot,
      inventoryOpen: this.inventoryOpen,
      cameraOpen: this.cameraOpen,
      activeCameraId: this.activeCameraId,
      smurfVisibleOnCam: Boolean(
        smurf?.visible && smurf.state === 'alert' && this.activeCameraId === this.smurfCamId
      ),
      smurfCamId: this.smurfCamId,
      order: { ...this.order },
      memesSoltos: CHARACTER_ORDER.map((id) => this.characters.get(id)!.getSummary()),
      promptText: this.promptText,
      pointerLocked: this.pointerLocked,
      nuggetEvent: { ...this.nuggetEvent, options: [...this.nuggetEvent.options] },
      skibidiEvent: { ...this.skibidiEvent },
      strawberryEvent: { ...this.strawberryEvent },
      freddyTrash: {
        active: Boolean(freddy && (freddy.phase === 'waiting_trash' || freddy.attacking)),
        isAlly: Boolean(freddy?.isAlly),
        attacking: Boolean(freddy?.attacking),
        phase: freddy?.phase ?? 'idle',
        shoutsHeard: freddy?.shoutsHeard ?? 0,
        lookingAtWall: this.lookingAtWall,
        timer: freddy?.timer ?? 0,
        graceRemaining: Math.max(0, freddy?.graceTimer ?? 0),
      },
      oiiaEvent: {
        active: Boolean(oiia?.eventActive),
        type: oiia?.eventType ?? 1,
        spinSpeed: oiia?.spinSpeed ?? 0,
        timeLeft: oiia?.timeLeft ?? 0,
        maxTime: oiia?.maxTime ?? 18,
        targetName: oiia?.targetName ?? 'Você',
        distanceToPlayer: oiia?.distanceToPlayer ?? 99,
      },
      grimaceSeq: { ...this.grimaceSeq },
      meowlPatience: Math.round(meowl?.patience ?? 100),
      meowlMood: meowl?.mood ?? 'calm',
      mateoStolenKey: this.keyStolenAndDropped,
      mateoClueAvailable: this.mateoClueAvailable,
      mateoClueText: this.mateoClueText,
      mateoKeyRoomHint: this.mateoKeyRoomRevealed ? this.mateoKeyRoomHint : null,
      storageSearchedCount: this.storageSearched.size,
      storageTotalCount: STORAGE_CONTAINERS.length,
      storageIntroVisible: this.storageIntroTimer > 0,
      sabotagedDoorCount: this.sabotagedDoorIds.size,
      trashPendingCount: this.activeTrashIds.size,
      apparition: {
        active: this.apparition.active,
        phase: this.apparition.phase,
        locationLabel: this.apparition.locationLabel,
        isTutorial: this.apparition.isTutorial,
        obeyProgress: this.apparition.obeyProgress,
        dissolveRatio: this.apparition.dissolveRatio,
        timeLeft: Math.max(0, this.apparition.timeLeft),
        onCamera: this.apparition.onCamera,
        camId: this.apparition.camId,
        jumpscareProgress: this.apparition.jumpscareProgress,
      },
      secretEncounter: this.secretManager.getHudState(),
      isNightmare: this.isNightmare,
      nightmareInterference: this.nightmareInterference,
      nightmareIntensity: this.isNightmare ? Math.max(0, Math.min(1, gameHour / 6)) : 0,
      heartbeatIntensity: this.heartbeatIntensity,
      needWarning: this.needWarning,
      nightPersonality: this.getCurrentNightRules().personality,
      toastMessage: this.toastMessage,
      nightTutorial: this.nightTutorial ? { ...this.nightTutorial } : null,
      dynamicTutorial: this.dynamicTutorial ? { ...this.dynamicTutorial } : null,
      tutorialPaused: this.isTutorialPaused(),
      seenTutorialIds: Array.from(this.seenDynamicTutorials),
      seenNightTutorialIds: Array.from(this.seenNightTutorials),
      killerId: this.killerId,
      killerName:
        this.deathKind === 'apparition'
          ? 'Presença Desconhecida'
          : this.killerId
            ? CHARACTER_CONFIGS[this.killerId].name
            : '',
      deathKind: this.deathKind,
      deathReason: this.deathReason,
      jumpscareProgress: this.jumpscareProgress,
    });
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('keydown', this.boundKeyDown);
    window.removeEventListener('keyup', this.boundKeyUp);
    window.removeEventListener('mousemove', this.boundMouseMove);
    this.renderer.domElement.removeEventListener('mousedown', this.boundMouseDown);
    window.removeEventListener('mouseup', this.boundMouseUp);
    window.removeEventListener('blur', this.boundBlur);
    document.removeEventListener('pointerlockchange', this.boundPointerLockChange);
    window.removeEventListener('resize', this.boundResize);
    window.removeEventListener('orientationchange', this.boundResize);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.boundContextLost);
    this.renderer.domElement.removeEventListener('touchstart', this.boundTouchStart);
    this.renderer.domElement.removeEventListener('touchmove', this.boundTouchMove);
    this.renderer.domElement.removeEventListener('touchend', this.boundTouchEnd);
    this.renderer.domElement.removeEventListener('touchcancel', this.boundTouchEnd);
    if (this.customFreddyObjectUrl) {
      URL.revokeObjectURL(this.customFreddyObjectUrl);
      this.customFreddyObjectUrl = null;
    }
    this.secretManager.dispose();
    this.audio.dispose();
    this.world.dispose();
    this.textures.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}

export { WAYPOINTS };
