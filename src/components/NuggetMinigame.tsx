/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { NuggetEventState } from '../game/types';

interface NuggetMinigameProps {
  event: NuggetEventState;
  onPick: (index: number) => void;
}

const NUGGET_PATHS = [
  'M18,42 C14,22 28,10 50,12 C71,13 86,26 83,44 C80,62 67,72 47,70 C28,68 20,58 18,42 Z',
  'M20,38 C17,20 33,12 52,11 C74,10 84,24 81,42 C78,59 64,71 45,69 C26,67 21,54 20,38 Z',
  'M17,44 C15,24 31,11 49,13 C70,15 84,22 83,40 C82,58 68,71 49,70 C29,69 19,60 17,44 Z',
  'M21,40 C16,21 29,12 48,11 C69,10 86,25 82,46 C78,63 63,70 44,69 C28,68 24,56 21,40 Z',
];

/**
 * Bandeja de 12 nuggets em SVG orgânico com textura de empanado frito.
 * Sem imagem retangular transparente! Quando GEGAGEDIGEDAGEDAGO se disfarça,
 * os traços sutis do rosto ficam fundidos diretamente na própria crosta dourada.
 */
export const NuggetMinigame: React.FC<NuggetMinigameProps> = ({ event, onPick }) => {
  const ratio = Math.max(0, Math.min(1, event.timeLeft / Math.max(0.1, event.maxTime)));

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/76 p-3 sm:p-4 safe-area-pad">
      <div className="bg-[#17120e] border border-amber-500/40 rounded-xl p-3.5 sm:p-5 w-full max-w-[590px] max-h-[92dvh] overflow-y-auto">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="font-display text-xl sm:text-2xl tracking-wide text-amber-200">Bandeja de Nuggets</h2>
            <p className="text-[11px] sm:text-xs text-zinc-400">Escolha rapidamente um nugget seguro para o inventário.</p>
          </div>
          <span className="font-mono-num text-base sm:text-lg font-bold text-amber-400 shrink-0">{event.timeLeft.toFixed(1)}s</span>
        </div>

        <div className="h-1.5 w-full bg-zinc-800 rounded overflow-hidden mb-3 sm:mb-4">
          <div
            className="h-full bg-amber-400 transition-all duration-100"
            style={{ width: `${ratio * 100}%` }}
          />
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 sm:gap-3 bg-[#241b14] p-2.5 sm:p-3 rounded-lg border border-amber-900/40">
          {event.options.map((opt) => {
            const path = NUGGET_PATHS[opt.shapeVariant % NUGGET_PATHS.length];
            const gid = `nugget_grad_${opt.index}`;
            const fid = `nugget_crumb_${opt.index}`;
            const s = opt.seed;
            // Pequenos pontos determinísticos de crosta frita para todos os 12 nuggets
            const crumbs = Array.from({ length: 14 }).map((_, k) => ({
              x: 24 + ((Math.sin((k + 1) * 19.3 + s * 31.7) * 0.5 + 0.5) * 52),
              y: 18 + ((Math.cos((k + 1) * 13.7 + s * 47.1) * 0.5 + 0.5) * 44),
              r: 1.2 + ((k + opt.index) % 3) * 0.85,
              dark: k % 2 === 0,
            }));

            return (
              <button
                key={opt.index}
                onClick={() => onPick(opt.index)}
                className="group relative h-[76px] sm:h-[98px] rounded-lg bg-[#1d1610] border border-white/10 hover:border-amber-400/75 flex items-center justify-center cursor-pointer transition-colors overflow-hidden"
              >
                <svg
                  viewBox="0 0 100 82"
                  className="w-[84px] h-[70px] transition-transform group-hover:scale-105"
                  style={{
                    transform: `rotate(${opt.rotationDeg}deg) scale(${opt.scaleX}, ${opt.scaleY})`,
                    filter: `brightness(${1 + opt.tintOffset})`,
                  }}
                >
                  <defs>
                    <radialGradient id={gid} cx="36%" cy="32%" r="70%">
                      <stop offset="0%" stopColor="#efb555" />
                      <stop offset="52%" stopColor="#c57f26" />
                      <stop offset="88%" stopColor="#8d4e14" />
                      <stop offset="100%" stopColor="#69350b" />
                    </radialGradient>
                    <filter id={fid} x="-15%" y="-15%" width="130%" height="130%">
                      <feTurbulence type="fractalNoise" baseFrequency="0.16" numOctaves="3" seed={opt.index + 3} result="noise" />
                      <feDisplacementMap in="SourceGraphic" in2="noise" scale="3.4" />
                    </filter>
                  </defs>

                  {/* Sombra da bandeja */}
                  <ellipse cx="52" cy="70" rx="30" ry="7" fill="rgba(0,0,0,0.45)" />

                  {/* Silhueta frita orgânica */}
                  <path d={path} fill={`url(#${gid})`} filter={`url(#${fid})`} stroke="#5a2e09" strokeWidth="1.4" />

                  {/* Brilho de óleo quente */}
                  <ellipse cx="38" cy="26" rx="14" ry="6" fill="rgba(255,228,160,0.22)" />

                  {/* Textura de farelos tostados */}
                  {crumbs.map((c, idx) => (
                    <circle
                      key={idx}
                      cx={c.x}
                      cy={c.y}
                      r={c.r}
                      fill={c.dark ? 'rgba(90,42,8,0.34)' : 'rgba(252,211,115,0.28)'}
                    />
                  ))}

                  {/* Disfarce sutil na própria textura do empanado (SEM caixa retangular de imagem!) */}
                  {opt.isImpostor && (
                    <g opacity="0.46">
                      {/* Sobrancelhas retas típicas */}
                      <path d="M33,31 L45,29.5" stroke="#4a2408" strokeWidth="2.1" strokeLinecap="round" />
                      <path d="M54,29.5 L66,31" stroke="#4a2408" strokeWidth="2.1" strokeLinecap="round" />
                      {/* Olhos semicerrados fundidos em cor de crosta escura/clara */}
                      <ellipse cx="39" cy="36" rx="5.2" ry="2.7" fill="#d9a151" stroke="#4a2408" strokeWidth="1.1" />
                      <ellipse cx="60" cy="36" rx="5.2" ry="2.7" fill="#d9a151" stroke="#4a2408" strokeWidth="1.1" />
                      <circle cx="39.5" cy="36" r="1.6" fill="#3a1c06" />
                      <circle cx="60.5" cy="36" r="1.6" fill="#3a1c06" />
                      {/* Sorriso enviesado sutil */}
                      <path
                        d="M38,53 Q50,56.5 62,49.5"
                        fill="none"
                        stroke="#4a2408"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                      />
                      <path d="M64,46.5 Q64.5,51.5 62.5,55.5" fill="none" stroke="#5b2c0a" strokeWidth="1.2" strokeLinecap="round" />
                    </g>
                  )}
                </svg>

                <span className="absolute bottom-1 right-2 font-mono-num text-[10px] text-zinc-500">
                  #{opt.index + 1}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
