/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { HelpCircle, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import {
  applyOfficialPose,
  applySecretPose,
  applySilhouetteMask,
  OFFICIAL_CHARACTER_POSES,
  SECRET_CHARACTER_INFO,
  SECRET_CHARACTER_ORDER,
  SECRET_CHARACTER_POSES,
} from '../game/characterPoses';
import {
  DEFAULT_FREDDY_AUDIO_URL,
  DEFAULT_GATOLA_MUSIC_URL,
  DEFAULT_OIIA_AUDIO_URL,
  DEFAULT_SKIBIDI_AUDIO_URL,
} from '../game/audio';
import { CHARACTER_CONFIGS, CHARACTER_ORDER } from '../game/config';
import { CharacterModelHandle, createCharacterModel } from '../game/models';
import { buildCharacterSpeech, narrator } from '../game/narrator';
import { createSecretModel, SecretModelHandle } from '../game/secretModels';
import { CHARACTER_REFERENCE_IMAGES, createGameTextures } from '../game/textures';
import { AchievementsSaveData, CharacterId, SecretCharacterId } from '../game/types';

type GallerySelection =
  | { kind: 'official'; id: CharacterId }
  | { kind: 'secret'; id: SecretCharacterId };

interface CharacterGallery3DProps {
  achievementsData: AchievementsSaveData;
}

function detectSoftwareGl(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const gpu = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function disposeObjectTree(root: THREE.Object3D): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) geometries.add(mesh.geometry);
    if (mesh.material) {
      if (Array.isArray(mesh.material)) mesh.material.forEach((m) => materials.add(m));
      else materials.add(mesh.material);
    }
  });
  geometries.forEach((g) => g.dispose());
  materials.forEach((m) => m.dispose());
}

/**
 * Galeria 3D leve com UM ÚNICO contexto WebGL compartilhado (i3-1215U / Intel UHD).
 * - Os 9 personagens oficiais possuem animações/poses interativas.
 * - Os 7 personagens secretos aparecem abaixo como SILHUETAS PRETAS "???" até serem encontrados;
 *   ao encontrá-los, são revelados em 3D colorido com seus passinhos e animações!
 */
export const CharacterGallery3D: React.FC<CharacterGallery3DProps> = ({ achievementsData }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [selection, setSelection] = useState<GallerySelection>({
    kind: 'official',
    id: CharacterId.MATEO_O_ALGO,
  });
  const [pose, setPose] = useState<string>('idle_stare');

  const foundSecrets = useMemo(() => {
    const list = achievementsData.sets?.secrets_found ?? [];
    return new Set<string>(list);
  }, [achievementsData.sets?.secrets_found]);

  const foundSecretsRef = useRef(foundSecrets);
  foundSecretsRef.current = foundSecrets;

  const selectionRef = useRef<GallerySelection>(selection);
  const poseRef = useRef<string>(pose);
  const yawRef = useRef(0.28);
  const dragRef = useRef({ active: false, lastX: 0 });
  const autoSpinRef = useRef(true);
  const swapModelRef = useRef<((sel: GallerySelection) => void) | null>(null);
  const previewAudioRef = useRef<{ url: string; el: HTMLAudioElement } | null>(null);

  const stopPreviewAudio = () => {
    if (previewAudioRef.current) {
      previewAudioRef.current.el.pause();
      previewAudioRef.current.el.currentTime = 0;
      previewAudioRef.current.el.playbackRate = 1;
    }
  };

  const playPreviewAudio = (url: string, opts?: { loop?: boolean; playbackRate?: number }) => {
    try {
      if (!previewAudioRef.current || previewAudioRef.current.url !== url) {
        stopPreviewAudio();
        const el = new Audio(url);
        el.preload = 'auto';
        el.volume = 0.72;
        previewAudioRef.current = { url, el };
      }
      const { el } = previewAudioRef.current;
      el.pause();
      el.currentTime = 0;
      el.loop = Boolean(opts?.loop);
      el.playbackRate = opts?.playbackRate ?? 1;
      const p = el.play();
      if (p && typeof p.catch === 'function') {
        void p.catch(() => {});
      }
    } catch {
      // Ignora erro de reprodução na prévia
    }
  };

  useEffect(() => {
    return () => stopPreviewAudio();
  }, []);

  const selectOfficial = (id: CharacterId) => {
    stopPreviewAudio();
    narrator.stop();
    const defaultPose = OFFICIAL_CHARACTER_POSES[id][0]?.id ?? 'idle';
    setSelection({ kind: 'official', id });
    setPose(defaultPose);
  };

  const selectSecret = (id: SecretCharacterId) => {
    stopPreviewAudio();
    narrator.stop();
    setSelection({ kind: 'secret', id });
    setPose('idle');
  };

  useEffect(() => {
    selectionRef.current = selection;
    yawRef.current = selection.kind === 'official' && selection.id === CharacterId.MATEO_O_ALGO ? 0.24 : 0.35;
    autoSpinRef.current = true;
    swapModelRef.current?.(selection);
  }, [selection, foundSecrets]);

  useEffect(() => {
    poseRef.current = pose;
  }, [pose]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftware = detectSoftwareGl();
    const width = container.clientWidth || 440;
    const height = container.clientHeight || 300;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftware,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftware ? 1 : Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftware;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0e15);
    scene.fog = new THREE.Fog(0x0b0e15, 7, 16);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    const hemi = new THREE.HemisphereLight(0xbcd0ff, 0x3b2a24, 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.2);
    keyLight.position.set(3.2, 4.8, 3.6);
    if (!isSoftware) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(512, 512);
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 14;
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7cc4ff, 1.0);
    rimLight.position.set(-2.8, 2.8, -3.2);
    scene.add(rimLight);

    const silhouetteBackLight = new THREE.PointLight(0x3f475a, 0, 7);
    silhouetteBackLight.position.set(0, 1.2, -1.8);
    scene.add(silhouetteBackLight);

    const camera = new THREE.PerspectiveCamera(38, width / Math.max(1, height), 0.1, 40);
    const textures = createGameTextures(renderer.capabilities.getMaxAnisotropy());

    // Pedestal circular escuro
    const pedestalGeo = new THREE.CylinderGeometry(1.15, 1.28, 0.14, 32);
    const pedestalMat = new THREE.MeshStandardMaterial({
      color: 0x161a24,
      roughness: 0.55,
      metalness: 0.35,
    });
    const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
    pedestal.position.y = -0.07;
    pedestal.receiveShadow = true;
    scene.add(pedestal);

    const ringGeo = new THREE.TorusGeometry(1.16, 0.014, 8, 48);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      emissive: 0x334155,
      emissiveIntensity: 0.5,
      roughness: 0.3,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.004;
    scene.add(ring);

    const floorGeo = new THREE.CircleGeometry(9, 28);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x090b11, roughness: 0.92 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.14;
    floor.receiveShadow = true;
    scene.add(floor);

    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    let activeOfficial: CharacterModelHandle | null = null;
    let activeSecret: SecretModelHandle | null = null;
    let activeSecretLocked = false;
    let camTargetY = 0.9;
    let camDist = 3.5;

    const frameObject = (root: THREE.Object3D) => {
      const box = new THREE.Box3().setFromObject(root);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);
      const maxDim = Math.max(size.y, size.x * 1.1, size.z * 0.9, 0.8);
      camTargetY = Math.max(0.35, center.y);
      camDist = Math.max(1.9, Math.min(5.2, maxDim * 2.15));
    };

    const mountSelection = (sel: GallerySelection) => {
      if (activeOfficial) {
        stageGroup.remove(activeOfficial.group);
        disposeObjectTree(activeOfficial.group);
        activeOfficial = null;
      }
      if (activeSecret) {
        stageGroup.remove(activeSecret.group);
        activeSecret.dispose();
        activeSecret = null;
      }

      if (sel.kind === 'official') {
        activeSecretLocked = false;
        scene.background = new THREE.Color(0x0b0e15);
        scene.fog = new THREE.Fog(0x0b0e15, 7, 16);
        keyLight.intensity = 2.2;
        rimLight.intensity = 1.0;
        hemi.intensity = 0.85;
        silhouetteBackLight.intensity = 0;

        const handle = createCharacterModel(sel.id, textures);
        handle.group.visible = true;
        applyOfficialPose(sel.id, handle, poseRef.current, 0);
        stageGroup.add(handle.group);
        activeOfficial = handle;
        frameObject(handle.group);
      } else {
        const isUnlocked = foundSecretsRef.current.has(sel.id);
        activeSecretLocked = !isUnlocked;

        const handle = createSecretModel(sel.id, textures);
        handle.group.visible = true;

        if (!isUnlocked) {
          // Fundo escuro com halo cinza sutil para destacar SOMENTE a silhueta preta!
          scene.background = new THREE.Color(0x13141a);
          scene.fog = new THREE.Fog(0x13141a, 8, 18);
          keyLight.intensity = 0.35;
          rimLight.intensity = 0.25;
          hemi.intensity = 0.22;
          silhouetteBackLight.intensity = 4.2;
          applySilhouetteMask(handle.group);
        } else {
          scene.background = new THREE.Color(0x0b0e15);
          scene.fog = new THREE.Fog(0x0b0e15, 7, 16);
          keyLight.intensity = 2.2;
          rimLight.intensity = 1.0;
          hemi.intensity = 0.85;
          silhouetteBackLight.intensity = 0;
        }

        applySecretPose(sel.id, handle, poseRef.current, 0, activeSecretLocked);
        stageGroup.add(handle.group);
        activeSecret = handle;
        frameObject(handle.group);
      }
      stageGroup.rotation.y = yawRef.current;
    };

    swapModelRef.current = mountSelection;
    mountSelection(selectionRef.current);

    const onResize = () => {
      const w = container.clientWidth || 440;
      const h = Math.max(1, container.clientHeight || 300);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObs = new ResizeObserver(onResize);
    resizeObs.observe(container);

    const onPointerDown = (e: PointerEvent) => {
      dragRef.current.active = true;
      dragRef.current.lastX = e.clientX;
      autoSpinRef.current = false;
      renderer.domElement.setPointerCapture?.(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragRef.current.active) return;
      const dx = e.clientX - dragRef.current.lastX;
      dragRef.current.lastX = e.clientX;
      yawRef.current += dx * 0.011;
    };
    const onPointerUp = (e: PointerEvent) => {
      dragRef.current.active = false;
      renderer.domElement.releasePointerCapture?.(e.pointerId);
    };

    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    let disposed = false;
    let rafId = 0;
    let last = performance.now();
    let elapsed = 0;

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      elapsed += dt;

      if (autoSpinRef.current && !dragRef.current.active) {
        yawRef.current += dt * (activeSecretLocked ? 0.28 : 0.42);
      }
      stageGroup.rotation.y = THREE.MathUtils.lerp(stageGroup.rotation.y, yawRef.current, Math.min(1, dt * 8));

      const sel = selectionRef.current;
      if (sel.kind === 'official' && activeOfficial) {
        applyOfficialPose(sel.id, activeOfficial, poseRef.current, elapsed);
      } else if (sel.kind === 'secret' && activeSecret) {
        applySecretPose(sel.id, activeSecret, poseRef.current, elapsed, activeSecretLocked);
      }

      camera.position.x = THREE.MathUtils.lerp(camera.position.x, 0, dt * 6);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, camTargetY + 0.42, dt * 6);
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, camDist, dt * 6);
      camera.lookAt(0, camTargetY, 0);

      renderer.render(scene, camera);

      if (isSoftware) {
        rafId = window.setTimeout(() => {
          rafId = requestAnimationFrame(tick);
        }, 65);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(rafId);
      resizeObs.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      if (activeOfficial) disposeObjectTree(activeOfficial.group);
      if (activeSecret) activeSecret.dispose();
      pedestalGeo.dispose();
      pedestalMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      envTarget.dispose();
      textures.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      swapModelRef.current = null;
    };
  }, []);

  const isSecretSelected = selection.kind === 'secret';
  const isSecretLocked = isSecretSelected && !foundSecrets.has(selection.id);
  const officialCfg = selection.kind === 'official' ? CHARACTER_CONFIGS[selection.id] : null;
  const secretCfg = selection.kind === 'secret' ? SECRET_CHARACTER_INFO[selection.id] : null;
  const activePoses =
    selection.kind === 'official'
      ? OFFICIAL_CHARACTER_POSES[selection.id]
      : isSecretLocked
        ? []
        : SECRET_CHARACTER_POSES;

  return (
    <div className="space-y-3">
      {/* Palco 3D interativo */}
      <div className="rounded-xl border border-white/12 bg-[#0b0e15] overflow-hidden">
        <div className="relative h-[280px] sm:h-[310px] w-full cursor-grab active:cursor-grabbing select-none">
          <div ref={mountRef} className="w-full h-full" />

          <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between pointer-events-none">
            <span className="text-[10px] font-mono-num uppercase tracking-[0.18em] px-2 py-0.5 rounded bg-zinc-950/85 border border-white/12 text-zinc-300">
              {isSecretLocked
                ? 'Silhueta Não Descoberta'
                : isSecretSelected
                  ? 'Personagem Secreto Revelado'
                  : 'Modelo 3D Oficial'}
            </span>
            <button
              type="button"
              onClick={() => {
                yawRef.current = 0.25;
                autoSpinRef.current = true;
              }}
              className="pointer-events-auto flex items-center gap-1 text-[10px] px-2 py-1 rounded bg-zinc-950/85 border border-white/15 text-zinc-300 hover:text-white cursor-pointer"
              title="Centralizar e retomar rotação"
            >
              <RotateCcw className="w-3 h-3" />
              Girar
            </button>
          </div>

          <div className="absolute bottom-2 right-3 pointer-events-none">
            <span className="text-[10px] text-zinc-400 bg-zinc-950/75 px-2 py-0.5 rounded border border-white/10">
              Arraste para girar 360°
            </span>
          </div>
        </div>

        {/* Painel de informações */}
        <div className="p-3 border-t border-white/10 bg-zinc-950/90 flex items-start gap-3">
          {isSecretLocked ? (
            <div className="w-12 h-12 rounded-lg border border-white/10 bg-black flex items-center justify-center shrink-0">
              <HelpCircle className="w-6 h-6 text-zinc-600" />
            </div>
          ) : (
            <img
              src={
                selection.kind === 'official'
                  ? CHARACTER_REFERENCE_IMAGES[selection.id]
                  : secretCfg!.image
              }
              alt={selection.kind === 'official' ? officialCfg!.name : secretCfg!.name}
              className="w-12 h-12 rounded-lg border border-white/15 shrink-0 object-contain bg-zinc-900 p-0.5"
            />
          )}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <p className="font-display text-lg text-white leading-tight">
                  {isSecretLocked
                    ? '???'
                    : selection.kind === 'official'
                      ? officialCfg!.name
                      : secretCfg!.name}
                </p>
                <span className="text-[11px] text-amber-300/90 font-medium">
                  {isSecretLocked
                    ? 'Segredo'
                    : selection.kind === 'official'
                      ? officialCfg!.role
                      : secretCfg!.role}
                </span>
              </div>
              {!isSecretLocked && (
                <button
                  type="button"
                  onClick={() => {
                    const name = selection.kind === 'official' ? officialCfg!.name : secretCfg!.name;
                    const role = selection.kind === 'official' ? officialCfg!.role : secretCfg!.role;
                    const desc = selection.kind === 'official' ? officialCfg!.description : secretCfg!.description;
                    narrator.speak(buildCharacterSpeech(name, role, desc), {
                      interrupt: true,
                      priority: 'high',
                      dedupeKey: `gallery_${selection.kind}_${selection.id}`,
                      cooldownMs: 0,
                    });
                  }}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-zinc-900 border border-sky-400/35 text-[10px] text-sky-300 hover:border-sky-300 cursor-pointer shrink-0"
                  title="Ouvir descrição"
                >
                  <Volume2 className="w-3 h-3" />
                  Ouvir
                </button>
              )}
            </div>
            <p className="text-[11px] text-zinc-300 leading-snug mt-1">
              {isSecretLocked
                ? 'Segredo ainda não descoberto. Explore as noites para revelar sua aparência e animações.'
                : selection.kind === 'official'
                  ? officialCfg!.description
                  : secretCfg!.description}
            </p>
          </div>
        </div>

        {/* Seletor de animações / poses para TODOS os 9 oficiais e secretos revelados */}
        {activePoses.length > 0 && (
          <div className="px-3 pb-3 bg-zinc-950/90 border-t border-white/5 pt-2.5">
            <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-sky-300 mb-1.5">
              <Sparkles className="w-3 h-3" />
              <span>
                Animações & Passinhos —{' '}
                {selection.kind === 'official' ? officialCfg!.shortName : secretCfg!.name}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {activePoses.map((p) => {
                const active = pose === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setPose(p.id);
                      if (
                        selection.kind === 'official' &&
                        selection.id === CharacterId.LIXEIRA_FREDDY &&
                        (p.id === 'shout' || p.id === 'jumpscare')
                      ) {
                        playPreviewAudio(DEFAULT_FREDDY_AUDIO_URL);
                      } else if (
                        selection.kind === 'official' &&
                        selection.id === CharacterId.OIIAIOIIIAI &&
                        (p.id === 'spin_slow' || p.id === 'spin_fast' || p.id === 'jumpscare')
                      ) {
                        playPreviewAudio(DEFAULT_OIIA_AUDIO_URL, {
                          loop: p.id === 'spin_slow' || p.id === 'spin_fast',
                          playbackRate: p.id === 'spin_fast' ? 1.32 : p.id === 'jumpscare' ? 1.18 : 1.0,
                        });
                      } else if (
                        selection.kind === 'official' &&
                        selection.id === CharacterId.SKIBIDI_TOILET &&
                        (p.id === 'sing' || p.id === 'telegraph' || p.id === 'jumpscare')
                      ) {
                        playPreviewAudio(DEFAULT_SKIBIDI_AUDIO_URL, {
                          loop: p.id === 'sing',
                          playbackRate: p.id === 'jumpscare' ? 1.14 : 1.0,
                        });
                      } else if (
                        selection.kind === 'secret' &&
                        selection.id === 'gatola_cartola' &&
                        foundSecrets.has('gatola_cartola')
                      ) {
                        playPreviewAudio(DEFAULT_GATOLA_MUSIC_URL, { loop: true, playbackRate: 1.0 });
                      } else {
                        stopPreviewAudio();
                      }
                    }}
                    className={`px-2.5 py-1 rounded text-[11px] font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-sky-600 border-sky-400 text-white'
                        : 'bg-zinc-900 border-white/10 text-zinc-300 hover:border-white/25 hover:text-white'
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 9 Personagens Oficiais */}
      <div>
        <p className="text-[10px] uppercase tracking-[0.18em] text-zinc-500 mb-1.5 px-0.5">
          9 Personagens Oficiais
        </p>
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
          {CHARACTER_ORDER.map((id) => {
            const c = CHARACTER_CONFIGS[id];
            const active = selection.kind === 'official' && selection.id === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => selectOfficial(id)}
                className={`flex flex-col items-center gap-1 p-1.5 rounded-lg border transition-colors cursor-pointer ${
                  active
                    ? 'bg-rose-600/20 border-rose-400 text-white'
                    : 'bg-zinc-950/80 border-white/10 text-zinc-400 hover:border-white/25 hover:text-zinc-200'
                }`}
              >
                <img
                  src={CHARACTER_REFERENCE_IMAGES[id]}
                  alt={c.shortName}
                  className="w-10 h-10 object-contain rounded bg-zinc-900/90 p-0.5"
                />
                <span className="text-[10px] font-medium leading-tight text-center truncate w-full">
                  {c.shortName}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 8 Personagens Secretos e Raros (silhueta preta + "???" até descobrir!) */}
      <div>
        <div className="flex items-center justify-between mb-1.5 px-0.5">
          <p className="text-[10px] uppercase tracking-[0.18em] text-zinc-500">
            Personagens Secretos & Raros
          </p>
          <span className="text-[10px] font-mono-num text-amber-300/85">
            {foundSecrets.size} / {SECRET_CHARACTER_ORDER.length} encontrados
          </span>
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {SECRET_CHARACTER_ORDER.map((sid) => {
            const unlocked = foundSecrets.has(sid);
            const active = selection.kind === 'secret' && selection.id === sid;
            const info = SECRET_CHARACTER_INFO[sid];
            return (
              <button
                key={sid}
                type="button"
                onClick={() => selectSecret(sid)}
                className={`flex flex-col items-center gap-1 p-1.5 rounded-lg border transition-colors cursor-pointer ${
                  active
                    ? unlocked
                      ? 'bg-amber-500/20 border-amber-400 text-white'
                      : 'bg-zinc-900 border-zinc-400 text-zinc-100'
                    : unlocked
                      ? 'bg-zinc-950/90 border-amber-500/35 text-amber-200 hover:border-amber-400'
                      : 'bg-black border-white/10 text-zinc-500 hover:border-white/30 hover:text-zinc-300'
                }`}
              >
                {unlocked ? (
                  <img
                    src={info.image}
                    alt={info.name}
                    className="w-9 h-9 object-contain rounded bg-zinc-900 p-0.5"
                  />
                ) : (
                  <div className="w-9 h-9 rounded bg-black border border-white/5 flex items-center justify-center">
                    <span className="font-display text-base text-zinc-600">?</span>
                  </div>
                )}
                <span className="text-[9px] font-medium leading-tight text-center truncate w-full">
                  {unlocked ? info.name : '???'}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
