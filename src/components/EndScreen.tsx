/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { RotateCcw, Home, Trophy, ArrowRight } from 'lucide-react';
import { GamePhase, HudSnapshot } from '../game/types';

interface EndScreenProps {
  snap: HudSnapshot;
  onRetry: () => void;
  onMenu: () => void;
  onNextNight?: () => void;
}

export const EndScreen: React.FC<EndScreenProps> = ({ snap, onRetry, onMenu, onNextNight }) => {
  if (snap.phase === GamePhase.JUMPSCARE) {
    const isApparition = snap.deathKind === 'apparition';
    return (
      <div
        className={`fixed inset-0 z-40 pointer-events-none border-[10px] ${
          isApparition ? 'border-zinc-300/80 bg-zinc-950/20' : 'border-rose-600/80'
        }`}
      >
        <div className="absolute inset-x-0 bottom-10 text-center">
          <p className="font-display text-4xl text-white tracking-wider uppercase drop-shadow">
            {snap.killerName}
          </p>
        </div>
      </div>
    );
  }

  if (snap.phase === GamePhase.GAME_OVER) {
    const isApparition = snap.deathKind === 'apparition';
    const titleByKind: Record<typeof snap.deathKind, string> = {
      character: snap.killerName || 'DERROTA',
      apparition: 'Presença Desconhecida',
      hunger: 'Fome Esgotada',
      thirst: 'Desidratação',
      bathroom: 'Banheiro (100%)',
      health: 'Saúde Zerada',
    };
    const borderClass = isApparition
      ? 'bg-[#09090b] border-zinc-400/60'
      : snap.deathKind === 'hunger'
        ? 'bg-[#141008] border-amber-500/55'
        : snap.deathKind === 'thirst'
          ? 'bg-[#091217] border-sky-400/55'
          : snap.deathKind === 'bathroom'
            ? 'bg-[#120d17] border-violet-400/55'
            : 'bg-[#120d11] border-rose-500/50';
    const accentClass = isApparition
      ? 'text-zinc-300'
      : snap.deathKind === 'hunger'
        ? 'text-amber-300'
        : snap.deathKind === 'thirst'
          ? 'text-sky-300'
          : snap.deathKind === 'bathroom'
            ? 'text-violet-300'
            : 'text-rose-300';

    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/88 p-4 sm:p-6 safe-area-pad">
        <div className={`max-w-md w-full border rounded-xl p-5 sm:p-7 text-center ${borderClass}`}>
          <p className={`font-mono-num text-xs tracking-[0.22em] uppercase ${accentClass}`}>
            {snap.timeLabel}
          </p>
          <h2 className="font-display text-4xl sm:text-5xl text-white mt-1 tracking-wide">GAME OVER</h2>
          <p className={`text-sm font-semibold mt-3 ${accentClass}`}>{titleByKind[snap.deathKind]}</p>
          <p className="text-xs text-zinc-300 mt-1 leading-relaxed">{snap.deathReason}</p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            <button
              onClick={onRetry}
              className="flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-sm font-medium cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reiniciar Noite
            </button>
            <button
              onClick={onMenu}
              className="flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-lg bg-zinc-900 border border-white/15 text-zinc-200 hover:text-white text-sm cursor-pointer"
            >
              <Home className="w-4 h-4" />
              Menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (snap.phase === GamePhase.VICTORY) {
    const isNightmare = snap.nightId === 6;
    const unlockedNightmare = snap.nightId === 5;
    const canAdvance = typeof snap.nightId === 'number' && snap.nightId < 6 && Boolean(onNextNight);
    const nextNightNum = typeof snap.nightId === 'number' ? snap.nightId + 1 : null;
    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/85 p-6">
        <div
          className={`max-w-md w-full border rounded-xl p-7 text-center ${
            isNightmare
              ? 'bg-[#1a060e] border-rose-500/70'
              : 'bg-[#0f1612] border-emerald-400/55'
          }`}
        >
          <Trophy className={`w-10 h-10 mx-auto mb-2 ${isNightmare ? 'text-rose-400' : 'text-amber-300'}`} />
          <h2 className={`font-display text-5xl tracking-wide ${isNightmare ? 'text-rose-300' : 'text-amber-300'}`}>
            6:00 AM!
          </h2>
          <p className="text-sm text-zinc-200 mt-2">
            Você sobreviveu à{' '}
            {snap.nightId === 'custom'
              ? 'Noite Personalizada'
              : isNightmare
                ? 'NIGHTMARE NIGHT'
                : `Noite ${snap.nightId}`}{' '}
            do MEME SWEET SHOP!
          </p>
          {unlockedNightmare && (
            <p className="text-xs font-mono-num text-rose-300 mt-2 font-semibold">
              SEXTA NOITE DESBLOQUEADA: NIGHTMARE NIGHT!
            </p>
          )}
          {!unlockedNightmare && canAdvance && nextNightNum && (
            <p className="text-xs font-mono-num text-emerald-300 mt-2">
              Noite {nextNightNum} disponível!
            </p>
          )}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            {canAdvance && nextNightNum && (
              <button
                onClick={onNextNight}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer ${
                  nextNightNum === 6
                    ? 'bg-rose-600 hover:bg-rose-500 text-white'
                    : 'bg-amber-500 hover:bg-amber-400 text-zinc-950'
                }`}
              >
                {nextNightNum === 6 ? 'NIGHTMARE NIGHT' : `Próxima Noite (${nextNightNum})`}
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={onRetry}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Jogar Novamente
            </button>
            <button
              onClick={onMenu}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-zinc-900 border border-white/15 text-zinc-200 hover:text-white text-sm cursor-pointer"
            >
              <Home className="w-4 h-4" />
              Menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};
