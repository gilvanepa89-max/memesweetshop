/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Trash2, X } from 'lucide-react';
import { NIGHT_CONFIG } from '../game/config';
import { InventoryItem, ItemType } from '../game/types';

interface InventoryModalProps {
  items: InventoryItem[];
  equippedSlot: number;
  onUse: (idx: number) => void;
  onDiscard: (idx: number) => void;
  onClose: () => void;
}

const ItemIcon: React.FC<{ type: ItemType; contaminated?: boolean }> = ({ type, contaminated }) => {
  if (type === ItemType.MILKSHAKE) {
    // Diferença sutil na tonalidade da bebida contaminada — zero aviso textual!
    const liquid = contaminated ? '#8e63cc' : '#f182ba';
    const top = contaminated ? '#a67de0' : '#f9a8d4';
    return (
      <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0">
        <path d="M10 13 L26 13 L23 31 L13 31 Z" fill={liquid} stroke="#fff" strokeWidth="1.2" opacity="0.95" />
        <path d="M9 13 Q18 6 27 13 Z" fill={top} />
        <line x1="21" y1="5" x2="18" y2="14" stroke="#e2e8f0" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="15" cy="21" r="1.4" fill="rgba(255,255,255,0.45)" />
        <circle cx="20" cy="25" r="1.1" fill="rgba(255,255,255,0.4)" />
      </svg>
    );
  }
  if (type === ItemType.NUGGETS) {
    return (
      <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0">
        <path d="M7 19 C7 11 13 8 20 9 C27 10 30 15 29 21 C28 27 22 29 15 28 C9 27 7 23 7 19 Z" fill="#d98a2b" stroke="#7c3d0c" strokeWidth="1.4" />
        <circle cx="14" cy="16" r="1.6" fill="#f7ca6e" opacity="0.6" />
        <circle cx="22" cy="21" r="1.4" fill="#8b4513" opacity="0.55" />
      </svg>
    );
  }
  if (type === ItemType.WATER) {
    return (
      <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0">
        <rect x="13" y="5" width="10" height="4" rx="1" fill="#0ea5e9" />
        <rect x="10" y="10" width="16" height="21" rx="3" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.2" />
        <rect x="10" y="17" width="16" height="6" fill="#0284c7" opacity="0.85" />
      </svg>
    );
  }
  if (type === ItemType.CROWBAR) {
    return (
      <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0">
        <path d="M9 28 L22 11 C25 7 29 8 29 12" fill="none" stroke="#dc2626" strokeWidth="4.2" strokeLinecap="round" />
        <path d="M9 28 L13 24" stroke="#991b1b" strokeWidth="4.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (type === ItemType.KEY) {
    return (
      <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0">
        <circle cx="13" cy="18" r="6" fill="none" stroke="#eab308" strokeWidth="3.2" />
        <path d="M19 18 L30 18 M25 18 L25 23 M29 18 L29 22" stroke="#eab308" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0">
      <path d="M12 10 L24 10 L27 29 L9 29 Z" fill="#3f3f46" stroke="#71717a" strokeWidth="1.2" />
      <path d="M14 10 Q18 5 22 10" fill="none" stroke="#a1a1aa" strokeWidth="2" />
    </svg>
  );
};

export const InventoryModal: React.FC<InventoryModalProps> = ({
  items,
  equippedSlot,
  onUse,
  onDiscard,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/72 p-3 sm:p-4 safe-area-pad">
      <div className="bg-[#11131a] border border-white/15 rounded-xl p-4 sm:p-5 w-full max-w-[480px] max-h-[92dvh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-display text-2xl text-white tracking-wide">Inventário</h2>
            <p className="text-xs text-zinc-400 font-mono-num">
              {items.length} / {NIGHT_CONFIG.maxInventorySlots} slots ocupados
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded bg-zinc-900 border border-white/10 text-zinc-300 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2">
          {Array.from({ length: NIGHT_CONFIG.maxInventorySlots }).map((_, idx) => {
            const it = items[idx];
            if (!it) {
              return (
                <div
                  key={idx}
                  className="h-[54px] rounded-lg border border-dashed border-white/10 bg-zinc-950/50 flex items-center px-4 text-xs text-zinc-600"
                >
                  Slot {idx + 1} vazio
                </div>
              );
            }

            return (
              <div
                key={it.id}
                className={`h-[58px] rounded-lg border px-3 flex items-center justify-between gap-3 ${
                  equippedSlot === idx ? 'bg-zinc-800/90 border-amber-400/70' : 'bg-zinc-900/80 border-white/10'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded bg-zinc-950/80 border border-white/10 flex items-center justify-center shrink-0">
                    <ItemIcon type={it.type} contaminated={it.contaminated} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">{it.label}</p>
                    <p className="text-[11px] text-zinc-400 font-mono-num">Slot {idx + 1}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => onUse(idx)}
                    className="px-3 py-1.5 rounded bg-amber-600 hover:bg-amber-500 text-white text-xs font-medium cursor-pointer"
                  >
                    {it.type === ItemType.CROWBAR || it.type === ItemType.KEY ? 'Equipar' : 'Usar'}
                  </button>
                  <button
                    onClick={() => onDiscard(idx)}
                    className="p-1.5 rounded bg-zinc-950 border border-white/10 text-zinc-400 hover:text-rose-400 cursor-pointer"
                    title="Descartar item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
