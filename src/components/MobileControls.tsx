/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { Flashlight, Hand, Swords, Camera, Package } from 'lucide-react';

function detectTouchDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const coarse =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;
  const touchCap =
    'ontouchstart' in window || (navigator.maxTouchPoints ?? 0) > 0;
  const smallViewport = window.innerWidth <= 920;
  return Boolean(coarse || (touchCap && smallViewport));
}

/** Detecta se o dispositivo tem tela sensível ao toque (celular ou tablet). */
export function useIsTouchDevice(): boolean {
  const [isTouch, setIsTouch] = useState<boolean>(() => detectTouchDevice());

  useEffect(() => {
    const check = () => setIsTouch(detectTouchDevice());
    check();
    window.addEventListener('resize', check);
    window.addEventListener('orientationchange', check);
    return () => {
      window.removeEventListener('resize', check);
      window.removeEventListener('orientationchange', check);
    };
  }, []);

  return isTouch;
}

interface TouchJoystickProps {
  onMove: (x: number, y: number) => void;
  size?: number;
  label?: string;
}

/** Joystick analógico suave com suporte multi-touch (não trava o olhar com o outro dedo). */
export const TouchJoystick: React.FC<TouchJoystickProps> = ({
  onMove,
  size = 112,
  label = 'MOVER',
}) => {
  const padRef = useRef<HTMLDivElement | null>(null);
  const activePointerRef = useRef<number | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const maxR = size * 0.34;

  const updateFromPointer = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setKnob({ x: dx, y: dy });
    onMove(dx / maxR, dy / maxR);
  };

  const reset = () => {
    activePointerRef.current = null;
    setKnob({ x: 0, y: 0 });
    onMove(0, 0);
  };

  return (
    <div
      ref={padRef}
      style={{ width: size, height: size, touchAction: 'none' }}
      onPointerDown={(e) => {
        e.stopPropagation();
        e.currentTarget.setPointerCapture?.(e.pointerId);
        activePointerRef.current = e.pointerId;
        updateFromPointer(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (activePointerRef.current !== e.pointerId) return;
        e.stopPropagation();
        updateFromPointer(e.clientX, e.clientY);
      }}
      onPointerUp={(e) => {
        if (activePointerRef.current !== e.pointerId) return;
        e.stopPropagation();
        reset();
      }}
      onPointerCancel={(e) => {
        if (activePointerRef.current !== e.pointerId) return;
        reset();
      }}
      className="relative rounded-full bg-zinc-950/65 border-2 border-white/25 flex items-center justify-center select-none pointer-events-auto"
    >
      <div
        className="w-11 h-11 rounded-full bg-white/30 border border-white/60 shadow-md"
        style={{
          transform: `translate(${knob.x}px, ${knob.y}px)`,
        }}
      />
      <span className="absolute -bottom-5 text-[9px] font-mono-num tracking-[0.18em] text-zinc-300/80 pointer-events-none">
        {label}
      </span>
    </div>
  );
};

interface MobileGameControlsProps {
  mode: '3d' | '2d';
  flashlightOn?: boolean;
  onMove: (x: number, y: number) => void;
  onInteract: () => void;
  onFlashlight: () => void;
  onAction?: () => void;
  onCamera?: () => void;
  onInventory?: () => void;
}

/** Conjunto compacto de controles touch para celular e tablet em Modo 3D e Modo 2D. */
export const MobileGameControls: React.FC<MobileGameControlsProps> = ({
  mode,
  flashlightOn = true,
  onMove,
  onInteract,
  onFlashlight,
  onAction,
  onCamera,
  onInventory,
}) => {
  return (
    <div className="fixed inset-x-0 bottom-[78px] sm:bottom-[86px] px-4 flex items-end justify-between pointer-events-none z-30">
      <div className="pb-2">
        <TouchJoystick onMove={onMove} size={104} />
      </div>

      <div className="grid grid-cols-2 gap-2 pointer-events-auto">
        {onCamera && (
          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              onCamera();
            }}
            className="w-13 h-13 rounded-full bg-zinc-950/80 border border-sky-400/60 text-sky-200 flex flex-col items-center justify-center active:scale-95"
            aria-label="Câmeras"
          >
            <Camera className="w-4 h-4" />
            <span className="text-[8px] font-mono-num mt-0.5">CAM</span>
          </button>
        )}
        {onInventory && (
          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              onInventory();
            }}
            className="w-13 h-13 rounded-full bg-zinc-950/80 border border-zinc-400/60 text-zinc-100 flex flex-col items-center justify-center active:scale-95"
            aria-label="Mochila"
          >
            <Package className="w-4 h-4" />
            <span className="text-[8px] font-mono-num mt-0.5">ITEM</span>
          </button>
        )}
        <button
          type="button"
          onPointerDown={(e) => {
            e.stopPropagation();
            onFlashlight();
          }}
          className={`w-13 h-13 rounded-full border flex flex-col items-center justify-center active:scale-95 ${
            flashlightOn
              ? 'bg-amber-500/30 border-amber-300 text-amber-200'
              : 'bg-zinc-950/80 border-white/25 text-zinc-400'
          }`}
          aria-label="Lanterna"
        >
          <Flashlight className="w-4 h-4" />
          <span className="text-[8px] font-mono-num mt-0.5">LUZ</span>
        </button>
        <button
          type="button"
          onPointerDown={(e) => {
            e.stopPropagation();
            onInteract();
          }}
          className="w-13 h-13 rounded-full bg-emerald-600/35 border-2 border-emerald-300 text-emerald-100 flex flex-col items-center justify-center active:scale-95"
          aria-label="Interagir"
        >
          <Hand className="w-4 h-4" />
          <span className="text-[8px] font-mono-num mt-0.5">USAR</span>
        </button>
        {mode === '3d' && onAction && (
          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              onAction();
            }}
            className="col-span-2 h-11 rounded-full bg-rose-600/40 border border-rose-300 text-rose-100 flex items-center justify-center gap-1.5 text-xs font-semibold active:scale-95"
            aria-label="Soco"
          >
            <Swords className="w-4 h-4" />
            <span>SOCO</span>
          </button>
        )}
      </div>
    </div>
  );
};
