/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';
import { CHARACTER_CONFIGS } from './config';
import { WAYPOINTS } from './mapData';
import { applyMateoPose, CharacterModelHandle } from './models';
import { ActiveMemeSummary, CharacterId, MateoAnimMode, RoomId, Vec3Tuple } from './types';

export interface CharacterTickContext {
  dt: number;
  elapsed: number;
  gameHour: number;
  aiLevel: number; // 0..20
  playerPos: THREE.Vector3;
  currentRoom: RoomId;
  inSafeStation: boolean;
  lookingAtWall: boolean;
  cameraOpen: boolean;
  activeCameraRoom: RoomId;
  hasKeyInInventory: boolean;
  trashCollected: boolean;
  orderActive: boolean;
  isDoorBlockingLine: (ax: number, az: number, bx: number, bz: number) => boolean;
  onTriggerJumpscare: (id: CharacterId, reason: string) => void;
  onPlaySound: (kind: string, pos?: Vec3Tuple, extra?: number) => void;
  onSpawnTrash: () => void;
  onStealKeyAndSabotage: () => void;
  onToast: (msg: string) => void;
  onAchievement?: (kind: 'oiia_escaped' | 'freddy_wall_survived') => void;
}

export interface CharacterRuntime {
  id: CharacterId;
  room: RoomId;
  position: THREE.Vector3;
  targetPos: THREE.Vector3;
  visible: boolean;
  state: 'calm' | 'roaming' | 'alert' | 'ally' | 'defeated';
  timer: number;
  subTimer: number;
  model: CharacterModelHandle;
  update: (ctx: CharacterTickContext) => void;
  reset: (aiLevel: number) => void;
  getSummary: () => ActiveMemeSummary;
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function aiFactor(level: number): number {
  return Math.max(0, Math.min(20, level)) / 20;
}

/** 1. OIIAIOIIIAI — Perseguição física real pelo chão (sem teleporte na cara do jogador). */
export function createOiiaRuntime(model: CharacterModelHandle): CharacterRuntime {
  const cfg = CHARACTER_CONFIGS[CharacterId.OIIAIOIIIAI];
  const rt: CharacterRuntime & {
    eventActive: boolean;
    eventType: 1 | 2;
    spinSpeed: number;
    timeLeft: number;
    maxTime: number;
    targetName: string;
    pulseAccum: number;
    distanceToPlayer: number;
  } = {
    id: CharacterId.OIIAIOIIIAI,
    room: 'hall',
    position: new THREE.Vector3(0, 0, 6.2),
    targetPos: new THREE.Vector3(0, 0, 6.2),
    visible: true,
    state: 'calm',
    timer: 42,
    subTimer: 0,
    model,
    eventActive: false,
    eventType: 1,
    spinSpeed: 2,
    timeLeft: 0,
    maxTime: Number(cfg.params.escapeTimeSec ?? 18),
    targetName: 'Você',
    pulseAccum: 0,
    distanceToPlayer: 10,
    reset(level: number) {
      this.room = 'hall';
      this.position.set(0, 0, 6.2);
      this.targetPos.set(0, 0, 6.2);
      this.state = 'calm';
      this.eventActive = false;
      this.spinSpeed = 1.6;
      this.timeLeft = 0;
      this.pulseAccum = 0;
      this.distanceToPlayer = 10;
      this.timer = 44 - aiFactor(level) * 19 + Math.random() * 14;
      this.visible = true;
      this.model.group.position.copy(this.position);
      this.model.group.visible = this.visible;
      this.model.group.scale.setScalar(1);
      this.model.group.rotation.set(0, 0, 0);
    },
    update(ctx) {
      const lvl = aiFactor(ctx.aiLevel);
      this.distanceToPlayer = Math.hypot(ctx.playerPos.x - this.position.x, ctx.playerPos.z - this.position.z);

      if (lvl <= 0) {
        this.state = 'calm';
        this.eventActive = false;
        this.model.group.position.copy(this.position);
        this.model.group.rotation.y += ctx.dt * 1.1;
        return;
      }

      if (!this.eventActive) {
        this.timer -= ctx.dt;
        this.spinSpeed = 1.5 + Math.sin(ctx.elapsed * 0.7) * 0.5;
        this.model.group.rotation.y += ctx.dt * this.spinSpeed;
        this.model.group.position.set(this.position.x, Math.sin(ctx.elapsed * 2.2) * 0.02, this.position.z);
        if (this.timer <= 0) {
          this.eventActive = true;
          this.state = 'alert';
          this.eventType = Math.random() < Number(cfg.params.type1Chance ?? 0.62) ? 1 : 2;
          this.targetName = this.eventType === 1 ? 'Você' : pickRandom(['Salão', 'Cozinha', 'Corredor', 'Depósito']);
          this.maxTime = Math.max(12, Number(cfg.params.escapeTimeSec ?? 18) - lvl * 3.0);
          this.timeLeft = this.maxTime;

          // Tipo 1 sempre spawna em sala afastada (>= 6m) para perseguição física justa!
          if (this.eventType === 1) {
            const candidateRooms: RoomId[] = ctx.currentRoom === 'office' ? ['hall', 'corridor'] : ['office', 'corridor', 'hall'];
            const pickRoom = candidateRooms.find((r) => r !== ctx.currentRoom) ?? 'hall';
            const wp = pickRandom(WAYPOINTS[pickRoom]);
            this.room = pickRoom;
            this.position.set(wp.x, 0, wp.z);
            ctx.onToast('OIIAIOIIIAI está vindo! Volte para a estação principal ou feche uma porta!');
          } else {
            const targetRoom: RoomId = pickRandom(['hall', 'kitchen', 'storage', 'corridor']);
            const wp = pickRandom(WAYPOINTS[targetRoom]);
            this.room = targetRoom;
            this.position.set(wp.x, 0, wp.z);
            ctx.onToast(`OIIAIOIIIAI está girando em: ${this.targetName}! Mantenha distância!`);
          }
          ctx.onPlaySound('oiia', this.position, 0.35);
        }
      } else {
        this.timeLeft -= ctx.dt;
        const ratio = 1 - Math.max(0, this.timeLeft) / Math.max(1, this.maxTime);
        this.spinSpeed = Number(cfg.params.baseSpinSpeed ?? 6) + ratio * Number(cfg.params.maxSpinSpeed ?? 30);
        this.model.group.rotation.y += ctx.dt * this.spinSpeed;

        // Movimentação física de perseguição no Tipo 1
        if (this.eventType === 1 && !ctx.inSafeStation) {
          const dx = ctx.playerPos.x - this.position.x;
          const dz = ctx.playerPos.z - this.position.z;
          const dist = Math.hypot(dx, dz);
          if (dist > 0.2) {
            const blockedByDoor = ctx.isDoorBlockingLine(
              this.position.x,
              this.position.z,
              ctx.playerPos.x,
              ctx.playerPos.z
            );
            const speedBase = Number(cfg.params.chaseSpeed ?? 2.35) * (0.78 + lvl * 0.48);
            const speed = blockedByDoor ? speedBase * 0.28 : speedBase;
            const step = Math.min(dist, speed * ctx.dt);
            this.position.x += (dx / dist) * step;
            this.position.z += (dz / dist) * step;
          }
          this.distanceToPlayer = Math.hypot(ctx.playerPos.x - this.position.x, ctx.playerPos.z - this.position.z);

          // Alcançou fisicamente o jogador fora do abrigo!
          if (this.distanceToPlayer < 0.95 && ratio > 0.08) {
            ctx.onTriggerJumpscare(this.id, 'OIIAIOIIIAI alcançou você girando em alta velocidade!');
            return;
          }
        }

        this.model.group.position.set(
          this.position.x,
          Math.abs(Math.sin(ctx.elapsed * (4.5 + ratio * 10))) * (0.06 + ratio * 0.19),
          this.position.z
        );

        this.pulseAccum += ctx.dt;
        const pulseEvery = Math.max(0.14, 0.48 - ratio * 0.30);
        if (this.pulseAccum >= pulseEvery) {
          this.pulseAccum = 0;
          ctx.onPlaySound('oiia', this.position, ratio);
        }

        // Defesa Tipo 1: abrigo na estação principal encerra o ataque após breve resistência
        if (this.eventType === 1 && ctx.inSafeStation && ratio > 0.16) {
          this.eventActive = false;
          this.state = 'roaming';
          this.room = 'hall';
          this.position.set(0, 0, 6.2);
          this.timer = 44 - lvl * 17 + Math.random() * 14;
          ctx.onAchievement?.('oiia_escaped');
          ctx.onToast('Você escapou do OIIAIOIIIAI na estação segura!');
          return;
        }

        // Fim do timer no Tipo 2: só mata se estiver colado
        if (this.eventType === 2 && this.timeLeft <= 0) {
          if (this.distanceToPlayer < 3.0 && !ctx.inSafeStation) {
            ctx.onTriggerJumpscare(this.id, 'Você ficou perto demais do OIIAIOIIIAI durante o giro!');
          } else {
            this.eventActive = false;
            this.state = 'calm';
            this.timer = 46 - lvl * 17 + Math.random() * 14;
            ctx.onAchievement?.('oiia_escaped');
          }
          return;
        }

        // Fim do timer no Tipo 1: se escapou longe o suficiente ou está seguro, sobrevive!
        if (this.eventType === 1 && this.timeLeft <= 0) {
          if (ctx.inSafeStation || this.distanceToPlayer > 3.2) {
            this.eventActive = false;
            this.state = 'calm';
            this.room = 'hall';
            this.position.set(0, 0, 6.2);
            this.timer = 44 - lvl * 17 + Math.random() * 14;
            ctx.onAchievement?.('oiia_escaped');
            ctx.onToast('OIIAIOIIIAI perdeu você de vista e voltou ao salão.');
          } else {
            ctx.onTriggerJumpscare(this.id, 'OIIAIOIIIAI cercou você antes de chegar à estação!');
          }
        }
      }
    },
    getSummary() {
      return { id: this.id, shortName: cfg.shortName, status: this.state };
    },
  };
  return rt;
}

/** 2. Lixeira Freddy Fazbear — Aliado com lixo; inimigo exige raycast real de parede (< 2.6m) até 2º grito. */
export function createFreddyTrashRuntime(model: CharacterModelHandle): CharacterRuntime {
  const cfg = CHARACTER_CONFIGS[CharacterId.LIXEIRA_FREDDY];
  const rt: CharacterRuntime & {
    isAlly: boolean;
    attacking: boolean;
    phase: 'idle' | 'waiting_trash' | 'scream_wait' | 'departed';
    shoutsHeard: number;
    wallTimer: number;
    graceTimer: number;
  } = {
    id: CharacterId.LIXEIRA_FREDDY,
    room: 'hall',
    position: new THREE.Vector3(-3.9, 0, 5.3),
    targetPos: new THREE.Vector3(-3.9, 0, 5.3),
    visible: true,
    state: 'calm',
    timer: 50,
    subTimer: 0,
    model,
    isAlly: false,
    attacking: false,
    phase: 'idle',
    shoutsHeard: 0,
    wallTimer: 0,
    graceTimer: 0,
    reset(level: number) {
      this.room = 'hall';
      this.position.set(-3.9, 0, 5.3);
      this.visible = true;
      this.isAlly = false;
      this.attacking = false;
      this.phase = 'idle';
      this.shoutsHeard = 0;
      this.wallTimer = 0;
      this.graceTimer = 0;
      this.state = 'calm';
      this.model.group.position.copy(this.position);
      this.model.group.visible = this.visible;
      this.model.group.scale.setScalar(1);
      this.model.group.rotation.set(0, Math.PI * 0.25, 0);
      this.timer = 52 - aiFactor(level) * 22 + Math.random() * 14;
    },
    update(ctx) {
      this.model.group.position.copy(this.position);
      this.model.group.visible = this.visible;
      if (this.model.head) {
        this.model.head.rotation.y = Math.sin(ctx.elapsed * (this.attacking ? 10 : 1.4)) * (this.attacking ? 0.2 : 0.08);
        this.model.head.rotation.x = this.attacking ? Math.sin(ctx.elapsed * 14) * 0.1 : 0;
      }
      if (this.model.body) {
        this.model.body.scale.y = 1 + Math.sin(ctx.elapsed * (this.attacking ? 11 : 2.0)) * 0.024;
      }

      if (this.isAlly) {
        this.state = 'ally';
        return;
      }
      const lvl = aiFactor(ctx.aiLevel);
      if (lvl <= 0) return;

      if (this.phase === 'idle') {
        this.timer -= ctx.dt;
        if (this.timer <= 0) {
          const spawnWithTrash = Math.random() < Number(cfg.params.trashSpawnChance ?? 0.5);
          if (spawnWithTrash) {
            this.phase = 'waiting_trash';
            this.state = 'roaming';
            this.subTimer = 58;
            ctx.onSpawnTrash();
            ctx.onToast('Sacos de lixo apareceram! Leve um até a Lixeira Freddy no Salão.');
          } else {
            this.phase = 'scream_wait';
            this.attacking = true;
            this.state = 'alert';
            this.shoutsHeard = 1;
            this.graceTimer = Number(cfg.params.wallGraceSec ?? 2.8);
            const minS = Number(cfg.params.screamWaitMinSec ?? 5.5);
            const maxS = Number(cfg.params.screamWaitMaxSec ?? 9.0);
            this.wallTimer = minS + Math.random() * (maxS - minS);
            this.room = ctx.currentRoom;
            // Fica visível lateralmente na sala sem atravessar o jogador
            this.position.set(ctx.playerPos.x + (ctx.playerPos.x > 2 ? -1.8 : 1.8), 0, ctx.playerPos.z - 0.8);
            ctx.onPlaySound('fred_shout', this.position);
            ctx.onToast('"FRED FAZBEAR!" — Encare uma parede de perto agora!');
          }
        }
      } else if (this.phase === 'waiting_trash') {
        this.subTimer -= ctx.dt;
        if (this.subTimer <= 0) {
          this.phase = 'scream_wait';
          this.attacking = true;
          this.state = 'alert';
          this.shoutsHeard = 1;
          this.graceTimer = Number(cfg.params.wallGraceSec ?? 2.8);
          this.wallTimer = 5.5 + Math.random() * 3.5;
          this.room = ctx.currentRoom;
          ctx.onPlaySound('fred_shout', this.position);
          ctx.onToast('"FRED FAZBEAR!" — A lixeira ficou furiosa! Encare a parede!');
        }
      } else if (this.phase === 'scream_wait') {
        // Faz o modelo olhar para o jogador enquanto aguarda
        const ang = Math.atan2(ctx.playerPos.x - this.position.x, ctx.playerPos.z - this.position.z);
        this.model.group.rotation.y = ang;

        if (this.graceTimer > 0) {
          this.graceTimer -= ctx.dt;
        } else if (!ctx.lookingAtWall) {
          ctx.onTriggerJumpscare(this.id, 'Você não ficou encarando a parede até o 2º grito da Lixeira Freddy!');
          return;
        }

        // Enquanto olha corretamente para a parede, o timer avança até o 2º grito
        this.wallTimer -= ctx.dt;
        if (this.wallTimer <= 0) {
          this.shoutsHeard = 2;
          this.phase = 'idle';
          this.attacking = false;
          this.state = 'calm';
          this.room = 'hall';
          this.position.set(-3.9, 0, 5.3);
          this.model.group.rotation.y = Math.PI * 0.25;
          this.timer = 55 - lvl * 20 + Math.random() * 14;
          ctx.onAchievement?.('freddy_wall_survived');
          ctx.onPlaySound('fred_shout', this.position);
          ctx.onToast('"FRED FAZBEAR!" — Ela se afastou.');
        }
      }
    },
    getSummary() {
      return { id: this.id, shortName: cfg.shortName, status: this.state };
    },
  };
  return rt;
}

/** 3. Skibidi Toilet — Evento disparado no banheiro (75% de chance). */
export function createSkibidiRuntime(model: CharacterModelHandle): CharacterRuntime {
  const cfg = CHARACTER_CONFIGS[CharacterId.SKIBIDI_TOILET];
  return {
    id: CharacterId.SKIBIDI_TOILET,
    room: 'bathroom',
    position: new THREE.Vector3(10.8, 0, 7.2),
    targetPos: new THREE.Vector3(10.8, 0, 7.2),
    visible: false,
    state: 'calm',
    timer: 0,
    subTimer: 0,
    model,
    reset() {
      this.visible = false;
      this.state = 'calm';
      this.model.group.visible = false;
      this.model.group.scale.setScalar(1);
    },
    update(ctx) {
      this.model.group.position.copy(this.position);
      this.model.group.visible = this.visible;
      if (this.visible) {
        const ang = Math.atan2(ctx.playerPos.x - this.position.x, ctx.playerPos.z - this.position.z);
        this.model.group.rotation.y = ang;
        if (this.model.head) {
          this.model.head.rotation.y = Math.sin(ctx.elapsed * 8.5) * 0.32;
          this.model.head.position.y = 0.96 + Math.sin(ctx.elapsed * 12) * 0.06;
        }
        if (this.model.jaw) {
          this.model.jaw.rotation.x = Math.abs(Math.sin(ctx.elapsed * 11)) * 0.25;
        }
      }
    },
    getSummary() {
      return { id: this.id, shortName: cfg.shortName, status: this.state };
    },
  };
}

/** 4. Smurf Cat — Aparição discreta em ponto seguro da câmera (janela justa de 6.2s). */
export function createSmurfCatRuntime(model: CharacterModelHandle): CharacterRuntime {
  const cfg = CHARACTER_CONFIGS[CharacterId.SMURF_CAT];
  return {
    id: CharacterId.SMURF_CAT,
    room: 'hall',
    position: new THREE.Vector3(2.4, 0, 9.8),
    targetPos: new THREE.Vector3(2.4, 0, 9.8),
    visible: false,
    state: 'calm',
    timer: 0,
    subTimer: 0,
    model,
    reset() {
      this.visible = false;
      this.state = 'calm';
      this.timer = 0;
      this.model.group.visible = false;
      this.model.group.scale.setScalar(1);
    },
    update(ctx) {
      this.model.group.position.copy(this.position);
      this.model.group.visible = this.visible;
      if (this.visible && this.model.head) {
        this.model.head.rotation.z = Math.sin(ctx.elapsed * 2.4) * 0.1;
      }
      if (this.visible && this.model.extra) {
        // Balança o cristal luminoso na vareta
        this.model.extra.rotation.z = Math.sin(ctx.elapsed * 3.1) * 0.22;
      }
      if (this.visible && this.model.armL && this.model.armR) {
        this.model.armL.rotation.x = Math.sin(ctx.elapsed * 4.5) * 0.22;
        this.model.armR.rotation.x = -Math.sin(ctx.elapsed * 4.5) * 0.22;
      }
      if (this.visible && this.state === 'alert') {
        // Contagem justa: mais lenta se jogador fechou a câmera por um instante
        const rate = ctx.cameraOpen && ctx.activeCameraRoom === this.room ? 1.0 : 0.45;
        this.timer -= ctx.dt * rate;
        if (this.timer <= 0) {
          this.visible = false;
          this.state = 'calm';
          ctx.onTriggerJumpscare(this.id, 'Smurf Cat apareceu discretamente na câmera e você não reagiu a tempo!');
        }
      }
    },
    getSummary() {
      // Nunca revela spoiler enquanto estiver oculto/discreto na câmera
      return { id: this.id, shortName: cfg.shortName, status: this.state === 'alert' ? 'roaming' : 'calm' };
    },
  };
}

/** 5. GEGAGEDIGEDAGEDAGO — O nugget com rosto do Roblox (evento dos 12 nuggets na cozinha). */
export function createGegagediRuntime(model: CharacterModelHandle): CharacterRuntime {
  const cfg = CHARACTER_CONFIGS[CharacterId.GEGAGEDIGEDAGEDAGO];
  return {
    id: CharacterId.GEGAGEDIGEDAGEDAGO,
    room: 'kitchen',
    position: new THREE.Vector3(-10.8, 0, 5.2),
    targetPos: new THREE.Vector3(-10.8, 0, 5.2),
    visible: false,
    state: 'calm',
    timer: 0,
    subTimer: 0,
    model,
    reset() {
      this.visible = false;
      this.state = 'calm';
      this.model.group.visible = false;
      this.model.group.scale.setScalar(1);
    },
    update(ctx) {
      this.model.group.position.copy(this.position);
      this.model.group.visible = this.visible;
      if (this.visible && this.model.body) {
        this.model.body.rotation.y = Math.sin(ctx.elapsed * 3.0) * 0.22;
      }
    },
    getSummary() {
      return { id: this.id, shortName: cfg.shortName, status: this.state };
    },
  };
}

/** 6. Meowl — Fica na sala com mural de floresta bege; humor visível nos olhos e asas. */
export function createMeowlRuntime(model: CharacterModelHandle): CharacterRuntime {
  const cfg = CHARACTER_CONFIGS[CharacterId.MEOWL];
  const rt: CharacterRuntime & {
    patience: number;
    mood: 'calm' | 'hungry' | 'angry';
    callTimer: number;
  } = {
    id: CharacterId.MEOWL,
    room: 'meowl_room',
    position: new THREE.Vector3(-6.25, 0.36, 18.6),
    targetPos: new THREE.Vector3(-6.25, 0.36, 18.6),
    visible: true,
    state: 'calm',
    timer: 0,
    subTimer: 0,
    model,
    patience: 100,
    mood: 'calm',
    callTimer: 26,
    reset() {
      this.room = 'meowl_room';
      this.position.set(-6.25, 0.36, 18.6);
      this.patience = 100;
      this.mood = 'calm';
      this.callTimer = 26;
      this.state = 'calm';
      this.visible = true;
      this.model.group.position.copy(this.position);
      this.model.group.visible = this.visible;
      this.model.group.scale.setScalar(1);
      this.model.group.rotation.set(0, Math.PI, 0);
    },
    update(ctx) {
      const lvl = aiFactor(ctx.aiLevel);
      this.model.group.position.copy(this.position);
      // Vira suavemente na direção do jogador quando ele entra na sala
      if (ctx.currentRoom === 'meowl_room') {
        const targetAng = Math.atan2(ctx.playerPos.x - this.position.x, ctx.playerPos.z - this.position.z);
        this.model.group.rotation.y = THREE.MathUtils.lerp(this.model.group.rotation.y, targetAng, ctx.dt * 2.5);
      } else {
        this.model.group.rotation.y = Math.PI + Math.sin(ctx.elapsed * 0.5) * 0.25;
      }

      const angryFactor = this.mood === 'angry' ? 2.8 : this.mood === 'hungry' ? 1.55 : 0.7;
      if (this.model.head) {
        this.model.head.rotation.y = Math.sin(ctx.elapsed * (1.2 * angryFactor)) * 0.24;
        this.model.head.rotation.z = Math.sin(ctx.elapsed * (0.9 * angryFactor)) * (this.mood === 'angry' ? 0.14 : 0.06);
      }
      if (this.model.armL && this.model.armR) {
        const flapAmp = this.mood === 'angry' ? 0.26 : this.mood === 'hungry' ? 0.12 : 0.04;
        const flap = Math.sin(ctx.elapsed * (3.0 * angryFactor)) * flapAmp;
        this.model.armL.rotation.z = 0.08 + flap;
        this.model.armR.rotation.z = -0.08 - flap;
      }

      // Muda brilho dos olhos conforme humor (âmbar suave -> vermelho irritado)
      const eyeColor = this.mood === 'angry' ? 0xef4444 : this.mood === 'hungry' ? 0xf59e0b : 0x111111;
      const eyeEmissive = this.mood === 'angry' ? 0xdc2626 : this.mood === 'hungry' ? 0xd97706 : 0x000000;
      const eyeIntensity = this.mood === 'angry' ? 1.1 : this.mood === 'hungry' ? 0.45 : 0;
      for (const eye of [this.model.eyeL, this.model.eyeR]) {
        if (eye && eye.material instanceof THREE.MeshStandardMaterial) {
          eye.material.color.setHex(eyeColor);
          eye.material.emissive.setHex(eyeEmissive);
          eye.material.emissiveIntensity = eyeIntensity;
        }
      }

      if (lvl <= 0) return;

      const drain = Number(cfg.params.patienceDrainPerSec ?? 0.62) * (0.68 + lvl * 0.85);
      this.patience = Math.max(0, this.patience - drain * ctx.dt);

      if (this.patience > 45) {
        this.mood = 'calm';
        this.state = 'calm';
      } else if (this.patience > 20) {
        this.mood = 'hungry';
        this.state = 'roaming';
      } else {
        this.mood = 'angry';
        this.state = 'alert';
      }

      if (this.patience < 42) {
        this.callTimer -= ctx.dt;
        if (this.callTimer <= 0) {
          this.callTimer = this.mood === 'angry' ? 9.5 : 15;
          ctx.onPlaySound('meowl', this.position);
        }
      }

      if (this.patience <= 0) {
        this.room = ctx.currentRoom;
        ctx.onTriggerJumpscare(this.id, 'Meowl perdeu a paciência esperando Nuggets em seu quarto!');
      }
    },
    getSummary() {
      return { id: this.id, shortName: cfg.shortName, status: this.state };
    },
  };
  return rt;
}

/** 7. Strawberry Elephant — Chefe persistente (mantém HP entre tentativas); renasce toda noite. */
export function createStrawberryRuntime(model: CharacterModelHandle): CharacterRuntime {
  const cfg = CHARACTER_CONFIGS[CharacterId.STRAWBERRY_ELEPHANT];
  const rt: CharacterRuntime & { hp: number; maxHp: number; recoil: number } = {
    id: CharacterId.STRAWBERRY_ELEPHANT,
    room: 'storage',
    position: new THREE.Vector3(2.8, 0, 16.0),
    targetPos: new THREE.Vector3(2.8, 0, 16.0),
    visible: false,
    state: 'calm',
    timer: 38,
    subTimer: 0,
    model,
    hp: Number(cfg.params.maxHp ?? 100),
    maxHp: Number(cfg.params.maxHp ?? 100),
    recoil: 0,
    reset(level: number) {
      this.room = 'storage';
      this.position.set(2.8, 0, 16.0);
      this.maxHp = Number(cfg.params.maxHp ?? 100);
      this.hp = this.maxHp;
      this.recoil = 0;
      this.visible = level > 0;
      this.state = level > 0 ? 'roaming' : 'defeated';
      this.timer = 40 - aiFactor(level) * 14;
      this.model.group.position.copy(this.position);
      this.model.group.visible = this.visible;
      this.model.group.scale.setScalar(1);
    },
    update(ctx) {
      this.model.group.visible = this.visible;
      this.recoil = Math.max(0, this.recoil - ctx.dt * 4.5);
      const recoilZ = Math.sin(this.recoil * Math.PI) * 0.25;
      this.model.group.position.set(this.position.x, this.position.y, this.position.z - recoilZ);
      if (!this.visible || this.state === 'defeated') return;

      const ang = Math.atan2(ctx.playerPos.x - this.position.x, ctx.playerPos.z - this.position.z);
      this.model.group.rotation.y = THREE.MathUtils.lerp(this.model.group.rotation.y, ang, ctx.dt * 1.6);

      if (this.model.head) {
        this.model.head.position.y = 1.32 + Math.sin(ctx.elapsed * 2.2) * 0.05;
        this.model.head.rotation.x = Math.sin(this.recoil * Math.PI) * -0.22;
      }
      if (this.model.extra) {
        this.model.extra.rotation.x = Math.sin(ctx.elapsed * 2.0) * 0.14;
      }
      if (this.model.earL && this.model.earR) {
        const flap = Math.sin(ctx.elapsed * 1.9) * 0.16;
        this.model.earL.rotation.y = Math.PI + 0.52 + flap;
        this.model.earR.rotation.y = -0.52 - flap;
      }

      const lvl = aiFactor(ctx.aiLevel);
      if (lvl <= 0 || ctx.gameHour < cfg.activeFromHour) return;

      this.timer -= ctx.dt;
      if (this.timer <= 0) {
        this.timer = 32 - lvl * 12 + Math.random() * 10;
        this.room = pickRandom(cfg.allowedRooms);
        const wp = pickRandom(WAYPOINTS[this.room]);
        this.position.set(wp.x, 0, wp.z);
        this.state = 'alert';
      }
    },
    getSummary() {
      return { id: this.id, shortName: cfg.shortName, status: this.state };
    },
  };
  return rt;
}

/** 8. Mateo O. Algo — Único humanoide (polo NASA + calça cargo + capacete dourado no quadril); rouba chave e sabota com anti-softlock. */
export function createMateoRuntime(model: CharacterModelHandle): CharacterRuntime {
  const cfg = CHARACTER_CONFIGS[CharacterId.MATEO_O_ALGO];
  const rt: CharacterRuntime & {
    animMode: MateoAnimMode;
    animTimer: number;
    spottedCooldown: number;
    roamPauseTimer: number;
  } = {
    id: CharacterId.MATEO_O_ALGO,
    room: 'mateo_room',
    position: new THREE.Vector3(8.6, 0, 17.2),
    targetPos: new THREE.Vector3(8.6, 0, 17.2),
    visible: false,
    state: 'calm',
    timer: 55,
    subTimer: 16,
    model,
    animMode: 'idle_stare',
    animTimer: 0,
    spottedCooldown: 0,
    roamPauseTimer: 4,
    reset(level: number) {
      this.room = 'mateo_room';
      this.position.set(8.6, 0, 17.2);
      this.targetPos.set(8.6, 0, 17.2);
      this.visible = level > 0;
      this.state = level > 0 ? 'roaming' : 'calm';
      this.timer = Math.max(32, Number(cfg.params.stealIntervalSec ?? 68) - aiFactor(level) * 24);
      this.subTimer = 18;
      this.animMode = 'idle_stare';
      this.animTimer = 0;
      this.spottedCooldown = 0;
      this.roamPauseTimer = 3.5;
      this.model.group.position.copy(this.position);
      this.model.group.visible = this.visible;
      this.model.group.scale.setScalar(1);
      applyMateoPose(this.model, 'idle_stare', 0);
    },
    update(ctx) {
      this.model.group.visible = this.visible;
      this.spottedCooldown = Math.max(0, this.spottedCooldown - ctx.dt);

      if (this.visible) {
        // Caminhada discreta dentro da própria sala entre pausas inquietantes
        const dxTarget = this.targetPos.x - this.position.x;
        const dzTarget = this.targetPos.z - this.position.z;
        const distTarget = Math.hypot(dxTarget, dzTarget);
        let isWalking = false;

        if (this.animTimer > 0) {
          this.animTimer = Math.max(0, this.animTimer - ctx.dt);
          if (this.animTimer === 0 && this.animMode === 'steal_keys') {
            this.animMode = 'hide_object';
            this.animTimer = 2.0;
          } else if (this.animTimer === 0) {
            this.animMode = 'idle_stare';
          }
        } else if (distTarget > 0.08) {
          isWalking = true;
          const step = Math.min(distTarget, 0.95 * ctx.dt);
          this.position.x += (dxTarget / distTarget) * step;
          this.position.z += (dzTarget / distTarget) * step;
          this.model.group.rotation.y = Math.atan2(dxTarget, dzTarget);
          this.animMode = 'walk';
        } else {
          const playerDist = Math.hypot(ctx.playerPos.x - this.position.x, ctx.playerPos.z - this.position.z);
          const sameRoom = ctx.currentRoom === this.room;
          const watchedOnCam = ctx.cameraOpen && ctx.activeCameraRoom === this.room;

          if ((sameRoom && playerDist < 6.5) || watchedOnCam) {
            this.animMode = 'spotted';
            if (this.spottedCooldown <= 0 && sameRoom && playerDist < 6.5) {
              this.spottedCooldown = 14;
              ctx.onPlaySound('mateo_spot', this.position);
            }
          } else {
            this.animMode = 'idle_stare';
          }

          const angle = Math.atan2(ctx.playerPos.x - this.position.x, ctx.playerPos.z - this.position.z);
          this.model.group.rotation.y = THREE.MathUtils.lerp(this.model.group.rotation.y, angle, ctx.dt * 2.2);

          // Pequena pausa antes de dar alguns passos dentro do próprio aposento
          this.roamPauseTimer -= ctx.dt;
          if (this.roamPauseTimer <= 0 && !sameRoom && !watchedOnCam) {
            this.roamPauseTimer = 5 + Math.random() * 5;
            const roomWps = WAYPOINTS[this.room];
            if (roomWps && roomWps.length > 0) {
              const wp = pickRandom(roomWps);
              this.targetPos.set(
                wp.x + (Math.random() - 0.5) * 0.7,
                0,
                wp.z + (Math.random() - 0.5) * 0.7
              );
            }
          }
        }

        if (isWalking) {
          this.animMode = 'walk';
        }
        this.model.group.position.copy(this.position);
        applyMateoPose(this.model, this.animMode, ctx.elapsed);
      } else {
        this.model.group.position.copy(this.position);
      }

      const lvl = aiFactor(ctx.aiLevel);
      if (lvl <= 0 || ctx.gameHour < cfg.activeFromHour) return;

      this.subTimer -= ctx.dt;
      if (this.subTimer <= 0) {
        this.subTimer = 17 + Math.random() * 14;
        ctx.onPlaySound('mateo_clue', this.position);
      }

      this.timer -= ctx.dt;
      if (this.timer <= 0) {
        this.room = pickRandom(cfg.allowedRooms);
        const wp = pickRandom(WAYPOINTS[this.room]);
        this.position.set(wp.x, 0, wp.z);
        this.targetPos.set(wp.x, 0, wp.z);
        this.visible = true;
        this.state = 'alert';
        this.animMode = 'steal_keys';
        this.animTimer = 2.6;
        this.timer = Math.max(36, Number(cfg.params.stealIntervalSec ?? 68) - lvl * 22);
        ctx.onPlaySound('mateo_key_jingle', this.position);
        ctx.onStealKeyAndSabotage();
      }
    },
    getSummary() {
      return { id: this.id, shortName: cfg.shortName, status: this.state };
    },
  };
  return rt;
}

/** 9. Grimace — Distinto da bebida Grimace Shake; aguarda no vazio anômalo roxo. */
export function createGrimaceRuntime(model: CharacterModelHandle): CharacterRuntime {
  const cfg = CHARACTER_CONFIGS[CharacterId.GRIMACE];
  return {
    id: CharacterId.GRIMACE,
    room: 'grimace_void',
    position: new THREE.Vector3(46.0, 0, 43.2),
    targetPos: new THREE.Vector3(46.0, 0, 43.2),
    visible: true,
    state: 'calm',
    timer: 0,
    subTimer: 0,
    model,
    reset() {
      this.room = 'grimace_void';
      this.position.set(46.0, 0, 43.2);
      this.visible = true;
      this.state = 'calm';
      this.model.group.position.copy(this.position);
      this.model.group.scale.setScalar(1);
    },
    update(ctx) {
      this.model.group.position.copy(this.position);
      if (this.model.body) {
        this.model.body.position.y = Math.sin(ctx.elapsed * 2.1) * 0.06;
      }
      if (this.model.extra) {
        this.model.extra.rotation.z = Math.sin(ctx.elapsed * 4.2) * 0.24;
      }
    },
    getSummary() {
      return { id: this.id, shortName: cfg.shortName, status: this.state };
    },
  };
}
