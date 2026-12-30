/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Heart, Hammer, Hand } from 'lucide-react';
import { StrawberryEventState } from '../game/types';

interface StrawberryCombatProps {
  event: StrawberryEventState;
  playerHp: number;
  onPunch: () => void;
  onUseCrowbar: () => void;
}

/**
 * Painel inferior semi-transparente para manter o Strawberry Elephant 3D
 * claramente visível em primeiro plano durante todo o combate!
 */
export const StrawberryCombat: React.FC<StrawberryCombatProps> = ({
  event,
  playerHp,
  onPunch,
  onUseCrowbar,
}) => {
  return (
    <div className="fixed inset-x-0 bottom-20 sm:bottom-6 z-30 flex justify-center px-3 sm:px-4 safe-area-pad pointer-events-none">
      <div className="bg-[#180c10]/90 border border-rose-500/65 rounded-xl p-4 sm:p-5 w-full max-w-[520px] pointer-events-auto">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl text-rose-400 tracking-wide leading-none">
              Strawberry Elephant
            </h2>
            <p className="text-[11px] text-zinc-300 mt-1">
              Soco: <strong className="text-white">50% acerto</strong> · erro tira{' '}
              <strong className="text-rose-300">50% vida</strong>
            </p>
          </div>
          <div className="text-right font-mono-num">
            <p className="text-[10px] text-zinc-400 uppercase">Tentativas</p>
            <p className="text-base font-bold text-amber-300">
              {event.attemptsLeft}/{event.maxAttempts}
            </p>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <div>
            <div className="flex justify-between text-[11px] text-rose-200 mb-1">
              <span>Elefante</span>
              <span className="font-mono-num">{event.enemyHp}%</span>
            </div>
            <div className="h-2.5 w-full bg-zinc-900 rounded overflow-hidden">
              <div
                className="h-full bg-rose-600 transition-all duration-150"
                style={{ width: `${(event.enemyHp / Math.max(1, event.maxHp)) * 100}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-[11px] text-zinc-200 mb-1">
              <span className="flex items-center gap-1">
                <Heart className="w-3 h-3 text-emerald-400" /> Sua Vida
              </span>
              <span className="font-mono-num">{playerHp}%</span>
            </div>
            <div className="h-2.5 w-full bg-zinc-900 rounded overflow-hidden">
              <div
                className={`h-full transition-all duration-150 ${playerHp <= 50 ? 'bg-rose-500' : 'bg-emerald-500'}`}
                style={{ width: `${playerHp}%` }}
              />
            </div>
          </div>
        </div>

        {event.lastResult && (
          <p className="text-xs font-medium text-amber-300 text-center mt-2.5">{event.lastResult}</p>
        )}

        <div className="mt-3.5 grid grid-cols-2 gap-2.5">
          <button
            onClick={onPunch}
            disabled={event.attemptsLeft <= 0}
            className="py-3 rounded-lg bg-rose-600 hover:bg-rose-500 disabled:bg-zinc-800 text-white font-display text-lg tracking-wide flex items-center justify-center gap-2 cursor-pointer"
          >
            <Hand className="w-4 h-4" />
            Soco (50%)
          </button>

          <button
            onClick={onUseCrowbar}
            disabled={!event.hasCrowbar}
            className={`py-3 rounded-lg border font-medium text-xs flex items-center justify-center gap-1.5 ${
              event.hasCrowbar
                ? 'bg-amber-600 hover:bg-amber-500 border-amber-300 text-white cursor-pointer'
                : 'bg-zinc-900/75 border-white/10 text-zinc-500 cursor-not-allowed'
            }`}
          >
            <Hammer className="w-4 h-4" />
            {event.hasCrowbar ? 'Usar Pé de Cabra' : 'Sem Pé de Cabra'}
          </button>
        </div>
      </div>
    </div>
  );
};
