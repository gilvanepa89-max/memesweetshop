/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { Crosshair, Heart, Package, Footprints, Sparkles } from 'lucide-react';
import { GameAudio } from '../game/audio';
import { GATOLA_IMAGE_URL } from '../game/audioCatalog';
import { CHARACTER_CONFIGS } from '../game/config';
import { CharacterId } from '../game/types';

export type BattleEnemyId = CharacterId | 'gatola_cartola';

interface UndertaleBattleProps {
  enemy: BattleEnemyId;
  audio: GameAudio;
  onWin: () => void;
  onLose: (reason: string) => void;
  onEscape?: () => void;
  onCoward?: () => void;
  rematch?: boolean;
}

type BattlePhase = 'menu' | 'attack_bar' | 'enemy_turn' | 'dialogue' | 'won' | 'lost';
type MenuAction = 'fight' | 'act' | 'item' | 'flee';

interface Bullet {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  kind: 'orb' | 'hat' | 'bowtie' | 'beam' | 'blue' | 'orange' | 'ring' | 'drop' | 'feather' | 'badge';
  life: number;
  maxLife: number;
  angle: number;
  spin: number;
  color: string;
}

interface EnemyProfile {
  name: string;
  subtitle: string;
  maxHp: number;
  accent: string;
  boxBorder: string;
  introLine: string;
  actLabel: string;
  actEffect: string;
  attackDuration: number;
  damagePerHit: number;
  canFlee: boolean;
  symbol: string;
}

const ENEMY_PROFILES: Record<BattleEnemyId, EnemyProfile> = {
  gatola_cartola: {
    name: 'GATOLA DA CARTOLA',
    subtitle: 'O Prêmio é Sua Vida · Chefão Final',
    maxHp: 320,
    accent: '#ef4444',
    boxBorder: '#ffffff',
    introLine: 'O mestre mandou... sobreviva ao show, pequeno guarda!',
    actLabel: 'DESAFIAR',
    actEffect: 'Você encara a cartola listrada sem tremer! Próximo ataque +35% dano.',
    attackDuration: 6.2,
    damagePerHit: 14,
    canFlee: false,
    symbol: '🎩',
  },
  [CharacterId.OIIAIOIIIAI]: {
    name: 'OIIAIOIIIAI',
    subtitle: 'Gato Giratório',
    maxHp: 120,
    accent: '#38bdf8',
    boxBorder: '#7dd3fc',
    introLine: 'O-I-I-A-I-O-I-I-I-A-I! Prepare-se para ficar tonto!',
    actLabel: 'ACALMAR',
    actEffect: 'Você bate palmas no ritmo do giro! O próximo ataque vem mais lento.',
    attackDuration: 4.5,
    damagePerHit: 12,
    canFlee: true,
    symbol: '🌀',
  },
  [CharacterId.LIXEIRA_FREDDY]: {
    name: 'LIXEIRA FREDDY',
    subtitle: 'Metal Enferrujado',
    maxHp: 145,
    accent: '#f59e0b',
    boxBorder: '#fcd34d',
    introLine: 'O cholera, czy to Freddy Fazbear?! Desvie das tampas!',
    actLabel: 'RECICLAR',
    actEffect: 'Você organiza a reciclagem! Freddy recua e perde defesa.',
    attackDuration: 4.8,
    damagePerHit: 14,
    canFlee: true,
    symbol: '🗑️',
  },
  [CharacterId.SKIBIDI_TOILET]: {
    name: 'SKIBIDI TOILET',
    subtitle: 'Rei do Encanamento',
    maxHp: 135,
    accent: '#60a5fa',
    boxBorder: '#93c5fd',
    introLine: 'Brrr Skibidi dop dop dop yes yes!',
    actLabel: 'DESCARGA',
    actEffect: 'Você puxa a alavanca da descarga! Dano bônus no inimigo.',
    attackDuration: 4.6,
    damagePerHit: 13,
    canFlee: true,
    symbol: '🚽',
  },
  [CharacterId.SMURF_CAT]: {
    name: 'SMURF CAT',
    subtitle: 'Shailushai',
    maxHp: 115,
    accent: '#22d3ee',
    boxBorder: '#67e8f9',
    introLine: 'We live... we love... we LIE!',
    actLabel: 'DESLIGAR CAM',
    actEffect: 'Você desvia o olhar do monitor! Esporos perdem força.',
    attackDuration: 4.4,
    damagePerHit: 11,
    canFlee: true,
    symbol: '🍄',
  },
  [CharacterId.GEGAGEDIGEDAGEDAGO]: {
    name: 'NUGGET CANTANTE',
    subtitle: 'Gegagedigedagedago',
    maxHp: 110,
    accent: '#fbbf24',
    boxBorder: '#fde68a',
    introLine: 'Gegagedigedagedago! Wrong nugget!',
    actLabel: 'PROVAR',
    actEffect: 'Você identifica o nugget verdadeiro! Encontro enfraquecido.',
    attackDuration: 4.2,
    damagePerHit: 11,
    canFlee: true,
    symbol: '🍗',
  },
  [CharacterId.MEOWL]: {
    name: 'MEOWL',
    subtitle: 'Gato-Coruja Faminto',
    maxHp: 125,
    accent: '#fb923c',
    boxBorder: '#fdba74',
    introLine: 'Miaaau... hu-hu... minha tigela está vazia!',
    actLabel: 'AGRADAR',
    actEffect: 'Você faz carinho atrás das penas! Meowl desacelera as asas.',
    attackDuration: 4.5,
    damagePerHit: 12,
    canFlee: true,
    symbol: '🦉',
  },
  [CharacterId.STRAWBERRY_ELEPHANT]: {
    name: 'ELEFANTE MORANGO',
    subtitle: 'Colosso Frutado',
    maxHp: 165,
    accent: '#fb7185',
    boxBorder: '#fda4af',
    introLine: 'Sente o peso do morango!',
    actLabel: 'PÉ DE CABRA',
    actEffect: 'Você ergue o pé de cabra! Próximo golpe causa dano crítico.',
    attackDuration: 5.0,
    damagePerHit: 15,
    canFlee: true,
    symbol: '🍓',
  },
  [CharacterId.MATEO_O_ALGO]: {
    name: 'MATEO O. ALGO',
    subtitle: 'Guardião do Crachá NASA',
    maxHp: 150,
    accent: '#818cf8',
    boxBorder: '#a5b4fc',
    introLine: 'Ei... eu te vi. Sem chave mestra, sem saída.',
    actLabel: 'MOSTRAR CRACHÁ',
    actEffect: 'Você distrai Mateo com a papelada do turno! Dano bônus.',
    attackDuration: 4.9,
    damagePerHit: 14,
    canFlee: true,
    symbol: '🪪',
  },
  [CharacterId.GRIMACE]: {
    name: 'GRIMACE',
    subtitle: 'Vazio Roxo',
    maxHp: 155,
    accent: '#c084fc',
    boxBorder: '#d8b4fe',
    introLine: 'Feliz aniversário... experimenta meu shake roxo.',
    actLabel: 'RECUSAR SHAKE',
    actEffect: 'Você fecha a tampa do copo! As ondas roxas diminuem.',
    attackDuration: 5.0,
    damagePerHit: 14,
    canFlee: true,
    symbol: '🥤',
  },
};

const ARENA_W = 420;
const ARENA_H = 210;
const HEART_SPEED = 205;
const HEART_R = 7;

export const UndertaleBattle: React.FC<UndertaleBattleProps> = ({
  enemy,
  audio,
  onWin,
  onLose,
  onEscape,
  onCoward,
  rematch = false,
}) => {
  const isGatola = enemy === 'gatola_cartola';
  const profile = ENEMY_PROFILES[enemy] ?? ENEMY_PROFILES[CharacterId.OIIAIOIIIAI];
  const maxPlayerHp = isGatola ? 100 : 100;

  const [phase, setPhase] = useState<BattlePhase>('menu');
  const [selectedAction, setSelectedAction] = useState<MenuAction>('fight');
  const [enemyHp, setEnemyHp] = useState(profile.maxHp);
  const [playerHp, setPlayerHp] = useState(maxPlayerHp);
  const [itemsLeft, setItemsLeft] = useState(isGatola ? 3 : 2);
  const [turn, setTurn] = useState(1);
  const [dialogue, setDialogue] = useState(
    rematch && isGatola
      ? 'Voltou para a revanche? O prêmio continua sendo a sua vida!'
      : profile.introLine
  );
  const [masterOrderBanner, setMasterOrderBanner] = useState<string | null>(null);
  const [damageBoost, setDamageBoost] = useState(false);
  const [slowNext, setSlowNext] = useState(false);
  const [lastHitText, setLastHitText] = useState<string | null>(null);
  const [screenShake, setScreenShake] = useState(0);
  const [hitFlash, setHitFlash] = useState(false);
  const [bossHitFlash, setBossHitFlash] = useState(false);
  const [beatPulse, setBeatPulse] = useState(0);
  const [bossLaughAnim, setBossLaughAnim] = useState(false);
  const [barPos, setBarPos] = useState(0.5);
  const [bossAngle, setBossAngle] = useState(0);
  const fleeBlockedRef = useRef(0);
  const bossLaughRef = useRef(false);
  bossLaughRef.current = bossLaughAnim;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const heartRef = useRef({ x: ARENA_W / 2, y: ARENA_H / 2 + 12 });
  const prevHeartRef = useRef({ x: ARENA_W / 2, y: ARENA_H / 2 + 12 });
  const keysRef = useRef<Set<string>>(new Set());
  const pointerTargetRef = useRef<{ x: number; y: number } | null>(null);
  const bulletsRef = useRef<Bullet[]>([]);
  const bulletSeqRef = useRef(1);
  const invulnRef = useRef(0);
  const phaseRef = useRef<BattlePhase>('menu');
  const playerHpRef = useRef(maxPlayerHp);
  const enemyHpRef = useRef(profile.maxHp);
  const slowNextRef = useRef(false);
  const turnRef = useRef(1);
  const barDirRef = useRef(1);
  const barPosRef = useRef(0.5);
  const startedAtRef = useRef(performance.now());
  const enemyTurnTimeRef = useRef(0);
  const spawnTimerRef = useRef(0);
  const masterModeRef = useRef<'none' | 'freeze' | 'move'>('none');
  const masterTimerRef = useRef(0);
  const finishedRef = useRef(false);

  phaseRef.current = phase;
  playerHpRef.current = playerHp;
  enemyHpRef.current = enemyHp;
  slowNextRef.current = slowNext;
  turnRef.current = turn;

  // Inicia trilha e fala de entrada
  useEffect(() => {
    audio.unlock();
    if (isGatola) {
      audio.playGatolaMusic();
      if (!rematch) {
        audio.playGatolaCue('gatola_choice');
      } else {
        audio.playGatolaLaugh();
      }
    } else {
      const cfg = CHARACTER_CONFIGS[enemy];
      if (cfg) {
        GameAudio.emitSubtitle(cfg.name, profile.introLine, 'warning', 3200);
      }
    }
    return () => {
      if (isGatola) {
        audio.stopGatolaMusic();
      }
    };
  }, [audio, enemy, isGatola, profile.introLine, rematch]);

  // Pulso musical para balançar o Gatola da Cartola no ritmo de "O Prêmio é Sua Vida"
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const elapsed = (performance.now() - startedAtRef.current) / 1000;
      const p = isGatola
        ? audio.getGatolaBeatPulse(elapsed)
        : 0.25 + 0.25 * Math.sin(elapsed * 3.8);
      setBeatPulse(p);
      const rotAmp = bossLaughRef.current ? 6 : isGatola ? 2.8 : 2.2;
      const rotSpeed = bossLaughRef.current ? 24 : isGatola ? 4.8 : 3.2;
      setBossAngle(Math.sin(elapsed * rotSpeed) * rotAmp);
      setScreenShake((s) => (s > 0.02 ? s * 0.84 : 0));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [audio, isGatola]);

  // Teclado global
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      const code = e.code;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
        e.preventDefault();
      }
      keysRef.current.add(code);

      if (phaseRef.current === 'attack_bar' && (code === 'Space' || code === 'Enter')) {
        commitAttackBar();
      } else if (phaseRef.current === 'menu') {
        const order: MenuAction[] = ['fight', 'act', 'item', 'flee'];
        const idx = order.indexOf(selectedAction);
        if (code === 'ArrowRight' || code === 'KeyD') {
          setSelectedAction(order[(idx + 1) % order.length]);
          audio.playUiClick(580);
        } else if (code === 'ArrowLeft' || code === 'KeyA') {
          setSelectedAction(order[(idx + order.length - 1) % order.length]);
          audio.playUiClick(580);
        } else if (code === 'Enter' || code === 'Space') {
          triggerAction(selectedAction);
        }
      }
    };
    const onUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.code);
    };
    const onBlur = () => {
      keysRef.current.clear();
      pointerTargetRef.current = null;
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
  }, [selectedAction, phase, damageBoost, itemsLeft]);

  // Loop da barra de ataque
  useEffect(() => {
    if (phase !== 'attack_bar') return;
    barPosRef.current = 0.04;
    barDirRef.current = 1;
    let raf = 0;
    let prev = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      const speed = isGatola ? 1.55 : 1.28;
      let next = barPosRef.current + barDirRef.current * speed * dt;
      if (next >= 0.96) {
        next = 0.96;
        barDirRef.current = -1;
      } else if (next <= 0.04) {
        next = 0.04;
        barDirRef.current = 1;
      }
      barPosRef.current = next;
      setBarPos(next);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [phase, isGatola]);

  const showFloatingHit = (text: string) => {
    setLastHitText(text);
    window.setTimeout(() => {
      setLastHitText((cur) => (cur === text ? null : cur));
    }, 950);
  };

  const applyDamageToEnemy = (amount: number, label: string) => {
    const nextHp = Math.max(0, enemyHpRef.current - amount);
    enemyHpRef.current = nextHp;
    setEnemyHp(nextHp);
    setBossHitFlash(true);
    setScreenShake(1);
    audio.playPunch(amount >= 42);
    showFloatingHit(label);
    window.setTimeout(() => setBossHitFlash(false), 180);

    if (nextHp <= 0 && !finishedRef.current) {
      finishedRef.current = true;
      setPhase('won');
      setMasterOrderBanner(null);
      if (isGatola) {
        audio.stopGatolaMusic();
        audio.playVictory();
        GameAudio.emitSubtitle(
          'GATOLA DA CARTOLA',
          'Impossível... a cortina se abre para você, guarda...',
          'boss',
          3600
        );
      } else {
        audio.playEscape(enemy);
      }
      window.setTimeout(() => onWin(), 1350);
      return;
    }

    startEnemyTurn();
  };

  const commitAttackBar = () => {
    if (phaseRef.current !== 'attack_bar') return;
    const dist = Math.abs(barPosRef.current - 0.5);
    const quality = Math.max(0.25, 1 - dist * 1.9);
    const base = isGatola ? 48 : 38;
    const boosted = damageBoost ? 1.38 : 1.0;
    const dmg = Math.round(base * quality * boosted);
    const isCrit = dist < 0.08;
    setDamageBoost(false);
    applyDamageToEnemy(dmg, isCrit ? `CRÍTICO! -${dmg}` : `-${dmg}`);
  };

  const triggerAction = (action: MenuAction) => {
    if (phaseRef.current !== 'menu' || finishedRef.current) return;
    setSelectedAction(action);
    audio.playUiClick(640);

    if (action === 'fight') {
      setPhase('attack_bar');
      return;
    }

    if (action === 'act') {
      setDamageBoost(true);
      setSlowNext(true);
      setDialogue(profile.actEffect);
      setPhase('dialogue');
      if (isGatola) {
        audio.playGatolaLaugh();
        setBossLaughAnim(true);
        window.setTimeout(() => setBossLaughAnim(false), 650);
      }
      window.setTimeout(() => {
        if (!finishedRef.current) startEnemyTurn();
      }, 1250);
      return;
    }

    if (action === 'item') {
      if (itemsLeft <= 0) {
        setDialogue('Você não tem mais lanches! Use LUTAR ou AGIR.');
        return;
      }
      const heal = isGatola ? 36 : 32;
      const next = Math.min(maxPlayerHp, playerHpRef.current + heal);
      setItemsLeft((n) => n - 1);
      setPlayerHp(next);
      playerHpRef.current = next;
      audio.playPickup();
      showFloatingHit(`+${heal} HP`);
      setDialogue(`Você tomou um gole de água e comeu um Nugget! (+${heal} HP)`);
      setPhase('dialogue');
      window.setTimeout(() => {
        if (!finishedRef.current) startEnemyTurn();
      }, 1000);
      return;
    }

    if (action === 'flee') {
      if (!profile.canFlee) {
        const count = fleeBlockedRef.current + 1;
        fleeBlockedRef.current = count;
        setBossLaughAnim(true);
        setScreenShake(1.4);
        audio.playGatolaCue('gatola_coward');
        audio.playGatolaLaugh();
        setDialogue('O MESTRE MANDOU... NÃO FUGIR! (A saída está selada)');
        window.setTimeout(() => setBossLaughAnim(false), 850);
        if (count >= 2 && onCoward && !finishedRef.current) {
          finishedRef.current = true;
          audio.stopGatolaMusic();
          window.setTimeout(() => onCoward(), 700);
        }
        return;
      }
      if (onEscape && !finishedRef.current) {
        finishedRef.current = true;
        if (enemy !== 'gatola_cartola') audio.playEscape(enemy);
        onEscape();
      } else {
        setDialogue('Você não pode fugir agora!');
      }
    }
  };

  const spawnPatternWave = (elapsed: number, dt: number) => {
    spawnTimerRef.current -= dt;
    if (spawnTimerRef.current > 0) return;

    const slow = slowNextRef.current ? 0.72 : 1.0;
    const t = turnRef.current;
    const id = () => bulletSeqRef.current++;
    const push = (b: Omit<Bullet, 'id' | 'life'>) => {
      bulletsRef.current.push({ ...b, id: id(), life: 0 });
    };

    if (isGatola) {
      // Alterna padrões teatrais do Gatola da Cartola + "O Mestre Mandou"
      const mode = t % 3;
      if (mode === 1) {
        // Cartolas listradas caindo + laços vermelhos cruzando
        spawnTimerRef.current = 0.44 / slow;
        const x = 28 + Math.random() * (ARENA_W - 56);
        push({
          x,
          y: -14,
          vx: (Math.random() - 0.5) * 45,
          vy: (125 + Math.random() * 45) * slow,
          r: 11,
          kind: 'hat',
          maxLife: 4.5,
          angle: (Math.random() - 0.5) * 0.4,
          spin: (Math.random() - 0.5) * 2.5,
          color: '#ef4444',
        });
        if (Math.random() > 0.45) {
          const fromLeft = Math.random() > 0.5;
          push({
            x: fromLeft ? -16 : ARENA_W + 16,
            y: 34 + Math.random() * (ARENA_H - 64),
            vx: (fromLeft ? 1 : -1) * 140 * slow,
            vy: 0,
            r: 9,
            kind: 'bowtie',
            maxLife: 4.5,
            angle: 0,
            spin: fromLeft ? 4 : -4,
            color: '#dc2626',
          });
        }
      } else if (mode === 2) {
        // Holofotes em espiral + raios "O MESTRE MANDOU" (azul = pare, laranja = corra!)
        spawnTimerRef.current = 0.32 / slow;
        const angle = elapsed * 2.6;
        for (let k = 0; k < 2; k++) {
          const a = angle + k * Math.PI;
          push({
            x: ARENA_W / 2 + Math.cos(a) * 14,
            y: -12,
            vx: Math.cos(a) * 95 * slow,
            vy: (118 + Math.abs(Math.sin(a)) * 35) * slow,
            r: 8,
            kind: 'orb',
            maxLife: 4.2,
            angle: 0,
            spin: 0,
            color: k === 0 ? '#f87171' : '#ffffff',
          });
        }
      } else {
        // Fase 3: Ondas vermelhas/brancas rápidas vindas dos lados + cartolas
        spawnTimerRef.current = 0.52 / slow;
        const laneY = 26 + ((Math.floor(elapsed * 4) * 39) % (ARENA_H - 52));
        const fromLeft = Math.floor(elapsed * 2) % 2 === 0;
        push({
          x: fromLeft ? -18 : ARENA_W + 18,
          y: laneY,
          vx: (fromLeft ? 1 : -1) * 168 * slow,
          vy: 0,
          r: 10,
          kind: 'bowtie',
          maxLife: 4.0,
          angle: 0,
          spin: 5,
          color: '#ef4444',
        });
        push({
          x: 24 + Math.random() * (ARENA_W - 48),
          y: -16,
          vx: (heartRef.current.x - ARENA_W / 2) * 0.28,
          vy: 138 * slow,
          r: 11,
          kind: 'hat',
          maxLife: 4.2,
          angle: 0,
          spin: 2.2,
          color: '#ffffff',
        });
      }

      // Dispara "O Mestre Mandou" uma vez no meio do turno
      if (masterModeRef.current === 'none' && elapsed > 1.8 && elapsed < 2.2) {
        const freeze = t % 2 === 1;
        masterModeRef.current = freeze ? 'freeze' : 'move';
        masterTimerRef.current = 1.65;
        setMasterOrderBanner(
          freeze ? 'O MESTRE MANDOU: FIQUE PARADO!' : 'O MESTRE MANDOU: CONTINUE CORRENDO!'
        );
        GameAudio.emitSubtitle(
          'GATOLA DA CARTOLA',
          freeze ? 'O mestre mandou... NÃO SE MEXA!' : 'O mestre mandou... CORRA AGORA!',
          'boss',
          1600
        );
      }
      return;
    }

    // Padrões exclusivos dos 9 memes oficiais
    spawnTimerRef.current = 0.42 / slow;
    switch (enemy) {
      case CharacterId.OIIAIOIIIAI: {
        const a = elapsed * 4.8;
        push({
          x: ARENA_W / 2 + Math.cos(a) * 185,
          y: ARENA_H / 2 + Math.sin(a) * 90,
          vx: -Math.cos(a) * 125 * slow,
          vy: -Math.sin(a) * 78 * slow,
          r: 9,
          kind: 'ring',
          maxLife: 3.4,
          angle: a,
          spin: 9,
          color: '#38bdf8',
        });
        break;
      }
      case CharacterId.LIXEIRA_FREDDY: {
        const x = 25 + Math.random() * (ARENA_W - 50);
        push({
          x,
          y: -14,
          vx: (Math.random() - 0.5) * 40,
          vy: 145 * slow,
          r: 12,
          kind: 'hat',
          maxLife: 3.6,
          angle: 0,
          spin: 3.5,
          color: '#f59e0b',
        });
        break;
      }
      case CharacterId.SKIBIDI_TOILET: {
        const fromLeft = Math.random() > 0.5;
        push({
          x: fromLeft ? -12 : ARENA_W + 12,
          y: 24 + Math.random() * (ARENA_H - 48),
          vx: (fromLeft ? 1 : -1) * 155 * slow,
          vy: (Math.random() - 0.5) * 28,
          r: 8,
          kind: 'drop',
          maxLife: 3.6,
          angle: 0,
          spin: 0,
          color: '#60a5fa',
        });
        break;
      }
      case CharacterId.SMURF_CAT: {
        const x = 20 + Math.random() * (ARENA_W - 40);
        push({
          x,
          y: -10,
          vx: Math.sin(elapsed * 4) * 55,
          vy: 96 * slow,
          r: 7,
          kind: 'orb',
          maxLife: 4.5,
          angle: 0,
          spin: 0,
          color: '#22d3ee',
        });
        break;
      }
      case CharacterId.GEGAGEDIGEDAGEDAGO: {
        push({
          x: 24 + Math.random() * (ARENA_W - 48),
          y: -12,
          vx: (Math.random() - 0.5) * 65,
          vy: 132 * slow,
          r: 10,
          kind: 'orb',
          maxLife: 3.8,
          angle: 0,
          spin: 4,
          color: '#fbbf24',
        });
        break;
      }
      case CharacterId.MEOWL: {
        const side = Math.random() > 0.5 ? -10 : ARENA_W + 10;
        const targetY = heartRef.current.y;
        const dy = targetY - (20 + Math.random() * 60);
        push({
          x: side,
          y: 20 + Math.random() * 60,
          vx: (side < 0 ? 1 : -1) * 145 * slow,
          vy: dy * 0.48 * slow,
          r: 8,
          kind: 'feather',
          maxLife: 3.8,
          angle: 0,
          spin: 3,
          color: '#fb923c',
        });
        break;
      }
      case CharacterId.STRAWBERRY_ELEPHANT: {
        spawnTimerRef.current = 0.55 / slow;
        for (let k = -1; k <= 1; k++) {
          push({
            x: ARENA_W / 2 + k * 90 + (Math.random() - 0.5) * 30,
            y: -14,
            vx: (Math.random() - 0.5) * 30,
            vy: 162 * slow,
            r: 12,
            kind: 'orb',
            maxLife: 3.2,
            angle: 0,
            spin: 0,
            color: '#fb7185',
          });
        }
        break;
      }
      case CharacterId.MATEO_O_ALGO: {
        const x = 18 + Math.random() * (ARENA_W - 36);
        const dx = heartRef.current.x - x;
        const dy = heartRef.current.y;
        const len = Math.hypot(dx, dy) || 1;
        push({
          x,
          y: -10,
          vx: (dx / len) * 148 * slow,
          vy: (dy / len) * 148 * slow,
          r: 9,
          kind: 'badge',
          maxLife: 3.8,
          angle: Math.atan2(dy, dx),
          spin: 0,
          color: '#818cf8',
        });
        break;
      }
      case CharacterId.GRIMACE: {
        const a = elapsed * 2.4;
        for (let k = 0; k < 2; k++) {
          const ang = a + k * Math.PI;
          push({
            x: ARENA_W / 2 + Math.cos(ang) * 195,
            y: ARENA_H / 2 + Math.sin(ang) * 95,
            vx: -Math.cos(ang) * 112 * slow,
            vy: -Math.sin(ang) * 72 * slow,
            r: 10,
            kind: 'orb',
            maxLife: 4.0,
            angle: 0,
            spin: 0,
            color: '#c084fc',
          });
        }
        break;
      }
    }
  };

  const damagePlayer = (dmg: number) => {
    if (invulnRef.current > 0 || finishedRef.current) return;
    invulnRef.current = 0.85;
    const next = Math.max(0, playerHpRef.current - dmg);
    playerHpRef.current = next;
    setPlayerHp(next);
    setHitFlash(true);
    setScreenShake(1.2);
    audio.playPunch(false);
    window.setTimeout(() => setHitFlash(false), 180);

    if (next <= 0) {
      finishedRef.current = true;
      setPhase('lost');
      setMasterOrderBanner(null);
      if (isGatola) {
        audio.stopGatolaMusic();
      }
      onLose(`Derrotado por ${profile.name} na arena 2D.`);
    }
  };

  const startEnemyTurn = () => {
    bulletsRef.current = [];
    enemyTurnTimeRef.current = 0;
    spawnTimerRef.current = 0.15;
    masterModeRef.current = 'none';
    masterTimerRef.current = 0;
    setMasterOrderBanner(null);
    heartRef.current = { x: ARENA_W / 2, y: ARENA_H / 2 + 12 };
    prevHeartRef.current = { ...heartRef.current };
    setPhase('enemy_turn');
  };

  // Canvas 2D do turno de desvio
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let prev = performance.now();

    const drawHeart = (x: number, y: number, color: string, alpha = 1) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.bezierCurveTo(-9, -1, -9, -8, -4, -8);
      ctx.bezierCurveTo(-1.5, -8, 0, -6, 0, -4.5);
      ctx.bezierCurveTo(0, -6, 1.5, -8, 4, -8);
      ctx.bezierCurveTo(9, -8, 9, -1, 0, 6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const drawBullet = (b: Bullet) => {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);

      if (b.kind === 'hat') {
        // Cartola listrada vermelha e branca (Gatola) / tampa metálica
        ctx.fillStyle = b.color;
        ctx.fillRect(-7, -11, 14, 15);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-7, -7, 14, 3);
        ctx.fillRect(-7, -1, 14, 3);
        ctx.fillRect(-11, 3, 22, 4);
      } else if (b.kind === 'bowtie') {
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-10, -6);
        ctx.lineTo(-10, 6);
        ctx.closePath();
        ctx.moveTo(0, 0);
        ctx.lineTo(10, -6);
        ctx.lineTo(10, 6);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#7f1d1d';
        ctx.beginPath();
        ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (b.kind === 'ring') {
        ctx.strokeStyle = b.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, b.r, 0, Math.PI * 2);
        ctx.stroke();
      } else if (b.kind === 'badge') {
        ctx.fillStyle = b.color;
        ctx.fillRect(-8, -5, 16, 10);
        ctx.fillStyle = '#e0e7ff';
        ctx.fillRect(-5, -2, 10, 4);
      } else if (b.kind === 'feather') {
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, b.r * 1.25, b.r * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(0, 0, b.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath();
        ctx.arc(-b.r * 0.25, -b.r * 0.25, b.r * 0.35, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const loop = (now: number) => {
      const dt = Math.min(0.04, (now - prev) / 1000);
      prev = now;

      ctx.fillStyle = '#050508';
      ctx.fillRect(0, 0, ARENA_W, ARENA_H);

      if (phaseRef.current === 'enemy_turn' && !finishedRef.current) {
        enemyTurnTimeRef.current += dt;
        invulnRef.current = Math.max(0, invulnRef.current - dt);

        // Fundo sutil de aviso quando "O Mestre Mandou" está ativo
        if (masterModeRef.current === 'freeze') {
          ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
          ctx.fillRect(0, 0, ARENA_W, ARENA_H);
        } else if (masterModeRef.current === 'move') {
          ctx.fillStyle = 'rgba(251, 146, 60, 0.14)';
          ctx.fillRect(0, 0, ARENA_W, ARENA_H);
        }

        // Movimento do coração
        const keys = keysRef.current;
        let mx = 0;
        let my = 0;
        if (keys.has('ArrowLeft') || keys.has('KeyA')) mx -= 1;
        if (keys.has('ArrowRight') || keys.has('KeyD')) mx += 1;
        if (keys.has('ArrowUp') || keys.has('KeyW')) my -= 1;
        if (keys.has('ArrowDown') || keys.has('KeyS')) my += 1;

        prevHeartRef.current.x = heartRef.current.x;
        prevHeartRef.current.y = heartRef.current.y;

        if (mx !== 0 || my !== 0) {
          pointerTargetRef.current = null;
          const len = Math.hypot(mx, my);
          heartRef.current.x += (mx / len) * HEART_SPEED * dt;
          heartRef.current.y += (my / len) * HEART_SPEED * dt;
        } else if (pointerTargetRef.current) {
          const dx = pointerTargetRef.current.x - heartRef.current.x;
          const dy = pointerTargetRef.current.y - heartRef.current.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 3) {
            const stepDist = Math.min(dist, HEART_SPEED * 1.15 * dt);
            heartRef.current.x += (dx / dist) * stepDist;
            heartRef.current.y += (dy / dist) * stepDist;
          }
        }

        heartRef.current.x = Math.max(HEART_R + 4, Math.min(ARENA_W - HEART_R - 4, heartRef.current.x));
        heartRef.current.y = Math.max(HEART_R + 4, Math.min(ARENA_H - HEART_R - 4, heartRef.current.y));

        const movedDist = Math.hypot(
          heartRef.current.x - prevHeartRef.current.x,
          heartRef.current.y - prevHeartRef.current.y
        );

        // Regra "O Mestre Mandou"
        if (masterModeRef.current !== 'none') {
          masterTimerRef.current -= dt;
          if (masterModeRef.current === 'freeze' && movedDist > 3.2 && masterTimerRef.current < 1.1) {
            damagePlayer(10);
          } else if (masterModeRef.current === 'move' && movedDist < 0.35 && masterTimerRef.current < 1.1) {
            damagePlayer(8);
          }
          if (masterTimerRef.current <= 0) {
            masterModeRef.current = 'none';
            setMasterOrderBanner(null);
          }
        }

        // Projéteis
        spawnPatternWave(enemyTurnTimeRef.current, dt);

        const nextBullets: Bullet[] = [];
        for (const b of bulletsRef.current) {
          b.life += dt;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.angle += b.spin * dt;
          if (b.life > b.maxLife) continue;
          if (b.x < -40 || b.x > ARENA_W + 40 || b.y < -40 || b.y > ARENA_H + 40) continue;
          const dist = Math.hypot(b.x - heartRef.current.x, b.y - heartRef.current.y);
          if (dist < b.r + HEART_R - 2) {
            damagePlayer(profile.damagePerHit);
            continue;
          }
          drawBullet(b);
          nextBullets.push(b);
        }
        bulletsRef.current = nextBullets;

        // Coração (pisca quando invulnerável após dano)
        const blink = invulnRef.current > 0 && Math.floor(invulnRef.current * 18) % 2 === 0;
        const heartColor =
          masterModeRef.current === 'freeze'
            ? '#38bdf8'
            : masterModeRef.current === 'move'
              ? '#fb923c'
              : '#ef4444';
        drawHeart(heartRef.current.x, heartRef.current.y, heartColor, blink ? 0.35 : 1);

        if (enemyTurnTimeRef.current >= profile.attackDuration) {
          setSlowNext(false);
          setMasterOrderBanner(null);
          masterModeRef.current = 'none';
          setTurn((t) => t + 1);
          setDialogue(
            isGatola
              ? 'Sua vez, guarda! O público quer sangue ou coragem!'
              : `${profile.name} aguarda o seu próximo movimento.`
          );
          setPhase('menu');
        }
      } else {
        // Caixa de diálogo limpa quando não está em turno de desvio
        ctx.fillStyle = '#09090d';
        ctx.fillRect(0, 0, ARENA_W, ARENA_H);
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enemy, isGatola]);

  const handleArenaPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phaseRef.current !== 'enemy_turn') return;
    if (e.buttons === 0 && e.pointerType === 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * ARENA_W;
    const y = ((e.clientY - rect.top) / rect.height) * ARENA_H;
    pointerTargetRef.current = { x, y };
  };

  const bossScale = isGatola
    ? 1 + beatPulse * 0.09 + (bossLaughAnim ? 0.08 : 0)
    : 1 + beatPulse * 0.04;
  const bossRotate = bossAngle;
  const shakeX = screenShake > 0.02 ? (Math.random() - 0.5) * 14 * screenShake : 0;
  const shakeY = screenShake > 0.02 ? (Math.random() - 0.5) * 10 * screenShake : 0;
  const enemyHpPct = Math.max(0, Math.min(100, (enemyHp / profile.maxHp) * 100));
  const playerHpPct = Math.max(0, Math.min(100, (playerHp / maxPlayerHp) * 100));

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-between bg-[#050508] text-white select-none overflow-y-auto overflow-x-hidden px-3 sm:px-4 py-2 sm:py-4 safe-area-pad transition-colors duration-100 ${
        hitFlash ? 'bg-rose-950' : ''
      }`}
      style={{ transform: `translate(${shakeX}px, ${shakeY}px)` }}
    >
      {/* Holofote teatral atrás do chefe */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background: isGatola
            ? `radial-gradient(circle at 50% 24%, rgba(220,38,38,${0.18 + beatPulse * 0.16}) 0%, rgba(5,5,8,0.96) 58%)`
            : `radial-gradient(circle at 50% 24%, ${profile.accent}24 0%, rgba(5,5,8,0.96) 58%)`,
        }}
      />

      {/* Cabeçalho e barra de vida do inimigo */}
      <div className="relative z-10 w-full max-w-[620px] flex flex-col items-center">
        <div className="w-full flex items-baseline justify-between gap-2 sm:gap-3 mb-1">
          <div className="min-w-0">
            <p className="text-[10px] font-mono-num tracking-[0.22em] uppercase text-zinc-400 truncate">
              {profile.subtitle}
            </p>
            <h2
              className="font-display text-xl sm:text-3xl tracking-wider leading-none truncate"
              style={{ color: isGatola ? '#fca5a5' : profile.accent }}
            >
              {profile.name}
            </h2>
          </div>
          <div className="w-28 sm:w-52 shrink-0">
            <div className="flex justify-between text-[10px] font-mono-num text-zinc-300 mb-0.5">
              <span>HP</span>
              <span>
                {enemyHp}/{profile.maxHp}
              </span>
            </div>
            <div className="w-full h-3 bg-zinc-900 border border-white/40 overflow-hidden">
              <div
                className="h-full transition-[width] duration-150"
                style={{
                  width: `${enemyHpPct}%`,
                  backgroundColor: isGatola ? '#ef4444' : profile.accent,
                }}
              />
            </div>
          </div>
        </div>

        {/* Visual principal do chefe */}
        <div className="relative flex items-center justify-center my-1 sm:my-2 h-28 sm:h-40 md:h-48 w-full">
          {isGatola ? (
            <div
              className={`relative rounded-xl overflow-hidden border-2 transition-transform duration-75 h-28 w-24 sm:h-[168px] sm:w-[152px] ${
                bossHitFlash ? 'brightness-200 border-white' : 'border-red-500/70'
              }`}
              style={{
                transform: `scale(${bossScale}) rotate(${bossRotate}deg)`,
                boxShadow: `0 0 ${24 + beatPulse * 30}px rgba(239,68,68,${0.32 + beatPulse * 0.35})`,
              }}
            >
              <img
                src={GATOLA_IMAGE_URL}
                alt="Gatola da Cartola"
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-red-500/15 pointer-events-none" />
            </div>
          ) : (
            <div
              className={`w-32 h-32 sm:w-36 sm:h-36 rounded-xl border-2 flex flex-col items-center justify-center transition-transform duration-75 ${
                bossHitFlash ? 'brightness-200 border-white' : ''
              }`}
              style={{
                borderColor: profile.accent,
                backgroundColor: '#111218',
                transform: `scale(${bossScale}) rotate(${bossRotate}deg)`,
                boxShadow: `0 0 32px ${profile.accent}44`,
              }}
            >
              <span className="text-6xl leading-none">{profile.symbol}</span>
              <span className="font-mono-num text-[10px] uppercase tracking-widest mt-2 text-zinc-300">
                Turno {turn}
              </span>
            </div>
          )}

          {lastHitText && (
            <div className="absolute top-2 right-6 sm:right-16 font-display text-2xl sm:text-3xl tracking-wide text-amber-300 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
              {lastHitText}
            </div>
          )}

          {masterOrderBanner && (
            <div className="absolute -bottom-1 px-4 py-1 bg-zinc-950 border-2 border-amber-300 font-display text-sm sm:text-base tracking-wider text-amber-200">
              {masterOrderBanner}
            </div>
          )}
        </div>
      </div>

      {/* Caixa central de batalha (Estilo Undertale) */}
      <div className="relative z-10 w-full max-w-[460px] flex flex-col items-center">
        <div
          className="relative border-[4px] bg-[#050508] overflow-hidden"
          style={{
            borderColor:
              masterOrderBanner?.includes('PARADO')
                ? '#38bdf8'
                : masterOrderBanner?.includes('CORRENDO')
                  ? '#fb923c'
                  : profile.boxBorder,
            width: '100%',
            maxWidth: `${ARENA_W}px`,
            aspectRatio: `${ARENA_W} / ${ARENA_H}`,
          }}
        >
          <canvas
            ref={canvasRef}
            width={ARENA_W}
            height={ARENA_H}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture?.(e.pointerId);
              handleArenaPointer(e);
            }}
            onPointerMove={handleArenaPointer}
            onPointerUp={(e) => {
              e.currentTarget.releasePointerCapture?.(e.pointerId);
              pointerTargetRef.current = null;
            }}
            onPointerCancel={() => {
              pointerTargetRef.current = null;
            }}
            className="w-full h-full block touch-none"
          />

          {/* Diálogo dentro da caixa */}
          {(phase === 'menu' || phase === 'dialogue' || phase === 'won' || phase === 'lost') && (
            <div className="absolute inset-0 flex flex-col justify-center p-5 pointer-events-none">
              <p className="font-mono-num text-sm sm:text-base text-white leading-relaxed">
                * {phase === 'won' ? 'VITÓRIA! Você superou o desafio!' : dialogue}
              </p>
              {phase === 'menu' && (
                <p className="font-mono-num text-[11px] text-zinc-400 mt-3">
                  Escolha uma ação abaixo. No desvio, use WASD, Setas ou arraste no quadro.
                </p>
              )}
            </div>
          )}

          {/* Barra de precisão do ataque */}
          {phase === 'attack_bar' && (
            <div
              onClick={commitAttackBar}
              className="absolute inset-0 flex flex-col items-center justify-center p-5 cursor-pointer bg-[#050508]/95"
            >
              <p className="font-mono-num text-xs text-amber-300 tracking-wider uppercase mb-4">
                Acerte o centro! [Espaço / Clique]
              </p>
              <div className="relative w-full h-14 border-2 border-white/70 bg-zinc-950 overflow-hidden">
                <div className="absolute inset-y-0 left-[42%] right-[42%] bg-emerald-500/35 border-x border-emerald-300" />
                <div className="absolute inset-y-0 left-[25%] right-[25%] bg-amber-400/15" />
                <div
                  className="absolute inset-y-0 w-2.5 bg-white shadow-[0_0_12px_#fff]"
                  style={{ left: `calc(${barPos * 100}% - 5px)` }}
                />
              </div>
              {damageBoost && (
                <p className="text-[11px] font-mono-num text-emerald-300 mt-3">
                  Bônus de coragem ativo (+38% de dano)
                </p>
              )}
            </div>
          )}
        </div>

        {/* Status do jogador */}
        <div className="w-full max-w-[420px] flex items-center justify-between gap-3 mt-3 px-1">
          <div className="flex items-center gap-2 font-mono-num text-xs">
            <Heart className="w-4 h-4 text-red-500 fill-red-500" />
            <span className="font-semibold text-white">GUARDA</span>
            <span className="text-zinc-400">LV {isGatola ? 6 : 1}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono-num text-[11px] text-amber-300">HP</span>
            <div className="w-28 sm:w-36 h-4 bg-red-950 border border-white/30">
              <div
                className="h-full bg-amber-400 transition-[width] duration-150"
                style={{ width: `${playerHpPct}%` }}
              />
            </div>
            <span className="font-mono-num text-xs text-white w-14 text-right">
              {playerHp}/{maxPlayerHp}
            </span>
          </div>
        </div>

        {/* Botões clássicos de ação */}
        <div className="w-full max-w-[460px] grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 mt-3">
          {(
            [
              { id: 'fight', label: 'LUTAR', icon: Crosshair },
              { id: 'act', label: profile.actLabel, icon: Sparkles },
              { id: 'item', label: `ITEM (${itemsLeft})`, icon: Package },
              { id: 'flee', label: 'FUGIR', icon: Footprints },
            ] as { id: MenuAction; label: string; icon: React.ComponentType<{ className?: string }> }[]
          ).map((btn) => {
            const Icon = btn.icon;
            const active = selectedAction === btn.id && phase === 'menu';
            const disabled = phase !== 'menu' || (btn.id === 'item' && itemsLeft <= 0);
            return (
              <button
                key={btn.id}
                type="button"
                disabled={disabled}
                onMouseEnter={() => setSelectedAction(btn.id)}
                onClick={() => triggerAction(btn.id)}
                className={`flex items-center justify-center gap-1.5 py-2.5 px-2 border-2 font-display text-xs sm:text-sm tracking-wider transition-colors cursor-pointer whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed ${
                  active
                    ? 'border-amber-300 bg-amber-400/15 text-amber-200'
                    : btn.id === 'flee' && !profile.canFlee
                      ? 'border-rose-700/80 bg-rose-950/30 text-rose-300 hover:border-rose-400'
                      : 'border-orange-500/80 bg-[#0b0a10] text-orange-300 hover:border-amber-300 hover:text-amber-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{btn.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
