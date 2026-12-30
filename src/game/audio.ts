/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  GATOLA_MUSIC_URL,
  resolveAudioSlotFromFilename,
  SUBTITLE_SCRIPTS,
  SubtitleEvent,
} from './audioCatalog';
import { CharacterId } from './types';

/**
 * Motor de áudio espacial procedural (Web Audio API — zero arquivos externos / zero 404).
 * Gera ambiência de madrugada, passos, cliques, alertas característicos dos 9 memes
 * e assinaturas distintas de jumpscare.
 */
export const DEFAULT_FREDDY_AUDIO_URL = '/assets/aistudio/cortar-audio-123app_ae6f786c.wav';

/**
 * Slots de áudio prontos para receber arquivos reais (.wav/.mp3 em /public/assets/aistudio).
 * Cada slot aceita UM arquivo (string) ou VÁRIOS arquivos (array de strings) com sorteio automático
 * sem repetição imediata — substituindo instantaneamente o efeito sintetizado com fallback seguro.
 */
export type AudioAssetValue = string | readonly string[];

export type AudioSlotId =
  // Lote 1 — 9 Personagens Oficiais (Ações, Escapes, Jumpscares e Pós-Jumpscare/Game Over)
  | 'oiia_spin'
  | 'oiia_escape'
  | 'oiia_jumpscare'
  | 'oiia_gameover'
  | 'freddy_shout'
  | 'freddy_escape'
  | 'freddy_jumpscare'
  | 'freddy_gameover'
  | 'skibidi_telegraph'
  | 'skibidi_flush'
  | 'skibidi_escape'
  | 'skibidi_jumpscare'
  | 'skibidi_gameover'
  | 'smurf_jumpscare'
  | 'smurf_gameover'
  | 'nugget_escape'
  | 'nugget_jumpscare'
  | 'nugget_gameover'
  | 'meowl_call'
  | 'meowl_escape'
  | 'meowl_jumpscare'
  | 'meowl_gameover'
  | 'strawberry_arrival'
  | 'strawberry_escape'
  | 'strawberry_jumpscare'
  | 'strawberry_gameover'
  | 'mateo_clue'
  | 'mateo_spotted'
  | 'mateo_key'
  | 'mateo_escape'
  | 'mateo_jumpscare'
  | 'mateo_gameover'
  | 'grimace_warp'
  | 'grimace_jumpscare'
  | 'grimace_gameover'
  // Lote 2 — Entidade Extra & Secretos (inclui 8º Secreto: Gatola da Cartola)
  | 'apparition_spawn'
  | 'apparition_dissolve'
  | 'apparition_jumpscare'
  | 'apparition_gameover'
  | 'secret_troll'
  | 'secret_nyan'
  | 'secret_doge'
  | 'secret_pepe'
  | 'secret_cheems'
  | 'secret_big_knuckles'
  | 'locutor_6am_fake'
  | 'gatola_intro'
  | 'gatola_choice'
  | 'gatola_coward'
  | 'gatola_gameover'
  | 'secret_gatola_music'
  | 'secret_gatola_laugh'
  | 'secret_gatola_jumpscare'
  // Lote 3 — Efeitos Sonoros Reais (Terror, Portas, Passos, Interface)
  | 'sfx_footstep'
  | 'sfx_footstep_heavy'
  | 'sfx_door_creak'
  | 'sfx_door_locked'
  | 'sfx_flashlight'
  | 'sfx_heartbeat'
  | 'sfx_horror_cue'
  | 'sfx_horror_stinger'
  | 'sfx_ui_click'
  | 'sfx_cam_static'
  | 'sfx_pickup'
  | 'sfx_trash_feed'
  | 'sfx_punch'
  | 'sfx_vital_warning'
  | 'sfx_victory'
  | 'sfx_ambience';

export const DEFAULT_OIIA_AUDIO_URL = '/assets/aistudio/oiia-oiia-sound_0f169dff.mp3';
export const DEFAULT_SKIBIDI_AUDIO_URL = '/assets/aistudio/Som_do_Skibidi_Toilet_pro_jogo_398f2684.wav';
export const DEFAULT_GATOLA_MUSIC_URL = GATOLA_MUSIC_URL;

export const AUDIO_ASSET_URLS: Partial<Record<AudioSlotId, AudioAssetValue>> = {
  freddy_shout: DEFAULT_FREDDY_AUDIO_URL,
  freddy_jumpscare: DEFAULT_FREDDY_AUDIO_URL,
  oiia_spin: DEFAULT_OIIA_AUDIO_URL,
  oiia_jumpscare: DEFAULT_OIIA_AUDIO_URL,
  skibidi_telegraph: DEFAULT_SKIBIDI_AUDIO_URL,
  skibidi_jumpscare: DEFAULT_SKIBIDI_AUDIO_URL,
  secret_gatola_music: DEFAULT_GATOLA_MUSIC_URL,
};

const JUMPSCARE_SLOT_BY_CHARACTER: Record<CharacterId, AudioSlotId> = {
  [CharacterId.OIIAIOIIIAI]: 'oiia_jumpscare',
  [CharacterId.LIXEIRA_FREDDY]: 'freddy_jumpscare',
  [CharacterId.SKIBIDI_TOILET]: 'skibidi_jumpscare',
  [CharacterId.SMURF_CAT]: 'smurf_jumpscare',
  [CharacterId.GEGAGEDIGEDAGEDAGO]: 'nugget_jumpscare',
  [CharacterId.MEOWL]: 'meowl_jumpscare',
  [CharacterId.STRAWBERRY_ELEPHANT]: 'strawberry_jumpscare',
  [CharacterId.MATEO_O_ALGO]: 'mateo_jumpscare',
  [CharacterId.GRIMACE]: 'grimace_jumpscare',
};

const ESCAPE_SLOT_BY_CHARACTER: Partial<Record<CharacterId, AudioSlotId>> = {
  [CharacterId.OIIAIOIIIAI]: 'oiia_escape',
  [CharacterId.LIXEIRA_FREDDY]: 'freddy_escape',
  [CharacterId.SKIBIDI_TOILET]: 'skibidi_escape',
  [CharacterId.GEGAGEDIGEDAGEDAGO]: 'nugget_escape',
  [CharacterId.MEOWL]: 'meowl_escape',
  [CharacterId.STRAWBERRY_ELEPHANT]: 'strawberry_escape',
  [CharacterId.MATEO_O_ALGO]: 'mateo_escape',
};

const GAMEOVER_SLOT_BY_CHARACTER: Record<CharacterId, AudioSlotId> = {
  [CharacterId.OIIAIOIIIAI]: 'oiia_gameover',
  [CharacterId.LIXEIRA_FREDDY]: 'freddy_gameover',
  [CharacterId.SKIBIDI_TOILET]: 'skibidi_gameover',
  [CharacterId.SMURF_CAT]: 'smurf_gameover',
  [CharacterId.GEGAGEDIGEDAGEDAGO]: 'nugget_gameover',
  [CharacterId.MEOWL]: 'meowl_gameover',
  [CharacterId.STRAWBERRY_ELEPHANT]: 'strawberry_gameover',
  [CharacterId.MATEO_O_ALGO]: 'mateo_gameover',
  [CharacterId.GRIMACE]: 'grimace_gameover',
};

function normalizeAssetUrls(value: AudioAssetValue | null | undefined): string[] {
  if (!value) return [];
  const raw = typeof value === 'string' ? [value] : Array.from(value);
  return raw.map((u) => u.trim()).filter(Boolean);
}

export class GameAudio {
  private static subtitleListeners = new Set<(ev: SubtitleEvent) => void>();
  private static subtitleSeq = 1;

  public static subscribeSubtitles(fn: (ev: SubtitleEvent) => void): () => void {
    GameAudio.subtitleListeners.add(fn);
    return () => {
      GameAudio.subtitleListeners.delete(fn);
    };
  }

  public static emitSubtitle(
    speaker: string,
    text: string,
    tone: SubtitleEvent['tone'] = 'normal',
    durationMs = 3400
  ): void {
    const ev: SubtitleEvent = {
      id: GameAudio.subtitleSeq++,
      speaker,
      text,
      tone,
      durationMs,
    };
    for (const fn of GameAudio.subtitleListeners) {
      fn(ev);
    }
  }

  public static emitSlotSubtitle(slotId: AudioSlotId, variantIdx = 0): void {
    const list = SUBTITLE_SCRIPTS[slotId];
    if (!list || list.length === 0) return;
    const entry = list[variantIdx % list.length];
    GameAudio.emitSubtitle(
      entry.speaker,
      entry.text,
      entry.tone ?? 'normal',
      entry.durationMs ?? 3400
    );
  }

  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private ambientRunning = false;
  private volume = 0.72;
  private muted = false;
  private listenerPos = { x: 0, y: 1.6, z: 0 };
  private slotElements = new Map<AudioSlotId, HTMLAudioElement[]>();
  private lastSlotVariant = new Map<AudioSlotId, number>();
  private activeGameOverEl: HTMLAudioElement | null = null;
  private customFreddyUrl: string | null = null;
  private customFreddyEl: HTMLAudioElement | null = null;
  private heartbeatAccum = 0;
  private lastHorrorCueIdx = -1;
  private tensionSilence = false;

  constructor() {
    if (typeof Audio !== 'undefined') {
      for (const [slotId, asset] of Object.entries(AUDIO_ASSET_URLS) as [AudioSlotId, AudioAssetValue][]) {
        this.setAudioAsset(slotId, asset);
      }
    }
  }

  /** Registra automaticamente um arquivo (.mp3/.wav) reconhecendo espaços ou underlines no nome. */
  public registerAudioByFilename(filename: string, url: string): AudioSlotId | null {
    const slot = resolveAudioSlotFromFilename(filename);
    if (!slot) return null;
    const existing = normalizeAssetUrls(AUDIO_ASSET_URLS[slot]);
    const nextUrls = existing.includes(url) ? existing : [...existing, url];
    this.setAudioAsset(slot, nextUrls);
    return slot;
  }

  /**
   * Substitui ou registra instantaneamente um ou vários arquivos (.mp3/.wav) em qualquer slot.
   * Pausa com segurança qualquer áudio anterior do slot e nunca lança erro se o ambiente não suportar Audio.
   */
  public setAudioAsset(slotId: AudioSlotId, asset: AudioAssetValue | null): void {
    const prev = this.slotElements.get(slotId);
    if (prev) {
      for (const el of prev) {
        try {
          if (this.activeGameOverEl === el) this.activeGameOverEl = null;
          el.pause();
          el.currentTime = 0;
        } catch {
          // noop
        }
      }
    }
    this.lastSlotVariant.delete(slotId);

    const urls = normalizeAssetUrls(asset);
    if (urls.length === 0) {
      this.slotElements.delete(slotId);
      return;
    }

    if (typeof Audio === 'undefined') {
      this.slotElements.delete(slotId);
      return;
    }

    const elements: HTMLAudioElement[] = [];
    for (const url of urls) {
      try {
        const el = new Audio(url);
        el.preload = 'auto';
        elements.push(el);
      } catch {
        // Ignora URL inválida sem quebrar o motor de som
      }
    }
    if (elements.length > 0) {
      this.slotElements.set(slotId, elements);
    } else {
      this.slotElements.delete(slotId);
    }
  }

  public setCustomFreddyAudio(url: string | null): void {
    if (this.customFreddyEl) {
      this.customFreddyEl.pause();
      this.customFreddyEl = null;
    }
    this.customFreddyUrl = url;
    if (url && typeof Audio !== 'undefined') {
      try {
        const el = new Audio(url);
        el.preload = 'auto';
        this.customFreddyEl = el;
      } catch {
        this.customFreddyEl = null;
      }
    }
  }

  public hasCustomFreddyAudio(): boolean {
    return Boolean(this.customFreddyUrl && this.customFreddyEl);
  }

  /** Retorna quantos arquivos reais estão carregados no slot informado. */
  public getAudioVariantCount(slotId: AudioSlotId): number {
    const loaded = this.slotElements.get(slotId);
    if (loaded && loaded.length > 0) return loaded.length;
    return normalizeAssetUrls(AUDIO_ASSET_URLS[slotId]).length;
  }

  /** Verifica se há pelo menos um arquivo real configurado para o slot informado. */
  public hasAudioAsset(slotId: AudioSlotId): boolean {
    return this.getAudioVariantCount(slotId) > 0;
  }

  private getPrimarySlotElement(slotId: AudioSlotId): HTMLAudioElement | null {
    const list = this.slotElements.get(slotId);
    if (!list || list.length === 0) return null;
    return list[0];
  }

  /** Sorteia um elemento de áudio do slot evitando repetição imediata quando houver 2+ falas. */
  private pickSlotVariant(slotId: AudioSlotId): { el: HTMLAudioElement; idx: number } | null {
    const list = this.slotElements.get(slotId);
    if (!list || list.length === 0) return null;
    if (list.length === 1) return { el: list[0], idx: 0 };

    const lastIdx = this.lastSlotVariant.get(slotId) ?? -1;
    let pick = Math.floor(Math.random() * list.length);
    if (pick === lastIdx) {
      pick = (pick + 1 + Math.floor(Math.random() * (list.length - 1))) % list.length;
    }
    this.lastSlotVariant.set(slotId, pick);
    return { el: list[pick], idx: pick };
  }

  private pickSlotElement(slotId: AudioSlotId): HTMLAudioElement | null {
    return this.pickSlotVariant(slotId)?.el ?? null;
  }

  /**
   * Reproduz um arquivo real registrado em AUDIO_ASSET_URLS (ou via setAudioAsset) com atenuação espacial 3D.
   * Quando há múltiplos arquivos no slot, sorteia sem repetir imediatamente e dispara a legenda correspondente.
   * Retorna true se disparou o áudio real, ou false para cair no efeito sintetizado.
   */
  public playSlot(slotId: AudioSlotId, pos?: { x: number; y: number; z: number }): boolean {
    const picked = this.pickSlotVariant(slotId);
    const isSfx = slotId.startsWith('sfx_');
    if (!isSfx && SUBTITLE_SCRIPTS[slotId]) {
      GameAudio.emitSlotSubtitle(slotId, picked?.idx ?? 0);
    }
    if (this.muted) return false;
    if (!picked) return false;
    return this.playFreddyElement(picked.el, pos);
  }

  private playFreddyElement(el: HTMLAudioElement, pos?: { x: number; y: number; z: number }): boolean {
    try {
      el.pause();
      el.currentTime = 0;
      const dist = pos
        ? Math.hypot(pos.x - this.listenerPos.x, pos.z - this.listenerPos.z)
        : 0;
      const atten = Math.max(0.28, Math.min(1, 1 - dist / 22));
      el.volume = Math.max(0, Math.min(1, this.volume * atten));
      const p = el.play();
      if (p && typeof p.catch === 'function') {
        void p.catch(() => {
          // Ignora bloqueio de autoplay caso ainda não haja gesto do usuário
        });
      }
      return true;
    } catch {
      return false;
    }
  }

  private stopSlotElements(slotId: AudioSlotId): void {
    const list = this.slotElements.get(slotId);
    if (!list) return;
    for (const el of list) {
      try {
        if (!el.paused) {
          el.pause();
          el.currentTime = 0;
          el.playbackRate = 1;
        }
      } catch {
        // noop
      }
    }
  }

  /** Para imediatamente o loop contínuo do OIIAIOIIIAI quando o giro acaba ou muta. */
  public stopOiiaLoop(): void {
    this.stopSlotElements('oiia_spin');
  }

  /** Para imediatamente o áudio do Skibidi Toilet ao encerrar o desafio ou mutar. */
  public stopSkibidiAudio(): void {
    this.stopSlotElements('skibidi_telegraph');
  }

  /** Para imediatamente a música do Gatola da Cartola (8º secreto). */
  public stopGatolaMusic(): void {
    this.stopSlotElements('secret_gatola_music');
  }

  /** Para qualquer fala pós-jumpscare / Game Over que esteja tocando. */
  public stopGameOverLine(): void {
    if (this.activeGameOverEl) {
      try {
        this.activeGameOverEl.pause();
        this.activeGameOverEl.currentTime = 0;
      } catch {
        // noop
      }
      this.activeGameOverEl = null;
    }
  }

  /** Fala opcional quando o jogador sobrevive/escapa de um encontro. */
  public playEscape(id: CharacterId, pos?: { x: number; y: number; z: number }): boolean {
    if (this.muted) return false;
    const slot = ESCAPE_SLOT_BY_CHARACTER[id];
    if (!slot) return false;
    return this.playSlot(slot, pos);
  }

  /** Fala opcional quando o jogador recupera a chave / escapa de Mateo O. Algo. */
  public playMateoEscape(pos?: { x: number; y: number; z: number }): boolean {
    if (this.muted) return false;
    return this.playSlot('mateo_escape', pos);
  }

  /** Fala opcional na tela de Game Over (pós-jumpscare) de cada personagem ou da Aparição. */
  public playGameOverLine(killerId: CharacterId | null, deathKind: string): boolean {
    this.stopGameOverLine();
    let slot: AudioSlotId | null = null;
    if (deathKind === 'apparition') {
      slot = 'apparition_gameover';
    } else if (deathKind === 'gatola') {
      slot = 'gatola_gameover';
    } else if (killerId) {
      slot = GAMEOVER_SLOT_BY_CHARACTER[killerId] ?? null;
    }
    if (!slot) return false;
    const picked = this.pickSlotVariant(slot);
    if (SUBTITLE_SCRIPTS[slot]) {
      GameAudio.emitSlotSubtitle(slot, picked?.idx ?? 0);
    }
    if (this.muted || !picked) return false;
    const ok = this.playFreddyElement(picked.el);
    if (ok) this.activeGameOverEl = picked.el;
    return ok;
  }

  /** Dispara falas roteirizadas do Gatola da Cartola (com legenda mesmo antes do .mp3 existir). */
  public playGatolaCue(slot: 'locutor_6am_fake' | 'gatola_intro' | 'gatola_choice' | 'gatola_coward' | 'gatola_gameover'): boolean {
    if (this.playSlot(slot)) return true;
    // Fallback sintetizado sombrio curto (legenda já exibida por playSlot)
    if (!this.muted && this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = slot === 'locutor_6am_fake' ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(slot === 'locutor_6am_fake' ? 220 : 128, now);
      osc.frequency.exponentialRampToValueAtTime(slot === 'locutor_6am_fake' ? 92 : 68, now + 0.55);
      g.gain.setValueAtTime(0.09, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.62);
    }
    return false;
  }

  /** Slots preparados para o Gatola da Cartola (8º Secreto). */
  public playGatolaMusic(pos?: { x: number; y: number; z: number }): boolean {
    if (this.muted) return false;
    const el = this.getPrimarySlotElement('secret_gatola_music');
    if (!el) return false;
    try {
      el.loop = true;
      const dist = pos
        ? Math.hypot(pos.x - this.listenerPos.x, pos.z - this.listenerPos.z)
        : 0;
      const atten = Math.max(0.24, Math.min(1, 1 - dist / 24));
      el.volume = Math.max(0, Math.min(1, this.volume * atten));
      if (el.paused) {
        el.currentTime = 0;
        const p = el.play();
        if (p && typeof p.catch === 'function') {
          void p.catch(() => {});
        }
      }
      return true;
    } catch {
      return false;
    }
  }

  /** Energia rítmica 0..1 baseada no tempo da música "O Prêmio é Sua Vida" (~128 BPM) para o chefe balançar. */
  public getGatolaBeatPulse(elapsedFallback: number): number {
    const el = this.getPrimarySlotElement('secret_gatola_music');
    const t = el && !el.paused && el.currentTime > 0 ? el.currentTime : elapsedFallback;
    const bpm = 128;
    const phase = (t * (bpm / 60)) % 1;
    const pulse = Math.pow(1 - phase, 2.2);
    // Momento mais intenso após a introdução (~24s na faixa oficial)
    const energy = t > 24 && t < 152 ? 1.0 : t > 152 ? 0.85 : 0.45;
    return pulse * energy;
  }

  public getGatolaMusicTime(): number {
    const el = this.getPrimarySlotElement('secret_gatola_music');
    return el && !el.paused ? el.currentTime : 0;
  }

  public playGatolaLaugh(pos?: { x: number; y: number; z: number }): boolean {
    const ok = this.playSlot('secret_gatola_laugh', pos);
    if (!ok && !this.muted && this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      [0, 0.14, 0.28, 0.42].forEach((off, i) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(340 - i * 32, now + off);
        osc.frequency.exponentialRampToValueAtTime(170 - i * 16, now + off + 0.11);
        g.gain.setValueAtTime(0.11, now + off);
        g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.12);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(now + off);
        osc.stop(now + off + 0.13);
      });
    }
    return ok;
  }

  public playGatolaJumpscare(): boolean {
    const ok = this.playSlot('secret_gatola_jumpscare');
    if (!ok && !this.muted && this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      [180, 390, 740, 1280].forEach((hz, idx) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = idx % 2 === 0 ? 'sawtooth' : 'square';
        osc.frequency.setValueAtTime(hz, now);
        osc.frequency.exponentialRampToValueAtTime(hz * (idx === 0 ? 0.3 : 1.45), now + 1.05);
        g.gain.setValueAtTime(0.13, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 1.1);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 1.12);
      });
    }
    return ok;
  }

  public playHeavyFootstep(pos?: { x: number; y: number; z: number }): void {
    if (this.muted) return;
    if (this.playSlot('sfx_footstep_heavy', pos)) return;
    if (!this.ctx) return;
    const target = this.createPanner(pos);
    if (!target) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(84, now);
    osc.frequency.exponentialRampToValueAtTime(30, now + 0.16);
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    osc.connect(g);
    g.connect(target);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  public playDoorLocked(pos?: { x: number; y: number; z: number }): void {
    if (this.muted) return;
    if (this.playSlot('sfx_door_locked', pos)) return;
    if (!this.ctx) return;
    const target = this.createPanner(pos);
    if (!target) return;
    const now = this.ctx.currentTime;
    [0, 0.1].forEach((off) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(220, now + off);
      osc.frequency.exponentialRampToValueAtTime(95, now + off + 0.06);
      g.gain.setValueAtTime(0.12, now + off);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.075);
      osc.connect(g);
      g.connect(target);
      osc.start(now + off);
      osc.stop(now + off + 0.08);
    });
  }

  public playFlashlight(): void {
    if (this.muted) return;
    if (this.playSlot('sfx_flashlight')) return;
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1420, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.032);
    g.gain.setValueAtTime(0.09, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.045);
  }

  public setTensionSilence(active: boolean): void {
    this.tensionSilence = active;
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setTargetAtTime(active ? 0.004 : 0.045, this.ctx.currentTime, 0.25);
    }
    const ambEl = this.getPrimarySlotElement('sfx_ambience');
    if (ambEl) {
      try {
        ambEl.volume = this.muted ? 0 : Math.max(0, Math.min(1, this.volume * (active ? 0.06 : 0.28)));
      } catch {
        // noop
      }
    }
  }

  public unlock(): void {
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : this.volume;
        this.masterGain.connect(this.ctx.destination);
      }
      const st = this.ctx.state as string;
      if (st === 'suspended' || st === 'interrupted') {
        void this.ctx.resume().catch(() => {});
      }
      if (!this.ambientRunning) {
        this.startAmbience();
      }
    } catch {
      // Fallback silencioso se o navegador bloquear áudio antes de gesto
    }
  }

  public setVolume(volume: number, muted: boolean): void {
    this.volume = Math.max(0, Math.min(1, volume));
    this.muted = muted;
    if (muted) {
      this.stopOiiaLoop();
      this.stopSkibidiAudio();
      this.stopGatolaMusic();
      this.stopGameOverLine();
    }
    const ambEl = this.getPrimarySlotElement('sfx_ambience');
    if (ambEl) {
      try {
        if (muted) {
          ambEl.pause();
        } else {
          ambEl.volume = Math.max(0, Math.min(1, this.volume * (this.tensionSilence ? 0.06 : 0.28)));
          if (this.ambientRunning && ambEl.paused) {
            const p = ambEl.play();
            if (p && typeof p.catch === 'function') void p.catch(() => {});
          }
        }
      } catch {
        // noop
      }
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.05);
    }
  }

  public updateListener(x: number, y: number, z: number, yaw: number): void {
    this.listenerPos.x = x;
    this.listenerPos.y = y;
    this.listenerPos.z = z;
    if (!this.ctx) return;
    const l = this.ctx.listener;
    if ('positionX' in l) {
      l.positionX.value = x;
      l.positionY.value = y;
      l.positionZ.value = z;
      l.forwardX.value = -Math.sin(yaw);
      l.forwardY.value = 0;
      l.forwardZ.value = -Math.cos(yaw);
      l.upX.value = 0;
      l.upY.value = 1;
      l.upZ.value = 0;
    }
  }

  private createPanner(worldPos?: { x: number; y: number; z: number }): AudioNode | null {
    if (!this.ctx || !this.masterGain) return null;
    if (!worldPos) return this.masterGain;
    const panner = this.ctx.createPanner();
    panner.panningModel = 'HRTF';
    panner.distanceModel = 'inverse';
    panner.refDistance = 2.5;
    panner.maxDistance = 26;
    panner.rolloffFactor = 1.4;
    if ('positionX' in panner) {
      panner.positionX.value = worldPos.x;
      panner.positionY.value = worldPos.y;
      panner.positionZ.value = worldPos.z;
    }
    panner.connect(this.masterGain);
    return panner;
  }

  private startAmbience(): void {
    this.ambientRunning = true;
    const ambEl = this.getPrimarySlotElement('sfx_ambience');
    if (ambEl && !this.muted) {
      try {
        ambEl.loop = true;
        ambEl.volume = Math.max(0, Math.min(1, this.volume * (this.tensionSilence ? 0.06 : 0.28)));
        const p = ambEl.play();
        if (p && typeof p.catch === 'function') void p.catch(() => {});
        return;
      } catch {
        // Fallback para zumbido sintetizado abaixo
      }
    }
    if (!this.ctx || !this.masterGain) return;
    const hum = this.ctx.createOscillator();
    const hum2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    this.ambientGain = this.ctx.createGain();

    hum.type = 'sawtooth';
    hum.frequency.value = 54;
    hum2.type = 'triangle';
    hum2.frequency.value = 108.5;

    filter.type = 'lowpass';
    filter.frequency.value = 170;

    this.ambientGain.gain.value = 0.045;

    hum.connect(filter);
    hum2.connect(filter);
    filter.connect(this.ambientGain);
    this.ambientGain.connect(this.masterGain);

    hum.start();
    hum2.start();
  }

  public playFootstep(): void {
    if (this.muted) return;
    if (this.playSlot('sfx_footstep')) return;
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.06);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 180 + Math.random() * 90;
    const gain = this.ctx.createGain();
    gain.gain.value = 0.14;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(now);
  }

  public playUiClick(pitch = 640): void {
    if (this.muted) return;
    if (this.playSlot('sfx_ui_click')) return;
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(pitch, now);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.55, now + 0.06);
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  public playCamStatic(): void {
    if (this.muted) return;
    if (this.playSlot('sfx_cam_static')) return;
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.12);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.45 * (1 - i / bufferSize);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const g = this.ctx.createGain();
    g.gain.value = 0.12;
    src.connect(g);
    g.connect(this.masterGain);
    src.start(now);
  }

  public playOiiaSpinPulse(speedRatio: number, pos?: { x: number; y: number; z: number }): void {
    if (this.muted) return;
    const el = this.getPrimarySlotElement('oiia_spin');
    if (el) {
      try {
        el.loop = true;
        const dist = pos
          ? Math.hypot(pos.x - this.listenerPos.x, pos.z - this.listenerPos.z)
          : 0;
        const atten = Math.max(0.24, Math.min(1, 1 - dist / 22));
        el.volume = Math.max(0, Math.min(1, this.volume * atten));
        el.playbackRate = Math.max(0.95, Math.min(1.45, 0.95 + speedRatio * 0.45));
        if (el.paused) {
          el.currentTime = 0;
          const p = el.play();
          if (p && typeof p.catch === 'function') {
            void p.catch(() => {});
          }
        }
        return;
      } catch {
        // Fallback sintetizado abaixo caso o áudio falhe
      }
    }
    if (!this.ctx) return;
    const target = this.createPanner(pos);
    if (!target) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    const base = 340 + speedRatio * 560;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.45, now + 0.055);
    osc.frequency.exponentialRampToValueAtTime(base * 0.72, now + 0.11);
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(g);
    g.connect(target);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  /**
   * Lixeira Freddy Fazbear:
   * - Se o jogador carregou um arquivo personalizado via UI, reproduz esse arquivo.
   * - Por padrão, reproduz o áudio oficial registrado em AUDIO_ASSET_URLS.freddy_shout.
   * - Caso o elemento de áudio falhe, recorre ao rosnado mecânico sintetizado.
   */
  public playFredFazbearShout(pos?: { x: number; y: number; z: number }): void {
    if (this.muted) return;

    if (this.customFreddyEl && this.playFreddyElement(this.customFreddyEl, pos)) {
      return;
    }

    if (this.playSlot('freddy_shout', pos)) {
      return;
    }

    if (this.ctx) {
      const target = this.createPanner(pos);
      if (target) {
        const now = this.ctx.currentTime;
        // Rosnado mecânico grave + sub-oscilação distorcida
        const growl = this.ctx.createOscillator();
        const sub = this.ctx.createOscillator();
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();
        const shaper = this.ctx.createWaveShaper();
        const filter = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();

        const curve = new Float32Array(256);
        for (let i = 0; i < 256; i++) {
          const x = (i * 2) / 256 - 1;
          curve[i] = Math.tanh(x * 3.4);
        }
        shaper.curve = curve;

        growl.type = 'sawtooth';
        growl.frequency.setValueAtTime(118, now);
        growl.frequency.exponentialRampToValueAtTime(52, now + 0.72);
        sub.type = 'square';
        sub.frequency.setValueAtTime(64, now);
        sub.frequency.exponentialRampToValueAtTime(34, now + 0.72);

        lfo.frequency.value = 18;
        lfoGain.gain.value = 18;
        lfo.connect(lfoGain);
        lfoGain.connect(growl.frequency);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(680, now);
        filter.frequency.exponentialRampToValueAtTime(220, now + 0.72);

        g.gain.setValueAtTime(0.01, now);
        g.gain.linearRampToValueAtTime(0.32, now + 0.06);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.85);

        growl.connect(shaper);
        sub.connect(shaper);
        shaper.connect(filter);
        filter.connect(g);
        g.connect(target);

        growl.start(now);
        sub.start(now);
        lfo.start(now);
        growl.stop(now + 0.88);
        sub.stop(now + 0.88);
        lfo.stop(now + 0.88);

        // Estalo metálico de mandíbula/lixeira
        const clank = this.ctx.createOscillator();
        const cg = this.ctx.createGain();
        clank.type = 'triangle';
        clank.frequency.setValueAtTime(420, now + 0.05);
        clank.frequency.exponentialRampToValueAtTime(92, now + 0.24);
        cg.gain.setValueAtTime(0.24, now + 0.05);
        cg.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
        clank.connect(cg);
        cg.connect(target);
        clank.start(now + 0.05);
        clank.stop(now + 0.28);
      }
    }
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance('Fred Fazbear!');
        u.rate = 0.78;
        u.pitch = 0.42;
        u.volume = Math.min(1, this.volume);
        window.speechSynthesis.speak(u);
      }
    } catch {
      // Fallback já tocado via synth
    }
  }

  public playTrashFeed(): void {
    if (this.muted) return;
    if (this.playSlot('sfx_trash_feed')) return;
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const notes = [261.6, 329.6, 392.0, 523.2];
    notes.forEach((n, i) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = n;
      g.gain.setValueAtTime(0.11, now + i * 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.18);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.2);
    });
  }

  public playFlush(): void {
    if (this.muted) return;
    if (this.playSlot('skibidi_flush')) return;
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.65);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1200, now);
    filter.frequency.exponentialRampToValueAtTime(220, now + 0.62);
    filter.Q.value = 1.8;
    const g = this.ctx.createGain();
    g.gain.value = 0.28;
    src.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    src.start(now);
  }

  public playPunch(hit: boolean): void {
    if (this.muted) return;
    if (this.playSlot('sfx_punch')) return;
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = hit ? 'square' : 'sine';
    osc.frequency.setValueAtTime(hit ? 190 : 280, now);
    osc.frequency.exponentialRampToValueAtTime(hit ? 42 : 95, now + 0.16);
    g.gain.setValueAtTime(hit ? 0.34 : 0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  public playMateoClue(pos?: { x: number; y: number; z: number }): void {
    if (this.muted) return;
    if (this.playSlot('mateo_clue', pos)) return;
    if (!this.ctx) return;
    const target = this.createPanner(pos);
    if (!target) return;
    const now = this.ctx.currentTime;
    // Beep de rádio espacial característico
    [980, 1240, 880].forEach((f, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      g.gain.setValueAtTime(0.11, now + idx * 0.11);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.11 + 0.09);
      osc.connect(g);
      g.connect(target);
      osc.start(now + idx * 0.11);
      osc.stop(now + idx * 0.11 + 0.1);
    });
  }

  public playMeowlCall(pos?: { x: number; y: number; z: number }): void {
    if (this.muted) return;
    if (this.playSlot('meowl_call', pos)) return;
    if (!this.ctx) return;
    const target = this.createPanner(pos);
    if (!target) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.22);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.36);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(g);
    g.connect(target);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  public playGrimaceWarp(): void {
    if (this.muted) return;
    if (this.playSlot('grimace_warp')) return;
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc1.type = 'sawtooth';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(110, now);
    osc1.frequency.exponentialRampToValueAtTime(38, now + 2.6);
    osc2.frequency.setValueAtTime(220, now);
    osc2.frequency.exponentialRampToValueAtTime(610, now + 2.6);
    g.gain.setValueAtTime(0.06, now);
    g.gain.linearRampToValueAtTime(0.32, now + 2.2);
    g.gain.exponentialRampToValueAtTime(0.001, now + 2.8);
    osc1.connect(g);
    osc2.connect(g);
    g.connect(this.masterGain);
    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 2.9);
    osc2.stop(now + 2.9);
  }

  public playPickup(): void {
    if (this.muted) return;
    if (this.playSlot('sfx_pickup')) return;
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.11);
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  public playCluePickup(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    [520, 740, 990].forEach((freq, i) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0.09, now + i * 0.065);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.065 + 0.12);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + i * 0.065);
      osc.stop(now + i * 0.065 + 0.13);
    });
  }

  public playSkibidiTelegraph(): void {
    if (this.muted) return;
    const el = this.getPrimarySlotElement('skibidi_telegraph');
    if (el) {
      try {
        el.volume = Math.max(0, Math.min(1, this.volume));
        if (el.paused || el.ended) {
          el.currentTime = 0;
          const p = el.play();
          if (p && typeof p.catch === 'function') {
            void p.catch(() => {});
          }
        }
        return;
      } catch {
        // Fallback sintetizado abaixo caso o áudio falhe
      }
    }
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(290, now);
    osc.frequency.exponentialRampToValueAtTime(510, now + 0.16);
    g.gain.setValueAtTime(0.12, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  /** Batimento cardíaco dinâmico em momentos de perigo ou necessidades críticas. */
  public updateHeartbeat(intensity: number, dt: number): void {
    if (!this.ctx || !this.masterGain || this.muted || intensity <= 0.08) return;
    this.heartbeatAccum += dt;
    const interval = Math.max(0.36, 1.05 - intensity * 0.62);
    if (this.heartbeatAccum < interval) return;
    this.heartbeatAccum = 0;

    const now = this.ctx.currentTime;
    const playThump = (offset: number, amp: number, freq: number) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + offset);
      osc.frequency.exponentialRampToValueAtTime(32, now + offset + 0.14);
      g.gain.setValueAtTime(0.001, now + offset);
      g.gain.linearRampToValueAtTime(amp * intensity, now + offset + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.18);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + offset);
      osc.stop(now + offset + 0.19);
    };
    playThump(0, 0.28, 72);
    playThump(0.18, 0.18, 60);
  }

  /** Pool espacial variado de sons de terror ambiental (sem repetição imediata). */
  public playRandomHorrorCue(pos: { x: number; y: number; z: number }): void {
    if (this.muted || this.tensionSilence) return;
    if (this.playSlot('sfx_horror_cue', pos)) return;
    if (!this.ctx) return;
    const cues = 10;
    let pick = Math.floor(Math.random() * cues);
    if (pick === this.lastHorrorCueIdx) pick = (pick + 1 + Math.floor(Math.random() * (cues - 1))) % cues;
    this.lastHorrorCueIdx = pick;

    const target = this.createPanner(pos);
    if (!target) return;
    const now = this.ctx.currentTime;
    const pitchJitter = 0.88 + Math.random() * 0.28;

    if (pick === 0) {
      // Rangido lento de porta
      const osc = this.ctx.createOscillator();
      const f = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(190 * pitchJitter, now);
      osc.frequency.linearRampToValueAtTime(135 * pitchJitter, now + 0.55);
      osc.frequency.linearRampToValueAtTime(210 * pitchJitter, now + 0.95);
      f.type = 'bandpass';
      f.frequency.value = 460;
      f.Q.value = 6.5;
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.12, now + 0.15);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
      osc.connect(f);
      f.connect(g);
      g.connect(target);
      osc.start(now);
      osc.stop(now + 1.02);
    } else if (pick === 1) {
      // Passos distantes (3 batidas lentas)
      for (let i = 0; i < 3; i++) {
        const t = now + i * (0.48 + Math.random() * 0.14);
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(115 * pitchJitter, t);
        osc.frequency.exponentialRampToValueAtTime(42, t + 0.12);
        g.gain.setValueAtTime(0.14 - i * 0.025, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
        osc.connect(g);
        g.connect(target);
        osc.start(t);
        osc.stop(t + 0.16);
      }
    } else if (pick === 2) {
      // Batida metálica inesperada (canos / estante)
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(340 * pitchJitter, now);
      osc.frequency.exponentialRampToValueAtTime(98, now + 0.28);
      g.gain.setValueAtTime(0.11, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.connect(g);
      g.connect(target);
      osc.start(now);
      osc.stop(now + 0.35);
    } else if (pick === 3) {
      // Sussurro / respiração filtrada
      const len = Math.floor(this.ctx.sampleRate * 1.15);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const f = this.ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.setValueAtTime(900 * pitchJitter, now);
      f.frequency.linearRampToValueAtTime(520 * pitchJitter, now + 1.1);
      f.Q.value = 3.2;
      const g = this.ctx.createGain();
      g.gain.value = 0.095;
      src.connect(f);
      f.connect(g);
      g.connect(target);
      src.start(now);
    } else if (pick === 4) {
      // Ronco grave de máquina antiga ligando e parando
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(78 * pitchJitter, now);
      osc.frequency.linearRampToValueAtTime(104 * pitchJitter, now + 0.65);
      osc.frequency.exponentialRampToValueAtTime(48, now + 1.25);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.11, now + 0.35);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.3);
      osc.connect(g);
      g.connect(target);
      osc.start(now);
      osc.stop(now + 1.32);
    } else if (pick === 5) {
      // Duas batidas secas numa porta
      [0, 0.24].forEach((offset) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(145 * pitchJitter, now + offset);
        osc.frequency.exponentialRampToValueAtTime(55, now + offset + 0.11);
        g.gain.setValueAtTime(0.18, now + offset);
        g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.14);
        osc.connect(g);
        g.connect(target);
        osc.start(now + offset);
        osc.stop(now + offset + 0.16);
      });
    } else if (pick === 6) {
      // Três batidas frenéticas na porta (mais urgentes)
      [0, 0.14, 0.27].forEach((offset, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime((165 + idx * 14) * pitchJitter, now + offset);
        osc.frequency.exponentialRampToValueAtTime(46, now + offset + 0.09);
        g.gain.setValueAtTime(0.19 + idx * 0.03, now + offset);
        g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.11);
        osc.connect(g);
        g.connect(target);
        osc.start(now + offset);
        osc.stop(now + offset + 0.13);
      });
    } else if (pick === 7) {
      // Dobradiça enferrujada aguda / arranhão metálico longo
      const osc = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const f = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc2.type = 'triangle';
      osc.frequency.setValueAtTime(620 * pitchJitter, now);
      osc.frequency.exponentialRampToValueAtTime(340 * pitchJitter, now + 1.35);
      osc2.frequency.setValueAtTime(643 * pitchJitter, now);
      osc2.frequency.exponentialRampToValueAtTime(355 * pitchJitter, now + 1.35);
      f.type = 'bandpass';
      f.frequency.value = 1150;
      f.Q.value = 8.5;
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.075, now + 0.18);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.42);
      osc.connect(f);
      osc2.connect(f);
      f.connect(g);
      g.connect(target);
      osc.start(now);
      osc2.start(now);
      osc.stop(now + 1.45);
      osc2.stop(now + 1.45);
    } else if (pick === 8) {
      // Passos pesados arrastando e se aproximando
      for (let i = 0; i < 4; i++) {
        const t = now + i * 0.42;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(92 * pitchJitter, t);
        osc.frequency.exponentialRampToValueAtTime(34, t + 0.18);
        g.gain.setValueAtTime(0.09 + i * 0.032, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
        osc.connect(g);
        g.connect(target);
        osc.start(t);
        osc.stop(t + 0.22);

        // Arraste suave de sola no chão
        const len = Math.floor(this.ctx.sampleRate * 0.14);
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let k = 0; k < len; k++) d[k] = (Math.random() * 2 - 1) * (1 - k / len) * 0.35;
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const f = this.ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = 600;
        const sg = this.ctx.createGain();
        sg.gain.value = 0.055 + i * 0.015;
        src.connect(f);
        f.connect(sg);
        sg.connect(target);
        src.start(t + 0.06);
      }
    } else {
      // Estalo elétrico de lâmpada + chiado curto
      const len = Math.floor(this.ctx.sampleRate * 0.35);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const env = i < 600 ? 1.0 : Math.pow(1 - i / len, 2.1);
        data[i] = (Math.random() * 2 - 1) * env;
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const f = this.ctx.createBiquadFilter();
      f.type = 'highpass';
      f.frequency.value = 1800;
      const g = this.ctx.createGain();
      g.gain.value = 0.12;
      src.connect(f);
      f.connect(g);
      g.connect(target);
      src.start(now);

      const pop = this.ctx.createOscillator();
      const pg = this.ctx.createGain();
      pop.type = 'sawtooth';
      pop.frequency.setValueAtTime(120 * pitchJitter, now);
      pop.frequency.exponentialRampToValueAtTime(42, now + 0.12);
      pg.gain.setValueAtTime(0.14, now);
      pg.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      pop.connect(pg);
      pg.connect(target);
      pop.start(now);
      pop.stop(now + 0.16);
    }
  }

  /** Acorde grave e tenso repentino para sustos sutis durante a madrugada. */
  public playHorrorStinger(pos?: { x: number; y: number; z: number }): void {
    if (this.muted || this.tensionSilence) return;
    if (this.playSlot('sfx_horror_stinger', pos)) return;
    if (!this.ctx || !this.masterGain) return;
    const target = pos ? this.createPanner(pos) : this.masterGain;
    if (!target) return;
    const now = this.ctx.currentTime;
    const freqs = [55, 58.3, 110, 155.6];
    freqs.forEach((hz, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const f = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(hz, now);
      osc.frequency.exponentialRampToValueAtTime(hz * 0.88, now + 1.6);
      f.type = 'lowpass';
      f.frequency.setValueAtTime(920, now);
      f.frequency.exponentialRampToValueAtTime(180, now + 1.6);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.065, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.65);
      osc.connect(f);
      f.connect(g);
      g.connect(target);
      osc.start(now);
      osc.stop(now + 1.7);
    });
  }

  public playDoorCreak(pos?: { x: number; y: number; z: number }): void {
    if (this.muted) return;
    if (this.playSlot('sfx_door_creak', pos)) return;
    if (!this.ctx) return;
    const target = this.createPanner(pos);
    if (!target) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const f = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.linearRampToValueAtTime(155, now + 0.28);
    f.type = 'bandpass';
    f.frequency.value = 520;
    f.Q.value = 5;
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(f);
    f.connect(g);
    g.connect(target);
    osc.start(now);
    osc.stop(now + 0.32);
  }

  public playContainerSearch(found: boolean): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * 0.18);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = found ? 1200 : 420;
    const g = this.ctx.createGain();
    g.gain.value = 0.14;
    src.connect(f);
    f.connect(g);
    g.connect(this.masterGain);
    src.start(now);
    if (found) this.playPickup();
  }

  public playStrawberryArrival(pos?: { x: number; y: number; z: number }): void {
    if (this.muted) return;
    if (this.playSlot('strawberry_arrival', pos)) return;
    if (!this.ctx) return;
    const target = this.createPanner(pos);
    if (!target) return;
    const now = this.ctx.currentTime;
    // Trombeta grave distorcida + pisada pesada
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.linearRampToValueAtTime(215, now + 0.18);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.9);
    g.gain.setValueAtTime(0.01, now);
    g.gain.linearRampToValueAtTime(0.24, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
    osc.connect(g);
    g.connect(target);
    osc.start(now);
    osc.stop(now + 0.98);
  }

  public playApparitionSpawn(pos?: { x: number; y: number; z: number }): void {
    if (this.muted) return;
    if (this.playSlot('apparition_spawn', pos)) return;
    if (!this.ctx) return;
    const target = this.createPanner(pos);
    if (!target) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc2.type = 'triangle';
    osc.frequency.setValueAtTime(68, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 1.2);
    osc2.frequency.setValueAtTime(840, now);
    osc2.frequency.exponentialRampToValueAtTime(1420, now + 1.2);
    g.gain.setValueAtTime(0.005, now);
    g.gain.linearRampToValueAtTime(0.18, now + 0.65);
    g.gain.exponentialRampToValueAtTime(0.001, now + 1.25);
    osc.connect(g);
    osc2.connect(g);
    g.connect(target);
    osc.start(now);
    osc2.start(now);
    osc.stop(now + 1.28);
    osc2.stop(now + 1.28);
  }

  public playApparitionDissolve(pos?: { x: number; y: number; z: number }): void {
    if (this.muted) return;
    if (this.playSlot('apparition_dissolve', pos)) return;
    if (!this.ctx) return;
    const target = this.createPanner(pos);
    if (!target) return;
    const now = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * 1.4);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.7;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const f = this.ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.setValueAtTime(600, now);
    f.frequency.exponentialRampToValueAtTime(2400, now + 1.35);
    const g = this.ctx.createGain();
    g.gain.value = 0.22;
    src.connect(f);
    f.connect(g);
    g.connect(target);
    src.start(now);

    const wail = this.ctx.createOscillator();
    const wg = this.ctx.createGain();
    wail.type = 'sawtooth';
    wail.frequency.setValueAtTime(980, now);
    wail.frequency.exponentialRampToValueAtTime(260, now + 1.2);
    wg.gain.setValueAtTime(0.11, now);
    wg.gain.exponentialRampToValueAtTime(0.001, now + 1.25);
    wail.connect(wg);
    wg.connect(target);
    wail.start(now);
    wail.stop(now + 1.28);
  }

  public playApparitionJumpscare(): void {
    if (this.muted) return;
    if (this.playSlot('apparition_jumpscare')) return;
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * 1.25);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - (i / len) * 0.45);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.38, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
    src.connect(ng);
    ng.connect(this.masterGain);
    src.start(now);

    [420, 960, 1520].forEach((f, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = idx === 0 ? 'sawtooth' : 'square';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * (idx === 0 ? 0.28 : 1.45), now + 1.15);
      g.gain.setValueAtTime(0.14, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.18);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 1.2);
    });
  }

  public playVitalWarning(): void {
    if (this.muted) return;
    if (this.playSlot('sfx_vital_warning')) return;
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.22);
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  public playVictory(): void {
    if (this.muted) return;
    if (this.playSlot('sfx_victory')) return;
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const melody = [523.25, 659.25, 783.99, 1046.5];
    melody.forEach((freq, i) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0.18, now + i * 0.22);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.22 + 0.6);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + i * 0.22);
      osc.stop(now + i * 0.22 + 0.65);
    });
  }

  /** Efeito especial elegante de conquista desbloqueada (sem interromper o clima). */
  public playAchievementUnlock(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const chord = [587.33, 739.99, 880.0, 1174.66];
    chord.forEach((freq, i) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = i === 3 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      const t = now + i * 0.068;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.58);
    });
  }

  /** Som perturbador de rádio/estalo quando Mateo O. Algo encara o jogador. */
  public playMateoSpotSting(pos?: { x: number; y: number; z: number }): void {
    if (this.muted) return;
    if (this.playSlot('mateo_spotted', pos)) return;
    if (!this.ctx) return;
    const target = this.createPanner(pos);
    if (!target) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(88, now + 0.42);
    g.gain.setValueAtTime(0.12, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    osc.connect(g);
    g.connect(target);
    osc.start(now);
    osc.stop(now + 0.46);
  }

  /** Tilintar metálico sutil de chaves quando Mateo rouba/esconde uma chave. */
  public playMateoKeyJingle(pos?: { x: number; y: number; z: number }): void {
    if (this.muted) return;
    if (this.playSlot('mateo_key', pos)) return;
    if (!this.ctx) return;
    const target = this.createPanner(pos);
    if (!target) return;
    const now = this.ctx.currentTime;
    [2240, 2780, 1980, 3120].forEach((f, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      const t = now + idx * 0.045;
      g.gain.setValueAtTime(0.065, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      osc.connect(g);
      g.connect(target);
      osc.start(t);
      osc.stop(t + 0.18);
    });
  }

  /** Jumpscare exclusivo para cada um dos 9 personagens oficiais. */
  public playJumpscare(id: CharacterId): void {
    if (this.muted) return;
    if (id === CharacterId.LIXEIRA_FREDDY && this.customFreddyEl) {
      if (this.playFreddyElement(this.customFreddyEl)) return;
    }
    const slot = JUMPSCARE_SLOT_BY_CHARACTER[id];
    if (slot && this.playSlot(slot)) return;
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const noiseBuf = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * 1.1), this.ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length * 0.55);
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = noiseBuf;
    const nGain = this.ctx.createGain();

    const osc = this.ctx.createOscillator();
    const oGain = this.ctx.createGain();

    switch (id) {
      case CharacterId.OIIAIOIIIAI:
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.linearRampToValueAtTime(1400, now + 0.15);
        osc.frequency.linearRampToValueAtTime(300, now + 0.3);
        osc.frequency.linearRampToValueAtTime(1600, now + 0.45);
        osc.frequency.linearRampToValueAtTime(220, now + 0.9);
        nGain.gain.value = 0.25;
        break;
      case CharacterId.LIXEIRA_FREDDY:
        osc.type = 'square';
        osc.frequency.setValueAtTime(130, now);
        osc.frequency.exponentialRampToValueAtTime(55, now + 0.9);
        nGain.gain.value = 0.32;
        this.playFredFazbearShout();
        break;
      case CharacterId.SKIBIDI_TOILET:
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(580, now);
        osc.frequency.exponentialRampToValueAtTime(160, now + 0.25);
        osc.frequency.exponentialRampToValueAtTime(720, now + 0.5);
        osc.frequency.exponentialRampToValueAtTime(90, now + 0.95);
        nGain.gain.value = 0.35;
        break;
      case CharacterId.SMURF_CAT:
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(980, now);
        osc.frequency.exponentialRampToValueAtTime(1920, now + 0.2);
        osc.frequency.exponentialRampToValueAtTime(260, now + 0.85);
        nGain.gain.value = 0.28;
        break;
      case CharacterId.GEGAGEDIGEDAGEDAGO:
        osc.type = 'square';
        osc.frequency.setValueAtTime(330, now);
        osc.frequency.setValueAtTime(440, now + 0.1);
        osc.frequency.setValueAtTime(554, now + 0.2);
        osc.frequency.setValueAtTime(660, now + 0.3);
        osc.frequency.exponentialRampToValueAtTime(120, now + 0.95);
        nGain.gain.value = 0.3;
        break;
      case CharacterId.MEOWL:
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(860, now);
        osc.frequency.exponentialRampToValueAtTime(240, now + 0.8);
        nGain.gain.value = 0.34;
        break;
      case CharacterId.STRAWBERRY_ELEPHANT:
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(75, now);
        osc.frequency.exponentialRampToValueAtTime(240, now + 0.12);
        osc.frequency.exponentialRampToValueAtTime(38, now + 1.0);
        nGain.gain.value = 0.42;
        break;
      case CharacterId.MATEO_O_ALGO:
        osc.type = 'square';
        osc.frequency.setValueAtTime(1180, now);
        osc.frequency.setValueAtTime(210, now + 0.12);
        osc.frequency.setValueAtTime(1320, now + 0.24);
        osc.frequency.exponentialRampToValueAtTime(140, now + 0.95);
        nGain.gain.value = 0.28;
        break;
      case CharacterId.GRIMACE:
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(110, now);
        osc.frequency.exponentialRampToValueAtTime(640, now + 0.18);
        osc.frequency.exponentialRampToValueAtTime(42, now + 1.05);
        nGain.gain.value = 0.38;
        break;
    }

    oGain.gain.setValueAtTime(0.32, now);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + 1.05);
    nGain.gain.setValueAtTime(nGain.gain.value, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 1.0);

    osc.connect(oGain);
    oGain.connect(this.masterGain);
    noise.connect(nGain);
    nGain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 1.08);
    noise.start(now);
    noise.stop(now + 1.05);
  }

  /** Risadinha distorcida / trava cômica para encontro secreto 1 (Troll Face). */
  public playTrollChuckle(pos?: { x: number; y: number; z: number }): void {
    if (this.muted) return;
    if (this.playSlot('secret_troll', pos)) return;
    if (!this.ctx) return;
    const target = this.createPanner(pos);
    if (!target) return;
    const now = this.ctx.currentTime;
    const notes = [392, 466, 392, 523, 349, 466];
    notes.forEach((freq, i) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      const t = now + i * 0.085;
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.linearRampToValueAtTime(freq * 1.12, t + 0.06);
      g.gain.setValueAtTime(0.06, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      osc.connect(g);
      g.connect(target);
      osc.start(t);
      osc.stop(t + 0.09);
    });
  }

  /** Chiptune alegre arco-íris para voo secreto (Nyan Cat). */
  public playNyanChiptune(pos?: { x: number; y: number; z: number }): void {
    if (this.muted) return;
    if (this.playSlot('secret_nyan', pos)) return;
    if (!this.ctx) return;
    const target = this.createPanner(pos);
    if (!target) return;
    const now = this.ctx.currentTime;
    const melody = [659.25, 739.99, 880, 987.77, 1174.66, 987.77, 880, 739.99];
    melody.forEach((freq, i) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'square';
      const t = now + i * 0.08;
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0.045, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.075);
      osc.connect(g);
      g.connect(target);
      osc.start(t);
      osc.stop(t + 0.08);
    });
  }

  /** Latido suave e amigável (Doge). */
  public playDogeBark(pos?: { x: number; y: number; z: number }): void {
    if (this.muted) return;
    if (this.playSlot('secret_doge', pos)) return;
    if (!this.ctx) return;
    const target = this.createPanner(pos);
    if (!target) return;
    const now = this.ctx.currentTime;
    [0, 0.16].forEach((offset) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      const t = now + offset;
      osc.frequency.setValueAtTime(340, t);
      osc.frequency.exponentialRampToValueAtTime(520, t + 0.04);
      osc.frequency.exponentialRampToValueAtTime(190, t + 0.11);
      g.gain.setValueAtTime(0.11, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc.connect(g);
      g.connect(target);
      osc.start(t);
      osc.stop(t + 0.13);
    });
  }

  /** Suspiro melancólico grave (Pepe). */
  public playPepeSigh(pos?: { x: number; y: number; z: number }): void {
    if (this.muted) return;
    if (this.playSlot('secret_pepe', pos)) return;
    if (!this.ctx) return;
    const target = this.createPanner(pos);
    if (!target) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(108, now + 0.72);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.09, now + 0.12);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.75);
    osc.connect(g);
    g.connect(target);
    osc.start(now);
    osc.stop(now + 0.78);
  }

  /** Efeito cômico "bonk" suave (Cheems). */
  public playCheemsBonk(pos?: { x: number; y: number; z: number }): void {
    if (this.muted) return;
    if (this.playSlot('secret_cheems', pos)) return;
    if (!this.ctx) return;
    const target = this.createPanner(pos);
    if (!target) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(135, now + 0.12);
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(g);
    g.connect(target);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  /** Cliques rítmicos característicos (Big Knuckles). */
  public playKnucklesClick(pos?: { x: number; y: number; z: number }): void {
    if (this.muted) return;
    if (this.playSlot('secret_big_knuckles', pos)) return;
    if (!this.ctx) return;
    const target = this.createPanner(pos);
    if (!target) return;
    const now = this.ctx.currentTime;
    [0, 0.1, 0.2, 0.34, 0.44].forEach((offset) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'square';
      const t = now + offset;
      osc.frequency.setValueAtTime(1250, t);
      osc.frequency.exponentialRampToValueAtTime(310, t + 0.032);
      g.gain.setValueAtTime(0.075, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
      osc.connect(g);
      g.connect(target);
      osc.start(t);
      osc.stop(t + 0.045);
    });
  }

  /** Pulso grave de terror exclusivo da NIGHTMARE NIGHT (Noite 6). */
  public playNightmarePulse(intensity = 0.6): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const sub = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    sub.type = 'sine';
    osc.frequency.setValueAtTime(52, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 2.1);
    sub.frequency.setValueAtTime(38, now);
    sub.frequency.linearRampToValueAtTime(28, now + 2.1);
    const vol = Math.min(0.14, 0.06 + intensity * 0.08);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.45);
    g.gain.exponentialRampToValueAtTime(0.001, now + 2.2);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 180;
    osc.connect(filter);
    sub.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    sub.start(now);
    osc.stop(now + 2.25);
    sub.stop(now + 2.25);
  }

  /** Rajada curta de interferência estática nas câmeras da NIGHTMARE NIGHT. */
  public playNightmareStaticBurst(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * 0.22);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1900;
    filter.Q.value = 1.6;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.09, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    src.start(now);
    src.stop(now + 0.23);
  }

  public dispose(): void {
    this.stopOiiaLoop();
    this.stopSkibidiAudio();
    this.stopGatolaMusic();
    this.stopGameOverLine();
    for (const list of this.slotElements.values()) {
      for (const el of list) {
        try {
          el.pause();
        } catch {
          // noop
        }
      }
    }
    try {
      this.ctx?.close();
    } catch {
      // noop
    }
    this.ctx = null;
    this.masterGain = null;
    this.ambientGain = null;
    this.ambientRunning = false;
  }
}
