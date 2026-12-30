/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { GameAudio } from '../game/audio';
import { SubtitleEvent } from '../game/audioCatalog';

interface SubtitleBarProps {
  audio?: GameAudio | null;
}

/**
 * Faixa de legendas sincronizadas para todas as falas (áudio real ou efeito sintetizado).
 * Fica ancorada na parte inferior sem cobrir a área central de jogo nem a caixa Undertale.
 */
export const SubtitleBar: React.FC<SubtitleBarProps> = ({ audio }) => {
  const [sub, setSub] = useState<SubtitleEvent | null>(null);

  useEffect(() => {
    const unsub = GameAudio.subscribeSubtitles((ev) => {
      setSub(ev);
    });
    return () => {
      unsub();
    };
  }, [audio]);

  useEffect(() => {
    if (!sub) return;
    const t = window.setTimeout(() => {
      setSub((curr) => (curr && curr.id === sub.id ? null : curr));
    }, sub.durationMs);
    return () => window.clearTimeout(t);
  }, [sub]);

  if (!sub) return null;

  const speakerColor =
    sub.tone === 'boss'
      ? 'text-red-400'
      : sub.tone === 'warning'
        ? 'text-amber-300'
        : sub.tone === 'secret'
          ? 'text-sky-300'
          : 'text-zinc-200';

  const borderColor =
    sub.tone === 'boss'
      ? 'border-red-500/60 bg-black/90'
      : sub.tone === 'warning'
        ? 'border-amber-400/45 bg-zinc-950/88'
        : sub.tone === 'secret'
          ? 'border-sky-400/45 bg-zinc-950/88'
          : 'border-white/15 bg-zinc-950/85';

  return (
    <div className="fixed inset-x-0 top-[104px] sm:top-auto sm:bottom-5 z-50 flex justify-center px-3 sm:px-4 pointer-events-none">
      <div
        role="status"
        aria-live="polite"
        className={`max-w-2xl rounded-lg border px-4 py-2 text-center shadow-lg transition-opacity duration-200 ${borderColor}`}
      >
        <p className="text-xs sm:text-sm leading-snug text-white">
          <span className={`font-semibold mr-2 ${speakerColor}`}>{sub.speaker}:</span>
          <span>&ldquo;{sub.text}&rdquo;</span>
        </p>
      </div>
    </div>
  );
};
