/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Monitor, Smartphone, Tablet } from 'lucide-react';
import { CAMERAS, DOORS, ROOMS } from '../game/mapData';
import { CameraId, GuardDevice, HudSnapshot } from '../game/types';

interface CameraMonitorProps {
  snap: HudSnapshot;
  guardDevice?: GuardDevice;
  onChangeGuardDevice?: (device: GuardDevice) => void;
  onSelectCamera: (id: CameraId) => void;
  onClose: () => void;
  onRepelSmurf: () => void;
}

const GUARD_DEVICES: Array<{ id: GuardDevice; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'phone', label: 'Celular', icon: Smartphone },
  { id: 'tablet', label: 'Tablet', icon: Tablet },
  { id: 'pc', label: 'PC', icon: Monitor },
];

/**
 * Monitor de câmeras 3D ao vivo + Planta Real Interativa (SVG).
 * O guarda pode alternar o próprio aparelho dentro do jogo: Celular, Tablet ou PC.
 * NUNCA revela personagens ocultos ou spoilers!
 */
export const CameraMonitor: React.FC<CameraMonitorProps> = ({
  snap,
  guardDevice = 'tablet',
  onChangeGuardDevice,
  onSelectCamera,
  onClose,
  onRepelSmurf,
}) => {
  const activeDef = CAMERAS.find((c) => c.id === snap.activeCameraId) ?? CAMERAS[1];
  const playableRooms = ROOMS.filter((r) => r.id !== 'grimace_void');

  // Conversão de coordenadas reais do mundo (-13.5..12.7 X, -4..21 Z) para viewBox SVG
  const worldToSvg = (wx: number, wz: number) => ({
    x: (wx + 13.8) * 10,
    y: (wz + 4.4) * 10,
  });

  const playerSvg = worldToSvg(snap.playerX, snap.playerZ);
  // Converte yaw (0 = -Z) para ângulo de seta no mapa SVG (y cresce para baixo)
  const dirX = -Math.sin(snap.playerYaw);
  const dirZ = -Math.cos(snap.playerYaw);
  const arrowTip = { x: playerSvg.x + dirX * 14, y: playerSvg.y + dirZ * 14 };

  const apparitionOnThisCam =
    snap.apparition.active &&
    snap.apparition.onCamera &&
    snap.apparition.camId === snap.activeCameraId;

  const nightmareBurst = snap.isNightmare && snap.nightmareInterference > 0.2;

  const frameClass =
    guardDevice === 'phone'
      ? 'border-[14px] sm:border-[18px] rounded-[28px] border-[#050608] ring-2 ring-zinc-700/60'
      : guardDevice === 'pc'
        ? 'border-[16px] sm:border-[24px] rounded-[6px] border-[#0b0d12] ring-2 ring-zinc-600/50'
        : 'border-[12px] sm:border-[16px] rounded-[16px] border-[#090b10] ring-1 ring-white/15';

  const cardWidthClass =
    guardDevice === 'phone'
      ? 'w-[calc(100vw-28px)] max-w-[244px]'
      : guardDevice === 'pc'
        ? 'w-[calc(100vw-24px)] max-w-[336px]'
        : 'w-[calc(100vw-24px)] max-w-[294px]';

  return (
    <div className="fixed inset-0 z-20 pointer-events-none">
      {/* Scanlines CRT leves */}
      <div
        className={`fixed inset-0 crt-scanlines pointer-events-none ${
          apparitionOnThisCam
            ? 'opacity-85 bg-zinc-200/10'
            : nightmareBurst
              ? 'opacity-95 bg-rose-950/25'
              : snap.isNightmare
                ? 'opacity-70 bg-rose-950/10'
                : 'opacity-50'
        }`}
      />
      {nightmareBurst && (
        <div
          className="fixed inset-0 pointer-events-none"
          style={{
            background:
              'repeating-linear-gradient(0deg, rgba(255,40,70,0.08) 0px, rgba(255,40,70,0.08) 2px, transparent 2px, transparent 7px)',
            opacity: Math.min(0.9, snap.nightmareInterference),
          }}
        />
      )}
      <div
        className={`fixed inset-0 pointer-events-none transition-all duration-200 ${frameClass} ${
          apparitionOnThisCam
            ? '!border-zinc-500/70'
            : snap.isNightmare
              ? '!border-[#24070e]'
              : ''
        }`}
      />

      {/* Detalhe diegético do aparelho do guarda */}
      {guardDevice === 'phone' && (
        <div className="fixed top-2 left-1/2 -translate-x-1/2 w-20 h-1.5 rounded-full bg-zinc-700/80 pointer-events-none" />
      )}
      {guardDevice === 'pc' && (
        <div className="fixed bottom-1 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded bg-zinc-900 border border-white/10 text-[9px] font-mono-num tracking-[0.22em] text-zinc-400 pointer-events-none uppercase hidden sm:block">
          TERMINAL DE SEGURANÇA · MS-CRT
        </div>
      )}

      {/* Cabeçalho do monitor */}
      <div className="fixed top-[108px] sm:top-[84px] left-3 right-3 sm:left-6 sm:right-6 flex flex-wrap items-center justify-between gap-2 pointer-events-auto">
        <div className="flex flex-wrap items-center gap-1.5">
          <div
            className={`border px-3 py-1.5 rounded text-xs font-mono-num flex items-center gap-2 ${
              snap.isNightmare
                ? 'bg-[#1a050b]/90 border-rose-500/45 text-rose-100'
                : 'bg-black/80 border-white/15 text-zinc-100'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
            {snap.isNightmare ? 'NIGHTMARE FEED' : 'FEED AO VIVO'} · {activeDef.label}
            {nightmareBurst && <span className="text-rose-400 ml-1">[INTERFERÊNCIA]</span>}
          </div>

          {onChangeGuardDevice && (
            <div
              className="flex items-center gap-0.5 bg-zinc-950/90 border border-white/15 rounded p-0.5"
              role="group"
              aria-label="Aparelho do guarda"
            >
              {GUARD_DEVICES.map(({ id, label, icon: Icon }) => {
                const active = guardDevice === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onChangeGuardDevice(id)}
                    className={`flex items-center gap-1 px-2 py-1 rounded text-[10px] font-mono-num cursor-pointer transition-colors ${
                      active
                        ? 'bg-sky-600/90 text-white'
                        : 'text-zinc-400 hover:text-zinc-100'
                    }`}
                    title={`Usar ${label} do guarda`}
                  >
                    <Icon className="w-3 h-3" />
                    <span className="hidden sm:inline">{label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <button
          onClick={onClose}
          className="bg-zinc-900/95 hover:bg-zinc-800 border border-white/20 px-3.5 py-1.5 rounded text-xs text-white cursor-pointer"
        >
          Fechar Câmera
        </button>
      </div>

      {/* Botão discreto para reagir ao Smurf Cat (SEM texto de alerta explícito!) */}
      {snap.smurfVisibleOnCam && (
        <button
          onClick={onRepelSmurf}
          aria-label="Botão de interferência"
          className="fixed top-[42%] -translate-y-1/2 sm:top-auto sm:translate-y-0 sm:bottom-28 left-1/2 -translate-x-1/2 z-30 pointer-events-auto w-14 h-14 rounded-full bg-sky-900/75 hover:bg-sky-600/85 border border-sky-300/60 text-sky-100 font-mono-num text-[11px] transition-colors cursor-pointer"
        >
          RESET
        </button>
      )}

      {/* Planta SVG real + seletor de câmeras */}
      <div className={`fixed bottom-[76px] sm:bottom-[82px] right-3 sm:right-6 bg-[#0a0d14]/94 border border-white/15 p-2 sm:p-2.5 pointer-events-auto transition-all duration-200 ${guardDevice === 'phone' ? 'rounded-2xl' : 'rounded-lg'} ${cardWidthClass}`}>
        <div className="flex items-center justify-between mb-1.5 px-0.5">
          <p className="text-[10px] tracking-[0.18em] text-zinc-400 uppercase font-semibold">
            {guardDevice === 'phone' ? 'App CCTV' : guardDevice === 'pc' ? 'Painel & Planta' : 'Planta & Câmeras'}
          </p>
          <p className="text-[9px] text-zinc-500 font-mono-num">
            {snap.sabotagedDoorCount > 0 ? `${snap.sabotagedDoorCount} trancada` : 'Rotas abertas'}
          </p>
        </div>

        {/* Planta real interativa derivada de ROOMS/DOORS/CAMERAS */}
        <svg viewBox="0 0 272 258" className="w-full h-auto bg-[#06080d] rounded border border-white/10 mb-2">
          {playableRooms.map((r) => {
            const p1 = worldToSvg(r.minX, r.minZ);
            const w = (r.maxX - r.minX) * 10;
            const h = (r.maxZ - r.minZ) * 10;
            const isActiveCamRoom = activeDef.room === r.id;
            const isPlayerRoom = snap.currentRoom === r.id;
            return (
              <g key={r.id}>
                <rect
                  x={p1.x}
                  y={p1.y}
                  width={w}
                  height={h}
                  fill={isActiveCamRoom ? '#11253a' : isPlayerRoom ? '#1e1b26' : '#10131c'}
                  stroke={isActiveCamRoom ? '#38bdf8' : '#3a4256'}
                  strokeWidth={isActiveCamRoom ? 1.8 : 1.1}
                />
                <text
                  x={p1.x + w / 2}
                  y={p1.y + h / 2 + 2}
                  textAnchor="middle"
                  fill={isActiveCamRoom ? '#bae6fd' : '#7b859c'}
                  fontSize="7"
                  fontFamily="monospace"
                >
                  {r.shortLabel}
                </text>
                {snap.mateoKeyRoomHint === r.id && (
                  <g>
                    <circle
                      cx={p1.x + w - 9}
                      cy={p1.y + 9}
                      r="5.5"
                      fill="#0c4a6e"
                      stroke="#38bdf8"
                      strokeWidth="1.2"
                    />
                    <text
                      x={p1.x + w - 9}
                      y={p1.y + 11.4}
                      textAnchor="middle"
                      fill="#e0f2fe"
                      fontSize="7"
                      fontWeight="bold"
                      fontFamily="monospace"
                    >
                      ?
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Portas reais (verde=aberta, âmbar=fechada, vermelho=sabotada) */}
          {DOORS.map((d) => {
            const p = worldToSvg(d.position.x, d.position.z);
            const st = snap.doorStatuses.find((s) => s.id === d.id);
            const color = st?.sabotaged ? '#ef4444' : st?.open ? '#22c55e' : '#f59e0b';
            const isVertical = Math.abs(d.rotationY) > 0.5;
            return isVertical ? (
              <line
                key={d.id}
                x1={p.x}
                y1={p.y - 7}
                x2={p.x}
                y2={p.y + 7}
                stroke={color}
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            ) : (
              <line
                key={d.id}
                x1={p.x - 7}
                y1={p.y}
                x2={p.x + 7}
                y2={p.y}
                stroke={color}
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            );
          })}

          {/* Pins clicáveis de câmera */}
          {CAMERAS.map((cam, idx) => {
            const p = worldToSvg(cam.position.x, cam.position.z);
            const active = cam.id === snap.activeCameraId;
            return (
              <g
                key={cam.id}
                onClick={() => onSelectCamera(cam.id)}
                className="cursor-pointer"
              >
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={active ? 6.5 : 5}
                  fill={active ? '#0284c7' : '#1e293b'}
                  stroke={active ? '#bae6fd' : '#64748b'}
                  strokeWidth="1.2"
                />
                <text
                  x={p.x}
                  y={p.y + 2.4}
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="5.6"
                  fontFamily="monospace"
                >
                  {idx + 1}
                </text>
              </g>
            );
          })}

          {/* Posição e direção do jogador */}
          <line
            x1={playerSvg.x}
            y1={playerSvg.y}
            x2={arrowTip.x}
            y2={arrowTip.y}
            stroke="#fbbf24"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx={playerSvg.x} cy={playerSvg.y} r="3.6" fill="#fbbf24" stroke="#000000" strokeWidth="1" />
        </svg>

        <div className="grid grid-cols-2 gap-1.5">
          {CAMERAS.map((cam) => {
            const active = cam.id === snap.activeCameraId;
            return (
              <button
                key={cam.id}
                onClick={() => onSelectCamera(cam.id)}
                className={`px-2 py-1.5 rounded border text-left text-[10px] font-mono-num transition-colors cursor-pointer whitespace-nowrap truncate ${
                  active
                    ? 'bg-sky-600/90 border-sky-300 text-white'
                    : 'bg-zinc-950/90 border-white/10 text-zinc-300 hover:border-white/30'
                }`}
              >
                {cam.label.replace('CAM ', 'C')}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
