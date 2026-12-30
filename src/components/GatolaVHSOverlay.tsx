/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { GATOLA_IMAGE_URL } from '../game/audioCatalog';

interface GatolaVHSOverlayProps {
  mode: 'jumpscare' | 'gameover' | 'fake6am';
  subtitle?: string;
  onComplete?: () => void;
  onRetry?: () => void;
  onMenu?: () => void;
}

/**
 * Overlay cinematográfico VHS usando a foto oficial do Gatola da Cartola:
 * - 'fake6am': glitch de interrupção das 6:00 AM antes da entrada do chefe.
 * - 'jumpscare': zoom rápido + estática VHS + flash estourado.
 * - 'gameover': tela sombria com a imagem e botões de tentar novamente/menu.
 */
export const GatolaVHSOverlay: React.FC<GatolaVHSOverlayProps> = ({
  mode,
  subtitle,
  onComplete,
  onRetry,
  onMenu,
}) => {
  const [frame, setFrame] = useState(0);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    let raf = 0;
    let done = false;
    const start = performance.now();
    const tick = () => {
      const elapsed = (performance.now() - start) / 1000;
      setFrame(elapsed);
      if (mode === 'jumpscare' && elapsed >= 1.75) {
        if (!done) {
          done = true;
          onCompleteRef.current?.();
        }
        return;
      }
      if (mode === 'fake6am' && elapsed >= 2.8) {
        if (!done) {
          done = true;
          onCompleteRef.current?.();
        }
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [mode]);

  if (mode === 'fake6am') {
    const glitch = Math.sin(frame * 48) * 14;
    const flash = Math.sin(frame * 30) > 0.72;
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black overflow-hidden">
        <div
          className="text-center transition-transform duration-75"
          style={{ transform: `translateX(${glitch * (frame > 0.8 ? 1 : 0.1)}px)` }}
        >
          <p className="font-mono-num text-sm tracking-[0.28em] text-amber-300/90 uppercase">
            {frame > 1.2 ? 'ERR0 // 06:66 AM' : '06:00 AM'}
          </p>
          <h2
            className={`font-display text-6xl sm:text-8xl tracking-wide mt-2 ${
              flash ? 'text-red-500' : 'text-white'
            }`}
          >
            {frame > 1.3 ? 'SHOWTIME' : '6:00 AM!'}
          </h2>
          <p className="text-xs sm:text-sm text-zinc-300 mt-4 max-w-md px-4">
            {frame > 1.15
              ? 'O relógio parou. Alguém desligou as luzes...'
              : 'Você sobreviveu à sexta noite... espera aí!'}
          </p>
        </div>
        {/* Linhas de varredura VHS */}
        <div
          className="absolute inset-0 pointer-events-none opacity-35"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.08) 2px, transparent 2px, transparent 6px)',
          }}
        />
        {flash && <div className="absolute inset-0 bg-red-600/20 pointer-events-none" />}
      </div>
    );
  }

  if (mode === 'jumpscare') {
    const progress = Math.min(1, frame / 1.4);
    const scale = 1.0 + progress * 1.35 + Math.sin(frame * 62) * 0.08;
    const shakeX = Math.sin(frame * 80) * (18 + progress * 14);
    const shakeY = Math.cos(frame * 70) * (14 + progress * 10);
    const flash = Math.sin(frame * 45) > 0.72 || frame < 0.14;
    return (
      <div className="fixed inset-0 z-50 bg-black overflow-hidden flex items-center justify-center">
        {/* Camada RGB deslocada */}
        <img
          src={GATOLA_IMAGE_URL}
          alt="Gatola da Cartola"
          className="absolute w-[62vh] max-w-[92vw] h-auto object-contain opacity-65 mix-blend-screen"
          style={{
            transform: `translate(${shakeX + 12}px, ${shakeY}px) scale(${scale})`,
            filter: 'hue-rotate(-30deg) saturate(3) contrast(1.4)',
          }}
        />
        {/* Foto oficial principal em zoom rápido */}
        <img
          src={GATOLA_IMAGE_URL}
          alt="Gatola da Cartola"
          className="relative w-[62vh] max-w-[92vw] h-auto object-contain"
          style={{
            transform: `translate(${shakeX}px, ${shakeY}px) scale(${scale})`,
            filter: flash ? 'brightness(2.0) contrast(1.5)' : 'contrast(1.32) saturate(1.15)',
          }}
        />
        {/* Estática e linhas VHS */}
        <div
          className="absolute inset-0 pointer-events-none opacity-45"
          style={{
            backgroundImage:
              'repeating-linear-gradient(0deg, rgba(255,255,255,0.14) 0px, rgba(0,0,0,0.22) 2px, transparent 2px, transparent 5px)',
          }}
        />
        <div
          className="absolute inset-x-0 h-10 bg-white/15 pointer-events-none"
          style={{ top: `${(frame * 140) % 100}%` }}
        />
        {flash && <div className="absolute inset-0 bg-white/40 pointer-events-none" />}
        <div className="absolute inset-x-0 bottom-14 text-center px-4">
          <p className="font-display text-3xl sm:text-5xl text-red-500 drop-shadow-[0_2px_16px_rgba(0,0,0,0.95)] tracking-wide">
            {subtitle ?? 'O MESTRE MANDOU... MORRER!'}
          </p>
        </div>
      </div>
    );
  }

  // GAME OVER
  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center p-4 sm:p-6 overflow-y-auto safe-area-pad">
      <div
        className="absolute inset-0 pointer-events-none opacity-20"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.08) 1px, transparent 1px, transparent 4px)',
        }}
      />
      <div className="relative z-10 max-w-md w-full border border-red-500/55 bg-[#0e0709]/95 rounded-xl p-5 sm:p-6 text-center">
        <div className="w-32 h-32 sm:w-36 sm:h-36 mx-auto rounded-lg overflow-hidden border border-red-500/40 bg-black mb-4">
          <img
            src={GATOLA_IMAGE_URL}
            alt="Gatola da Cartola"
            className="w-full h-full object-cover object-top"
            style={{ filter: 'contrast(1.2)' }}
          />
        </div>
        <p className="font-mono-num text-xs tracking-[0.22em] uppercase text-red-400">
          O Prêmio é Sua Vida
        </p>
        <h2 className="font-display text-4xl sm:text-5xl text-white mt-1 tracking-wide">FIM DE SHOW</h2>
        <p className="text-xs sm:text-sm text-zinc-300 mt-2 leading-relaxed">
          {subtitle ?? 'A cortina se fecha e o monstro devora a plateia!'}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="px-5 py-2.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
            >
              Tentar Novamente
            </button>
          )}
          {onMenu && (
            <button
              type="button"
              onClick={onMenu}
              className="px-5 py-2.5 rounded-lg bg-zinc-900 border border-white/15 text-zinc-200 hover:text-white text-sm cursor-pointer whitespace-nowrap"
            >
              Menu Principal
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
