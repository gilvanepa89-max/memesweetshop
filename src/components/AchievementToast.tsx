/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Trophy } from 'lucide-react';
import { ACHIEVEMENT_RARITY_COLORS, ACHIEVEMENT_RARITY_LABELS } from '../game/achievements';
import { AchievementToastItem } from '../game/types';
import { AchievementIcon } from './AchievementIcon';

interface AchievementToastProps {
  items: AchievementToastItem[];
}

/**
 * Notificação não bloqueante exibida no canto superior direito/inferior direito
 * sem pausar o jogo, sem interromper minijogos e sem blur sobre o canvas WebGL.
 */
export const AchievementToast: React.FC<AchievementToastProps> = ({ items }) => {
  if (items.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-40 flex flex-col gap-2 pointer-events-none max-w-[320px] w-full"
      aria-live="polite"
    >
      {items.slice(0, 3).map((item) => {
        const rarityStyle = ACHIEVEMENT_RARITY_COLORS[item.rarity];
        return (
          <div
            key={item.id}
            className={`relative rounded-xl border ${rarityStyle.border} bg-[#0e1018] shadow-2xl px-3.5 py-3 overflow-hidden achievement-toast-in`}
          >
            <div className={`absolute inset-0 bg-gradient-to-r ${rarityStyle.glow} pointer-events-none`} />
            <div className="relative flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 ${rarityStyle.badge} ${rarityStyle.text}`}
              >
                <AchievementIcon icon={item.icon} className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-amber-300 font-semibold">
                  <Trophy className="w-3 h-3 shrink-0" />
                  <span>Conquista Desbloqueada</span>
                </div>
                <p className="text-sm font-semibold text-white truncate mt-0.5">{item.title}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`text-[10px] px-1.5 py-0.5 rounded border ${rarityStyle.badge}`}>
                    {ACHIEVEMENT_RARITY_LABELS[item.rarity]}
                  </span>
                  {item.secret && (
                    <span className="text-[10px] text-violet-300 font-medium">Segredo Revelado</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
