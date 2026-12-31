import { Injectable, computed, effect, isDevMode, signal } from '@angular/core';
import { EN_TRANSLATIONS } from '../data/timeline.en';
import { Lang, Translation } from '../models/i18n.models';
import { UI_STRINGS, UiKey } from '../i18n/ui-strings';
import { textHash } from '../utils/hash.util';

export type TranslationStatus = 'source' | 'ok' | 'pending' | 'stale' | 'missing';

/**
 * Two languages. Which one is shown belongs to the whole platform (compartido/plataforma.js),
 * and a link with ?lang=en opens in English. The content is written in Spanish (timeline.data.ts); English comes from
 * timeline.en.ts. A text without translation is shown in Spanish, never empty.
 */
@Injectable({ providedIn: 'root' })
export class I18nService {
  readonly lang = signal<Lang>(window.UnidadDoctrinal.idioma());
  readonly ui = computed(() => UI_STRINGS[this.lang()]);
  private readonly table: Record<string, Translation> = EN_TRANSLATIONS;
  /**
   * English of the texts changed by a draft or a proposal. Empty: the text changed and has no
   * translation yet, so the source is shown.
   */
  readonly changed = signal<Record<string, string>>({});

  constructor() {
    window.UnidadDoctrinal.alCambiarIdioma((lang) => this.lang.set(lang));
    effect(() => {
      const lang = this.lang();
      document.documentElement.lang = lang;
      document.title = UI_STRINGS[lang].appTitle;
    });
  }

  t(key: UiKey): string {
    return this.ui()[key];
  }

  /** Text of a content field in the active language (falls back to the Spanish source). */
  text(key: string, source: string): string {
    return this.lang() === 'es' ? source : this.english(key, source);
  }

  /** The English text, whatever the active language. `changes` replaces the changes in force. */
  english(key: string, source: string, changes = this.changed()): string {
    if (!source) return source;
    if (changes[key] !== undefined) return changes[key] || source;
    const tr = this.table[key];
    if (!tr) {
      if (isDevMode()) this.warn(key, 'missing');
      return source;
    }
    return tr.text;
  }

  status(key: string, source: string): TranslationStatus {
    return this.lang() === 'es' ? 'source' : this.englishStatus(key, source);
  }

  englishStatus(key: string, source: string): TranslationStatus {
    if (!source) return 'source';
    const changed = this.changed()[key];
    if (changed !== undefined) return changed ? 'ok' : 'missing';
    const tr = this.table[key];
    if (!tr) return 'missing';
    if (tr.src !== textHash(source)) return 'stale';
    return tr.reviewed ? 'ok' : 'pending';
  }

  /** "~250 a.C." → "c. 250 BC" in English; unchanged in Spanish. */
  year(label: string): string {
    return this.lang() === 'es' ? label : this.englishYear(label);
  }

  englishYear(label: string): string {
    return label
      .replace(/^hasta\s+/i, 'until ')
      .replace(/~\s*/g, 'c. ')
      .replace(/\s*a\.\s?C\./gi, ' BC')
      .replace(/\s*d\.\s?C\./gi, ' AD')
      .replace(/presente/gi, 'present');
  }

  /** Long date for print headers. */
  date(d: Date): string {
    return d.toLocaleDateString(this.lang() === 'es' ? 'es-MX' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  }

  private warned = new Set<string>();
  private warn(key: string, what: string): void {
    if (this.warned.has(key)) return;
    this.warned.add(key);
    console.warn(`[i18n] ${what}: ${key}`);
  }
}
