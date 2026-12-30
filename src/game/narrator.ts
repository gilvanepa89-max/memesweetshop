/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DynamicTutorialDef, NightTutorialState } from './types';

export interface SpeakOptions {
  /** Se true, interrompe a fala atual imediatamente. */
  interrupt?: boolean;
  /** Prioridade maior nunca é cortada por prioridade menor. */
  priority?: 'low' | 'normal' | 'high';
  /** Chave para evitar repetir a mesma frase em curto intervalo. */
  dedupeKey?: string;
  /** Tempo mínimo (ms) antes de repetir a mesma dedupeKey. */
  cooldownMs?: number;
}

type SpeakingListener = (speaking: boolean) => void;

const PRIORITY_RANK = { low: 0, normal: 1, high: 2 } as const;

/**
 * Converte atalhos e símbolos de HUD em português falado natural para o locutor.
 */
export function sanitizeForSpeech(raw: string): string {
  return raw
    .replace(/\[([A-Za-z0-9?]+)\]/g, ' tecla $1 ')
    .replace(/←\s*↑\s*↓\s*→/g, 'setas do teclado')
    .replace(/[←↑↓→]/g, '')
    .replace(/(\d+)\s*[–-]\s*(\d+)/g, '$1 a $2')
    .replace(/W,\s*A,\s*S,\s*D/g, 'W, A, S e D')
    .replace(/\bWASD\b/g, 'W, A, S e D')
    .replace(/\bMS\b/g, 'M S')
    .replace(/\bIA\b/g, 'inteligência artificial')
    .replace(/OIIAIOIIIAI/g, 'Óia óia')
    .replace(/GEGAGEDIGEDAGEDAGO/g, 'Nugget')
    .replace(/\s*·\s*/g, '. ')
    .replace(/[✓○]/g, '')
    .replace(/&quot;/g, '')
    .replace(/["'“”]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildNightTutorialSpeech(tutorial: NightTutorialState): string {
  const parts: string[] = [];
  if (tutorial.stepIndex === 0) {
    const label = tutorial.nightId === 6 ? 'Noite Pesadelo' : `Noite ${tutorial.nightId}`;
    parts.push(`Atenção, guarda! ${label}.`);
  }
  parts.push(`${tutorial.step.title}.`);
  parts.push(tutorial.step.body);
  if (tutorial.step.tip) parts.push(tutorial.step.tip);
  if (tutorial.step.actionKind !== 'none' && tutorial.step.goalLabel) {
    parts.push(`Seu objetivo agora: ${tutorial.step.goalLabel}.`);
  }
  return sanitizeForSpeech(parts.join(' '));
}

export function buildDynamicTutorialSpeech(def: DynamicTutorialDef): string {
  const parts = [
    `Alerta de encontro: ${def.title}.`,
    `Como identificar: ${def.identify}`,
    `Fique atento aos sinais: ${def.signals}`,
    `O que fazer: ${def.react}`,
    `Evite: ${def.avoid}`,
  ];
  return sanitizeForSpeech(parts.join(' '));
}

export function buildCharacterSpeech(name: string, role: string, description: string): string {
  return sanitizeForSpeech(`${name}. ${role}. ${description}`);
}

/**
 * Locutor de rádio / turno noturno em português brasileiro (Web Speech API).
 * Funciona sem chaves de API, sem servidor e sem atraso.
 */
class GameNarrator {
  private enabled = true;
  private volume = 0.85;
  private rate = 1.02;
  private pitch = 0.9;
  private speaking = false;
  private currentPriority = 0;
  private lastKey = '';
  private lastKeyAt = 0;
  private cachedVoice: SpeechSynthesisVoice | null = null;
  private listeners = new Set<SpeakingListener>();
  private initialized = false;
  private safetyTimer: number | null = null;
  private speakDelayTimer: number | null = null;

  public getActiveVoiceName(): string {
    this.init();
    this.pickVoice();
    return this.cachedVoice?.name ?? 'Voz padrão do dispositivo (PT-BR)';
  }

  private init(): void {
    if (this.initialized || !this.isSupported()) return;
    this.initialized = true;
    const synth = window.speechSynthesis;
    this.pickVoice();
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', () => this.pickVoice());
    }
  }

  public isSupported(): boolean {
    return (
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof window.SpeechSynthesisUtterance === 'function'
    );
  }

  public isSpeaking(): boolean {
    return this.speaking;
  }

  public subscribe(listener: SpeakingListener): () => void {
    this.listeners.add(listener);
    listener(this.speaking);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emitSpeaking(value: boolean): void {
    if (this.speaking === value) return;
    this.speaking = value;
    this.listeners.forEach((fn) => fn(value));
  }

  private pickVoice(): void {
    if (!this.isSupported()) return;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return;

    const ptBr = voices.filter((v) => v.lang.toLowerCase().startsWith('pt-br'));
    const ptAny = voices.filter((v) => v.lang.toLowerCase().startsWith('pt'));
    const pool = ptBr.length > 0 ? ptBr : ptAny;
    if (!pool.length) {
      this.cachedVoice = null;
      return;
    }

    // Prioriza vozes mais encorpadas/naturais de locutor em português do Brasil
    const preferredPatterns = [
      /microsoft.*antonio/i,
      /antonio/i,
      /google português do brasil/i,
      /daniel/i,
      /felipe/i,
      /ricardo/i,
      /fabio/i,
      /natural/i,
      /neural/i,
      /luciana/i,
    ];
    for (const pat of preferredPatterns) {
      const hit = pool.find((v) => pat.test(v.name));
      if (hit) {
        this.cachedVoice = hit;
        return;
      }
    }
    this.cachedVoice = pool[0];
  }

  public configure(opts: { enabled: boolean; volume: number; muted: boolean; rate?: number }): void {
    this.init();
    this.enabled = opts.enabled && !opts.muted;
    this.volume = Math.max(0.15, Math.min(1, opts.volume));
    if (typeof opts.rate === 'number' && Number.isFinite(opts.rate)) {
      this.rate = Math.max(0.8, Math.min(1.3, opts.rate));
    }
    if (!this.enabled) {
      this.stop();
    }
  }

  public speak(rawText: string, opts: SpeakOptions = {}): void {
    this.init();
    if (!this.enabled || !this.isSupported()) return;

    const text = sanitizeForSpeech(rawText);
    if (!text) return;

    const now = Date.now();
    const cooldown = opts.cooldownMs ?? 5500;
    if (opts.dedupeKey && opts.dedupeKey === this.lastKey && now - this.lastKeyAt < cooldown) {
      return;
    }

    const priority = PRIORITY_RANK[opts.priority ?? 'normal'];
    const synth = window.speechSynthesis;
    if (synth.speaking && !opts.interrupt && priority < this.currentPriority) {
      return;
    }

    const didCancel = Boolean(opts.interrupt || synth.speaking);
    if (didCancel) {
      try {
        synth.cancel();
      } catch {
        // Ignora erro interno do navegador ao cancelar fila
      }
    }

    if (this.speakDelayTimer !== null) {
      window.clearTimeout(this.speakDelayTimer);
      this.speakDelayTimer = null;
    }
    if (this.safetyTimer !== null) {
      window.clearTimeout(this.safetyTimer);
      this.safetyTimer = null;
    }

    this.lastKey = opts.dedupeKey ?? text;
    this.lastKeyAt = now;
    this.currentPriority = priority;

    const runSpeak = () => {
      this.speakDelayTimer = null;
      if (!this.enabled || !this.isSupported()) {
        this.currentPriority = 0;
        this.emitSpeaking(false);
        return;
      }
      try {
        if (synth.paused) {
          synth.resume();
        }
        this.pickVoice();

        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = this.cachedVoice?.lang || 'pt-BR';
        if (this.cachedVoice) utter.voice = this.cachedVoice;
        utter.rate = this.rate;
        utter.pitch = this.pitch;
        utter.volume = this.volume;

        const finish = () => {
          if (this.safetyTimer !== null) {
            window.clearTimeout(this.safetyTimer);
            this.safetyTimer = null;
          }
          this.currentPriority = 0;
          this.emitSpeaking(false);
        };

        utter.onstart = () => this.emitSpeaking(true);
        utter.onend = finish;
        utter.onerror = finish;

        // Watchdog para celular/Safari onde onend às vezes não dispara
        const approxMs = Math.min(20000, Math.max(3200, text.length * 85));
        this.safetyTimer = window.setTimeout(finish, approxMs);

        synth.speak(utter);
      } catch {
        this.currentPriority = 0;
        this.emitSpeaking(false);
      }
    };

    if (didCancel) {
      // Pequeno intervalo evita que Safari/Chrome móvel descartem a nova fala após cancel()
      this.speakDelayTimer = window.setTimeout(runSpeak, 45);
    } else {
      runSpeak();
    }
  }

  public speakTest(): void {
    this.init();
    if (!this.isSupported()) return;
    const prevEnabled = this.enabled;
    this.enabled = true;
    this.speak(
      'Olá, guarda noturno! Eu sou o locutor da Meme Sweet Shop. Vou narrar os tutoriais, avisar sobre perigos e explicar tudo para você não precisar ficar lendo!',
      { interrupt: true, priority: 'high', dedupeKey: `test_${Date.now()}`, cooldownMs: 0 }
    );
    this.enabled = prevEnabled;
  }

  public stop(): void {
    if (this.speakDelayTimer !== null) {
      window.clearTimeout(this.speakDelayTimer);
      this.speakDelayTimer = null;
    }
    if (this.safetyTimer !== null) {
      window.clearTimeout(this.safetyTimer);
      this.safetyTimer = null;
    }
    if (!this.isSupported()) {
      this.emitSpeaking(false);
      return;
    }
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignora erro de cancelamento
    }
    this.currentPriority = 0;
    this.emitSpeaking(false);
  }
}

export const narrator = new GameNarrator();
