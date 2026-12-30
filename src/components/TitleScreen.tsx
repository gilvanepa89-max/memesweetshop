/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Play, Settings, SlidersHorizontal, Volume2, VolumeX, Keyboard, Users, Upload, RotateCcw, BookOpen, Lock, Trophy } from 'lucide-react';
import { createDefaultAchievementsData, getAchievementsSummary } from '../game/achievements';
import {
  CHARACTER_CONFIGS,
  CHARACTER_ORDER,
  NIGHT_CONFIG,
  NIGHT_PRESETS,
  NIGHT_RULES,
} from '../game/config';
import { narrator } from '../game/narrator';
import { computeMaxUnlockedNight, formatKeyLabel, isNightUnlocked } from '../game/storage';
import { CharacterId, GameSettings, Keybinds, NightId, PlayMode, SavedProgress } from '../game/types';
import { AchievementsTab } from './AchievementsTab';
import { CharacterGallery3D } from './CharacterGallery3D';

interface TitleScreenProps {
  progress: SavedProgress;
  activeMode: PlayMode;
  onChangeMode: (mode: PlayMode) => void;
  onStartNight: (nightId: NightId, customLevels?: Record<CharacterId, number>, nightDurationSec?: number) => void;
  onStartGatolaRematch?: () => void;
  onUpdateSettings: (settings: GameSettings) => void;
  onUpdateCustomLevels: (levels: Record<CharacterId, number>) => void;
  onSetCustomFreddyAudio: (file: File | null) => void;
  onOpenGuide: () => void;
}

type MenuTab = 'play' | 'custom' | 'roster' | 'achievements' | 'controls';

const KEYBIND_LABELS: { key: keyof Keybinds; label: string }[] = [
  { key: 'forward', label: 'Andar para frente' },
  { key: 'backward', label: 'Andar para trás' },
  { key: 'left', label: 'Esquerda' },
  { key: 'right', label: 'Direita' },
  { key: 'interact', label: 'Interagir' },
  { key: 'inventory', label: 'Inventário' },
  { key: 'camera', label: 'Câmeras' },
  { key: 'flashlight', label: 'Lanterna' },
  { key: 'action', label: 'Soco / Ação' },
];

export const TitleScreen: React.FC<TitleScreenProps> = ({
  progress,
  activeMode,
  onChangeMode,
  onStartNight,
  onStartGatolaRematch,
  onUpdateSettings,
  onUpdateCustomLevels,
  onSetCustomFreddyAudio,
  onOpenGuide,
}) => {
  const [tab, setTab] = useState<MenuTab>('play');
  const maxUnlocked = computeMaxUnlockedNight(progress.completedNights);
  const [selectedNight, setSelectedNight] = useState<Exclude<NightId, 'custom'>>(
    () => (Math.min(5, Math.max(1, maxUnlocked)) as Exclude<NightId, 'custom'>)
  );
  const effectiveNight: Exclude<NightId, 'custom'> = isNightUnlocked(
    selectedNight,
    progress.completedNights,
    progress.nightmareUnlocked
  )
    ? selectedNight
    : (Math.min(5, Math.max(1, maxUnlocked)) as Exclude<NightId, 'custom'>);
  const [listeningKey, setListeningKey] = useState<keyof Keybinds | null>(null);
  const achievementsData = progress.achievements ?? createDefaultAchievementsData();
  const achSummary = getAchievementsSummary(achievementsData);
  const wideTab = tab === 'achievements' || tab === 'roster';

  const handleKeyCapture = (e: React.KeyboardEvent, field: keyof Keybinds) => {
    e.preventDefault();
    e.stopPropagation();
    const updated: GameSettings = {
      ...progress.settings,
      keybinds: { ...progress.settings.keybinds, [field]: e.code },
    };
    onUpdateSettings(updated);
    setListeningKey(null);
  };

  const toggleMute = () => {
    onUpdateSettings({ ...progress.settings, muted: !progress.settings.muted });
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-between px-5 sm:px-9 py-5 sm:py-7 safe-area-pad pointer-events-none">
      {/* Gradiente lateral escuro para garantir leitura mantendo o escritório 3D visível */}
      <div className="fixed inset-0 bg-gradient-to-r from-[#090a0f]/95 via-[#090a0f]/78 sm:via-[#090a0f]/68 to-[#090a0f]/35 sm:to-transparent pointer-events-none" />

      <div
        className={`relative z-10 flex flex-col justify-between h-full min-h-0 w-full transition-[max-width] duration-200 pointer-events-auto ${
          wideTab ? 'max-w-[780px]' : 'max-w-[590px]'
        }`}
      >
        {/* Título principal */}
        <div className="shrink-0">
          <p className="text-[10px] sm:text-xs tracking-[0.22em] sm:tracking-[0.26em] text-amber-400/90 font-mono-num uppercase">
            12:00 AM — 6:00 AM · Turno da Madrugada
          </p>
          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white leading-[0.95] mt-1.5 sm:mt-2">
            MEME SWEET
            <br />
            <span className="text-rose-500">SHOP</span>
          </h1>
          <p className="text-xs sm:text-sm text-zinc-300 mt-2 sm:mt-2.5 max-w-md leading-relaxed">
            Terror, sobrevivência e humor absurdo com os 9 memes oficiais em Modo 3D ou Modo 2D,
            com progresso compartilhado.
          </p>

          {/* Seletor de Modo: 3D Completo vs 2D RPG */}
          <div className="mt-3">
            <p className="text-[10px] font-mono-num uppercase tracking-[0.18em] text-zinc-400 mb-1.5">
              Escolha o modo de jogo
            </p>
            <div className="flex items-center gap-1.5 bg-zinc-950/90 border border-white/15 rounded-lg p-1 w-fit">
              <button
                type="button"
                onClick={() => onChangeMode('3d')}
                className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  activeMode === '3d'
                    ? 'bg-rose-600 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Modo 3D Completo
              </button>
              <button
                type="button"
                onClick={() => onChangeMode('2d')}
                className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  activeMode === '2d'
                    ? 'bg-amber-500 text-zinc-950'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Modo 2D
              </button>
            </div>
          </div>
        </div>

        {/* Navegação compacta */}
        <div className="my-3 sm:my-4 flex-1 min-h-0 overflow-y-auto pr-1 sm:pr-2">
          <div className="flex flex-wrap items-center gap-1 bg-zinc-950/90 border border-white/10 rounded-lg p-1 mb-3.5 w-fit max-w-full">
            {[
              { id: 'play', label: 'Noites', icon: Play },
              { id: 'custom', label: 'Personalizada', icon: SlidersHorizontal },
              { id: 'roster', label: 'Personagens (9)', icon: Users },
              { id: 'achievements', label: `Conquistas (${achSummary.unlockedCount}/${achSummary.totalCount})`, icon: Trophy },
              { id: 'controls', label: 'Controles', icon: Keyboard },
            ].map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id as MenuTab)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] sm:text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'bg-rose-600 text-white' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>

          {tab === 'play' && (
            <div className="space-y-2.5">
              {([1, 2, 3, 4, 5, 6] as const).map((n) => {
                const preset = NIGHT_PRESETS[n];
                const isNightmare = n === 6;
                const unlocked = isNightUnlocked(n, progress.completedNights, progress.nightmareUnlocked);
                const isSel = unlocked && effectiveNight === n;
                const done = progress.completedNights.includes(n);
                return (
                  <button
                    key={n}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => unlocked && setSelectedNight(n)}
                    className={`w-full text-left px-4 py-3 rounded-lg border transition-colors ${
                      !unlocked
                        ? isNightmare
                          ? 'bg-[#17090e]/75 border-rose-900/50 text-rose-300/55 opacity-80 cursor-not-allowed'
                          : 'bg-zinc-950/45 border-white/5 text-zinc-500 opacity-65 cursor-not-allowed'
                        : isSel
                          ? isNightmare
                            ? 'bg-[#250a14]/95 border-rose-500 text-rose-50 cursor-pointer'
                            : 'bg-zinc-900/95 border-rose-500/80 text-white cursor-pointer'
                          : isNightmare
                            ? 'bg-[#18070d]/90 border-rose-700/55 text-rose-100 hover:border-rose-400 cursor-pointer'
                            : 'bg-zinc-950/75 border-white/10 text-zinc-300 hover:border-white/25 cursor-pointer'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className={`font-display text-lg tracking-wide flex items-center gap-2 ${isNightmare ? 'text-rose-300' : ''}`}>
                        {!unlocked && <Lock className="w-4 h-4 text-rose-400/70 shrink-0" />}
                        {preset.title}
                        {isNightmare && (
                          <span className="text-[9px] font-mono-num uppercase tracking-[0.16em] px-1.5 py-0.5 rounded bg-rose-950 border border-rose-500/45 text-rose-300">
                            Especial
                          </span>
                        )}
                      </span>
                      {unlocked ? (
                        <span className="font-mono-num text-[11px] text-zinc-400 shrink-0">
                          {done ? 'Concluída' : 'Disponível'} ·{' '}
                          <span className={progress.seenNightTutorials?.includes(n) ? 'text-emerald-400' : 'text-amber-300'}>
                            {progress.seenNightTutorials?.includes(n) ? 'Tutorial visto' : 'Com tutorial'}
                          </span>
                        </span>
                      ) : (
                        <span className="font-mono-num text-[11px] text-rose-300/80 flex items-center gap-1 shrink-0">
                          <Lock className="w-3 h-3" />
                          Vença a Noite {n - 1}
                        </span>
                      )}
                    </div>
                    <p className={`text-xs mt-0.5 ${unlocked ? (isNightmare ? 'text-rose-200/80' : 'text-zinc-400') : isNightmare ? 'text-rose-300/45' : 'text-zinc-600'}`}>
                      {unlocked
                        ? preset.subtitle
                        : isNightmare
                          ? 'Noite especial bloqueada — vença a Noite 5 para desbloquear.'
                          : `Bloqueada — vença a Noite ${n - 1} para desbloquear.`}
                    </p>
                    {unlocked && (
                      <p className={`text-[10px] font-mono-num mt-1 ${isNightmare ? 'text-rose-300/85' : 'text-amber-300/75'}`}>
                        {NIGHT_RULES[n].personality}
                      </p>
                    )}
                  </button>
                );
              })}

              <div className="pt-1 flex items-center justify-between text-xs text-zinc-400 bg-zinc-950/70 border border-white/10 rounded-lg px-4 py-2.5">
                <span>Duração da noite (12:00 AM – 6:00 AM)</span>
                <span className="font-mono-num text-amber-300 font-semibold">6 minutos fixos</span>
              </div>
            </div>
          )}

          {tab === 'custom' && (
            <div className="space-y-2 bg-zinc-950/85 border border-white/10 rounded-lg p-3">
              {CHARACTER_ORDER.map((id) => {
                const cfg = CHARACTER_CONFIGS[id];
                const lvl = progress.customLevels[id] ?? 10;
                return (
                  <div key={id} className="flex items-center justify-between gap-3 py-1">
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-zinc-100 truncate">{cfg.name}</p>
                      <p className="text-[11px] text-zinc-500 truncate">{cfg.role}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <input
                        type="range"
                        min={0}
                        max={20}
                        value={lvl}
                        onChange={(e) =>
                          onUpdateCustomLevels({ ...progress.customLevels, [id]: Number(e.target.value) })
                        }
                        className="w-28 accent-rose-500 cursor-pointer"
                      />
                      <span className="font-mono-num text-xs text-amber-300 w-6 text-right">{lvl}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'roster' && <CharacterGallery3D achievementsData={achievementsData} />}

          {tab === 'achievements' && <AchievementsTab data={achievementsData} />}

          {tab === 'controls' && (
            <div className="space-y-2 bg-zinc-950/85 border border-white/10 rounded-lg p-3">
              {KEYBIND_LABELS.map((item) => {
                const active = listeningKey === item.key;
                return (
                  <div key={item.key} className="flex items-center justify-between text-xs py-1">
                    <span className="text-zinc-300">{item.label}</span>
                    <button
                      onClick={() => setListeningKey(active ? null : item.key)}
                      onKeyDown={(e) => active && handleKeyCapture(e, item.key)}
                      className={`font-mono-num px-3 py-1 rounded border text-[11px] cursor-pointer ${
                        active
                          ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                          : 'bg-zinc-900 border-white/15 text-zinc-100 hover:border-white/35'
                      }`}
                    >
                      {active ? 'Pressione...' : formatKeyLabel(progress.settings.keybinds[item.key])}
                    </button>
                  </div>
                );
              })}
              <div className="border-t border-white/10 pt-2.5 mt-2 flex items-center justify-between text-xs">
                <span className="text-zinc-300">Sensibilidade do mouse</span>
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min={0.4}
                    max={2.2}
                    step={0.1}
                    value={progress.settings.mouseSensitivity}
                    onChange={(e) =>
                      onUpdateSettings({ ...progress.settings, mouseSensitivity: Number(e.target.value) })
                    }
                    className="w-24 accent-rose-500 cursor-pointer"
                  />
                  <span className="font-mono-num text-zinc-300 w-8 text-right">
                    {progress.settings.mouseSensitivity.toFixed(1)}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs pt-1">
                <span className="text-zinc-300">Volume geral</span>
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={progress.settings.volume}
                    onChange={(e) =>
                      onUpdateSettings({ ...progress.settings, volume: Number(e.target.value) })
                    }
                    className="w-24 accent-amber-400 cursor-pointer"
                  />
                  <button
                    onClick={toggleMute}
                    className="p-1.5 rounded bg-zinc-900 border border-white/15 text-zinc-200 hover:text-white cursor-pointer"
                    title="Silenciar / Ativar áudio"
                  >
                    {progress.settings.muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* Voz do Locutor */}
              <div className="border-t border-white/10 pt-2.5 mt-2 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <div>
                    <p className="font-medium text-zinc-200">Voz do Locutor</p>
                    <p className="text-[10px] text-zinc-500">Narra tutoriais, alertas e avisos em português.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const next = progress.settings.narratorEnabled === false;
                      onUpdateSettings({ ...progress.settings, narratorEnabled: next });
                      if (!next) narrator.stop();
                    }}
                    className={`px-2.5 py-1 rounded border text-[11px] font-medium cursor-pointer transition-colors ${
                      progress.settings.narratorEnabled !== false
                        ? 'bg-sky-600/90 border-sky-400 text-white'
                        : 'bg-zinc-900 border-white/15 text-zinc-400 hover:text-white'
                    }`}
                  >
                    {progress.settings.narratorEnabled !== false ? 'Ligado' : 'Desligado'}
                  </button>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-300">Velocidade da fala</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min={0.85}
                      max={1.25}
                      step={0.05}
                      value={progress.settings.narratorRate ?? 1.02}
                      onChange={(e) =>
                        onUpdateSettings({ ...progress.settings, narratorRate: Number(e.target.value) })
                      }
                      className="w-24 accent-sky-400 cursor-pointer"
                    />
                    <span className="font-mono-num text-zinc-300 w-9 text-right">
                      {(progress.settings.narratorRate ?? 1.02).toFixed(2)}x
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => narrator.speakTest()}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-zinc-900 border border-sky-400/35 text-[11px] text-sky-300 hover:border-sky-300 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  Testar voz do locutor
                </button>
              </div>

              {/* Slot opcional para substituir o áudio padrão da Lixeira Freddy */}
              <div className="border-t border-white/10 pt-2.5 mt-2 space-y-1.5">
                <p className="text-xs font-medium text-zinc-200">Áudio da Lixeira Freddy Fazbear</p>
                <p className="text-[11px] text-zinc-500 leading-snug">
                  Por padrão usa o áudio configurado da Lixeira Freddy Fazbear. Se desejar, você pode trocar por outro arquivo local:
                </p>
                <div className="flex items-center gap-2 pt-0.5">
                  <label className="flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-zinc-900 border border-white/15 text-[11px] text-zinc-200 hover:border-amber-400/60 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    Carregar áudio
                    <input
                      type="file"
                      accept="audio/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0] ?? null;
                        if (f) onSetCustomFreddyAudio(f);
                      }}
                    />
                  </label>
                  {progress.settings.customFreddyAudioName && (
                    <button
                      onClick={() => onSetCustomFreddyAudio(null)}
                      className="flex items-center gap-1 px-2 py-1.5 rounded bg-zinc-900 border border-white/10 text-[11px] text-zinc-400 hover:text-white cursor-pointer"
                      title="Restaurar áudio padrão da Lixeira Freddy"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Padrão
                    </button>
                  )}
                </div>
                <p className="text-[10px] font-mono-num text-amber-300/80 truncate">
                  Ativo: {progress.settings.customFreddyAudioName ?? 'Freddy Fazbear (áudio padrão)'}
                </p>
              </div>

              {/* Prévia do guarda noturno (sem rosto — consistente com as mãos em primeira pessoa) */}
              <div className="border-t border-white/10 pt-2.5 mt-2 flex items-center gap-3">
                <div className="w-14 h-14 rounded-lg bg-[#0d111a] border border-white/10 flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 64 64" className="w-12 h-12">
                    <ellipse cx="32" cy="18" rx="11" ry="4" fill="#1e293b" />
                    <path d="M22 18 Q32 8 42 18 Z" fill="#0f172a" stroke="#334155" strokeWidth="1" />
                    <circle cx="32" cy="25" r="8" fill="#171923" />
                    <path d="M16 58 L20 38 Q32 33 44 38 L48 58 Z" fill="#1e2536" stroke="#3b465e" strokeWidth="1" />
                    <rect x="29.5" y="38" width="5" height="12" rx="1" fill="#334155" />
                    <circle cx="19" cy="52" r="4.5" fill="#27272a" stroke="#52525b" strokeWidth="1" />
                    <circle cx="45" cy="52" r="4.5" fill="#27272a" stroke="#52525b" strokeWidth="1" />
                    <rect x="44" y="42" width="4" height="10" rx="1" fill="#fbbf24" />
                  </svg>
                </div>
                <div>
                  <p className="text-xs font-medium text-zinc-200">Protagonista: Guarda Noturno</p>
                  <p className="text-[11px] text-zinc-400 leading-snug">
                    Silhueta anônima (sem rosto pessoal) com jaqueta escura, luvas táteis e lanterna — combinando com suas mãos em 1ª pessoa.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Rodapé / Botão Jogar */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            disabled={
              tab !== 'custom' &&
              !isNightUnlocked(effectiveNight, progress.completedNights, progress.nightmareUnlocked)
            }
            onClick={() =>
              tab === 'custom'
                ? onStartNight('custom', progress.customLevels, NIGHT_CONFIG.defaultNightDurationSec)
                : onStartNight(effectiveNight, undefined, NIGHT_CONFIG.defaultNightDurationSec)
            }
            className={`flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg disabled:bg-zinc-800 disabled:text-zinc-500 disabled:cursor-not-allowed font-display text-base sm:text-xl tracking-wide transition-colors cursor-pointer whitespace-nowrap ${
              activeMode === '2d'
                ? 'bg-amber-500 hover:bg-amber-400 text-zinc-950'
                : 'bg-rose-600 hover:bg-rose-500 text-white'
            }`}
          >
            <Play className="w-5 h-5 fill-current" />
            {tab === 'custom'
              ? `Noite Personalizada (${activeMode.toUpperCase()})`
              : effectiveNight === 6
                ? `NIGHTMARE NIGHT (${activeMode.toUpperCase()})`
                : `Jogar Noite ${effectiveNight} (${activeMode.toUpperCase()})`}
          </button>
          {progress.gatolaDiscovered && onStartGatolaRematch && (
            <button
              type="button"
              onClick={onStartGatolaRematch}
              className="px-4 py-3 rounded-lg bg-[#1d070e] border border-red-500/75 hover:bg-red-950 text-red-200 font-display text-base tracking-wide transition-colors cursor-pointer whitespace-nowrap"
              title="Revanche secreta contra o Gatola da Cartola"
            >
              🎩 Revanche do Gatola
            </button>
          )}
          <button
            onClick={toggleMute}
            className="p-3 rounded-lg bg-zinc-900/90 border border-white/15 text-zinc-200 hover:text-white cursor-pointer"
            title={progress.settings.muted ? 'Ativar áudio' : 'Silenciar'}
          >
            {progress.settings.muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>
          <button
            onClick={onOpenGuide}
            className="p-3 rounded-lg bg-zinc-900/90 border border-amber-400/35 text-amber-300 hover:text-amber-200 hover:border-amber-400/70 cursor-pointer"
            title="Guia e Tutoriais"
          >
            <BookOpen className="w-5 h-5" />
          </button>
          <button
            onClick={() => setTab('controls')}
            className="p-3 rounded-lg bg-zinc-900/90 border border-white/15 text-zinc-200 hover:text-white cursor-pointer"
            title="Configurações"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
