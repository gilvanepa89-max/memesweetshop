/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { CheckCircle2, Lock, Trophy } from 'lucide-react';
import {
  ACHIEVEMENT_CATEGORY_LABELS,
  ACHIEVEMENT_CATEGORY_ORDER,
  ACHIEVEMENT_RARITY_COLORS,
  ACHIEVEMENT_RARITY_LABELS,
  getAchievementsSummary,
} from '../game/achievements';
import { AchievementCategory, AchievementsSaveData } from '../game/types';
import { AchievementIcon } from './AchievementIcon';

interface AchievementsTabProps {
  data: AchievementsSaveData;
}

type FilterValue = 'all' | AchievementCategory;

function formatUnlockDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

export const AchievementsTab: React.FC<AchievementsTabProps> = ({ data }) => {
  const [filter, setFilter] = useState<FilterValue>('all');
  const summary = useMemo(() => getAchievementsSummary(data), [data]);

  const filteredItems = useMemo(() => {
    const list =
      filter === 'all' ? summary.items : summary.items.filter((item) => item.def.category === filter);
    return [...list].sort((a, b) => Number(b.unlocked) - Number(a.unlocked));
  }, [summary.items, filter]);

  return (
    <div className="space-y-3">
      {/* Cabeçalho resumo */}
      <div className="bg-zinc-950/90 border border-white/10 rounded-lg p-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-amber-500/15 border border-amber-400/40 flex items-center justify-center text-amber-300 shrink-0">
              <Trophy className="w-4.5 h-4.5" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-zinc-400">Progresso Geral</p>
              <p className="font-display text-xl text-white leading-tight">
                {summary.unlockedCount}{' '}
                <span className="text-zinc-500 text-base">/ {summary.totalCount} conquistas</span>
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="font-mono-num text-2xl font-semibold text-amber-300 leading-none">
              {summary.percent}%
            </p>
            <p className="text-[11px] text-zinc-500 mt-1">
              {summary.totalCount - summary.unlockedCount} bloqueada(s)
            </p>
          </div>
        </div>
        <div className="mt-3 h-2 w-full rounded-full bg-zinc-900 border border-white/5 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-400 transition-all duration-300"
            style={{ width: `${summary.percent}%` }}
          />
        </div>
      </div>

      {/* Filtros por categoria */}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
            filter === 'all'
              ? 'bg-rose-600 border-rose-500 text-white'
              : 'bg-zinc-950/80 border-white/10 text-zinc-400 hover:text-white'
          }`}
        >
          Todas ({summary.unlockedCount}/{summary.totalCount})
        </button>
        {ACHIEVEMENT_CATEGORY_ORDER.map((cat) => {
          const catItems = summary.items.filter((i) => i.def.category === cat);
          const catUnlocked = catItems.filter((i) => i.unlocked).length;
          const active = filter === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                active
                  ? 'bg-rose-600 border-rose-500 text-white'
                  : 'bg-zinc-950/80 border-white/10 text-zinc-400 hover:text-white'
              }`}
            >
              {ACHIEVEMENT_CATEGORY_LABELS[cat]} ({catUnlocked}/{catItems.length})
            </button>
          );
        })}
      </div>

      {/* Grade de conquistas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {filteredItems.map((item) => {
          const rarityStyle = ACHIEVEMENT_RARITY_COLORS[item.def.rarity];
          const progressPct =
            item.goal && item.goal > 0 ? Math.min(100, Math.round((item.current / item.goal) * 100)) : 0;

          return (
            <div
              key={item.def.id}
              className={`relative rounded-lg border p-3 transition-colors overflow-hidden ${
                item.unlocked
                  ? `bg-zinc-900/90 ${rarityStyle.border}`
                  : 'bg-zinc-950/75 border-white/8 opacity-85'
              }`}
            >
              {item.unlocked && (
                <div className={`absolute inset-0 bg-gradient-to-br ${rarityStyle.glow} pointer-events-none`} />
              )}

              <div className="relative flex items-start gap-2.5">
                <div
                  className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 ${
                    item.unlocked
                      ? `${rarityStyle.badge} ${rarityStyle.text}`
                      : 'bg-zinc-900 border-white/10 text-zinc-500'
                  }`}
                >
                  <AchievementIcon icon={item.hiddenSecret ? 'secret_lock' : item.def.icon} className="w-5 h-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p
                      className={`text-xs font-semibold leading-snug ${
                        item.unlocked ? 'text-white' : 'text-zinc-300'
                      }`}
                    >
                      {item.hiddenSecret ? '???' : item.def.title}
                    </p>
                    {item.unlocked ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-zinc-600 shrink-0 mt-0.5" />
                    )}
                  </div>

                  <p className="text-[11px] text-zinc-400 leading-snug mt-0.5">
                    {item.hiddenSecret ? 'Segredo não descoberto.' : item.def.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-1.5 mt-2">
                    <span
                      className={`text-[10px] font-medium px-1.5 py-0.5 rounded border ${rarityStyle.badge}`}
                    >
                      {ACHIEVEMENT_RARITY_LABELS[item.def.rarity]}
                    </span>
                    <span className="text-[10px] text-zinc-500">
                      {ACHIEVEMENT_CATEGORY_LABELS[item.def.category]}
                    </span>
                    {item.unlocked && item.unlockedAt && (
                      <span className="text-[10px] font-mono-num text-emerald-400/90 ml-auto">
                        {formatUnlockDate(item.unlockedAt)}
                      </span>
                    )}
                  </div>

                  {!item.hiddenSecret && item.goal !== null && (
                    <div className="mt-2">
                      <div className="flex justify-between text-[10px] font-mono-num text-zinc-400 mb-1">
                        <span>Progresso</span>
                        <span className={item.unlocked ? 'text-emerald-300' : 'text-zinc-300'}>
                          {item.current} / {item.goal}
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-zinc-900 border border-white/5 overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${
                            item.unlocked ? 'bg-emerald-400' : rarityStyle.bar
                          }`}
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
