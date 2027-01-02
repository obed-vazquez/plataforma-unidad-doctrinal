import { Injectable, Injector, effect, inject, untracked } from '@angular/core';
import { Location } from '@angular/common';
import { FilterService } from './filter.service';
import { I18nService } from './i18n.service';
import { LinesService } from './lines.service';
import { NavigationService } from './navigation.service';
import { LEGACY_IDS } from '../data/legacy-ids';
import { MediaService } from './media.service';
import { ProposalsService } from './proposals.service';
import { readPlace } from '../utils/place.util';

export interface InitialState {
  /** Scene node to open (already translated from legacy ids). */
  node: string | null;
  guide: string | null;
}

/**
 * Keeps the link in sync with the view: filters (tags, mode, highlight), language (lang),
 * active guide (guide), the point of the diagram (event) and the inner timeline open in it when it
 * is not the one that opens by itself (line). A shared link restores all of it.
 */
@Injectable({ providedIn: 'root' })
export class UrlStateService {
  private location = inject(Location);
  private lastQuery = '';
  private filters = inject(FilterService);
  private i18n = inject(I18nService);
  private lines = inject(LinesService);
  private nav = inject(NavigationService);
  private media = inject(MediaService);
  private proposals = inject(ProposalsService);
  private injector = inject(Injector);
  private started = false;

  /** Reads the link once at start-up. */
  restore(params: Record<string, string | undefined>): InitialState {
    this.filters.restore(params);
    if (params['revision'] === '1') this.nav.reviewMode.set(true);
    const raw = params['event'] ?? null;
    const node = raw ? (LEGACY_IDS[raw] ?? raw) : null;
    if (node && params['line']) this.lines.choose(this.hostOf(node), params['line']);
    const guide = params['guide'] ?? null;
    if (guide) this.nav.activeGuide.set(guide);
    // background music, as in the tree of positions: ?musica=1 (or ?music=1)
    if (params['musica'] === '1' || params['music'] === '1') this.media.startMusic(true);
    return { node, guide };
  }

  /** Starts writing state changes back into the link. */
  start(): void {
    if (this.started) return;
    this.started = true;
    effect(() => {
      const tags = [...this.filters.activeTags()];
      const all = this.filters.allActive();
      const mode = this.filters.filterMode();
      const hl = [...this.filters.highlightedTags()];
      const lang = this.i18n.lang();
      const guide = this.nav.activeGuide();
      const cur = this.nav.current();
      const node = cur && cur.kind !== 'title' ? cur.id : null;
      const host = node && this.hostOf(node);
      const line = host && this.lines.isChosen(host) ? this.lines.openIn(host)!.id : null;
      const event = node && this.lines.linkOf(node);
      // whoever reviews always sees the pending marks: a link they share does not carry them
      const review = this.nav.reviewMode() && !this.proposals.reviewer();
      const music = this.media.musicOn();
      untracked(() => {
        // A plain replaceState (no router navigation): this runs every time the camera stops.
        const params: Record<string, string | null> = {
          tags: all ? null : tags.join(',') || null,
          mode: mode === 'or' ? null : mode,
          highlight: hl.length ? hl.join(',') : null,
          lang,
          guide: guide ?? null,
          event,
          line,
          revision: review ? '1' : null,
          musica: music ? '1' : null,
          music: null,
        };
        // ':', ',' and '~' stay readable in shared links (event=lutero::leer, tags=biblia,roma)
        const enc = (v: string) => encodeURIComponent(v).replace(/%3A/gi, ':').replace(/%2C/gi, ',');
        const query = Object.entries(params)
          .filter(([, v]) => !!v)
          .map(([k, v]) => `${k}=${enc(v!)}`)
          .join('&');
        if (query !== this.lastQuery) {
          this.lastQuery = query;
          window.UnidadDoctrinal.atras.poner(this.location.prepareExternalUrl(query ? `/timeline?${query}` : '/timeline'));
        }
      });
    }, { injector: this.injector });
  }

  /** The event of the main timeline a place is in. */
  private hostOf(node: string): string {
    const { host, event } = readPlace(node);
    return host ?? event;
  }

  /** Absolute link to the current view (for sharing and the print QR). */
  currentUrl(): string {
    return location.href;
  }

  /** Absolute link that opens one node, keeping the language. */
  linkTo(nodeId: string): string {
    const base = `${location.origin}${location.pathname}#/timeline`;
    return `${base}?event=${encodeURIComponent(nodeId)}&lang=${this.i18n.lang()}`;
  }
}
