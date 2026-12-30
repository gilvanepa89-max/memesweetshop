/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';
import { GameAudio } from './audio';
import { SECRET_CHARACTER_RATES } from './config';
import { createSecretModel, SecretModelHandle } from './secretModels';
import { GameTextureSet } from './textures';
import { CameraId, RoomId, SecretCharacterId, SecretEncounterHudState } from './types';

export type ManagedSecretId = Exclude<SecretCharacterId, 'cara_virando_po' | 'gatola_cartola'>;

const MANAGED_SECRET_IDS: ManagedSecretId[] = [
  'troll_face',
  'nyan_cat',
  'doge',
  'pepe_frog',
  'cheems',
  'big_knuckles',
];

interface SecretSpawnSpot {
  room: RoomId;
  pos: THREE.Vector3;
  rotY: number;
  camId?: CameraId;
}

const SECRET_SPOTS: Record<ManagedSecretId, SecretSpawnSpot[]> = {
  troll_face: [
    { room: 'hall', pos: new THREE.Vector3(-4.8, 0, 7.6), rotY: 1.15, camId: 'cam_hall' },
    { room: 'corridor', pos: new THREE.Vector3(-0.2, 0, 12.8), rotY: 3.14, camId: 'cam_corridor' },
    { room: 'kitchen', pos: new THREE.Vector3(-11.4, 0, 8.2), rotY: 1.4, camId: 'cam_kitchen' },
  ],
  nyan_cat: [
    { room: 'hall', pos: new THREE.Vector3(-6.2, 0, 6.2), rotY: 0, camId: 'cam_hall' },
    { room: 'corridor', pos: new THREE.Vector3(-11.5, 0, 12.9), rotY: 0, camId: 'cam_corridor' },
  ],
  doge: [
    { room: 'office', pos: new THREE.Vector3(2.85, 0, -2.0), rotY: -0.75, camId: 'cam_office' },
    { room: 'hall', pos: new THREE.Vector3(4.9, 0, 5.2), rotY: -2.2, camId: 'cam_hall' },
    { room: 'storage', pos: new THREE.Vector3(3.6, 0, 18.4), rotY: -2.4, camId: 'cam_storage' },
  ],
  pepe_frog: [
    { room: 'bathroom', pos: new THREE.Vector3(10.8, 0, 9.8), rotY: -2.4, camId: 'cam_bathroom' },
    { room: 'meowl_room', pos: new THREE.Vector3(-8.4, 0, 18.6), rotY: 0.7, camId: 'cam_meowl' },
    { room: 'kitchen', pos: new THREE.Vector3(-11.6, 0, 5.2), rotY: 0.8, camId: 'cam_kitchen' },
  ],
  cheems: [
    { room: 'kitchen', pos: new THREE.Vector3(-8.2, 0, 5.2), rotY: 0.25, camId: 'cam_kitchen' },
    { room: 'storage', pos: new THREE.Vector3(-0.8, 0, 18.8), rotY: 0.3, camId: 'cam_storage' },
    { room: 'hall', pos: new THREE.Vector3(-5.0, 0, 9.6), rotY: 1.9, camId: 'cam_hall' },
  ],
  big_knuckles: [
    { room: 'corridor', pos: new THREE.Vector3(6.2, 0, 12.8), rotY: -1.57, camId: 'cam_corridor' },
    { room: 'hall', pos: new THREE.Vector3(1.2, 0, 9.6), rotY: 3.14, camId: 'cam_hall' },
    { room: 'mateo_room', pos: new THREE.Vector3(9.4, 0, 16.5), rotY: -1.8, camId: 'cam_mateo' },
  ],
};

export interface SecretRuntimeCallbacks {
  onDiscover: (id: SecretCharacterId) => void;
  onEffect: (effect: {
    healthDelta?: number;
    hungerDelta?: number;
    thirstDelta?: number;
    bathroomDelta?: number;
    grantNugget?: boolean;
    grantWater?: boolean;
    toast: string;
  }) => void;
  onJumpscare: (message: string) => void;
}

export interface SecretTickContext {
  dt: number;
  elapsed: number;
  gameHour: number;
  playerPos: THREE.Vector3;
  playerForward: THREE.Vector3;
  currentRoom: RoomId;
  flashlightOn: boolean;
  cameraOpen: boolean;
  activeCameraId: CameraId;
  isNightmare: boolean;
}

/**
 * Gerenciador modular dos encontros secretos (6 entidades gerenciadas aqui;
 * Cara Virando Pó permanece acoplada ao sistema de Aparição já existente no motor).
 * Zero spoilers: todas as dicas do HUD são enigmáticas e nunca citam o nome antes da descoberta.
 */
export class SecretEncounterManager {
  private models = new Map<ManagedSecretId, SecretModelHandle>();
  private scene: THREE.Scene;
  private audio: GameAudio;
  private activeId: ManagedSecretId | null = null;
  private activePos = new THREE.Vector3();
  private activeRoom: RoomId = 'hall';
  private activeCamId: CameraId | null = null;
  private timer = 0;
  private maxTimer = 18;
  private progress = 0; // progresso da contra-mecânica justa (0..1)
  private nextSpawnCooldown = 48;
  private seenThisNight = new Set<ManagedSecretId>();
  private flightDir = new THREE.Vector3(1, 0, 0);
  private discoveredSoundPlayed = false;

  constructor(scene: THREE.Scene, tex: GameTextureSet, audio: GameAudio) {
    this.scene = scene;
    this.audio = audio;
    for (const id of MANAGED_SECRET_IDS) {
      const handle = createSecretModel(id, tex);
      handle.group.visible = false;
      this.scene.add(handle.group);
      this.models.set(id, handle);
    }
  }

  public reset(isNightmare = false): void {
    this.activeId = null;
    this.timer = 0;
    this.progress = 0;
    this.discoveredSoundPlayed = false;
    this.seenThisNight.clear();
    this.nextSpawnCooldown = isNightmare ? 36 : 46;
    for (const handle of this.models.values()) {
      handle.group.visible = false;
    }
  }

  public getActivePrompt(playerPos: THREE.Vector3): string | null {
    if (!this.activeId) return null;
    const dist = playerPos.distanceTo(this.activePos);
    if (dist > 3.1) return null;
    switch (this.activeId) {
      case 'doge':
        return '[E] Observar e fazer carinho na criatura silenciosa';
      case 'pepe_frog':
        return '[E] Consolar a figura cabisbaixa';
      case 'cheems':
        return '[E] Cumprimentar a visita sonolenta';
      case 'big_knuckles':
        return '[E] Apontar a direção correta';
      default:
        return null;
    }
  }

  public tryInteract(playerPos: THREE.Vector3, cb: SecretRuntimeCallbacks): boolean {
    if (!this.activeId) return false;
    const dist = playerPos.distanceTo(this.activePos);
    if (dist > 3.1) return false;

    const id = this.activeId;
    if (id === 'doge') {
      this.audio.playDogeBark(this.activePos);
      cb.onDiscover('doge');
      cb.onEffect({ healthDelta: 12, toast: 'Muito calma. Um instante raro de paz restaurada.' });
      this.clearActive();
      return true;
    }
    if (id === 'pepe_frog') {
      this.audio.playPepeSigh(this.activePos);
      cb.onDiscover('pepe_frog');
      cb.onEffect({ healthDelta: 8, bathroomDelta: -10, toast: 'Ele acenou em silêncio e desapareceu na neblina.' });
      this.clearActive();
      return true;
    }
    if (id === 'cheems') {
      this.audio.playCheemsBonk(this.activePos);
      cb.onDiscover('cheems');
      cb.onEffect({ hungerDelta: 16, grantNugget: true, toast: 'Visita inesperada! Você recebeu um lanche extra.' });
      this.clearActive();
      return true;
    }
    if (id === 'big_knuckles') {
      this.audio.playKnucklesClick(this.activePos);
      cb.onDiscover('big_knuckles');
      cb.onEffect({ healthDelta: 6, thirstDelta: 14, toast: 'Ele assentiu e saiu correndo pelo corredor.' });
      this.clearActive();
      return true;
    }
    return false;
  }

  public update(ctx: SecretTickContext, cb: SecretRuntimeCallbacks): void {
    if (!this.activeId) {
      this.nextSpawnCooldown -= ctx.dt;
      if (this.nextSpawnCooldown <= 0) {
        this.trySpawnNext(ctx.gameHour, ctx.currentRoom, ctx.isNightmare);
      }
      return;
    }

    const id = this.activeId;
    const handle = this.models.get(id);
    if (!handle) {
      this.clearActive();
      return;
    }

    this.timer -= ctx.dt;
    handle.updateAnim(ctx.elapsed, Math.max(0, 1 - this.timer / this.maxTimer));

    const toObj = this.activePos.clone().sub(ctx.playerPos);
    const dist = toObj.length();
    const looking =
      dist > 0.05 && toObj.normalize().dot(ctx.playerForward) > 0.72 && dist < 11;

    // Nyan Cat: voo colorido acima do chão (encontro benigno que concede alívio)
    if (id === 'nyan_cat') {
      this.activePos.addScaledVector(this.flightDir, ctx.dt * 2.1);
      handle.group.position.copy(this.activePos);
      const spottedOnCam = ctx.cameraOpen && ctx.activeCameraId === this.activeCamId;
      if ((looking && dist < 12) || spottedOnCam) {
        this.progress = Math.min(1, this.progress + ctx.dt * 0.9);
        if (!this.discoveredSoundPlayed) {
          this.discoveredSoundPlayed = true;
          this.audio.playNyanChiptune(this.activePos);
        }
        if (this.progress >= 1) {
          cb.onDiscover('nyan_cat');
          cb.onEffect({ healthDelta: 15, hungerDelta: 10, thirstDelta: 10, toast: 'Um rastro de cores cruzou a noite e acalmou o ambiente.' });
          this.clearActive();
          return;
        }
      }
      if (this.timer <= 0) {
        this.clearActive();
      }
      return;
    }

    // Troll Face: encarar com a lanterna ligada por ~1.5s antes que o tempo acabe (contra justa!)
    if (id === 'troll_face') {
      handle.group.lookAt(ctx.playerPos.x, 0, ctx.playerPos.z);
      if (looking && ctx.flashlightOn && dist < 9.5) {
        this.progress = Math.min(1, this.progress + ctx.dt * 0.68);
        if (!this.discoveredSoundPlayed) {
          this.discoveredSoundPlayed = true;
          this.audio.playTrollChuckle(this.activePos);
        }
        if (this.progress >= 1) {
          cb.onDiscover('troll_face');
          cb.onEffect({ toast: 'O sorriso perturbador se desfez ao encarar a luz.' });
          this.clearActive();
          return;
        }
      } else {
        this.progress = Math.max(0, this.progress - ctx.dt * 0.25);
      }
      if (this.timer <= 0) {
        cb.onDiscover('troll_face');
        cb.onEffect({ healthDelta: -18, toast: 'Você ouviu uma risada distante e sentiu um calafrio.' });
        this.clearActive();
      }
      return;
    }

    // Doge, Pepe, Cheems, Big Knuckles: giram suavemente na direção do jogador se próximos
    if (dist < 8) {
      const targetYaw = Math.atan2(ctx.playerPos.x - this.activePos.x, ctx.playerPos.z - this.activePos.z);
      handle.group.rotation.y += (targetYaw - handle.group.rotation.y) * Math.min(1, ctx.dt * 2.5);
    }

    // Som de presença discreto quando entra na sala do encontro
    if (ctx.currentRoom === this.activeRoom && dist < 7 && !this.discoveredSoundPlayed) {
      this.discoveredSoundPlayed = true;
      if (id === 'doge') this.audio.playDogeBark(this.activePos);
      else if (id === 'pepe_frog') this.audio.playPepeSigh(this.activePos);
      else if (id === 'cheems') this.audio.playCheemsBonk(this.activePos);
      else if (id === 'big_knuckles') this.audio.playKnucklesClick(this.activePos);
    }

    // Big Knuckles: se o jogador ignorar completamente até o fim do timer estando perto, leva susto leve
    if (this.timer <= 0) {
      if (id === 'big_knuckles' && dist < 5.5) {
        cb.onDiscover('big_knuckles');
        cb.onEffect({ healthDelta: -14, toast: 'Uma figura apressada esbarrou em você no escuro.' });
      }
      this.clearActive();
    }
  }

  public getHudState(): SecretEncounterHudState {
    if (!this.activeId) {
      return { active: false, hint: null, progress: 0, tone: 'neutral', mood: 'none' };
    }
    switch (this.activeId) {
      case 'troll_face':
        return {
          active: true,
          hint: 'Um sorriso estranho te observa... ilumine-o sem desviar.',
          progress: this.progress,
          tone: 'alert',
          mood: 'mono',
        };
      default:
        return { active: false, hint: null, progress: 0, tone: 'neutral', mood: 'none' };
      case 'nyan_cat':
        return {
          active: true,
          hint: 'Uma melodia colorida ecoa pelo alto... olhe para o céu da sala!',
          progress: this.progress,
          tone: 'calm',
          mood: 'rainbow',
        };
      case 'doge':
        return {
          active: true,
          hint: 'Algo silencioso observa você com olhar desconfiado por perto.',
          progress: this.progress,
          tone: 'calm',
          mood: 'gold',
        };
      case 'pepe_frog':
        return {
          active: true,
          hint: 'Um suspiro triste ecoa de um canto da loja...',
          progress: this.progress,
          tone: 'neutral',
          mood: 'green',
        };
      case 'cheems':
        return {
          active: true,
          hint: 'Há uma presença pacífica e sonolenta por perto.',
          progress: this.progress,
          tone: 'calm',
          mood: 'gold',
        };
      case 'big_knuckles':
        return {
          active: true,
          hint: 'Cliques apressados ressoam pelos corredores. Procure e responda!',
          progress: this.progress,
          tone: 'alert',
          mood: 'crimson',
        };
    }
  }

  public dispose(): void {
    for (const handle of this.models.values()) {
      this.scene.remove(handle.group);
      handle.dispose();
    }
    this.models.clear();
  }

  private clearActive(): void {
    if (this.activeId) {
      const h = this.models.get(this.activeId);
      if (h) h.group.visible = false;
    }
    this.activeId = null;
    this.timer = 0;
    this.progress = 0;
    this.discoveredSoundPlayed = false;
    this.nextSpawnCooldown = 48 + Math.random() * 44;
  }

  private trySpawnNext(gameHour: number, currentRoom: RoomId, isNightmare: boolean): void {
    const candidates = MANAGED_SECRET_IDS.filter((id) => {
      const rate = SECRET_CHARACTER_RATES[id];
      return gameHour >= rate.minHour && (!this.seenThisNight.has(id) || isNightmare);
    });
    if (candidates.length === 0) {
      this.nextSpawnCooldown = 30;
      return;
    }

    const picked = candidates[Math.floor(Math.random() * candidates.length)];
    const rate = SECRET_CHARACTER_RATES[picked];
    const rollBoost = isNightmare ? 0.14 : 0;
    if (Math.random() > Math.min(0.92, rate.chance + rollBoost)) {
      this.nextSpawnCooldown = 28 + Math.random() * 22;
      return;
    }

    const spots = SECRET_SPOTS[picked];
    const preferred = spots.filter((s) => s.room !== currentRoom);
    const chosenPool = preferred.length > 0 && picked !== 'doge' ? preferred : spots;
    const spot = chosenPool[Math.floor(Math.random() * chosenPool.length)];
    const handle = this.models.get(picked);
    if (!handle) return;

    this.activeId = picked;
    this.seenThisNight.add(picked);
    this.activeRoom = spot.room;
    this.activeCamId = spot.camId ?? null;
    this.activePos.copy(spot.pos);
    this.progress = 0;
    this.discoveredSoundPlayed = false;

    if (picked === 'nyan_cat') {
      this.maxTimer = 14;
      this.flightDir.set(1, 0, 0);
      handle.group.rotation.set(0, 0, 0);
      this.audio.playNyanChiptune(this.activePos);
    } else if (picked === 'troll_face') {
      this.maxTimer = 17;
      handle.group.rotation.set(0, spot.rotY, 0);
      this.audio.playTrollChuckle(this.activePos);
    } else {
      this.maxTimer = 28;
      handle.group.rotation.set(0, spot.rotY, 0);
      if (picked === 'big_knuckles') this.audio.playKnucklesClick(this.activePos);
    }

    this.timer = this.maxTimer;
    handle.group.position.copy(this.activePos);
    handle.group.visible = true;
  }
}
