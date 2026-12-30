/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  Camera,
  Heart,
  Utensils,
  Droplets,
  Bath,
  Flashlight,
  Backpack,
  LogOut,
  Shield,
  Eye,
  KeyRound,
  PackageSearch,
  AlertTriangle,
  BookOpen,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatCountdown, NIGHT_CONFIG } from '../game/config';
import { MATEO_CLUE_NAME } from '../game/mapData';
import { formatKeyLabel } from '../game/storage';
import { HudSnapshot, ItemType, Keybinds } from '../game/types';
import { useIsTouchDevice } from './MobileControls';

interface HudOverlayProps {
  snap: HudSnapshot;
  keybinds: Keybinds;
  narratorEnabled: boolean;
  narratorSpeaking: boolean;
  onToggleNarrator: () => void;
  onToggleCamera: () => void;
  onToggleInventory: () => void;
  onSelectSlot: (idx: number) => void;
  onOpenGuide: () => void;
  onExitToMenu: () => void;
}

const ITEM_SHORT: Record<ItemType, string> = {
  [ItemType.NUGGETS]: 'Nugget',
  [ItemType.WATER]: 'Água',
  [ItemType.MILKSHAKE]: 'Shake',
  [ItemType.CROWBAR]: 'Pé Cabra',
  [ItemType.KEY]: 'Chave',
  [ItemType.TRASH]: 'Lixo',
};

export const HudOverlay: React.FC<HudOverlayProps> = ({
  snap,
  keybinds,
  narratorEnabled,
  narratorSpeaking,
  onToggleNarrator,
  onToggleCamera,
  onToggleInventory,
  onSelectSlot,
  onOpenGuide,
  onExitToMenu,
}) => {
  const isTouch = useIsTouchDevice();
  const activeMemes = snap.memesSoltos.filter((m) => m.status === 'roaming' || m.status === 'alert');
  const allies = snap.memesSoltos.filter((m) => m.status === 'ally');

  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-2 sm:p-3.5 safe-area-pad">
      {/* === PAINEL SUPERIOR (HORA · PEDIDO · TELA/CÂMERA · MS) === */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-wrap items-stretch gap-1.5 sm:gap-2 bg-[#0d0e14]/92 border border-white/15 rounded-lg px-2.5 sm:px-3.5 py-1.5 sm:py-2 pointer-events-auto max-w-full">
          {/* HORA */}
          <div className="pr-2.5 sm:pr-3.5 border-r border-white/10 min-w-[70px] sm:min-w-[92px]">
            <p className="text-[9px] sm:text-[10px] tracking-[0.18em] text-zinc-400 uppercase font-medium">Hora</p>
            <p className="font-mono-num text-sm sm:text-lg font-bold text-amber-300 leading-tight">{snap.timeLabel}</p>
            <p className={`text-[9px] sm:text-[10px] font-mono-num ${snap.isNightmare ? 'text-rose-400 font-semibold' : 'text-zinc-400'}`}>
              {snap.nightId === 'custom'
                ? 'Custom'
                : snap.nightId === 6
                  ? 'NIGHTMARE'
                  : `Noite ${snap.nightId}`}
            </p>
          </div>

          {/* PEDIDO */}
          <div className="px-2 sm:px-3 border-r border-white/10 min-w-[82px] sm:min-w-[136px]">
            <p className="text-[9px] sm:text-[10px] tracking-[0.18em] text-zinc-400 uppercase font-medium">Pedido</p>
            {snap.order.active ? (
              <div>
                <p className="font-mono-num text-xs sm:text-sm font-semibold text-rose-400 leading-tight">
                  {formatCountdown(snap.order.timeLeft)}
                </p>
                <p className="text-[10px] sm:text-[11px] text-zinc-300">
                  {snap.order.nuggetsDone ? '✓' : '○'} Nug · {snap.order.drinkDone ? '✓' : '○'} Beb
                </p>
              </div>
            ) : snap.order.completed ? (
              <p className="text-[11px] sm:text-xs font-medium text-emerald-400 mt-1">Concluído</p>
            ) : (
              <p className="text-[11px] sm:text-xs text-zinc-300 mt-1 font-mono-num">Às 3:00</p>
            )}
          </div>

          {/* TELA / CÂMERA */}
          <button
            onClick={onToggleCamera}
            className={`px-2.5 sm:px-3.5 rounded-md border flex items-center gap-1.5 sm:gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              snap.cameraOpen
                ? 'bg-sky-600 border-sky-400 text-white'
                : 'bg-zinc-900 border-white/15 text-zinc-100 hover:border-sky-400/70'
            }`}
          >
            <Camera className="w-4 h-4" />
            <div className="text-left">
              <p className="text-[9px] sm:text-[10px] tracking-[0.14em] uppercase opacity-80 leading-none">Câmera</p>
              <p className="font-mono-num text-[10px] sm:text-[11px] mt-0.5 leading-none hidden sm:block">[{formatKeyLabel(keybinds.camera)}]</p>
            </div>
          </button>

          {/* MS */}
          <div className="hidden lg:block pl-3 border-l border-white/10 min-w-[152px] max-w-[240px]">
            <p className="text-[10px] tracking-[0.22em] text-zinc-400 uppercase font-semibold">MS</p>
            <p className="text-xs font-semibold text-zinc-100 leading-tight mt-0.5 truncate">
              {activeMemes.length > 0
                ? `${activeMemes.length} ativo${activeMemes.length > 1 ? 's' : ''}: ${activeMemes
                    .map((m) => m.shortName)
                    .slice(0, 2)
                    .join(', ')}${activeMemes.length > 2 ? '…' : ''}`
                : 'Estabelecimento calmo'}
            </p>
            {allies.length > 0 && (
              <p className="text-[10px] text-emerald-400 leading-none mt-0.5">
                Aliado: {allies.map((a) => a.shortName).join(', ')}
              </p>
            )}
          </div>
        </div>

        {/* Sala atual e ações rápidas */}
        <div className="flex items-center gap-2 pointer-events-auto">
          <div className="bg-[#0d0e14]/90 border border-white/12 rounded-lg px-3 py-1.5 text-right hidden sm:block">
            <p className="text-[10px] text-zinc-400 uppercase tracking-[0.15em]">Local</p>
            <p className="text-xs font-medium text-zinc-100">{snap.currentRoomName}</p>
          </div>
          <button
            onClick={onToggleNarrator}
            className={`px-2.5 py-2 rounded-lg border flex items-center gap-1.5 text-xs cursor-pointer transition-colors ${
              narratorEnabled
                ? narratorSpeaking
                  ? 'bg-sky-600/90 border-sky-400 text-white'
                  : 'bg-[#0d0e14]/90 border-sky-400/45 text-sky-300 hover:border-sky-300'
                : 'bg-[#0d0e14]/90 border-white/12 text-zinc-500 hover:text-zinc-300'
            }`}
            title={narratorEnabled ? 'Desativar voz do locutor' : 'Ativar voz do locutor'}
          >
            {narratorEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span className="hidden md:inline">Locutor</span>
          </button>
          <button
            onClick={onOpenGuide}
            className="px-2.5 py-2 rounded-lg bg-[#0d0e14]/90 border border-white/12 text-amber-300 hover:border-amber-400/60 hover:text-amber-200 flex items-center gap-1.5 text-xs cursor-pointer"
            title="Guia e tutoriais (pausa o tempo)"
          >
            <BookOpen className="w-4 h-4" />
            <span className="hidden md:inline">Guia</span>
          </button>
          <button
            onClick={onExitToMenu}
            className="p-2.5 rounded-lg bg-[#0d0e14]/90 border border-white/12 text-zinc-300 hover:text-white cursor-pointer"
            title="Voltar ao menu"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Avisos contextuais breves */}
      <div className="flex flex-col items-center gap-2">
        {snap.oiiaEvent.active && (
          <div className="bg-amber-950/94 border border-amber-400/75 rounded-lg px-4 py-2 text-center">
            <p className="text-xs font-semibold text-amber-200">
              OIIAIOIIIAI · Alvo: {snap.oiiaEvent.targetName} · {snap.oiiaEvent.timeLeft.toFixed(1)}s
              {snap.oiiaEvent.type === 1 && ` · ${snap.oiiaEvent.distanceToPlayer.toFixed(1)}m`}
            </p>
            {snap.oiiaEvent.type === 1 && (
              <p className="text-[11px] text-amber-100/90 mt-0.5">
                {snap.inSafeStation
                  ? 'Protegido na estação principal!'
                  : 'Corra para a estação principal ou feche uma porta!'}
              </p>
            )}
          </div>
        )}

        {snap.freddyTrash.attacking && (
          <div
            className={`rounded-lg px-4 py-2 flex items-center gap-2 border ${
              snap.lookingAtWall
                ? 'bg-emerald-950/94 border-emerald-400/75 text-emerald-100'
                : 'bg-rose-950/94 border-rose-400/80 text-rose-100'
            }`}
          >
            <Eye className={`w-4 h-4 ${snap.lookingAtWall ? 'text-emerald-300' : 'text-rose-300'}`} />
            <p className="text-xs font-semibold">
              &quot;FRED FAZBEAR!&quot; —{' '}
              {snap.lookingAtWall
                ? 'Parede detectada! Mantenha o olhar até o 2º grito.'
                : `ENCARE UMA PAREDE DE PERTO! (${snap.freddyTrash.graceRemaining.toFixed(1)}s)`}
            </p>
          </div>
        )}

        {snap.apparition.active && (snap.apparition.phase === 'warning' || snap.apparition.phase === 'chase') && (
          <div className="bg-zinc-950/95 border border-zinc-400/70 rounded-lg px-4 py-2 text-center shadow-lg">
            <p className="text-xs font-semibold tracking-wider uppercase text-zinc-100">
              Presença Desconhecida · {snap.apparition.locationLabel}
            </p>
            <p className="text-[11px] text-zinc-300 mt-0.5">
              {snap.apparition.phase === 'chase'
                ? 'Ela está vindo!'
                : snap.apparition.isTutorial
                  ? `TUTORIAL: Fique parado e desligue a lanterna [${formatKeyLabel(keybinds.flashlight)}] (${Math.round(snap.apparition.obeyProgress * 100)}%)`
                  : `Fique parado e apague a lanterna [${formatKeyLabel(keybinds.flashlight)}]`}
            </p>
            {snap.apparition.phase === 'warning' && (
              <div className="mt-1.5 h-1 w-48 mx-auto bg-zinc-800 rounded overflow-hidden">
                <div
                  className="h-full bg-zinc-200 transition-all duration-100"
                  style={{ width: `${Math.round(snap.apparition.obeyProgress * 100)}%` }}
                />
              </div>
            )}
          </div>
        )}

        {snap.secretEncounter?.active && snap.secretEncounter.hint && (
          <div
            className={`rounded-lg px-3.5 py-1.5 border text-center max-w-md ${
              snap.secretEncounter.tone === 'alert'
                ? 'bg-rose-950/90 border-rose-400/60 text-rose-100'
                : snap.secretEncounter.tone === 'calm'
                  ? 'bg-amber-950/88 border-amber-300/50 text-amber-100'
                  : 'bg-zinc-950/90 border-white/25 text-zinc-200'
            }`}
          >
            <p className="text-[11px] font-medium">{snap.secretEncounter.hint}</p>
            {snap.secretEncounter.progress > 0.02 && (
              <div className="mt-1 h-1 w-40 mx-auto bg-black/50 rounded overflow-hidden">
                <div
                  className="h-full bg-amber-300 transition-all duration-100"
                  style={{ width: `${Math.round(snap.secretEncounter.progress * 100)}%` }}
                />
              </div>
            )}
          </div>
        )}

        {snap.storageIntroVisible && (
          <div className="bg-[#16150f]/94 border border-amber-400/60 rounded-lg px-4 py-2 flex items-center gap-2 text-xs text-amber-100 max-w-md text-left">
            <PackageSearch className="w-4 h-4 text-amber-300 shrink-0" />
            <span>
              <strong>Depósito:</strong> vasculhe armários, gavetas, caixotes e caixas com [{formatKeyLabel(keybinds.interact)}].
              É opcional — alguns estão vazios e itens essenciais nunca ficam trancados aqui.
            </span>
          </div>
        )}

        {snap.needWarning && (
          <div className="bg-rose-950/94 border border-rose-400/80 rounded-md px-3.5 py-1.5 flex items-center gap-1.5 text-xs font-semibold text-rose-100 animate-pulse">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-300" />
            {snap.needWarning}
          </div>
        )}

        {snap.mateoClueText && (
          <div className="bg-slate-900/94 border border-sky-400/55 rounded-md px-3.5 py-1.5 flex items-center gap-2 text-xs text-sky-200">
            <KeyRound className="w-3.5 h-3.5 text-sky-300 shrink-0" />
            <span>{snap.mateoClueText}</span>
          </div>
        )}

        {snap.mateoStolenKey && !snap.mateoClueText && snap.mateoClueAvailable && (
          <div className="bg-slate-950/88 border border-sky-500/40 rounded-md px-3 py-1 text-[11px] text-sky-300/90">
            Chave perdida — procure o <strong>{MATEO_CLUE_NAME}</strong> para descobrir a sala!
          </div>
        )}

        {snap.inSafeStation && (
          <div className="bg-emerald-950/90 border border-emerald-400/55 rounded-md px-3 py-1 flex items-center gap-1.5 text-xs text-emerald-200">
            <Shield className="w-3.5 h-3.5" />
            Na estação principal · [{formatKeyLabel(keybinds.interact)}] para sair
          </div>
        )}

        {snap.toastMessage && (
          <div className="bg-[#0d0e14]/94 border border-white/15 rounded-md px-4 py-1.5 text-xs text-zinc-100">
            {snap.toastMessage}
          </div>
        )}
      </div>

      {/* === RETÍCULO CENTRAL + PROMPT DE INTERAÇÃO === */}
      {!snap.cameraOpen &&
        !snap.inventoryOpen &&
        !snap.nuggetEvent.active &&
        !snap.skibidiEvent.active &&
        !snap.strawberryEvent.active && (
          <div className="fixed inset-0 flex items-center justify-center pointer-events-none">
            <div className="relative flex flex-col items-center">
              <div className="w-1.5 h-1.5 rounded-full bg-white/90 ring-2 ring-black/65" />
              {snap.promptText && (
                <div className="mt-4 bg-[#0d0e14]/94 border border-white/25 rounded-md px-3 py-1 text-xs font-medium text-white whitespace-nowrap">
                  {snap.promptText}
                </div>
              )}
              {!snap.pointerLocked && (
                <p className="mt-6 text-[10px] sm:text-[11px] text-zinc-300/85 bg-black/60 px-2.5 py-0.5 rounded max-w-[90vw] text-center">
                  {isTouch
                    ? 'Arraste a tela para olhar · Use o joystick e botões abaixo'
                    : `Arraste o mouse ou use ← ↑ ↓ → para olhar · WASD andar · [${formatKeyLabel(keybinds.interact)}] interagir`}
                </p>
              )}
            </div>
          </div>
        )}

      {/* === BARRA INFERIOR: SOBREVIVÊNCIA + INVENTÁRIO RÁPIDO === */}
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div className="bg-[#0d0e14]/92 border border-white/12 rounded-lg px-2.5 sm:px-3 py-1.5 sm:py-2 flex items-center gap-2 sm:gap-3 pointer-events-auto">
          <StatBar
            icon={Heart}
            label="Vida"
            value={snap.health}
            color={snap.health <= 50 ? 'bg-rose-500' : 'bg-emerald-500'}
          />
          <StatBar
            icon={Utensils}
            label="Fome"
            value={snap.hunger}
            color={snap.hunger < 25 ? 'bg-rose-500' : 'bg-amber-400'}
          />
          <StatBar
            icon={Droplets}
            label="Sede"
            value={snap.thirst}
            color={snap.thirst < 25 ? 'bg-rose-500' : 'bg-sky-400'}
          />
          <StatBar
            icon={Bath}
            label="Banheiro"
            value={snap.bathroom}
            color={snap.bathroom > 75 ? 'bg-rose-500' : 'bg-violet-400'}
          />
          {(snap.currentRoom === 'meowl_room' || snap.meowlPatience < 45) && (
            <div className="pl-2.5 border-l border-white/10">
              <p className="text-[10px] text-zinc-400 uppercase leading-none">Meowl</p>
              <p
                className={`font-mono-num text-xs font-semibold mt-0.5 ${
                  snap.meowlMood === 'angry'
                    ? 'text-rose-400'
                    : snap.meowlMood === 'hungry'
                      ? 'text-amber-300'
                      : 'text-emerald-300'
                }`}
              >
                {snap.meowlPatience}%
              </p>
            </div>
          )}
          {snap.currentRoom === 'storage' && (
            <div className="pl-2.5 border-l border-white/10">
              <p className="text-[10px] text-zinc-400 uppercase leading-none">Depósito</p>
              <p className="font-mono-num text-xs font-semibold text-amber-300 mt-0.5">
                {snap.storageSearchedCount}/{snap.storageTotalCount}
              </p>
            </div>
          )}
        </div>

        <div className="hidden sm:flex items-center gap-1.5 bg-[#0d0e14]/92 border border-white/12 rounded-lg p-1.5 pointer-events-auto">
          {Array.from({ length: NIGHT_CONFIG.maxInventorySlots }).map((_, idx) => {
            const it = snap.inventory[idx];
            const active = snap.equippedSlot === idx;
            return (
              <button
                key={idx}
                onClick={() => onSelectSlot(idx)}
                className={`w-[62px] h-[44px] rounded border text-center flex flex-col items-center justify-center transition-colors cursor-pointer ${
                  active
                    ? 'bg-zinc-800 border-amber-400 text-white'
                    : 'bg-zinc-950/85 border-white/10 text-zinc-400 hover:border-white/25'
                }`}
              >
                <span className="font-mono-num text-[9px] leading-none opacity-65">{idx + 1}</span>
                <span className="text-[11px] font-medium leading-tight mt-0.5 truncate w-full px-1">
                  {it ? ITEM_SHORT[it.type] : '—'}
                </span>
              </button>
            );
          })}
          <button
            onClick={onToggleInventory}
            className="h-[44px] px-2.5 rounded border border-white/15 bg-zinc-900 text-zinc-200 hover:text-white flex items-center gap-1 text-[11px] cursor-pointer whitespace-nowrap"
            title="Abrir inventário"
          >
            <Backpack className="w-3.5 h-3.5" />[{formatKeyLabel(keybinds.inventory)}]
          </button>
          <div className="px-2 text-[11px] text-zinc-400 hidden md:flex items-center gap-1">
            <Flashlight className={`w-3.5 h-3.5 ${snap.flashlightOn ? 'text-amber-300' : 'text-zinc-600'}`} />
            [{formatKeyLabel(keybinds.flashlight)}]
          </div>
        </div>
      </div>
    </div>
  );
};

const StatBar: React.FC<{
  icon: React.FC<{ className?: string }>;
  label: string;
  value: number;
  color: string;
}> = ({ icon: Icon, label, value, color }) => (
  <div className="w-[56px] sm:w-[78px]">
    <div className="flex items-center justify-between text-[10px] text-zinc-300 mb-1">
      <span className="flex items-center gap-1">
        <Icon className="w-3 h-3 text-zinc-400" />
        {label}
      </span>
      <span className="font-mono-num">{value}%</span>
    </div>
    <div className="h-1.5 w-full bg-zinc-800 rounded-sm overflow-hidden">
      <div
        className={`h-full ${color} transition-all duration-150`}
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  </div>
);
