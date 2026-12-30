/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Flashlight,
  Home,
  Monitor,
  Package,
  RotateCcw,
  ShieldAlert,
  Smartphone,
  Tablet,
  Trophy,
  X,
} from 'lucide-react';
import { GameAudio } from '../game/audio';
import {
  CHARACTER_CONFIGS,
  CHARACTER_ORDER,
  NIGHT_CONFIG,
  NIGHT_PRESETS,
} from '../game/config';
import { CAMERAS, DOORS, INTERACTABLES, ROOMS, WAYPOINTS } from '../game/mapData';
import { CharacterId, GuardDevice, NightId, RoomId } from '../game/types';
import { MobileGameControls, useIsTouchDevice } from './MobileControls';
import { UndertaleBattle } from './UndertaleBattle';

interface Game2DModeProps {
  nightId: NightId;
  customLevels: Record<CharacterId, number>;
  audio: GameAudio;
  guardDevice?: GuardDevice;
  onChangeGuardDevice?: (device: GuardDevice) => void;
  onExitToMenu: () => void;
  onNightComplete: (nightId: NightId) => void;
  onNight6FakeEnding: () => void;
  onDiscoverEvent?: (event: string) => void;
}

interface Entity2D {
  id: CharacterId;
  x: number;
  z: number;
  room: RoomId;
  level: number;
  color: string;
  label: string;
  symbol: string;
  speed: number;
  cooldown: number;
  wpIdx: number;
  active: boolean;
}

interface DoorState {
  id: string;
  open: boolean;
  locked: boolean;
}

interface InvItem2D {
  id: 'nugget' | 'water' | 'milkshake' | 'crowbar' | 'key';
  name: string;
  count: number;
}

const CHAR_STYLE: Record<CharacterId, { color: string; symbol: string; short: string }> = {
  [CharacterId.MATEO_O_ALGO]: { color: '#818cf8', symbol: '🪪', short: 'Mateo' },
  [CharacterId.LIXEIRA_FREDDY]: { color: '#f59e0b', symbol: '🗑️', short: 'Freddy' },
  [CharacterId.SKIBIDI_TOILET]: { color: '#60a5fa', symbol: '🚽', short: 'Skibidi' },
  [CharacterId.GRIMACE]: { color: '#c084fc', symbol: '🥤', short: 'Grimace' },
  [CharacterId.STRAWBERRY_ELEPHANT]: { color: '#fb7185', symbol: '🍓', short: 'Elefante' },
  [CharacterId.GEGAGEDIGEDAGEDAGO]: { color: '#fbbf24', symbol: '🍗', short: 'Nugget' },
  [CharacterId.OIIAIOIIIAI]: { color: '#38bdf8', symbol: '🌀', short: 'OIIA' },
  [CharacterId.SMURF_CAT]: { color: '#22d3ee', symbol: '🍄', short: 'Smurf' },
  [CharacterId.MEOWL]: { color: '#fb923c', symbol: '🦉', short: 'Meowl' },
};

const WORLD_MIN_X = -14;
const WORLD_MAX_X = 13.2;
const WORLD_MIN_Z = -4.5;
const WORLD_MAX_Z = 21.5;

const FORMAT_TIME = (progress01: number): string => {
  const hour = Math.min(6, Math.floor(progress01 * 6));
  return hour === 0 ? '12:00 AM' : `${hour}:00 AM`;
};

const isPointInRoom = (x: number, z: number, pad = 0.25): RoomId | null => {
  for (const r of ROOMS) {
    if (r.id === 'grimace_void') continue;
    if (x >= r.minX + pad && x <= r.maxX - pad && z >= r.minZ + pad && z <= r.maxZ - pad) {
      return r.id;
    }
  }
  return null;
};

const isNearOpenDoor = (x: number, z: number, doors: DoorState[]): boolean => {
  for (const d of DOORS) {
    const st = doors.find((s) => s.id === d.id);
    if (!st || !st.open || st.locked) continue;
    const half = d.width * 0.62;
    if (Math.abs(d.rotationY) < 0.5) {
      if (Math.abs(x - d.position.x) <= half && Math.abs(z - d.position.z) <= 0.92) return true;
    } else {
      if (Math.abs(z - d.position.z) <= half && Math.abs(x - d.position.x) <= 0.92) return true;
    }
  }
  return false;
};

export const Game2DMode: React.FC<Game2DModeProps> = ({
  nightId,
  customLevels,
  audio,
  guardDevice = 'tablet',
  onChangeGuardDevice,
  onExitToMenu,
  onNightComplete,
  onNight6FakeEnding,
}) => {
  const levels = nightId === 'custom' ? customLevels : NIGHT_PRESETS[nightId].levels;
  const nightTitle = nightId === 'custom' ? 'Noite Personalizada' : NIGHT_PRESETS[nightId].title;
  const durationSec = NIGHT_CONFIG.defaultNightDurationSec;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const playerRef = useRef({ x: 0, z: 0.4, angle: Math.PI / 2, flashlight: true });
  const keysRef = useRef<Set<string>>(new Set());
  const doorsRef = useRef<DoorState[]>(DOORS.map((d) => ({ id: d.id, open: true, locked: false })));
  const entitiesRef = useRef<Entity2D[]>([]);
  const battleActiveRef = useRef(false);
  const pausedOverlayRef = useRef(false);
  const finishedRef = useRef(false);
  const clockRef = useRef(0);
  const vitalsRef = useRef({ hunger: 92, thirst: 92, bathroom: 10, health: 100 });
  const smurfCamTimerRef = useRef(0);
  const meowlHungerRef = useRef(0);
  const orderRef = useRef({ active: false, delivered: false, remaining: 90 });

  const [timeLabel, setTimeLabel] = useState('12:00 AM');
  const [roomName, setRoomName] = useState('Escritório');
  const [vitals, setVitals] = useState({ hunger: 92, thirst: 92, bathroom: 10, health: 100 });
  const [flashlightOn, setFlashlightOn] = useState(true);
  const [prompt, setPrompt] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [selectedCamId, setSelectedCamId] = useState(CAMERAS[0].id);
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [inventory, setInventory] = useState<InvItem2D[]>([
    { id: 'nugget', name: 'Nugget Crocante', count: 1 },
    { id: 'water', name: 'Garrafa de Água', count: 1 },
  ]);
  const [battleEnemy, setBattleEnemy] = useState<CharacterId | null>(null);
  const [smurfAlertCam, setSmurfAlertCam] = useState<string | null>(null);
  const [orderBanner, setOrderBanner] = useState<string | null>(null);
  const [endState, setEndState] = useState<
    | null
    | { kind: 'victory' }
    | { kind: 'gameover'; reason: string; killer: CharacterId | null }
  >(null);

  const isTouch = useIsTouchDevice();
  const virtualMoveRef = useRef({ x: 0, z: 0 });
  const inventoryRef = useRef<InvItem2D[]>(inventory);
  inventoryRef.current = inventory;
  battleActiveRef.current = Boolean(battleEnemy);
  pausedOverlayRef.current = cameraOpen || inventoryOpen || Boolean(endState);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((cur) => (cur === msg ? null : cur));
    }, 3200);
  };

  // Inicializa personagens da noite
  const initRun = () => {
    playerRef.current = { x: 0, z: 0.4, angle: Math.PI / 2, flashlight: true };
    doorsRef.current = DOORS.map((d) => ({ id: d.id, open: true, locked: false }));
    clockRef.current = 0;
    vitalsRef.current = { hunger: 92, thirst: 92, bathroom: 10, health: 100 };
    meowlHungerRef.current = 0;
    smurfCamTimerRef.current = 0;
    orderRef.current = { active: false, delivered: false, remaining: 90 };
    finishedRef.current = false;

    const list: Entity2D[] = [];
    for (const id of CHARACTER_ORDER) {
      const lvl = levels[id] ?? 0;
      const cfg = CHARACTER_CONFIGS[id];
      const style = CHAR_STYLE[id];
      const startRoom: RoomId =
        id === CharacterId.MEOWL
          ? 'meowl_room'
          : id === CharacterId.MATEO_O_ALGO
            ? 'mateo_room'
            : id === CharacterId.SKIBIDI_TOILET
              ? 'bathroom'
              : id === CharacterId.GEGAGEDIGEDAGEDAGO
                ? 'kitchen'
                : id === CharacterId.LIXEIRA_FREDDY
                  ? 'hall'
                  : 'corridor';
      const wp = WAYPOINTS[startRoom][0] ?? { x: 0, z: 12.9 };
      list.push({
        id,
        x: wp.x,
        z: wp.z,
        room: startRoom,
        level: lvl,
        color: style.color,
        label: cfg.name,
        symbol: style.symbol,
        speed: 1.0 + lvl * 0.085,
        cooldown: 2 + Math.random() * 4,
        wpIdx: 0,
        active: lvl > 0,
      });
    }
    entitiesRef.current = list;
    setTimeLabel('12:00 AM');
    setVitals({ ...vitalsRef.current });
    setFlashlightOn(true);
    setBattleEnemy(null);
    setEndState(null);
    setCameraOpen(false);
    setInventoryOpen(false);
    setOrderBanner(null);
    setSmurfAlertCam(null);
    setInventory([
      { id: 'nugget', name: 'Nugget Crocante', count: 1 },
      { id: 'water', name: 'Garrafa de Água', count: 1 },
    ]);
    audio.unlock();
    GameAudio.emitSubtitle('LOCUTOR', `${nightTitle} (Modo 2D) iniciada! Sobreviva até as 6:00 AM.`, 'normal', 3600);
  };

  useEffect(() => {
    initRun();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nightId]);

  const addItem = (id: InvItem2D['id'], name: string) => {
    setInventory((prev) => {
      const idx = prev.findIndex((i) => i.id === id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], count: Math.min(5, next[idx].count + 1) };
        return next;
      }
      return [...prev, { id, name, count: 1 }];
    });
  };

  const useInventoryItem = (id: InvItem2D['id']) => {
    setInventory((prev) =>
      prev
        .map((it) => (it.id === id ? { ...it, count: it.count - 1 } : it))
        .filter((it) => it.count > 0)
    );
    if (id === 'nugget') {
      vitalsRef.current.hunger = Math.min(100, vitalsRef.current.hunger + 34);
      vitalsRef.current.health = Math.min(100, vitalsRef.current.health + 12);
      audio.playPickup();
      showToast('Você comeu um Nugget! (+Fome / +Saúde)');
    } else if (id === 'water') {
      vitalsRef.current.thirst = Math.min(100, vitalsRef.current.thirst + 38);
      audio.playPickup();
      showToast('Você bebeu Água! (+Sede)');
    } else if (id === 'milkshake') {
      vitalsRef.current.thirst = Math.min(100, vitalsRef.current.thirst + 26);
      vitalsRef.current.hunger = Math.min(100, vitalsRef.current.hunger + 22);
      vitalsRef.current.health = Math.min(100, vitalsRef.current.health + 20);
      audio.playPickup();
      showToast('Milkshake revigorante!');
    }
    setVitals({ ...vitalsRef.current });
  };

  const handleInteract = () => {
    if (battleActiveRef.current || finishedRef.current) return;
    const p = playerRef.current;

    // 1. Porta mais próxima
    for (const d of DOORS) {
      const dist = Math.hypot(p.x - d.position.x, p.z - d.position.z);
      if (dist < 1.8) {
        const st = doorsRef.current.find((s) => s.id === d.id);
        if (!st) continue;
        if (st.locked) {
          audio.playDoorLocked();
          showToast(`${d.label} está trancada! Mate o Mateo ou procure outra rota.`);
          return;
        }
        st.open = !st.open;
        audio.playDoorCreak();
        showToast(`${d.label}: ${st.open ? 'Aberta' : 'Fechada'}`);
        return;
      }
    }

    // 2. Estações interativas
    for (const item of INTERACTABLES) {
      const dist = Math.hypot(p.x - item.position.x, p.z - item.position.z);
      if (dist > 2.4) continue;

      if (item.kind === 'nugget_machine') {
        addItem('nugget', 'Nugget Crocante');
        audio.playPickup();
        showToast('Você pegou um Nugget na máquina!');
        return;
      }
      if (item.kind === 'water_dispenser') {
        addItem('water', 'Garrafa de Água');
        vitalsRef.current.thirst = Math.min(100, vitalsRef.current.thirst + 28);
        audio.playPickup();
        showToast('Sede restaurada + Garrafa de Água coletada!');
        return;
      }
      if (item.kind === 'milkshake_machine') {
        addItem('milkshake', 'Milkshake Doce');
        audio.playPickup();
        showToast('Milkshake coletado!');
        return;
      }
      if (item.kind === 'toilet') {
        vitalsRef.current.bathroom = Math.max(0, vitalsRef.current.bathroom - 65);
        audio.playPickup();
        showToast('Alívio no banheiro concluído!');
        return;
      }
      if (item.kind === 'meowl_bowl') {
        meowlHungerRef.current = 0;
        const hasNugget = inventoryRef.current.some((i) => i.id === 'nugget');
        if (hasNugget) {
          setInventory((prev) =>
            prev
              .map((it) => (it.id === 'nugget' ? { ...it, count: it.count - 1 } : it))
              .filter((it) => it.count > 0)
          );
          audio.playEscape(CharacterId.MEOWL);
          showToast('Meowl foi alimentado e ficou calmo!');
        } else {
          showToast('Você precisa de um Nugget da Cozinha para alimentar o Meowl!');
        }
        return;
      }
      if (item.kind === 'lixeira_freddy') {
        if (orderRef.current.active && !orderRef.current.delivered) {
          orderRef.current.delivered = true;
          orderRef.current.active = false;
          setOrderBanner(null);
          audio.playEscape(CharacterId.LIXEIRA_FREDDY);
          showToast('Pedido das 3:00 AM entregue com sucesso!');
        } else {
          audio.playTrashFeed();
          showToast('Lixeira Freddy agradece pela limpeza.');
        }
        return;
      }
      if (item.kind === 'bed_station') {
        vitalsRef.current.health = Math.min(100, vitalsRef.current.health + 18);
        audio.playPickup();
        showToast('Você recuperou o fôlego no Escritório (+18 Saúde).');
        return;
      }
    }
  };

  // Teclado do modo 2D
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (battleActiveRef.current) return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      keysRef.current.add(e.code);
      if (e.code === 'KeyF') {
        playerRef.current.flashlight = !playerRef.current.flashlight;
        setFlashlightOn(playerRef.current.flashlight);
        audio.playFlashlight();
      } else if (e.code === 'KeyE') {
        handleInteract();
      } else if (e.code === 'KeyC') {
        setCameraOpen((v) => {
          audio.playCamStatic();
          return !v;
        });
        setInventoryOpen(false);
      } else if (e.code === 'KeyI' || e.code === 'Tab') {
        e.preventDefault();
        setInventoryOpen((v) => !v);
        setCameraOpen(false);
      } else if (e.code === 'Escape') {
        setCameraOpen(false);
        setInventoryOpen(false);
      }
    };
    const onUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code);
    };
    const onBlur = () => {
      keysRef.current.clear();
      virtualMoveRef.current = { x: 0, z: 0 };
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
      window.removeEventListener('blur', onBlur);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Loop principal 2D
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let prev = performance.now();
    let uiTimer = 0;

    const toScreen = (wx: number, wz: number, w: number, h: number) => {
      const spanX = WORLD_MAX_X - WORLD_MIN_X;
      const spanZ = WORLD_MAX_Z - WORLD_MIN_Z;
      const scale = Math.min((w - 28) / spanX, (h - 28) / spanZ);
      const ox = (w - spanX * scale) / 2;
      const oz = (h - spanZ * scale) / 2;
      return {
        x: ox + (wx - WORLD_MIN_X) * scale,
        y: oz + (wz - WORLD_MIN_Z) * scale,
        scale,
      };
    };

    const drawFloor = (
      x: number,
      y: number,
      rw: number,
      rh: number,
      style: string,
      baseHex: number
    ) => {
      ctx.fillStyle = `#${baseHex.toString(16).padStart(6, '0')}`;
      ctx.fillRect(x, y, rw, rh);

      if (style === 'checker') {
        const sz = 14;
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        for (let cx = 0; cx < rw; cx += sz) {
          for (let cy = 0; cy < rh; cy += sz) {
            if (((cx / sz + cy / sz) | 0) % 2 === 0) {
              ctx.fillRect(x + cx, y + cy, Math.min(sz, rw - cx), Math.min(sz, rh - cy));
            }
          }
        }
      } else if (style === 'tile') {
        ctx.strokeStyle = 'rgba(255,255,255,0.09)';
        ctx.lineWidth = 1;
        for (let cx = 16; cx < rw; cx += 16) {
          ctx.beginPath();
          ctx.moveTo(x + cx, y);
          ctx.lineTo(x + cx, y + rh);
          ctx.stroke();
        }
        for (let cy = 16; cy < rh; cy += 16) {
          ctx.beginPath();
          ctx.moveTo(x, y + cy);
          ctx.lineTo(x + rw, y + cy);
          ctx.stroke();
        }
      } else if (style === 'wood') {
        ctx.strokeStyle = 'rgba(0,0,0,0.22)';
        ctx.lineWidth = 1;
        for (let cy = 10; cy < rh; cy += 10) {
          ctx.beginPath();
          ctx.moveTo(x, y + cy);
          ctx.lineTo(x + rw, y + cy);
          ctx.stroke();
        }
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;

      const dpr = window.devicePixelRatio || 1;
      const cw = canvas.clientWidth;
      const ch = canvas.clientHeight;
      if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
        canvas.width = Math.round(cw * dpr);
        canvas.height = Math.round(ch * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Atualização lógica
      if (!battleActiveRef.current && !pausedOverlayRef.current && !finishedRef.current) {
        clockRef.current += dt;
        const pct = Math.min(1, clockRef.current / durationSec);

        // Pedido das 3:00 AM
        if (pct >= 0.5 && !orderRef.current.active && !orderRef.current.delivered) {
          orderRef.current.active = true;
          orderRef.current.remaining = 95;
          setOrderBanner('3:00 AM · Entregue na Lixeira Freddy!');
          GameAudio.emitSubtitle('LOCUTOR', 'Pedido das 3:00 AM chegou! Vá até a Lixeira Freddy no Salão.', 'warning', 4200);
        }
        if (orderRef.current.active) {
          orderRef.current.remaining -= dt;
          if (orderRef.current.remaining <= 0) {
            orderRef.current.active = false;
            vitalsRef.current.health = Math.max(0, vitalsRef.current.health - 30);
            setOrderBanner(null);
            showToast('Pedido atrasado! (-30 Saúde)');
          }
        }

        // Vitais suaves
        vitalsRef.current.hunger = Math.max(0, vitalsRef.current.hunger - dt * 0.24);
        vitalsRef.current.thirst = Math.max(0, vitalsRef.current.thirst - dt * 0.28);
        vitalsRef.current.bathroom = Math.min(100, vitalsRef.current.bathroom + dt * 0.22);
        meowlHungerRef.current += dt * (1 + (levels[CharacterId.MEOWL] ?? 0) * 0.06);

        if (vitalsRef.current.hunger <= 0 || vitalsRef.current.thirst <= 0 || vitalsRef.current.bathroom >= 100) {
          finishedRef.current = true;
          audio.playVitalWarning();
          audio.playGameOverLine(
            null,
            vitalsRef.current.hunger <= 0
              ? 'hunger'
              : vitalsRef.current.thirst <= 0
                ? 'thirst'
                : 'bathroom'
          );
          setEndState({
            kind: 'gameover',
            killer: null,
            reason:
              vitalsRef.current.hunger <= 0
                ? 'Você ficou sem energia por fome.'
                : vitalsRef.current.thirst <= 0
                  ? 'Desidratação durante o turno.'
                  : 'Não foi ao banheiro a tempo.',
          });
        }

        // Smurf Cat alerta na câmera
        if ((levels[CharacterId.SMURF_CAT] ?? 0) > 0) {
          smurfCamTimerRef.current += dt;
          if (smurfCamTimerRef.current > Math.max(18, 42 - (levels[CharacterId.SMURF_CAT] ?? 0))) {
            smurfCamTimerRef.current = 0;
            const cam = CAMERAS[Math.floor(Math.random() * CAMERAS.length)];
            setSmurfAlertCam(cam.id);
            showToast(`Movimento suspeito em ${cam.label}!`);
          }
        }

        // Vitória às 6:00 AM
        if (pct >= 1 && !finishedRef.current) {
          finishedRef.current = true;
          if (nightId === 6) {
            onNight6FakeEnding();
          } else {
            onNightComplete(nightId);
            audio.playVictory();
            setEndState({ kind: 'victory' });
          }
        }

        // Movimento do jogador (teclado + joystick virtual mobile)
        const p = playerRef.current;
        const keys = keysRef.current;
        let mx = virtualMoveRef.current.x;
        let mz = virtualMoveRef.current.z;
        if (keys.has('KeyA') || keys.has('ArrowLeft')) mx -= 1;
        if (keys.has('KeyD') || keys.has('ArrowRight')) mx += 1;
        if (keys.has('KeyW') || keys.has('ArrowUp')) mz -= 1;
        if (keys.has('KeyS') || keys.has('ArrowDown')) mz += 1;

        if (Math.hypot(mx, mz) > 0.08) {
          const len = Math.hypot(mx, mz);
          const speed = keys.has('ShiftLeft') || keys.has('ShiftRight') ? 5.6 : 4.25;
          const nx = p.x + (mx / len) * speed * dt;
          const nz = p.z + (mz / len) * speed * dt;
          const canStand = (tx: number, tz: number) =>
            Boolean(isPointInRoom(tx, tz, 0.22)) || isNearOpenDoor(tx, tz, doorsRef.current);

          if (canStand(nx, p.z)) p.x = nx;
          if (canStand(p.x, nz)) p.z = nz;
          p.angle = Math.atan2(mz, mx);
        }

        // Porta do escritório fechada protege o jogador contra perseguição direta
        const officeDoor = doorsRef.current.find((d) => d.id === 'door_office');
        const playerRoomNow = isPointInRoom(p.x, p.z, 0);
        const officeProtected = playerRoomNow === 'office' && Boolean(officeDoor && !officeDoor.open);

        // Movimento dos 9 memes
        for (const e of entitiesRef.current) {
          if (!e.active) continue;
          if (e.cooldown > 0) {
            e.cooldown -= dt;
            continue;
          }
          const dx = p.x - e.x;
          const dz = p.z - e.z;
          const dist = Math.hypot(dx, dz);

          const aggroRange = e.id === CharacterId.LIXEIRA_FREDDY ? 4.2 : 6.8 + e.level * 0.25;
          let tx = e.x;
          let tz = e.z;
          if (dist < aggroRange && clockRef.current > 8 && !officeProtected) {
            tx = p.x;
            tz = p.z;
          } else {
            const wps = WAYPOINTS[e.room];
            const wp = wps[e.wpIdx % wps.length];
            tx = wp.x;
            tz = wp.z;
            if (Math.hypot(tx - e.x, tz - e.z) < 0.7) {
              e.wpIdx = (e.wpIdx + 1) % wps.length;
              if (Math.random() > 0.55) {
                const candidateRooms: RoomId[] = ['hall', 'kitchen', 'bathroom', 'corridor', 'storage', 'meowl_room', 'mateo_room'];
                e.room = candidateRooms[Math.floor(Math.random() * candidateRooms.length)];
              }
            }
          }

          const stepDx = tx - e.x;
          const stepDz = tz - e.z;
          const stepLen = Math.hypot(stepDx, stepDz) || 1;
          const nextEX = e.x + (stepDx / stepLen) * Math.min(stepLen, e.speed * dt);
          const nextEZ = e.z + (stepDz / stepLen) * Math.min(stepLen, e.speed * dt);

          // Impede que monstros atravessem a porta fechada do escritório
          if (officeProtected && nextEZ < 3.55 && Math.abs(nextEX) <= 4.1) {
            e.z = Math.max(e.z, 3.85);
            e.room = 'hall';
          } else {
            e.x = nextEX;
            e.z = nextEZ;
          }

          // Colisão -> entra na batalha 2D!
          if (dist < 0.92 && clockRef.current > 6 && !officeProtected) {
            e.cooldown = 14;
            setBattleEnemy(e.id);
            battleActiveRef.current = true;
            break;
          }
        }

        // Atualiza texto de interação e UI a cada ~120ms
        uiTimer += dt;
        if (uiTimer >= 0.12) {
          uiTimer = 0;
          setTimeLabel(FORMAT_TIME(pct));
          const rId = isPointInRoom(p.x, p.z, 0) ?? 'hall';
          const rDef = ROOMS.find((r) => r.id === rId);
          setRoomName(rDef?.name ?? 'Salão');
          setVitals({ ...vitalsRef.current });

          let nextPrompt: string | null = null;
          for (const d of DOORS) {
            if (Math.hypot(p.x - d.position.x, p.z - d.position.z) < 1.8) {
              const st = doorsRef.current.find((s) => s.id === d.id);
              nextPrompt = `[E] ${st?.open ? 'Fechar' : 'Abrir'} ${d.label}`;
              break;
            }
          }
          if (!nextPrompt) {
            for (const it of INTERACTABLES) {
              if (Math.hypot(p.x - it.position.x, p.z - it.position.z) < 2.3) {
                nextPrompt = `[E] ${it.label}`;
                break;
              }
            }
          }
          setPrompt(nextPrompt);
        }
      }

      // Renderização da planta 2D
      ctx.fillStyle = '#07080d';
      ctx.fillRect(0, 0, cw, ch);

      const scaleSample = toScreen(0, 0, cw, ch).scale;

      // Salas
      for (const r of ROOMS) {
        if (r.id === 'grimace_void') continue;
        const p1 = toScreen(r.minX, r.minZ, cw, ch);
        const p2 = toScreen(r.maxX, r.maxZ, cw, ch);
        const rw = p2.x - p1.x;
        const rh = p2.y - p1.y;
        drawFloor(p1.x, p1.y, rw, rh, r.floorStyle, r.floorColor);
        ctx.strokeStyle = 'rgba(255,255,255,0.28)';
        ctx.lineWidth = 3;
        ctx.strokeRect(p1.x, p1.y, rw, rh);

        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.font = 'bold 10px monospace';
        ctx.fillText(r.shortLabel, p1.x + 8, p1.y + 15);
      }

      // Estações interativas
      for (const it of INTERACTABLES) {
        const pt = toScreen(it.position.x, it.position.z, cw, ch);
        ctx.fillStyle =
          it.kind === 'lixeira_freddy'
            ? '#f59e0b'
            : it.kind === 'nugget_machine'
              ? '#fbbf24'
              : it.kind === 'water_dispenser'
                ? '#38bdf8'
                : it.kind === 'milkshake_machine'
                  ? '#c084fc'
                  : it.kind === 'toilet'
                    ? '#e2e8f0'
                    : it.kind === 'meowl_bowl'
                      ? '#fb923c'
                      : '#f43f5e';
        ctx.beginPath();
        ctx.roundRect(pt.x - 8, pt.y - 8, 16, 16, 4);
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.6)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Portas
      for (const d of DOORS) {
        const st = doorsRef.current.find((s) => s.id === d.id);
        const pt = toScreen(d.position.x, d.position.z, cw, ch);
        const len = d.width * scaleSample;
        ctx.save();
        ctx.translate(pt.x, pt.y);
        if (Math.abs(d.rotationY) > 0.5) ctx.rotate(Math.PI / 2);
        ctx.fillStyle = st?.locked ? '#e11d48' : st?.open ? '#10b981' : '#f59e0b';
        ctx.fillRect(-len / 2, -4, len, 8);
        ctx.restore();
      }

      // Inimigos
      for (const e of entitiesRef.current) {
        if (!e.active) continue;
        const pt = toScreen(e.x, e.z, cw, ch);
        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.fillStyle = e.color;
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#050508';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.font = '13px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(e.symbol, 0, 1);
        ctx.restore();
      }

      // Jogador (Guarda Noturno) + cone de lanterna
      const pl = playerRef.current;
      const pp = toScreen(pl.x, pl.z, cw, ch);

      if (pl.flashlight) {
        ctx.save();
        ctx.translate(pp.x, pp.y);
        ctx.rotate(pl.angle);
        const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, 130);
        grad.addColorStop(0, 'rgba(255, 240, 185, 0.34)');
        grad.addColorStop(1, 'rgba(255, 240, 185, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, 130, -0.45, 0.45);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      ctx.save();
      ctx.translate(pp.x, pp.y);
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(Math.cos(pl.angle) * 6, Math.sin(pl.angle) * 6, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nightId]);

  const handleBattleWin = () => {
    if (!battleEnemy) return;
    const target = entitiesRef.current.find((e) => e.id === battleEnemy);
    if (target) {
      target.cooldown = 20;
      const wp = WAYPOINTS.corridor[0] ?? { x: -9.5, z: 12.9 };
      target.x = wp.x;
      target.z = wp.z;
    }
    vitalsRef.current.health = Math.min(100, vitalsRef.current.health + 12);
    setVitals({ ...vitalsRef.current });
    showToast(`Você venceu ${CHARACTER_CONFIGS[battleEnemy].name}!`);
    setBattleEnemy(null);
  };

  const handleBattleEscape = () => {
    if (!battleEnemy) return;
    const target = entitiesRef.current.find((e) => e.id === battleEnemy);
    if (target) target.cooldown = 12;
    showToast('Você recuou da batalha!');
    setBattleEnemy(null);
  };

  const handleBattleLose = (reason: string) => {
    if (!battleEnemy) return;
    audio.playJumpscare(battleEnemy);
    audio.playGameOverLine(battleEnemy, 'character');
    const killer = battleEnemy;
    setBattleEnemy(null);
    finishedRef.current = true;
    setEndState({ kind: 'gameover', killer, reason });
  };

  return (
    <div className="fixed inset-0 z-30 flex flex-col bg-[#07080d] text-white select-none">
      {/* Barra superior compacta e responsiva */}
      <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 px-2.5 sm:px-4 py-2 sm:py-2.5 bg-zinc-950 border-b border-white/10 safe-area-pad">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <span className="font-mono-num text-xs sm:text-sm font-bold text-amber-300 shrink-0">{timeLabel}</span>
          <span className="hidden sm:inline text-xs text-zinc-400 truncate">{nightTitle} · Modo 2D</span>
          <span className="text-[11px] sm:text-xs font-medium text-zinc-200 bg-zinc-900 border border-white/10 px-2 py-0.5 rounded truncate max-w-[130px] sm:max-w-none">
            {roomName}
          </span>
        </div>

        <div className="hidden md:flex items-center gap-3 text-[11px] font-mono-num">
          <span className="text-rose-300">HP {Math.round(vitals.health)}</span>
          <span className="text-amber-300">Fome {Math.round(vitals.hunger)}</span>
          <span className="text-sky-300">Sede {Math.round(vitals.thirst)}</span>
          <span className="text-violet-300">Banheiro {Math.round(vitals.bathroom)}%</span>
        </div>

        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              playerRef.current.flashlight = !playerRef.current.flashlight;
              setFlashlightOn(playerRef.current.flashlight);
              audio.playFlashlight();
            }}
            className={`flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded text-xs border cursor-pointer ${
              flashlightOn
                ? 'bg-amber-500/20 border-amber-400/70 text-amber-200'
                : 'bg-zinc-900 border-white/15 text-zinc-400'
            }`}
            aria-label="Alternar Lanterna"
          >
            <Flashlight className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Lanterna (F)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setCameraOpen((v) => !v);
              setInventoryOpen(false);
              audio.playCamStatic();
            }}
            className="flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded text-xs bg-zinc-900 border border-white/15 text-zinc-200 hover:border-white/35 cursor-pointer"
            aria-label="Abrir Câmeras"
          >
            <Camera className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Câmeras (C)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setInventoryOpen((v) => !v);
              setCameraOpen(false);
            }}
            className="flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded text-xs bg-zinc-900 border border-white/15 text-zinc-200 hover:border-white/35 cursor-pointer"
            aria-label="Abrir Mochila"
          >
            <Package className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Mochila (I)</span>
          </button>
          <button
            type="button"
            onClick={onExitToMenu}
            className="flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded text-xs bg-zinc-900 border border-white/15 text-zinc-300 hover:text-white cursor-pointer"
            aria-label="Voltar ao Menu"
          >
            <Home className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Menu</span>
          </button>
        </div>

        {/* Barra compacta de vitais no celular/tablet menor */}
        <div className="flex md:hidden w-full items-center justify-between gap-2 text-[10px] font-mono-num pt-1 border-t border-white/5">
          <span className="text-rose-300">HP {Math.round(vitals.health)}</span>
          <span className="text-amber-300">Fome {Math.round(vitals.hunger)}</span>
          <span className="text-sky-300">Sede {Math.round(vitals.thirst)}</span>
          <span className="text-violet-300">WC {Math.round(vitals.bathroom)}%</span>
        </div>
      </div>

      {/* Área central da planta 2D */}
      <div className="relative flex-1 overflow-hidden">
        <canvas ref={canvasRef} className="w-full h-full block touch-none" />

        {orderBanner && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 max-w-[92vw] px-3 sm:px-4 py-1.5 rounded bg-amber-950 border border-amber-400/70 text-[11px] sm:text-xs font-mono-num text-amber-200 text-center">
            {orderBanner}
          </div>
        )}

        {toast && (
          <div className="absolute top-12 left-1/2 -translate-x-1/2 max-w-[92vw] px-3 sm:px-4 py-1.5 rounded bg-zinc-950/95 border border-white/20 text-[11px] sm:text-xs text-white text-center">
            {toast}
          </div>
        )}

        {prompt && (
          <div className="absolute bottom-24 sm:bottom-14 left-1/2 -translate-x-1/2 max-w-[92vw] px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg bg-zinc-950 border border-amber-400/60 text-[11px] sm:text-xs font-mono-num text-amber-200 text-center">
            {prompt}
          </div>
        )}

        <div className="hidden sm:flex absolute bottom-3 left-4 right-4 items-center justify-between text-[11px] font-mono-num text-zinc-400 pointer-events-none">
          <span>WASD / Setas: Mover · Shift: Correr · E: Interagir / Portas</span>
          <span>Portas: Verde aberta · Amarelo fechada · Vermelho trancada</span>
        </div>
      </div>

      {/* Monitor 2D de Câmeras (aparelho do guarda: Celular, Tablet ou PC) */}
      {cameraOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-3 sm:p-4 safe-area-pad">
          <div
            className={`w-full max-h-[92dvh] overflow-y-auto bg-zinc-950 border border-white/20 p-4 transition-all duration-200 ${
              guardDevice === 'phone'
                ? 'max-w-[320px] rounded-[28px] border-[6px] border-zinc-800'
                : guardDevice === 'pc'
                  ? 'max-w-2xl rounded-md border-[8px] border-zinc-800'
                  : 'max-w-lg rounded-2xl border-[5px] border-zinc-800'
            }`}
          >
            {guardDevice === 'phone' && (
              <div className="w-16 h-1.5 rounded-full bg-zinc-700 mx-auto mb-3" />
            )}
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="font-display text-lg sm:text-xl tracking-wide">
                {guardDevice === 'phone' ? 'APP CCTV 2D' : guardDevice === 'pc' ? 'TERMINAL CCTV 2D' : 'TABLET CCTV 2D'}
              </h3>
              <div className="flex items-center gap-2">
                {onChangeGuardDevice && (
                  <div className="flex items-center gap-0.5 bg-zinc-900 border border-white/15 rounded p-0.5" role="group" aria-label="Aparelho do guarda">
                    {(
                      [
                        { id: 'phone', label: 'Celular', icon: Smartphone },
                        { id: 'tablet', label: 'Tablet', icon: Tablet },
                        { id: 'pc', label: 'PC', icon: Monitor },
                      ] as Array<{ id: GuardDevice; label: string; icon: React.ComponentType<{ className?: string }> }>
                    ).map(({ id, label, icon: Icon }) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onChangeGuardDevice(id)}
                        className={`flex items-center gap-1 px-1.5 py-1 rounded text-[10px] font-mono-num cursor-pointer ${
                          guardDevice === id ? 'bg-emerald-600/80 text-white' : 'text-zinc-400 hover:text-white'
                        }`}
                        title={`Usar ${label} do guarda`}
                      >
                        <Icon className="w-3 h-3" />
                        <span className="hidden sm:inline">{label}</span>
                      </button>
                    ))}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setCameraOpen(false)}
                  className="p-1 text-zinc-400 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 mb-3">
              {CAMERAS.map((cam) => (
                <button
                  key={cam.id}
                  type="button"
                  onClick={() => setSelectedCamId(cam.id)}
                  className={`px-2 py-1.5 rounded text-[11px] font-mono-num border cursor-pointer ${
                    selectedCamId === cam.id
                      ? 'bg-emerald-600/25 border-emerald-400 text-emerald-200'
                      : smurfAlertCam === cam.id
                        ? 'bg-cyan-950 border-cyan-400 text-cyan-200'
                        : 'bg-zinc-900 border-white/10 text-zinc-300'
                  }`}
                >
                  {cam.label.split('·')[1]?.trim() ?? cam.label}
                </button>
              ))}
            </div>
            {(() => {
              const cam = CAMERAS.find((c) => c.id === selectedCamId) ?? CAMERAS[0];
              const here = entitiesRef.current.filter((e) => e.active && e.room === cam.room);
              return (
                <div className="bg-[#0b1014] border border-emerald-500/35 rounded-lg p-4 min-h-[140px] flex flex-col justify-between">
                  <div className="flex items-center justify-between text-xs font-mono-num text-emerald-300">
                    <span>{cam.label}</span>
                    <span>AO VIVO</span>
                  </div>
                  <div className="my-3 text-center">
                    {smurfAlertCam === cam.id ? (
                      <div className="space-y-2">
                        <p className="text-sm text-cyan-300 font-semibold">
                          SMURF CAT DETECTADO NA CÂMERA!
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setSmurfAlertCam(null);
                            audio.playUiClick(880);
                            showToast('Smurf Cat repelido!');
                          }}
                          className="px-4 py-1.5 rounded bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold cursor-pointer"
                        >
                          Repelir agora
                        </button>
                      </div>
                    ) : here.length > 0 ? (
                      <p className="text-sm text-zinc-200">
                        {here.map((e) => `${e.symbol} ${e.label}`).join(' · ')}
                      </p>
                    ) : (
                      <p className="text-xs text-zinc-500">Nenhum movimento detectado nesta sala.</p>
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* Mochila / Inventário */}
      {inventoryOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-3 sm:p-4 safe-area-pad">
          <div className="w-full max-w-sm max-h-[92dvh] overflow-y-auto bg-zinc-950 border border-white/20 rounded-xl p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-xl tracking-wide">MOCHILA</h3>
              <button
                type="button"
                onClick={() => setInventoryOpen(false)}
                className="p-1 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {inventory.length === 0 ? (
              <p className="text-xs text-zinc-400 py-4 text-center">Mochila vazia.</p>
            ) : (
              <div className="space-y-2">
                {inventory.map((it) => (
                  <div
                    key={it.id}
                    className="flex items-center justify-between bg-zinc-900 border border-white/10 rounded-lg px-3 py-2"
                  >
                    <span className="text-xs text-zinc-100">
                      {it.name} <span className="text-amber-300 font-mono-num">×{it.count}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => useInventoryItem(it.id)}
                      className="px-2.5 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-medium cursor-pointer"
                    >
                      Usar
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Controles touch para celular e tablet */}
      {isTouch && !battleEnemy && !cameraOpen && !inventoryOpen && !endState && (
        <MobileGameControls
          mode="2d"
          flashlightOn={flashlightOn}
          onMove={(x, y) => {
            virtualMoveRef.current = { x, z: y };
          }}
          onInteract={handleInteract}
          onFlashlight={() => {
            playerRef.current.flashlight = !playerRef.current.flashlight;
            setFlashlightOn(playerRef.current.flashlight);
            audio.playFlashlight();
          }}
          onCamera={() => {
            setCameraOpen((v) => !v);
            setInventoryOpen(false);
            audio.playCamStatic();
          }}
          onInventory={() => {
            setInventoryOpen((v) => !v);
            setCameraOpen(false);
          }}
        />
      )}

      {/* Arena de batalha 2D */}
      {battleEnemy && (
        <UndertaleBattle
          enemy={battleEnemy}
          audio={audio}
          onWin={handleBattleWin}
          onLose={handleBattleLose}
          onEscape={handleBattleEscape}
        />
      )}

      {/* Tela de Vitória / Derrota do Modo 2D */}
      {endState && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4 sm:p-6 safe-area-pad">
          <div className="max-w-md w-full bg-zinc-950 border border-white/20 rounded-xl p-5 sm:p-7 text-center">
            {endState.kind === 'victory' ? (
              <>
                <Trophy className="w-10 h-10 mx-auto text-amber-300 mb-2" />
                <h2 className="font-display text-4xl sm:text-5xl text-amber-300 tracking-wide">6:00 AM!</h2>
                <p className="text-sm text-zinc-200 mt-2">
                  Você sobreviveu à {nightTitle} no Modo 2D!
                </p>
              </>
            ) : (
              <>
                <ShieldAlert className="w-10 h-10 mx-auto text-rose-400 mb-2" />
                <h2 className="font-display text-4xl sm:text-5xl text-white tracking-wide">GAME OVER</h2>
                <p className="text-xs text-zinc-300 mt-2">{endState.reason}</p>
              </>
            )}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={initRun}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-sm font-medium cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Jogar Novamente
              </button>
              <button
                type="button"
                onClick={onExitToMenu}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-zinc-900 border border-white/15 text-zinc-200 hover:text-white text-sm cursor-pointer"
              >
                <Home className="w-4 h-4" />
                Menu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
