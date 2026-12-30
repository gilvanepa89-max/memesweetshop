/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { AchievementToast } from './components/AchievementToast';
import { CameraMonitor } from './components/CameraMonitor';
import { EndScreen } from './components/EndScreen';
import { Game2DMode } from './components/Game2DMode';
import { GatolaVHSOverlay } from './components/GatolaVHSOverlay';
import { GatolaWalkway3D } from './components/GatolaWalkway3D';
import { HudOverlay } from './components/HudOverlay';
import { InventoryModal } from './components/InventoryModal';
import { MobileGameControls, useIsTouchDevice } from './components/MobileControls';
import { NuggetMinigame } from './components/NuggetMinigame';
import { SkibidiMinigame } from './components/SkibidiMinigame';
import { StrawberryCombat } from './components/StrawberryCombat';
import { SubtitleBar } from './components/SubtitleBar';
import { TitleScreen } from './components/TitleScreen';
import { UndertaleBattle } from './components/UndertaleBattle';
import {
  DynamicTutorialCard,
  NightTutorialCard,
  TutorialGuideModal,
} from './components/TutorialOverlay';
import { applyAchievementEvent, createDefaultAchievementsData } from './game/achievements';
import { GameAudio } from './game/audio';
import { NIGHT_CONFIG } from './game/config';
import { MemeSweetShopEngine } from './game/engine';
import {
  buildDynamicTutorialSpeech,
  buildNightTutorialSpeech,
  narrator,
} from './game/narrator';
import { computeMaxUnlockedNight, isNightUnlocked, loadProgress, saveProgress } from './game/storage';
import { DYNAMIC_TUTORIALS } from './game/tutorials';
import {
  AchievementToastItem,
  CharacterId,
  DynamicTutorialId,
  DynamicTutorialState,
  GamePhase,
  GameSettings,
  HudSnapshot,
  NightId,
  PlayMode,
  SavedProgress,
} from './game/types';

type FinaleStage = 'none' | 'fake6am' | 'walkway' | 'boss_battle' | 'jumpscare' | 'gameover' | 'victory';

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<MemeSweetShopEngine | null>(null);
  const [progress, setProgress] = useState<SavedProgress>(() => loadProgress());
  const [snap, setSnap] = useState<HudSnapshot | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const [menuDynamicPreview, setMenuDynamicPreview] = useState<DynamicTutorialState | null>(null);
  const [toastQueue, setToastQueue] = useState<AchievementToastItem[]>([]);
  const [narratorSpeaking, setNarratorSpeaking] = useState(false);
  const [activeMode, setActiveMode] = useState<PlayMode>(() => loadProgress().preferredMode ?? '3d');
  const [active2DNight, setActive2DNight] = useState<NightId | null>(null);
  const [finaleStage, setFinaleStage] = useState<FinaleStage>('none');
  const [finaleFromMode, setFinaleFromMode] = useState<PlayMode>('3d');
  const [finaleIsRematch, setFinaleIsRematch] = useState(false);
  const [finaleSubtitle, setFinaleSubtitle] = useState<string | undefined>(undefined);
  const isTouch = useIsTouchDevice();
  const fallbackAudioRef = useRef<GameAudio | null>(null);
  const night6FinaleTriggeredRef = useRef(false);
  const progressRef = useRef<SavedProgress>(progress);
  progressRef.current = progress;
  const lastOrderActiveRef = useRef(false);
  const lastStorageIntroRef = useRef(false);
  const lastFreddyAttackRef = useRef(false);
  const lastApparitionPhaseRef = useRef<string>('idle');
  const lastOiiaActiveRef = useRef(false);
  const lastPhaseRef = useRef<GamePhase>(GamePhase.MENU);
  const narratorEnabled = progress.settings.narratorEnabled !== false;

  const getSharedAudio = (): GameAudio => {
    const engAudio = engineRef.current?.getAudio();
    if (engAudio) return engAudio;
    if (!fallbackAudioRef.current) fallbackAudioRef.current = new GameAudio();
    return fallbackAudioRef.current;
  };

  useEffect(() => {
    const unsub = narrator.subscribe(setNarratorSpeaking);
    return () => {
      unsub();
      narrator.stop();
    };
  }, []);

  useEffect(() => {
    narrator.configure({
      enabled: narratorEnabled,
      volume: progress.settings.volume,
      muted: progress.settings.muted,
      rate: progress.settings.narratorRate ?? 1.02,
    });
  }, [narratorEnabled, progress.settings.volume, progress.settings.muted, progress.settings.narratorRate]);

  // Auto-narra cada passo dos tutoriais das noites
  const activeNightTutKey = snap?.nightTutorial?.active
    ? `${snap.nightTutorial.nightId}_${snap.nightTutorial.stepIndex}`
    : '';
  useEffect(() => {
    if (!activeNightTutKey || !snap?.nightTutorial?.active) return;
    narrator.speak(buildNightTutorialSpeech(snap.nightTutorial), {
      interrupt: true,
      priority: 'high',
      dedupeKey: `nt_${activeNightTutKey}`,
      cooldownMs: 3000,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeNightTutKey]);

  // Auto-narra cartões de primeiro encontro (ou prévia no menu)
  const activeDynamicDef = snap?.dynamicTutorial?.active
    ? snap.dynamicTutorial.def
    : menuDynamicPreview?.active
      ? menuDynamicPreview.def
      : null;
  const activeDynamicKey = activeDynamicDef?.id ?? '';
  useEffect(() => {
    if (!activeDynamicKey || !activeDynamicDef) return;
    narrator.speak(buildDynamicTutorialSpeech(activeDynamicDef), {
      interrupt: true,
      priority: 'high',
      dedupeKey: `dt_${activeDynamicKey}`,
      cooldownMs: 2500,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeDynamicKey]);

  // Auto-narra avisos importantes e eventos ativos durante a partida
  const activeToast = snap?.phase === GamePhase.PLAYING ? snap.toastMessage : null;
  useEffect(() => {
    if (!activeToast || snap?.nightTutorial?.active || snap?.dynamicTutorial?.active) return;
    narrator.speak(activeToast, {
      priority: 'normal',
      dedupeKey: `toast_${activeToast}`,
      cooldownMs: 7000,
    });
  }, [activeToast, snap?.nightTutorial?.active, snap?.dynamicTutorial?.active]);

  useEffect(() => {
    if (!snap) return;

    if (snap.phase !== lastPhaseRef.current) {
      if (snap.phase === GamePhase.MENU) {
        narrator.stop();
      } else if (snap.phase === GamePhase.VICTORY) {
        if (snap.nightId === 6) {
          if (!night6FinaleTriggeredRef.current) {
            night6FinaleTriggeredRef.current = true;
            triggerNight6FakeEnding('3d');
          }
        } else {
          const label = snap.nightId === 'custom' ? 'Noite Personalizada' : `Noite ${snap.nightId}`;
          narrator.speak(`Parabéns, guarda! Você sobreviveu à ${label}!`, {
            interrupt: true,
            priority: 'high',
            dedupeKey: `phase_victory_${snap.nightId}`,
            cooldownMs: 2000,
          });
        }
      } else if (snap.phase === GamePhase.GAME_OVER) {
        narrator.speak(
          `Fim de turno. ${snap.deathReason || 'Você não conseguiu sobreviver.'}`,
          {
            interrupt: true,
            priority: 'high',
            dedupeKey: `phase_over_${snap.deathReason}`,
            cooldownMs: 2000,
          }
        );
      }
      lastPhaseRef.current = snap.phase;
    }

    if (snap.phase !== GamePhase.PLAYING) {
      lastOrderActiveRef.current = false;
      lastStorageIntroRef.current = false;
      lastFreddyAttackRef.current = false;
      lastApparitionPhaseRef.current = 'idle';
      lastOiiaActiveRef.current = false;
      return;
    }

    if (snap.order.active && !lastOrderActiveRef.current) {
      narrator.speak('Atenção! Três horas da manhã. Novo pedido chegou! Entregue um Nugget e uma bebida antes que o tempo acabe.', {
        priority: 'high',
        dedupeKey: 'order_start',
        cooldownMs: 12000,
      });
    }
    lastOrderActiveRef.current = snap.order.active;

    if (snap.storageIntroVisible && !lastStorageIntroRef.current) {
      narrator.speak('Você entrou no depósito. Vasculhe armários e caixas com a tecla E se quiser recursos extras.', {
        priority: 'normal',
        dedupeKey: 'storage_intro',
        cooldownMs: 25000,
      });
    }
    lastStorageIntroRef.current = snap.storageIntroVisible;

    if (snap.freddyTrash.attacking && !lastFreddyAttackRef.current) {
      narrator.speak('Alerta! Lixeira Freddy! Encare uma parede de perto agora até o segundo grito!', {
        interrupt: true,
        priority: 'high',
        dedupeKey: 'freddy_attack',
        cooldownMs: 6000,
      });
    }
    lastFreddyAttackRef.current = snap.freddyTrash.attacking;

    if (snap.oiiaEvent.active && !lastOiiaActiveRef.current) {
      narrator.speak(
        snap.oiiaEvent.type === 1
          ? 'Cuidado! O gato Óia óia começou a correr! Corra para a estação principal ou feche uma porta!'
          : `Fique atento! Óia óia está indo para ${snap.oiiaEvent.targetName}.`,
        {
          priority: 'high',
          dedupeKey: 'oiia_event',
          cooldownMs: 7000,
        }
      );
    }
    lastOiiaActiveRef.current = snap.oiiaEvent.active;

    if (
      snap.apparition.active &&
      snap.apparition.phase === 'warning' &&
      lastApparitionPhaseRef.current !== 'warning'
    ) {
      narrator.speak('Presença desconhecida! Fique parado e desligue a lanterna na tecla F!', {
        interrupt: true,
        priority: 'high',
        dedupeKey: 'apparition_warn',
        cooldownMs: 6000,
      });
    }
    lastApparitionPhaseRef.current = snap.apparition.active ? snap.apparition.phase : 'idle';
  }, [snap]);

  useEffect(() => {
    if (toastQueue.length === 0) return;
    const timer = window.setTimeout(() => {
      setToastQueue((prev) => prev.slice(1));
    }, 4200);
    return () => window.clearTimeout(timer);
  }, [toastQueue]);

  useEffect(() => {
    engineRef.current?.setExternalPause(guideOpen || active2DNight !== null || finaleStage !== 'none');
  }, [guideOpen, active2DNight, finaleStage]);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    const engine = new MemeSweetShopEngine(
      el,
      progress.settings,
      (next) => {
        setSnap(next);
        setProgress((prev) => {
          let changed = false;
          let completedNights = prev.completedNights;
          let nightmareUnlocked = Boolean(prev.nightmareUnlocked);
          let seenTutorials = prev.seenTutorials ?? [];
          let seenNightTutorials = prev.seenNightTutorials ?? [];

          if (next.phase === GamePhase.VICTORY && typeof next.nightId === 'number' && next.nightId !== 6) {
            if (!completedNights.includes(next.nightId as number)) {
              completedNights = [...completedNights, next.nightId as number].sort((a, b) => a - b);
              changed = true;
            }
            if (next.nightId === 5 && !nightmareUnlocked) {
              nightmareUnlocked = true;
              changed = true;
            }
          }
          if (next.seenTutorialIds.length !== seenTutorials.length || next.seenTutorialIds.some((id) => !seenTutorials.includes(id))) {
            seenTutorials = Array.from(new Set([...seenTutorials, ...next.seenTutorialIds]));
            changed = true;
          }
          if (
            next.seenNightTutorialIds.length !== seenNightTutorials.length ||
            next.seenNightTutorialIds.some((id) => !seenNightTutorials.includes(id))
          ) {
            seenNightTutorials = Array.from(new Set([...seenNightTutorials, ...next.seenNightTutorialIds]));
            changed = true;
          }
          if (!changed) return prev;
          const updated: SavedProgress = {
            ...prev,
            maxUnlockedNight: computeMaxUnlockedNight(completedNights),
            completedNights,
            nightmareUnlocked,
            seenTutorials,
            seenNightTutorials,
          };
          saveProgress(updated);
          return updated;
        });
      },
      progress.seenTutorials ?? [],
      progress.seenNightTutorials ?? []
    );
    engine.setAchievementHandler((event) => {
      const prev = progressRef.current;
      const currentAch = prev.achievements ?? createDefaultAchievementsData();
      const { nextData, newlyUnlocked, changed } = applyAchievementEvent(currentAch, event);
      if (!changed) return;
      const updated: SavedProgress = { ...prev, achievements: nextData };
      progressRef.current = updated;
      saveProgress(updated);
      setProgress(updated);
      if (newlyUnlocked.length > 0) {
        engine.playAchievementSound();
        setToastQueue((q) => {
          const existing = new Set(q.map((x) => x.id));
          const additions: AchievementToastItem[] = newlyUnlocked
            .filter((d) => !existing.has(d.id))
            .map((d) => ({
              id: d.id,
              title: d.title,
              description: d.description,
              rarity: d.rarity,
              icon: d.icon,
              secret: d.secret,
            }));
          return additions.length > 0 ? [...q, ...additions] : q;
        });
      }
    });
    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
    // Inicialização única do WebGL para nunca recriar o canvas em updates de UI
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pushUnlockedToasts = (newlyUnlocked: ReturnType<typeof applyAchievementEvent>['newlyUnlocked']) => {
    if (newlyUnlocked.length === 0) return;
    getSharedAudio().playAchievementUnlock();
    setToastQueue((q) => {
      const existing = new Set(q.map((x) => x.id));
      const additions: AchievementToastItem[] = newlyUnlocked
        .filter((d) => !existing.has(d.id))
        .map((d) => ({
          id: d.id,
          title: d.title,
          description: d.description,
          rarity: d.rarity,
          icon: d.icon,
          secret: d.secret,
        }));
      return additions.length > 0 ? [...q, ...additions] : q;
    });
  };

  const markGatolaDiscovered = () => {
    const prev = progressRef.current;
    const currentAch = prev.achievements ?? createDefaultAchievementsData();
    const { nextData, newlyUnlocked } = applyAchievementEvent(currentAch, {
      type: 'secret_discovered',
      secretId: 'gatola_cartola',
    });
    const updated: SavedProgress = {
      ...prev,
      gatolaDiscovered: true,
      achievements: nextData,
    };
    progressRef.current = updated;
    saveProgress(updated);
    setProgress(updated);
    pushUnlockedToasts(newlyUnlocked);
  };

  const markGatolaDefeated = () => {
    const prev = progressRef.current;
    const currentAch = prev.achievements ?? createDefaultAchievementsData();
    const { nextData, newlyUnlocked } = applyAchievementEvent(currentAch, {
      type: 'gatola_defeated',
    });
    const updated: SavedProgress = {
      ...prev,
      gatolaDiscovered: true,
      gatolaDefeated: true,
      achievements: nextData,
    };
    progressRef.current = updated;
    saveProgress(updated);
    setProgress(updated);
    pushUnlockedToasts(newlyUnlocked);
  };

  const markNightCompletedShared = (nightId: NightId) => {
    if (typeof nightId !== 'number') return;
    setProgress((prev) => {
      const completedNights = prev.completedNights.includes(nightId)
        ? prev.completedNights
        : [...prev.completedNights, nightId].sort((a, b) => a - b);
      const nightmareUnlocked = Boolean(prev.nightmareUnlocked) || nightId === 5;
      const updated: SavedProgress = {
        ...prev,
        completedNights,
        nightmareUnlocked,
        maxUnlockedNight: computeMaxUnlockedNight(completedNights),
      };
      saveProgress(updated);
      return updated;
    });
  };

  const triggerNight6FakeEnding = (sourceMode: PlayMode) => {
    narrator.stop();
    setFinaleFromMode(sourceMode);
    setFinaleIsRematch(false);
    setFinaleSubtitle(undefined);
    setActive2DNight(null);
    markGatolaDiscovered();
    const audio = getSharedAudio();
    audio.unlock();
    audio.playGatolaCue('locutor_6am_fake');
    setFinaleStage('fake6am');
  };

  const startGatolaRematch = () => {
    narrator.stop();
    setFinaleFromMode(activeMode);
    setFinaleIsRematch(true);
    setFinaleSubtitle(undefined);
    setActive2DNight(null);
    setFinaleStage('boss_battle');
  };

  const exitFinaleToMenu = () => {
    getSharedAudio().stopGatolaMusic();
    setFinaleStage('none');
    setActive2DNight(null);
    night6FinaleTriggeredRef.current = false;
    engineRef.current?.returnToMenu();
  };

  const handleChangeMode = (mode: PlayMode) => {
    setActiveMode(mode);
    setProgress((prev) => {
      const updated: SavedProgress = { ...prev, preferredMode: mode };
      saveProgress(updated);
      return updated;
    });
  };

  const handleStartNight = (
    nightId: NightId,
    customLevels?: Record<CharacterId, number>,
    _nightDurationSec?: number,
    completedOverride?: number[],
    isRetry = false
  ) => {
    const completed = completedOverride ?? progress.completedNights;
    if (!isNightUnlocked(nightId, completed, progress.nightmareUnlocked)) {
      return;
    }
    night6FinaleTriggeredRef.current = false;
    setFinaleStage('none');
    if (activeMode === '2d') {
      engineRef.current?.returnToMenu();
      setActive2DNight(nightId);
      return;
    }
    setActive2DNight(null);
    engineRef.current?.startNight(nightId, customLevels, NIGHT_CONFIG.defaultNightDurationSec, isRetry);
  };

  const handleUpdateSettings = (settings: GameSettings) => {
    setProgress((prev) => {
      const updated = { ...prev, settings };
      saveProgress(updated);
      return updated;
    });
    engineRef.current?.updateSettings(settings);
  };

  const handleUpdateCustomLevels = (customLevels: Record<CharacterId, number>) => {
    setProgress((prev) => {
      const updated = { ...prev, customLevels };
      saveProgress(updated);
      return updated;
    });
  };

  const handleSetCustomFreddyAudio = (file: File | null) => {
    const fileName = engineRef.current?.setCustomFreddyAudio(file) ?? undefined;
    setProgress((prev) => {
      const settings: GameSettings = { ...prev.settings, customFreddyAudioName: fileName };
      const updated = { ...prev, settings };
      saveProgress(updated);
      return updated;
    });
  };

  const grimaceOpacity = snap?.grimaceSeq.active ? Math.min(0.82, snap.grimaceSeq.progress * 0.95) : 0;
  const apparitionOverlay = Boolean(
    snap &&
      ((snap.apparition.active &&
        (snap.apparition.phase === 'warning' || snap.apparition.phase === 'chase')) ||
        (snap.deathKind === 'apparition' && snap.phase === GamePhase.JUMPSCARE))
  );

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0b0c10]">
      {/* Container WebGL isolado */}
      <div
        ref={mountRef}
        className={`fixed inset-0 w-full h-full transition-all duration-300 ${
          apparitionOverlay ? 'grayscale contrast-125' : ''
        }`}
      />

      {/* Tela ficando progressivamente roxa durante o evento do Grimace Shake */}
      {grimaceOpacity > 0 && (
        <div
          className="fixed inset-0 z-20 pointer-events-none"
          style={{
            background: `radial-gradient(circle, rgba(124,58,237,${grimaceOpacity * 0.45}) 0%, rgba(76,29,149,${grimaceOpacity}) 100%)`,
          }}
        />
      )}

      {/* Vinheta monocromática granulada quando a presença secreta está ativa */}
      {apparitionOverlay && (
        <div
          className="fixed inset-0 z-10 pointer-events-none"
          style={{
            background: 'radial-gradient(circle, transparent 35%, rgba(0,0,0,0.72) 100%)',
          }}
        />
      )}

      {/* Vinheta crimson progressiva exclusiva da NIGHTMARE NIGHT (Noite 6) */}
      {snap?.isNightmare && snap.phase === GamePhase.PLAYING && (
        <div
          className="fixed inset-0 z-10 pointer-events-none"
          style={{
            background: `radial-gradient(circle, transparent 48%, rgba(120,10,28,${0.26 + snap.nightmareIntensity * 0.28}) 100%)`,
          }}
        />
      )}

      {/* Realce atmosférico sutil de encontro secreto (sem spoiler!) */}
      {snap?.secretEncounter?.active && snap.secretEncounter.mood !== 'none' && snap.phase === GamePhase.PLAYING && (
        <div
          className="fixed inset-0 z-10 pointer-events-none transition-opacity duration-500"
          style={{
            boxShadow:
              snap.secretEncounter.mood === 'rainbow'
                ? 'inset 0 0 80px rgba(236,72,153,0.22)'
                : snap.secretEncounter.mood === 'gold'
                  ? 'inset 0 0 70px rgba(251,191,36,0.16)'
                  : snap.secretEncounter.mood === 'green'
                    ? 'inset 0 0 70px rgba(34,197,94,0.15)'
                    : snap.secretEncounter.mood === 'crimson'
                      ? 'inset 0 0 75px rgba(225,29,72,0.2)'
                      : 'inset 0 0 90px rgba(255,255,255,0.12)',
          }}
        />
      )}

      {/* Menu principal sobre a cena 3D ao vivo */}
      {active2DNight === null && finaleStage === 'none' && (!snap || snap.phase === GamePhase.MENU) && (
        <TitleScreen
          progress={progress}
          activeMode={activeMode}
          onChangeMode={handleChangeMode}
          onStartNight={handleStartNight}
          onStartGatolaRematch={startGatolaRematch}
          onUpdateSettings={handleUpdateSettings}
          onUpdateCustomLevels={handleUpdateCustomLevels}
          onSetCustomFreddyAudio={handleSetCustomFreddyAudio}
          onOpenGuide={() => setGuideOpen(true)}
        />
      )}

      {/* HUD principal em jogo */}
      {active2DNight === null && finaleStage === 'none' && snap && snap.phase === GamePhase.PLAYING && (
        <>
          <HudOverlay
            snap={snap}
            keybinds={progress.settings.keybinds}
            narratorEnabled={narratorEnabled}
            narratorSpeaking={narratorSpeaking}
            onToggleNarrator={() =>
              handleUpdateSettings({
                ...progress.settings,
                narratorEnabled: !narratorEnabled,
              })
            }
            onToggleCamera={() => engineRef.current?.toggleCamera()}
            onToggleInventory={() => engineRef.current?.toggleInventory()}
            onSelectSlot={(idx) => engineRef.current?.selectSlot(idx)}
            onOpenGuide={() => setGuideOpen(true)}
            onExitToMenu={() => {
              narrator.stop();
              engineRef.current?.returnToMenu();
            }}
          />

          {snap.nightTutorial?.active && (
            <NightTutorialCard
              tutorial={snap.nightTutorial}
              keybinds={progress.settings.keybinds}
              narratorSpeaking={narratorSpeaking}
              onSpeak={() =>
                narrator.speak(buildNightTutorialSpeech(snap.nightTutorial!), {
                  interrupt: true,
                  priority: 'high',
                  dedupeKey: `nt_replay_${Date.now()}`,
                  cooldownMs: 0,
                })
              }
              onStopSpeak={() => narrator.stop()}
              onNext={() => engineRef.current?.nextNightTutorialStep()}
              onPrev={() => engineRef.current?.prevNightTutorialStep()}
              onSkip={() => {
                narrator.stop();
                engineRef.current?.skipNightTutorial();
              }}
            />
          )}

          {snap.dynamicTutorial?.active && (
            <DynamicTutorialCard
              tutorial={snap.dynamicTutorial}
              narratorSpeaking={narratorSpeaking}
              onSpeak={() =>
                narrator.speak(buildDynamicTutorialSpeech(snap.dynamicTutorial!.def), {
                  interrupt: true,
                  priority: 'high',
                  dedupeKey: `dt_replay_${Date.now()}`,
                  cooldownMs: 0,
                })
              }
              onStopSpeak={() => narrator.stop()}
              onDismiss={() => {
                narrator.stop();
                engineRef.current?.dismissDynamicTutorial();
              }}
            />
          )}

          {snap.cameraOpen && (
            <CameraMonitor
              snap={snap}
              guardDevice={progress.settings.guardDevice ?? 'tablet'}
              onChangeGuardDevice={(guardDevice) =>
                handleUpdateSettings({ ...progress.settings, guardDevice })
              }
              onSelectCamera={(id) => engineRef.current?.selectCamera(id)}
              onClose={() => engineRef.current?.toggleCamera()}
              onRepelSmurf={() => engineRef.current?.repelSmurfCat()}
            />
          )}

          {snap.inventoryOpen && (
            <InventoryModal
              items={snap.inventory}
              equippedSlot={snap.equippedSlot}
              onUse={(idx) => engineRef.current?.useItem(idx)}
              onDiscard={(idx) => engineRef.current?.discardItem(idx)}
              onClose={() => engineRef.current?.toggleInventory()}
            />
          )}

          {snap.nuggetEvent.active && (
            <NuggetMinigame
              event={snap.nuggetEvent}
              onPick={(idx) => engineRef.current?.pickNugget(idx)}
            />
          )}

          {snap.skibidiEvent.active && (
            <SkibidiMinigame
              event={snap.skibidiEvent}
              onChoose={(mode) => engineRef.current?.skibidiChoose(mode)}
              onFightHit={() => engineRef.current?.skibidiFightHit()}
              onFlushPress={() => engineRef.current?.skibidiFlushPress()}
            />
          )}

          {snap.strawberryEvent.active && (
            <StrawberryCombat
              event={snap.strawberryEvent}
              playerHp={snap.health}
              onPunch={() => engineRef.current?.strawberryPunch()}
              onUseCrowbar={() => engineRef.current?.strawberryUseCrowbar()}
            />
          )}

          {isTouch &&
            !snap.cameraOpen &&
            !snap.inventoryOpen &&
            !snap.nuggetEvent.active &&
            !snap.skibidiEvent.active &&
            !snap.strawberryEvent.active &&
            !snap.nightTutorial?.active &&
            !snap.dynamicTutorial?.active && (
              <MobileGameControls
                mode="3d"
                flashlightOn={snap.flashlightOn}
                onMove={(x, y) => engineRef.current?.setVirtualMove(x, y)}
                onInteract={() => engineRef.current?.triggerInteract()}
                onFlashlight={() => engineRef.current?.triggerFlashlight()}
                onAction={() => engineRef.current?.triggerPunch()}
                onCamera={() => engineRef.current?.toggleCamera()}
                onInventory={() => engineRef.current?.toggleInventory()}
              />
            )}
        </>
      )}

      {/* Jumpscare, Game Over e Vitória (3D) */}
      {active2DNight === null && finaleStage === 'none' && snap && (
        <EndScreen
          snap={snap}
          onRetry={() => handleStartNight(snap.nightId, progress.customLevels, NIGHT_CONFIG.defaultNightDurationSec, undefined, true)}
          onMenu={() => engineRef.current?.returnToMenu()}
          onNextNight={
            typeof snap.nightId === 'number' && snap.nightId < 6
              ? () => {
                  const nextNight = (snap.nightId as number) + 1;
                  const mergedCompleted = Array.from(
                    new Set([...progress.completedNights, snap.nightId as number])
                  ).sort((a, b) => a - b);
                  handleStartNight(
                    nextNight as NightId,
                    progress.customLevels,
                    NIGHT_CONFIG.defaultNightDurationSec,
                    mergedCompleted,
                    false
                  );
                }
              : undefined
          }
        />
      )}

      {/* Prévia de ficha dinâmica aberta a partir do Menu */}
      {menuDynamicPreview && (!snap || snap.phase === GamePhase.MENU) && (
        <DynamicTutorialCard
          tutorial={menuDynamicPreview}
          narratorSpeaking={narratorSpeaking}
          onSpeak={() =>
            narrator.speak(buildDynamicTutorialSpeech(menuDynamicPreview.def), {
              interrupt: true,
              priority: 'high',
              dedupeKey: `dt_menu_replay_${Date.now()}`,
              cooldownMs: 0,
            })
          }
          onStopSpeak={() => narrator.stop()}
          onDismiss={() => {
            narrator.stop();
            setMenuDynamicPreview(null);
          }}
        />
      )}

      {/* Guia consultável (Menu ou durante a partida) */}
      {guideOpen && (
        <TutorialGuideModal
          seenIds={progress.seenTutorials ?? []}
          seenNightIds={progress.seenNightTutorials ?? []}
          completedNights={progress.completedNights}
          nightmareUnlocked={progress.nightmareUnlocked}
          inGame={Boolean(snap && snap.phase === GamePhase.PLAYING)}
          onSelectNightTutorial={(nightId) => {
            if (!isNightUnlocked(nightId, progress.completedNights, progress.nightmareUnlocked)) return;
            if (snap && snap.phase === GamePhase.PLAYING) {
              engineRef.current?.openNightTutorial(nightId);
            } else {
              handleStartNight(nightId, progress.customLevels, NIGHT_CONFIG.defaultNightDurationSec);
              engineRef.current?.openNightTutorial(nightId);
            }
          }}
          onSelectDynamicTutorial={(id: DynamicTutorialId) => {
            if (snap && snap.phase === GamePhase.PLAYING) {
              engineRef.current?.openDynamicTutorial(id);
            } else {
              setMenuDynamicPreview({ active: true, def: DYNAMIC_TUTORIALS[id], isReplay: true });
            }
          }}
          onClose={() => setGuideOpen(false)}
        />
      )}

      {/* MODO 2D COMPLETO (RPG / Undertale) */}
      {active2DNight !== null && finaleStage === 'none' && (
        <Game2DMode
          nightId={active2DNight}
          customLevels={progress.customLevels}
          audio={getSharedAudio()}
          guardDevice={progress.settings.guardDevice ?? 'tablet'}
          onChangeGuardDevice={(guardDevice) =>
            handleUpdateSettings({ ...progress.settings, guardDevice })
          }
          onExitToMenu={() => {
            setActive2DNight(null);
            engineRef.current?.returnToMenu();
          }}
          onNightComplete={(nId) => markNightCompletedShared(nId)}
          onNight6FakeEnding={() => triggerNight6FakeEnding('2d')}
        />
      )}

      {/* FINAL FALSO DA NOITE 6 & GATOLA DA CARTOLA (8º SECRETO) */}
      {finaleStage === 'fake6am' && (
        <GatolaVHSOverlay
          mode="fake6am"
          onComplete={() => {
            setFinaleStage(finaleFromMode === '3d' ? 'walkway' : 'boss_battle');
          }}
        />
      )}

      {finaleStage === 'walkway' && (
        <GatolaWalkway3D
          audio={getSharedAudio()}
          onReachPortal={() => setFinaleStage('boss_battle')}
          onCaught={() => {
            getSharedAudio().playGatolaJumpscare();
            setFinaleSubtitle('HAHAHAHAHA! O MESTRE MANDOU... MORRER!');
            setFinaleStage('jumpscare');
          }}
          onCoward={() => {
            getSharedAudio().playGatolaCue('gatola_coward');
            getSharedAudio().playGatolaJumpscare();
            setFinaleSubtitle('O mestre mandou... não fugir!');
            setFinaleStage('jumpscare');
          }}
        />
      )}

      {finaleStage === 'boss_battle' && (
        <UndertaleBattle
          enemy="gatola_cartola"
          audio={getSharedAudio()}
          rematch={finaleIsRematch}
          onWin={() => {
            markNightCompletedShared(6);
            markGatolaDefeated();
            setFinaleStage('victory');
          }}
          onLose={() => {
            getSharedAudio().playGatolaJumpscare();
            setFinaleSubtitle('A cortina se fecha e o monstro devora a plateia!');
            setFinaleStage('jumpscare');
          }}
          onCoward={() => {
            getSharedAudio().playGatolaJumpscare();
            setFinaleSubtitle('O mestre mandou... não fugir!');
            setFinaleStage('jumpscare');
          }}
        />
      )}

      {finaleStage === 'jumpscare' && (
        <GatolaVHSOverlay
          mode="jumpscare"
          subtitle={finaleSubtitle}
          onComplete={() => {
            getSharedAudio().playGatolaCue('gatola_gameover');
            setFinaleStage('gameover');
          }}
        />
      )}

      {finaleStage === 'gameover' && (
        <GatolaVHSOverlay
          mode="gameover"
          subtitle={finaleSubtitle}
          onRetry={() => {
            setFinaleSubtitle(undefined);
            setFinaleStage(finaleFromMode === '3d' && !finaleIsRematch ? 'walkway' : 'boss_battle');
          }}
          onMenu={exitFinaleToMenu}
        />
      )}

      {finaleStage === 'victory' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 sm:p-6 safe-area-pad">
          <div className="max-w-md w-full border border-amber-400/70 bg-[#120d10] rounded-xl p-5 sm:p-7 text-center">
            <p className="font-mono-num text-xs tracking-[0.22em] uppercase text-amber-300">
              Final Verdadeiro · 6:00 AM
            </p>
            <h2 className="font-display text-4xl sm:text-5xl text-white mt-1 tracking-wide">
              SHOW ENCERRADO!
            </h2>
            <p className="text-sm text-zinc-200 mt-3 leading-relaxed">
              Você derrotou o Gatola da Cartola e escapou do pesadelo! A revanche secreta agora está liberada no menu e o 8º secreto foi revelado na Galeria 3D.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={startGatolaRematch}
                className="px-5 py-2.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-sm font-semibold cursor-pointer"
              >
                Revanche
              </button>
              <button
                type="button"
                onClick={exitFinaleToMenu}
                className="px-5 py-2.5 rounded-lg bg-zinc-900 border border-white/15 text-zinc-200 hover:text-white text-sm cursor-pointer"
              >
                Menu Principal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Legendas globais sincronizadas (3D, 2D, Batalha e Game Over) */}
      <SubtitleBar audio={getSharedAudio()} />

      {/* Notificações não bloqueantes de conquistas */}
      <AchievementToast items={toastQueue} />
    </div>
  );
}
