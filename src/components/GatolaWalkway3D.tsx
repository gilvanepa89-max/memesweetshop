/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Flag, Footprints, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
import { GameAudio } from '../game/audio';
import { createSecretModel } from '../game/secretModels';
import { createGameTextures } from '../game/textures';
import { useIsTouchDevice } from './MobileControls';

interface GatolaWalkway3DProps {
  audio: GameAudio;
  onReachPortal: () => void;
  onCaught: () => void;
  onCoward: () => void;
}

const TRACK_LEN = 58;
const LANE_HALF = 2.6;

export const GatolaWalkway3D: React.FC<GatolaWalkway3DProps> = ({
  audio,
  onReachPortal,
  onCaught,
  onCoward,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const touchSteerRef = useRef({ left: false, right: false, jump: false });
  const isTouch = useIsTouchDevice();
  const [progressPct, setProgressPct] = useState(0);
  const [dangerPct, setDangerPct] = useState(18);
  const [showControlsHint, setShowControlsHint] = useState(true);
  const finishedRef = useRef(false);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    audio.unlock();
    audio.playGatolaMusic();
    audio.playGatolaCue('gatola_intro');

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(el.clientWidth || window.innerWidth, el.clientHeight || window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    el.innerHTML = '';
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x09040a);
    scene.fog = new THREE.FogExp2(0x12040c, 0.048);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(
      68,
      (el.clientWidth || window.innerWidth) / Math.max(1, el.clientHeight || window.innerHeight),
      0.1,
      120
    );

    const textures = createGameTextures(renderer.capabilities.getMaxAnisotropy());

    // Iluminação teatral (vermelho + holofotes brancos)
    const amb = new THREE.HemisphereLight(0xfde6e8, 0x1a0814, 0.85);
    scene.add(amb);
    const spotAhead = new THREE.SpotLight(0xff4455, 6.5, 48, Math.PI / 4, 0.45);
    spotAhead.position.set(0, 9.5, -18);
    scene.add(spotAhead);
    const rimLight = new THREE.DirectionalLight(0xffffff, 1.15);
    rimLight.position.set(-6, 8, 6);
    scene.add(rimLight);

    // Passarela de madeira sobre o abismo
    const plankMatA = new THREE.MeshStandardMaterial({ color: 0x3b2626, roughness: 0.78, metalness: 0.08 });
    const plankMatB = new THREE.MeshStandardMaterial({ color: 0x4d1d24, roughness: 0.72, metalness: 0.1 });
    const railMat = new THREE.MeshStandardMaterial({ color: 0xd4d4d8, roughness: 0.35, metalness: 0.75 });
    const redHazardMat = new THREE.MeshStandardMaterial({
      color: 0xe11d48,
      emissive: 0x7f1d1d,
      emissiveIntensity: 0.75,
      roughness: 0.4,
    });

    const plankCount = 29;
    const stepZ = TRACK_LEN / plankCount;
    for (let i = 0; i < plankCount; i++) {
      const z = -i * stepZ;
      const plank = new THREE.Mesh(
        new THREE.BoxGeometry(LANE_HALF * 2.15, 0.28, stepZ * 0.88),
        i % 2 === 0 ? plankMatA : plankMatB
      );
      plank.position.set(0, -0.14, z);
      scene.add(plank);

      if (i % 2 === 0) {
        for (const side of [-1, 1]) {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.25, 8), railMat);
          post.position.set(side * (LANE_HALF + 0.12), 0.55, z);
          scene.add(post);
        }
      }
    }

    // Corrimão longo nas laterais
    for (const side of [-1, 1]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, TRACK_LEN + 6), railMat);
      rail.position.set(side * (LANE_HALF + 0.12), 1.15, -TRACK_LEN / 2 + 2);
      scene.add(rail);
    }

    // Obstáculos de cartolas / barreiras vermelhas para desviar
    const obstacles: { mesh: THREE.Mesh; x: number; z: number; r: number }[] = [];
    for (let i = 2; i < plankCount - 3; i += 2) {
      const laneX = ((i * 3) % 3 - 1) * 1.45;
      const z = -i * stepZ;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.9, 0.65), redHazardMat);
      bar.position.set(laneX, 0.45, z);
      scene.add(bar);
      obstacles.push({ mesh: bar, x: laneX, z, r: 0.72 });
    }

    // Portal da cortina vermelha no final da passarela
    const portalGroup = new THREE.Group();
    portalGroup.position.set(0, 0, -TRACK_LEN - 0.8);
    const archMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 1.4,
      roughness: 0.35,
    });
    const portalGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 5.2),
      new THREE.MeshBasicMaterial({ color: 0xffd7d7, side: THREE.DoubleSide })
    );
    portalGlow.position.y = 2.6;
    portalGroup.add(portalGlow);
    for (const side of [-1, 1]) {
      const curtain = new THREE.Mesh(new THREE.BoxGeometry(0.95, 5.6, 0.5), archMat);
      curtain.position.set(side * 2.15, 2.8, 0.12);
      portalGroup.add(curtain);
    }
    const header = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.95, 0.65), archMat);
    header.position.set(0, 5.5, 0.15);
    portalGroup.add(header);
    scene.add(portalGroup);

    // Gatola da Cartola 3D fiel à foto oficial
    const gatola = createSecretModel('gatola_cartola', textures);
    gatola.group.scale.setScalar(1.38);
    gatola.group.position.set(0, 0, -10);
    scene.add(gatola.group);

    // Estado da corrida
    let playerX = 0;
    let playerZ = 0;
    let playerY = 0;
    let velY = 0;
    let gatolaZ = 5.4;
    let stagger = 0;
    let elapsed = 0;
    let uiAccum = 0;
    const keys = new Set<string>();

    const onDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      keys.add(e.code);
      if (e.code === 'Space' && playerY <= 0.02) {
        velY = 6.2;
      }
    };
    const onUp = (e: KeyboardEvent) => keys.delete(e.code);
    const onResize = () => {
      if (!el) return;
      const w = el.clientWidth || window.innerWidth;
      const h = Math.max(1, el.clientHeight || window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const onBlur = () => {
      keys.clear();
      touchSteerRef.current.left = false;
      touchSteerRef.current.right = false;
      touchSteerRef.current.jump = false;
    };

    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    window.addEventListener('blur', onBlur);
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);

    const hintTimer = window.setTimeout(() => setShowControlsHint(false), 5500);

    let raf = 0;
    let prev = performance.now();

    const animate = (now: number) => {
      raf = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      elapsed += dt;

      const beat = audio.getGatolaBeatPulse(elapsed);
      gatola.updateAnim(elapsed, 0.8 + beat * 0.4);

      if (!finishedRef.current) {
        // Movimento lateral + corrida automática suave acelerável com W/↑
        const left = keys.has('KeyA') || keys.has('ArrowLeft') || touchSteerRef.current.left;
        const right = keys.has('KeyD') || keys.has('ArrowRight') || touchSteerRef.current.right;
        const up = keys.has('KeyW') || keys.has('ArrowUp');
        const down = keys.has('KeyS') || keys.has('ArrowDown');

        if (touchSteerRef.current.jump) {
          if (playerY <= 0.02) {
            velY = 6.2;
          }
          touchSteerRef.current.jump = false;
        }

        const moveX = (right ? 1 : 0) - (left ? 1 : 0);
        playerX = Math.max(-LANE_HALF + 0.55, Math.min(LANE_HALF - 0.55, playerX + moveX * 6.2 * dt));

        const baseSpeed = up ? 9.4 : down ? 4.4 : 6.9;
        const effSpeed = stagger > 0 ? baseSpeed * 0.42 : baseSpeed;
        stagger = Math.max(0, stagger - dt);
        playerZ -= effSpeed * dt;

        // Salto
        if (playerY > 0 || velY > 0) {
          playerY += velY * dt;
          velY -= 16.5 * dt;
          if (playerY <= 0) {
            playerY = 0;
            velY = 0;
          }
        }

        // Checa colisão com barreiras vermelhas
        for (const obs of obstacles) {
          obs.mesh.position.y = 0.45 + beat * 0.14;
          if (
            playerY < 0.72 &&
            Math.abs(playerZ - obs.z) < 0.55 &&
            Math.abs(playerX - obs.x) < obs.r + 0.35
          ) {
            if (stagger <= 0) {
              stagger = 0.65;
              audio.playPunch(false);
            }
          }
        }

        // Gatola avança atrás (ou à frente na intro) no ritmo da música
        const gatolaSpeed = 6.25 + (1 - Math.max(0, Math.abs(playerZ) / TRACK_LEN)) * 0.4;
        gatolaZ -= gatolaSpeed * dt;
        const distBehind = gatolaZ - playerZ;

        // Posiciona o Gatola à frente do portal nos primeiros 25% só para susto visual, depois persegue atrás/lado
        if (elapsed < 2.2) {
          gatola.group.position.set(Math.sin(elapsed * 4) * 0.6, beat * 0.25, playerZ - 9.5);
          gatola.group.rotation.y = 0;
        } else {
          gatola.group.position.set(
            playerX * 0.65 + Math.sin(elapsed * 6.5) * 0.3,
            beat * 0.18,
            Math.min(playerZ + Math.max(1.2, distBehind), playerZ + 9.2)
          );
          gatola.group.rotation.y = 0;
        }

        // Câmera em 1ª pessoa com leve balanço de corrida
        const bob = Math.sin(elapsed * 11) * (playerY > 0.05 ? 0.02 : 0.08);
        camera.position.set(
          playerX * 0.86 + (stagger > 0 ? Math.sin(elapsed * 40) * 0.14 : 0),
          1.72 + playerY + bob,
          playerZ + 1.8
        );
        camera.lookAt(playerX * 0.5, 1.45 + beat * 0.06, playerZ - 12);

        spotAhead.position.set(0, 9.5, playerZ - 10);

        const prog = Math.min(100, Math.round((Math.abs(playerZ) / TRACK_LEN) * 100));
        const danger = Math.min(100, Math.max(0, Math.round((1 - (distBehind - 1.0) / 8.5) * 100)));

        uiAccum += dt;
        if (uiAccum > 0.08) {
          uiAccum = 0;
          setProgressPct(prog);
          setDangerPct(danger);
        }

        // Chegou à cortina vermelha! -> Arena 2D Undertale!
        if (Math.abs(playerZ) >= TRACK_LEN) {
          finishedRef.current = true;
          onReachPortal();
        } else if (elapsed > 3.2 && distBehind < 1.15) {
          finishedRef.current = true;
          audio.stopGatolaMusic();
          onCaught();
        }
      }

      renderer.render(scene, camera);
    };

    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(hintTimer);
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
      envTarget.dispose();
      textures.dispose();
      renderer.dispose();
      el.innerHTML = '';
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audio]);

  return (
    <div className="fixed inset-0 z-50 bg-[#09040a] select-none overflow-hidden">
      <div ref={mountRef} className="w-full h-full" />

      {/* Barra superior minimalista (sem backdrop-filter sobre WebGL) */}
      <div className="fixed top-4 left-1/2 -translate-x-1/2 w-[92%] max-w-lg flex flex-col gap-1.5 pointer-events-none">
        <div className="flex items-center justify-between text-xs font-mono-num text-rose-200 bg-zinc-950/90 border border-rose-500/45 px-3 py-1.5 rounded-lg">
          <span className="flex items-center gap-1.5">
            <Flag className="w-3.5 h-3.5 text-rose-400" />
            CORRA ATÉ A CORTINA ({progressPct}%)
          </span>
          <span className={dangerPct > 65 ? 'text-red-400 font-bold' : 'text-amber-300'}>
            Ameaça {dangerPct}%
          </span>
        </div>
        <div className="w-full h-2 bg-zinc-950 border border-white/20 rounded-full overflow-hidden">
          <div
            className="h-full bg-rose-500 transition-[width] duration-100"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {showControlsHint && !isTouch && (
        <div className="fixed bottom-16 left-1/2 -translate-x-1/2 px-4 py-2 rounded-lg bg-zinc-950/92 border border-white/20 text-xs font-mono-num text-zinc-100 pointer-events-none">
          A / D ou Setas: Desviar · W: Acelerar · Espaço: Pular
        </div>
      )}

      {/* Controles touch para celular e tablet */}
      {isTouch && (
        <div className="fixed bottom-20 inset-x-4 flex items-center justify-between pointer-events-none z-20 safe-area-pad">
          <div className="flex items-center gap-3 pointer-events-auto">
            <button
              type="button"
              onPointerDown={() => { touchSteerRef.current.left = true; }}
              onPointerUp={() => { touchSteerRef.current.left = false; }}
              onPointerCancel={() => { touchSteerRef.current.left = false; }}
              onPointerLeave={() => { touchSteerRef.current.left = false; }}
              className="w-16 h-16 rounded-full bg-zinc-950/80 border-2 border-white/35 text-white flex items-center justify-center active:scale-95"
              aria-label="Esquerda"
            >
              <ArrowLeft className="w-7 h-7" />
            </button>
            <button
              type="button"
              onPointerDown={() => { touchSteerRef.current.right = true; }}
              onPointerUp={() => { touchSteerRef.current.right = false; }}
              onPointerCancel={() => { touchSteerRef.current.right = false; }}
              onPointerLeave={() => { touchSteerRef.current.right = false; }}
              className="w-16 h-16 rounded-full bg-zinc-950/80 border-2 border-white/35 text-white flex items-center justify-center active:scale-95"
              aria-label="Direita"
            >
              <ArrowRight className="w-7 h-7" />
            </button>
          </div>
          <button
            type="button"
            onPointerDown={() => { touchSteerRef.current.jump = true; }}
            className="w-20 h-20 rounded-full bg-rose-600/50 border-2 border-rose-300 text-white font-display text-sm tracking-wider flex flex-col items-center justify-center pointer-events-auto active:scale-95"
            aria-label="Pular"
          >
            <ArrowUp className="w-6 h-6" />
            PULAR
          </button>
        </div>
      )}

      {/* Botão de fuga que aciona a fala do Gatola "O mestre mandou não fugir!" */}
      <button
        type="button"
        onClick={() => {
          if (finishedRef.current) return;
          finishedRef.current = true;
          audio.stopGatolaMusic();
          onCoward();
        }}
        className="fixed bottom-4 right-4 z-30 flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-zinc-950/92 border border-rose-500/50 text-xs text-rose-200 hover:bg-rose-950 cursor-pointer"
      >
        <Footprints className="w-3.5 h-3.5" />
        Tentar Fugir
      </button>
    </div>
  );
};
