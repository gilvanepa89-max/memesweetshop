/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  AlertTriangle,
  BookOpen,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  Flashlight,
  Hand,
  HeartPulse,
  Lock,
  Package,
  PackageSearch,
  PauseCircle,
  ShieldAlert,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { formatKeyLabel, isNightUnlocked } from '../game/storage';
import { DYNAMIC_TUTORIAL_ORDER, DYNAMIC_TUTORIALS, NIGHT_TUTORIALS } from '../game/tutorials';
import {
  DynamicTutorialId,
  DynamicTutorialState,
  Keybinds,
  NightId,
  NightTutorialState,
  TutorialStepDef,
} from '../game/types';

interface NightTutorialCardProps {
  tutorial: NightTutorialState;
  keybinds: Keybinds;
  narratorSpeaking?: boolean;
  onSpeak?: () => void;
  onStopSpeak?: () => void;
  onNext: () => void;
  onPrev: () => void;
  onSkip: () => void;
}

const renderStepVisual = (step: TutorialStepDef, keybinds: Keybinds) => {
  if (step.image) {
    return (
      <div className="w-16 h-16 rounded-lg bg-zinc-900 border border-white/15 overflow-hidden shrink-0 flex items-center justify-center p-1">
        <img src={step.image} alt={step.title} className="w-full h-full object-contain" />
      </div>
    );
  }

  const iconMap: Record<TutorialStepDef['visualKind'], React.FC<{ className?: string }>> = {
    controls: Compass,
    interact: Hand,
    inventory: Package,
    camera: Camera,
    vitals: HeartPulse,
    storage: PackageSearch,
    events: Flashlight,
    strawberry: AlertTriangle,
    combo: ShieldAlert,
    sabotage: Lock,
    advanced: Volume2,
    finale: Sparkles,
  };
  const Icon = iconMap[step.visualKind] ?? BookOpen;

  if (step.visualKind === 'controls') {
    return (
      <div className="w-16 h-16 rounded-lg bg-zinc-900 border border-white/15 shrink-0 flex flex-col items-center justify-center gap-0.5 font-mono-num text-[9px] text-amber-300">
        <span className="px-1.5 py-0.5 rounded bg-zinc-800 border border-white/15">{formatKeyLabel(keybinds.forward)}</span>
        <div className="flex gap-0.5">
          <span className="px-1 py-0.5 rounded bg-zinc-800 border border-white/15">{formatKeyLabel(keybinds.left)}</span>
          <span className="px-1 py-0.5 rounded bg-zinc-800 border border-white/15">{formatKeyLabel(keybinds.backward)}</span>
          <span className="px-1 py-0.5 rounded bg-zinc-800 border border-white/15">{formatKeyLabel(keybinds.right)}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-16 h-16 rounded-lg bg-zinc-900 border border-amber-400/25 shrink-0 flex items-center justify-center">
      <Icon className="w-7 h-7 text-amber-300" />
    </div>
  );
};

/**
 * Cartão interativo discreto dos tutoriais de cada uma das 5 noites.
 * Posicionado no topo-esquerdo abaixo da barra principal para deixar o cenário 3D visível
 * enquanto o jogador testa controles com o tempo e ataques pausados!
 */
export const NightTutorialCard: React.FC<NightTutorialCardProps> = ({
  tutorial,
  keybinds,
  narratorSpeaking,
  onSpeak,
  onStopSpeak,
  onNext,
  onPrev,
  onSkip,
}) => {
  const isLast = tutorial.stepIndex >= tutorial.totalSteps - 1;
  const requiresAction = tutorial.step.actionKind !== 'none';

  return (
    <div className="fixed top-[110px] sm:top-[88px] left-3 sm:left-3.5 z-30 w-[390px] max-w-[calc(100vw-24px)] max-h-[calc(100dvh-130px)] overflow-y-auto pointer-events-auto">
      <div className="bg-[#0b0d14]/96 border border-amber-400/55 rounded-xl p-3.5 sm:p-4 shadow-2xl">
        {/* Cabeçalho */}
        <div className="flex items-start justify-between gap-2 mb-2.5">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-mono-num tracking-[0.18em] uppercase text-amber-300 font-semibold">
                {tutorial.nightId === 6 ? 'NIGHTMARE NIGHT' : `Noite ${tutorial.nightId}`} · Passo {tutorial.stepIndex + 1}/{tutorial.totalSteps}
              </span>
              <span className="inline-flex items-center gap-1 text-[9px] font-mono-num text-emerald-300 bg-emerald-950/80 border border-emerald-400/35 px-1.5 py-0.5 rounded">
                <PauseCircle className="w-2.5 h-2.5" />
                Seguro
              </span>
            </div>
            <h3 className="font-display text-lg text-white leading-tight mt-1">{tutorial.step.title}</h3>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {onSpeak && (
              <button
                type="button"
                onClick={narratorSpeaking ? onStopSpeak : onSpeak}
                className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-1 rounded border transition-colors cursor-pointer whitespace-nowrap ${
                  narratorSpeaking
                    ? 'bg-sky-600/90 border-sky-400 text-white'
                    : 'bg-zinc-900 border-white/15 text-sky-300 hover:border-sky-400/60'
                }`}
                title={narratorSpeaking ? 'Parar narração' : 'Ouvir o locutor'}
              >
                {narratorSpeaking ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                {narratorSpeaking ? 'Parar' : 'Ouvir'}
              </button>
            )}
            <button
              onClick={onSkip}
              className="text-[11px] text-zinc-400 hover:text-white px-2 py-1 rounded hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
            >
              Pular
            </button>
          </div>
        </div>

        {/* Conteúdo + visual */}
        <div className="flex items-start gap-3">
          {renderStepVisual(tutorial.step, keybinds)}
          <div className="min-w-0 flex-1 space-y-1.5">
            <p className="text-xs text-zinc-200 leading-relaxed">{tutorial.step.body}</p>
            {tutorial.step.tip && (
              <p className="text-[11px] text-amber-200/80 leading-snug">{tutorial.step.tip}</p>
            )}
          </div>
        </div>

        {/* Objetivo interativo (quando houver ação prática) */}
        {requiresAction && tutorial.step.goalLabel && (
          <div
            className={`mt-3 rounded-lg px-3 py-1.5 border flex items-center justify-between text-[11px] ${
              tutorial.stepCompleted
                ? 'bg-emerald-950/80 border-emerald-400/60 text-emerald-200'
                : 'bg-zinc-900/90 border-amber-400/35 text-amber-200'
            }`}
          >
            <span className="flex items-center gap-1.5 font-medium">
              {tutorial.stepCompleted ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0 animate-pulse" />
              )}
              {tutorial.stepCompleted ? 'Ação concluída!' : tutorial.step.goalLabel}
            </span>
          </div>
        )}

        {/* Progresso e botões */}
        <div className="mt-3.5 pt-2.5 border-t border-white/10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            {Array.from({ length: tutorial.totalSteps }).map((_, i) => (
              <span
                key={i}
                className={`h-1.5 rounded-full transition-all ${
                  i === tutorial.stepIndex
                    ? 'w-4 bg-amber-400'
                    : i < tutorial.stepIndex
                      ? 'w-1.5 bg-emerald-400/80'
                      : 'w-1.5 bg-zinc-700'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={onPrev}
              disabled={tutorial.stepIndex === 0}
              className="p-1.5 rounded-md bg-zinc-900 border border-white/10 text-zinc-300 hover:text-white disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
              aria-label="Passo anterior"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onNext}
              className="flex items-center gap-1 px-3 py-1.5 rounded-md bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-xs cursor-pointer transition-colors"
            >
              {isLast ? 'Concluir' : 'Próximo'}
              {!isLast && <ChevronRight className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface DynamicTutorialCardProps {
  tutorial: DynamicTutorialState;
  narratorSpeaking?: boolean;
  onSpeak?: () => void;
  onStopSpeak?: () => void;
  onDismiss: () => void;
}

/**
 * Cartão contextual de primeiro encontro (tempo e ataques pausados!).
 * Mostra: Identificar, Sinais, Reagir e Evitar — sem entregar segredos ocultos.
 */
export const DynamicTutorialCard: React.FC<DynamicTutorialCardProps> = ({
  tutorial,
  narratorSpeaking,
  onSpeak,
  onStopSpeak,
  onDismiss,
}) => {
  const { def } = tutorial;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/68 p-3 sm:p-5 safe-area-pad pointer-events-auto">
      <div
        className="w-full max-w-lg max-h-[92dvh] overflow-y-auto rounded-xl bg-[#0b0d14] border-2 p-4 sm:p-5 shadow-2xl"
        style={{ borderColor: def.accentColor }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {def.image ? (
              <div className="w-16 h-16 rounded-lg bg-zinc-900 border border-white/15 p-1 shrink-0 flex items-center justify-center">
                <img src={def.image} alt={def.title} className="w-full h-full object-contain" />
              </div>
            ) : (
              <div className="w-16 h-16 rounded-lg bg-zinc-900 border border-white/15 shrink-0 flex items-center justify-center">
                <BookOpen className="w-7 h-7" style={{ color: def.accentColor }} />
              </div>
            )}
            <div>
              <span className="inline-flex items-center gap-1 text-[10px] font-mono-num uppercase tracking-[0.16em] text-emerald-300">
                <PauseCircle className="w-3 h-3" />
                {tutorial.isReplay ? 'Consulta do Guia' : 'Primeiro Encontro · Tempo Pausado'}
              </span>
              <h3 className="font-display text-2xl text-white leading-tight mt-0.5">{def.title}</h3>
              <p className="text-xs text-zinc-400">{def.subtitle}</p>
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          <div className="bg-zinc-900/80 border border-white/10 rounded-lg p-2.5">
            <p className="text-[10px] uppercase tracking-[0.16em] text-zinc-400 flex items-center gap-1 font-semibold">
              <Eye className="w-3 h-3" />
              Identificar
            </p>
            <p className="text-zinc-200 mt-1 leading-snug">{def.identify}</p>
          </div>
          <div className="bg-zinc-900/80 border border-white/10 rounded-lg p-2.5">
            <p className="text-[10px] uppercase tracking-[0.16em] text-sky-300 flex items-center gap-1 font-semibold">
              <Volume2 className="w-3 h-3" />
              Sinais
            </p>
            <p className="text-zinc-200 mt-1 leading-snug">{def.signals}</p>
          </div>
          <div className="bg-emerald-950/45 border border-emerald-500/35 rounded-lg p-2.5">
            <p className="text-[10px] uppercase tracking-[0.16em] text-emerald-300 flex items-center gap-1 font-semibold">
              <CheckCircle2 className="w-3 h-3" />
              Como Reagir
            </p>
            <p className="text-zinc-100 mt-1 leading-snug">{def.react}</p>
          </div>
          <div className="bg-rose-950/45 border border-rose-500/35 rounded-lg p-2.5">
            <p className="text-[10px] uppercase tracking-[0.16em] text-rose-300 flex items-center gap-1 font-semibold">
              <AlertTriangle className="w-3 h-3" />
              Evitar
            </p>
            <p className="text-zinc-100 mt-1 leading-snug">{def.avoid}</p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2 min-w-0">
            {onSpeak && (
              <button
                type="button"
                onClick={narratorSpeaking ? onStopSpeak : onSpeak}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors shrink-0 ${
                  narratorSpeaking
                    ? 'bg-sky-600 border-sky-400 text-white'
                    : 'bg-zinc-900 border-white/15 text-sky-300 hover:border-sky-400/60'
                }`}
              >
                {narratorSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                {narratorSpeaking ? 'Parar locutor' : 'Ouvir explicação'}
              </button>
            )}
            <p className="text-[10px] text-zinc-500 hidden sm:block truncate">
              Consulte novamente pelo botão Guia [?].
            </p>
          </div>
          <button
            onClick={onDismiss}
            className="px-5 py-2 rounded-lg text-xs font-semibold text-zinc-950 cursor-pointer transition-opacity hover:opacity-90 shrink-0"
            style={{ backgroundColor: def.accentColor }}
          >
            Entendi [Enter]
          </button>
        </div>
      </div>
    </div>
  );
};

interface TutorialGuideModalProps {
  seenIds: string[];
  seenNightIds: number[];
  completedNights: number[];
  nightmareUnlocked?: boolean;
  inGame: boolean;
  onSelectNightTutorial: (nightId: Exclude<NightId, 'custom'>) => void;
  onSelectDynamicTutorial: (id: DynamicTutorialId) => void;
  onClose: () => void;
}

/**
 * Guia consultável a qualquer momento no Menu ou durante o jogo.
 * Personagens ainda não encontrados ficam ocultos ("Ainda não descoberto") para preservar surpresas!
 * Noites 1–5 liberadas diretamente; Noite 6 (NIGHTMARE NIGHT) desbloqueada ao vencer a Noite 5.
 */
export const TutorialGuideModal: React.FC<TutorialGuideModalProps> = ({
  seenIds,
  seenNightIds,
  completedNights,
  nightmareUnlocked,
  inGame,
  onSelectNightTutorial,
  onSelectDynamicTutorial,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-5 safe-area-pad pointer-events-auto">
      <div className="w-full max-w-2xl max-h-[88dvh] flex flex-col rounded-xl bg-[#0c0e15] border border-white/15 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-amber-300" />
            <h3 className="font-display text-xl text-white tracking-wide">Guia e Tutoriais</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer"
            aria-label="Fechar guia"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5">
          {/* Tutoriais das 5 noites */}
          <div>
            <p className="text-[10px] tracking-[0.2em] uppercase text-zinc-400 font-semibold mb-2">
              Tutoriais por Noite (Rever a qualquer momento)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {([1, 2, 3, 4, 5, 6] as const).map((n) => {
                const nt = NIGHT_TUTORIALS[n];
                const seen = seenNightIds.includes(n);
                const unlocked = isNightUnlocked(n, completedNights, nightmareUnlocked);
                const isNightmare = n === 6;
                return (
                  <button
                    key={n}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => {
                      if (!unlocked) return;
                      onSelectNightTutorial(n);
                      onClose();
                    }}
                    className={`text-left p-3 rounded-lg border transition-colors ${
                      unlocked
                        ? isNightmare
                          ? 'bg-rose-950/35 border-rose-500/45 hover:border-rose-400 cursor-pointer'
                          : 'bg-zinc-950/90 border-white/10 hover:border-amber-400/60 cursor-pointer'
                        : 'bg-zinc-950/40 border-white/5 opacity-55 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-xs font-semibold flex items-center gap-1.5 ${isNightmare ? 'text-rose-200' : 'text-white'}`}>
                        {!unlocked && <Lock className="w-3 h-3 text-zinc-500 shrink-0" />}
                        {nt.title}
                      </span>
                      {unlocked ? (
                        <span
                          className={`text-[9px] font-mono-num px-1.5 py-0.5 rounded shrink-0 ${
                            seen ? 'bg-emerald-950 text-emerald-300' : isNightmare ? 'bg-rose-900/70 text-rose-200' : 'bg-zinc-800 text-zinc-400'
                          }`}
                        >
                          {seen ? 'Visto' : 'Novo'}
                        </span>
                      ) : (
                        <span className="text-[9px] font-mono-num px-1.5 py-0.5 rounded bg-zinc-900 text-rose-300/80 shrink-0">
                          Vença a Noite {n - 1}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-zinc-400 mt-0.5 leading-snug">
                      {unlocked ? nt.subtitle : `Desbloqueado ao concluir a Noite ${n - 1}.`}
                    </p>
                  </button>
                );
              })}
            </div>
            {!inGame && (
              <p className="text-[10px] text-amber-300/80 mt-2">
                Dica: clicar em um tutorial aqui no menu inicia a respectiva noite com o tutorial aberto.
              </p>
            )}
          </div>

          {/* Cartões dinâmicos descobertos */}
          <div>
            <p className="text-[10px] tracking-[0.2em] uppercase text-zinc-400 font-semibold mb-2">
              Encontros e Mecânicas (Sem Spoilers)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {DYNAMIC_TUTORIAL_ORDER.map((id) => {
                const def = DYNAMIC_TUTORIALS[id];
                const unlocked = Boolean(def.alwaysInGuide || seenIds.includes(id));
                return (
                  <button
                    key={id}
                    disabled={!unlocked}
                    onClick={() => {
                      if (!unlocked) return;
                      onSelectDynamicTutorial(id);
                      onClose();
                    }}
                    className={`text-left p-2.5 rounded-lg border flex items-center gap-2.5 transition-colors ${
                      unlocked
                        ? 'bg-zinc-950/90 border-white/10 hover:border-white/30 cursor-pointer'
                        : 'bg-zinc-950/40 border-white/5 opacity-60 cursor-not-allowed'
                    }`}
                  >
                    <div className={`w-9 h-9 rounded bg-zinc-900 border border-white/10 flex items-center justify-center shrink-0 overflow-hidden ${unlocked && def.isApparition ? 'p-0' : 'p-0.5'}`}>
                      {unlocked && def.image ? (
                        <img
                          src={def.image}
                          alt={def.title}
                          className={`w-full h-full ${def.isApparition ? 'object-cover grayscale contrast-125' : 'object-contain'}`}
                        />
                      ) : unlocked ? (
                        <BookOpen className="w-4 h-4 text-zinc-300" />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-zinc-600" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-zinc-100 truncate">
                        {unlocked ? def.title : 'Encontro não descoberto'}
                      </p>
                      <p className="text-[10px] text-zinc-500 truncate">
                        {unlocked ? def.subtitle : 'Jogue para desbloquear esta ficha'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
