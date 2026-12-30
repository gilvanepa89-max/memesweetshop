/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ShieldAlert, Waves, Swords } from 'lucide-react';
import { SkibidiEventState } from '../game/types';

interface SkibidiMinigameProps {
  event: SkibidiEventState;
  onChoose: (mode: 'fight' | 'flush') => void;
  onFightHit: () => void;
  onFlushPress: () => void;
}

export const SkibidiMinigame: React.FC<SkibidiMinigameProps> = ({
  event,
  onChoose,
  onFightHit,
  onFlushPress,
}) => {
  const phaseColor =
    event.phase === 'vulnerable'
      ? 'bg-emerald-950/90 border-emerald-400 text-emerald-200'
      : event.phase === 'attack'
        ? 'bg-rose-950/90 border-rose-400 text-rose-200'
        : 'bg-amber-950/90 border-amber-400/70 text-amber-200';

  const phaseLabel =
    event.phase === 'vulnerable'
      ? 'ABERTO! GOLPEIE AGORA!'
      : event.phase === 'attack'
        ? 'ATACANDO — ESPERE!'
        : 'OBSERVE A GUARDA...';

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/74 p-3 sm:p-4 safe-area-pad">
      <div className="bg-[#0d141c] border border-sky-400/50 rounded-xl p-4 sm:p-6 w-full max-w-[475px] max-h-[92dvh] overflow-y-auto">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-sky-400" />
            <h2 className="font-display text-2xl text-white tracking-wide">Skibidi Toilet!</h2>
          </div>
          <span className="font-mono-num text-base font-bold text-amber-300">{event.timeLeft.toFixed(1)}s</span>
        </div>

        {event.mode === 'choose' && (
          <div className="space-y-3 mt-4">
            <p className="text-sm text-zinc-300">
              Ele surgiu do vaso sanitário! Escolha como enfrentar:
            </p>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                onClick={() => onChoose('fight')}
                className="flex flex-col items-center gap-2 p-4 rounded-lg bg-zinc-900 border border-rose-500/55 hover:bg-rose-950/60 text-white cursor-pointer transition-colors"
              >
                <Swords className="w-6 h-6 text-rose-400" />
                <span className="font-display text-lg">Lutar</span>
                <span className="text-[11px] text-zinc-400 text-center">Acerte no momento certo — clicar cedo dá dano!</span>
              </button>
              <button
                onClick={() => onChoose('flush')}
                className="flex flex-col items-center gap-2 p-4 rounded-lg bg-zinc-900 border border-sky-500/55 hover:bg-sky-950/60 text-white cursor-pointer transition-colors"
              >
                <Waves className="w-6 h-6 text-sky-400" />
                <span className="font-display text-lg">Descarga</span>
                <span className="text-[11px] text-zinc-400 text-center">3 estágios consecutivos de pressão</span>
              </button>
            </div>
          </div>
        )}

        {event.mode === 'fight' && (
          <div className="space-y-3.5 mt-4">
            <div>
              <div className="flex justify-between text-xs text-zinc-300 mb-1">
                <span>Resistência do Skibidi</span>
                <span className="font-mono-num">
                  {event.enemyHp}% {event.combo > 0 ? `· Combo ${event.combo}x` : ''}
                </span>
              </div>
              <div className="h-3 w-full bg-zinc-800 rounded overflow-hidden">
                <div
                  className="h-full bg-rose-500 transition-all duration-100"
                  style={{ width: `${(event.enemyHp / Math.max(1, event.maxHp)) * 100}%` }}
                />
              </div>
            </div>

            <div className={`border rounded-md px-3 py-2 text-center text-xs font-semibold tracking-wide ${phaseColor}`}>
              {phaseLabel}
            </div>

            {/* Barra de precisão do golpe */}
            <div className="relative h-7 w-full bg-zinc-900 border border-white/15 rounded overflow-hidden">
              <div
                className="absolute top-0 bottom-0 bg-emerald-500/45 border-x border-emerald-300"
                style={{
                  left: `${event.strikeSweetMin * 100}%`,
                  width: `${(event.strikeSweetMax - event.strikeSweetMin) * 100}%`,
                }}
              />
              <div
                className="absolute top-0 bottom-0 w-1.5 bg-white shadow"
                style={{ left: `calc(${event.strikeCursor * 100}% - 3px)` }}
              />
            </div>

            {event.lastFeedback && (
              <p className="text-xs text-amber-200 text-center font-medium">{event.lastFeedback}</p>
            )}

            <button
              onClick={onFightHit}
              className={`w-full py-4 rounded-lg active:scale-[0.98] font-display text-2xl text-white tracking-wide cursor-pointer transition-colors ${
                event.phase === 'vulnerable'
                  ? 'bg-emerald-600 hover:bg-emerald-500'
                  : 'bg-zinc-700 hover:bg-zinc-600'
              }`}
            >
              GOLPEAR! [ESPAÇO]
            </button>
          </div>
        )}

        {event.mode === 'flush' && (
          <div className="space-y-4 mt-4">
            <div className="flex items-center justify-between text-xs text-zinc-300">
              <span>Estágio da válvula</span>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3].map((st) => (
                  <span
                    key={st}
                    className={`px-2 py-0.5 rounded font-mono-num text-[11px] font-bold border ${
                      event.flushStage > st
                        ? 'bg-emerald-600 border-emerald-300 text-white'
                        : event.flushStage === st
                          ? 'bg-sky-600 border-sky-300 text-white'
                          : 'bg-zinc-900 border-white/10 text-zinc-500'
                    }`}
                  >
                    {st}
                  </span>
                ))}
              </div>
            </div>

            <div className="h-2.5 w-full bg-zinc-800 rounded overflow-hidden">
              <div
                className="h-full bg-sky-400 transition-all duration-100"
                style={{ width: `${event.flushProgress}%` }}
              />
            </div>

            <div className="relative h-8 w-full bg-zinc-900 border border-white/15 rounded overflow-hidden">
              <div
                className="absolute top-0 bottom-0 bg-sky-500/50 border-x border-sky-300"
                style={{
                  left: `${event.flushTargetMin * 100}%`,
                  width: `${(event.flushTargetMax - event.flushTargetMin) * 100}%`,
                }}
              />
              <div
                className="absolute top-0 bottom-0 w-1.5 bg-white shadow"
                style={{ left: `calc(${event.indicatorPos * 100}% - 3px)` }}
              />
            </div>

            {event.lastFeedback && (
              <p className="text-xs text-sky-200 text-center font-medium">{event.lastFeedback}</p>
            )}

            <button
              onClick={onFlushPress}
              className="w-full py-4 rounded-lg bg-sky-600 hover:bg-sky-500 active:scale-[0.98] font-display text-2xl text-white tracking-wide cursor-pointer transition-transform"
            >
              SOLTAR PRESSÃO! [ESPAÇO]
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
