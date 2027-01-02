import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { ChangeData, ChangeLayer, ChangeTexts, EventChange, ItemMark } from '../models/change.models';
import { InnerLine, TimelineItem } from '../models/timeline.models';
import { LINE_PART, withPart } from '../utils/place.util';
import { cleanHtml, plainText, webAddress } from '../utils/rich-text.util';
import { editsInForm } from '../utils/screen.util';
import { I18nService } from './i18n.service';
import { LinesService } from './lines.service';
import { NavigationService } from './navigation.service';
import { Entry, GUIDE, LINE, TAG, TimelineDataService, changed } from './timeline-data.service';

const DRAFT_KEY = 'linea-del-tiempo.borrador';
const TEXTS = ['title', 'shortDesc', 'fullDesc', 'label', 'description'] as const;
const EVENT_TEXTS = ['title', 'shortDesc', 'fullDesc'] as const;
type TextField = (typeof TEXTS)[number];
const isText = (key: string): key is TextField => (TEXTS as readonly string[]).includes(key);

/** Names of the fields in the summary of a proposal (compartido/propuestas-vista.js). */
const FIELDS: Record<string, keyof ChangeData> = {
  titulo: 'title', nombre: 'label', fecha: 'year', textoFecha: 'yearText', principal: 'inner', categorias: 'tags',
  resumen: 'shortDesc', descripcion: 'description', texto: 'fullDesc', imagen: 'image', credito: 'imageCredit',
  color: 'color', categoria: 'tag', eventos: 'items', principales: 'hosts', lineas: 'lines',
  orden: 'order', pendiente: 'pendingReview',
};

/** The panel of an event: a new one, with what the place it was asked from already says, or one to correct. */
export interface EventForm {
  /** Event being corrected; null for a new one. */
  id: string | null;
  year?: string;
  /** Event of the main timeline it was asked from: it goes in one of its inner timelines, or in a new one. */
  host?: string;
  /** The inner timeline it goes in; empty for a new one. */
  line?: string;
}

/** What someone writes about an event: the texts in the active language. */
export interface EventInput {
  title: string;
  year: string;
  /** What is read instead of `year`; empty, the year itself. */
  yearText: string;
  tags: string[];
  shortDesc: string;
  fullDesc: string;
  image: string;
  imageCredit: string;
}

/** What stops working when an event is deleted. */
export interface Affected {
  /** Inner timelines it leaves. */
  lines: InnerLine[];
  /** Inner timelines that could only be opened from it. */
  alone: InnerLine[];
  guides: string[];
  steps: number;
  links: TimelineItem[];
}

/** What becomes of an inner event left without a timeline: the main one, another inner one (its id), or deleted. */
export type Fate = 'main' | 'delete' | string;

export type PendingNote = 'pending' | 'doubtful' | 'missing' | 'stale' | 'unreviewed' | 'brokenImage';

const squeeze = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ').trim();

/**
 * Changes to the content made from the page: the draft of this visitor, the proposals and the
 * review. Sending, limits and states are shared by the platform (compartido/propuestas.js);
 * here is how a change is written, applied and shown on the timeline.
 */
@Injectable({ providedIn: 'root' })
export class ProposalsService {
  private data = inject(TimelineDataService);
  private i18n = inject(I18nService);
  private nav = inject(NavigationService);
  private lines = inject(LinesService);
  private store = window.UnidadDoctrinal.propuestas;
  private bar: ReturnType<typeof this.store.montar> | null = null;

  private readonly draft = signal<EventChange[]>(this.loadDraft());
  private readonly reviewing = signal<{ proposal: Propuesta<EventChange[]>; today: boolean } | null>(null);
  /** The proposal being corrected by the reviewer, and the draft it interrupted. */
  private correcting: string | null = null;
  private interrupted: EventChange[] = [];

  /** Edit mode: the content is changed on the timeline itself. */
  readonly editing = signal(false);
  /** The panel of an event is open. */
  readonly form = signal<EventForm | null>(null);
  /** Event or inner timeline (`line.<id>`) the reviewer is about to delete. */
  readonly deleting = signal<string | null>(null);
  /** The window of eras, categories, guides, inner timelines and pending texts is open (reviewer), at one of them. */
  readonly managing = signal<{ tab: 'eras' | 'tags' | 'guides' | 'lines' | 'pending'; id?: string } | null>(null);
  private readonly panel = signal(false);
  /** A panel of the platform is open beside the canvas. */
  readonly beside = computed(() => this.panel());
  /** This visitor reviews: changes are saved as official and events can be deleted. */
  readonly reviewer = signal(this.store.revisando());
  /** Event to open at start, when the link asks for a proposal. */
  startNode: string | null = null;

  constructor() {
    this.refresh();
    this.store.alCambiar(() => {
      this.reviewer.set(this.store.revisando());
      this.refresh();
    });
    effect(() => {
      this.editing();
      this.reviewer();
      this.pending();
      untracked(() => this.bar?.refrescar());
    });
    // the same page open in two windows has one draft: what is changed in one is not lost in the other
    window.addEventListener('storage', (ev) => {
      if (ev.key !== DRAFT_KEY && ev.key !== null) return;
      const saved = this.loadDraft();
      if (this.correcting) this.interrupted = saved;
      else {
        this.draft.set(saved);
        this.refresh();
        this.bar?.refrescar();
      }
    });
  }

  /** Closes the panel of the platform that is open beside the canvas. */
  closePanel(): void {
    this.bar?.cerrar();
  }

  /** Turns edit mode on or off. What was being reviewed or compared is put away: it is edited over the visitor's own view. */
  toggleEditing(): void {
    const on = !this.editing();
    if (on && this.reviewing()) this.bar?.cerrar();
    this.editing.set(on);
  }
  /** Whoever was editing goes back to it when the review is closed. */
  private backToEditing = false;

  /** Puts the draft bar and the panels of the platform on the page. */
  mount(): void {
    if (this.bar) return;
    this.bar = this.store.montar<EventChange[]>({
      herramienta: 'tiempo',
      borrador: () => (this.draft().length ? { cambios: this.draft(), resumen: this.summary(this.draft()) } : null),
      vaciar: () => {
        this.setDraft(this.interrupted);
        this.interrupted = [];
        this.correcting = null;
        this.refresh();
      },
      ponBorrador: (p) => {
        this.editing.set(true);
        if (this.reviewer()) {
          this.interrupted = this.draft();
          this.correcting = p.id;
          this.setDraft(p.cambios);
        } else this.setDraft([...this.draft().filter((c) => !p.cambios.some((d) => d.id === c.id)), ...p.cambios]);
      },
      quitar: (change) => this.undo(change.nodo),
      editando: () => this.editing(),
      pista: () => (this.reviewer() ? '' : this.i18n.t(editsInForm() ? 'editHintPhone' : 'editHint')),
      acciones: () => [
        { id: 'nuevo', texto: this.i18n.t('newEvent'), icono: 'mas', hacer: () => this.form.set({ id: null }) },
        ...(this.reviewer()
          ? [{
              id: 'administrar', texto: this.i18n.t('manage'), icono: 'ajustes' as const, cuenta: this.pending().length,
              hacer: () => this.managing.set({ tab: 'eras' }),
            }]
          : []),
      ],
      reservado,
      mostrar: (proposal, view) => {
        this.form.set(null);
        if (proposal && this.editing()) {
          this.backToEditing = true;
          this.editing.set(false);
        } else if (!proposal && this.backToEditing) {
          this.backToEditing = false;
          this.editing.set(true);
        }
        this.reviewing.set(proposal && { proposal, today: view === 'hoy' });
        this.refresh();
      },
      irA: (change) => {
        const place = this.placeOf(change.nodo);
        if (!place) return;
        this.startNode = place;
        this.nav.goTo(place);
      },
      actual: (change, field, lang) => this.today(change, field, lang),
      sinCampos: (p, out) => this.without(p, out),
      alAbrirPanel: (open) => this.panel.set(open),
    });
    // the link of the home page and of the menu: /timeline/#/timeline?proponer=1
    if (/[?&]proponer=1/.test(location.hash)) this.editing.set(true);
  }

  /** Where a change is seen; an inner timeline, and the events in it, in the first main event they open in. */
  private placeOf(id: string): string | null {
    if (id.startsWith(GUIDE)) return `guia:${id.slice(GUIDE.length)}`;
    if (this.data.get(id)) return this.lines.place(id);
    if (this.data.line(id)) return id;
    // a timeline that is not there: where it was opened
    const host = id.startsWith(LINE) ? this.data.get(this.hostsIn(this.official(), id)[0]) : null;
    return host ? host.id : null;
  }

  /** Opens the list where a change is: the one of its proposal, or the visitor's own changes. */
  openList(mark: ItemMark, id: string): void {
    if (mark.kind === 'draft') this.bar?.abrirEnvio(id);
    else this.bar?.abrirPublicada(mark.proposal, id);
  }

  // ── layers ────────────────────────────────────────────────

  private layers(withDraft = true): ChangeLayer[] {
    const { oficiales, marcadas } = this.store.capas('tiempo') as Record<string, Propuesta<EventChange[]>[]>;
    const out: ChangeLayer[] = oficiales.map((p) => ({ changes: safe(p.cambios), mark: null }));
    const review = this.reviewing();
    if (review) {
      const { proposal, today } = review;
      out.push({ changes: safe(proposal.cambios), mark: { kind: 'review', author: proposal.nombre, proposal: proposal.id }, onlyMark: today });
      // one's own changes are seen next to the ones being compared
      if (withDraft && this.draft().length) out.push({ changes: safe(this.draft()), mark: { kind: 'draft', author: '', proposal: '' }, onlyMark: today });
      return out;
    }
    for (const p of marcadas) {
      if (p.id === this.correcting) continue;
      const kind = p.estado === 'publicada' ? 'published' : 'sent';
      out.push({ changes: safe(p.cambios), mark: { kind, author: p.nombre, proposal: p.id } });
    }
    if (withDraft && this.draft().length) out.push({ changes: safe(this.draft()), mark: { kind: 'draft', author: '', proposal: '' } });
    return out;
  }

  private officialLayers(): ChangeLayer[] {
    return this.layers(false).filter((l) => !l.mark);
  }

  private refresh(): void {
    const layers = this.layers();
    this.i18n.changed.set(english(layers));
    this.data.layers.set(layers);
  }

  // ── draft ─────────────────────────────────────────────────

  private loadDraft(): EventChange[] {
    try {
      const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? '[]');
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  }

  private setDraft(changes: EventChange[]): void {
    this.draft.set(changes);
    try {
      // while a proposal is corrected, the draft it interrupted is the one kept
      localStorage.setItem(DRAFT_KEY, JSON.stringify(this.correcting ? this.interrupted : changes));
    } catch { /* no storage */ }
    this.refresh();
    this.bar?.refrescar();
  }

  /** Ids of what is official today, without drafts or proposals. */
  private readonly officialIds = computed(() => {
    this.data.layers();
    return new Set(this.official().keys());
  });

  /** An event can be corrected if it is official, or new in the current draft. Eras are for the reviewer. */
  canCorrect(item: TimelineItem | null): boolean {
    return !!item && (item.kind !== 'era' || this.reviewer()) && this.canChange(item.id);
  }

  /** What was sent, or published under review, does not change until it is decided. */
  canChange(id: string): boolean {
    return !this.reviewing() && (this.officialIds().has(id) || this.draft().some((c) => c.id === id && !c.removed));
  }

  /** It is new, and only in this draft. */
  isMine(id: string): boolean {
    return this.draft().some((c) => c.id === id && c.isNew);
  }

  /** There are changes of this visitor in it that have not been sent. */
  hasDraft(id: string): boolean {
    return this.draft().some((c) => c.id === id);
  }

  /** What the panel starts with: the event as this visitor sees it. */
  inputOf(id: string): EventInput {
    const d = this.now(id);
    return {
      title: d.title ?? '', year: d.year ?? '', yearText: d.yearText ?? '', tags: d.tags ?? [],
      shortDesc: d.shortDesc ?? '', fullDesc: d.fullDesc ?? '', image: d.image ?? '', imageCredit: d.imageCredit ?? '',
    };
  }

  /** The data of an event, an era, a category or a guide as this visitor sees it, in the active language. */
  now(id: string): ChangeData {
    return this.read(id, this.layers());
  }

  private read(id: string, layers: ChangeLayer[], lang = this.i18n.lang()): ChangeData {
    const out: ChangeData = { ...this.data.apply(layers).get(id)?.data };
    const words = english(layers);
    for (const f of TEXTS) {
      if (out[f] === undefined) continue;
      if (lang === 'en') out[f] = this.i18n.english(`${id}.${f}`, out[f], words);
      if (f === 'fullDesc') out[f] = cleanHtml(out[f]!);
    }
    return out;
  }

  /**
   * Saves some fields, written in `lang`, in the draft. Without an id it is something new, and
   * `prefix` says what (nothing for an event or an era). Returns its id.
   */
  save(id: string | null, input: ChangeData, lang = this.i18n.lang(), prefix = ''): string {
    const written = tidy(input);
    const drafted = this.draft().find((c) => c.id === id);
    let change: EventChange;
    if (!id || drafted?.isNew) {
      const words = Object.fromEntries(Object.entries(written).filter(([f]) => isText(f))) as ChangeTexts;
      const data = { ...drafted?.data, ...written };
      change = { id: id ?? prefix + newId(written.title ?? written.label ?? ''), isNew: true, data };
      if (lang === 'en') {
        change.en = { ...drafted?.en, ...words };
        // the Spanish text, if someone wrote it, stays
        for (const f of Object.keys(words) as TextField[]) {
          if (drafted?.data?.[f] && drafted.data[f] !== drafted.en?.[f]) data[f] = drafted.data[f];
        }
      } else if (drafted?.en) change.en = drafted.en;
    } else {
      // only what differs from what this visitor saw without the draft
      const before = this.read(id, this.layers(false), lang) as Record<string, unknown>;
      const data: Record<string, unknown> = { ...drafted?.data };
      const en: Record<string, unknown> = { ...drafted?.en };
      for (const [key, value] of Object.entries(written)) {
        const place = lang === 'en' && isText(key) ? en : data;
        if (same(key, value, before[key], id)) delete place[key];
        else place[key] = value;
      }
      change = { id, data };
      if (Object.keys(en).length) change.en = en;
      // the lists of an inner timeline are kept with the ones they were written against
      if (id.startsWith(LINE) && (data['items'] || data['hosts'])) change.from = drafted?.from ?? { items: [...(before['items'] as string[] ?? [])], hosts: [...(before['hosts'] as string[] ?? [])] };
    }
    const empty = !change.isNew && !change.en && !Object.keys(change.data!).length;
    const rest = this.draft().filter((c) => c.id !== change.id);
    this.setDraft(empty ? rest : [...rest, change]);
    return change.id;
  }

  /**
   * Forgets the changes of this visitor in something. The new events that were only in the inner
   * timeline that goes away, or in what was added to it, go with it; so does a new inner timeline
   * that is left without events or without an event to open it from.
   */
  undo(id: string): void {
    const gone = [id];
    let rest = this.draft();
    for (let next = gone.pop(); next; next = gone.pop()) {
      const change = rest.find((c) => c.id === next);
      rest = rest.filter((c) => c.id !== next);
      if (next.startsWith(LINE)) {
        const added = change?.data?.items?.filter((e) => !change.from?.items?.includes(e)) ?? [];
        const inOthers = new Set(rest.filter((c) => c.id.startsWith(LINE)).flatMap((c) => c.data?.items ?? []));
        gone.push(...rest.filter((c) => c.isNew && c.data?.inner && added.includes(c.id) && !inOthers.has(c.id)).map((c) => c.id));
      }
      if (change?.isNew) rest = leave(rest, next);
      const seen = this.data.apply([...this.layers(false), { changes: rest, mark: null }]);
      gone.push(...rest.filter((c) => c.isNew && c.id.startsWith(LINE) && !this.hostsIn(seen, c.id).length).map((c) => c.id));
    }
    this.setDraft(rest);
  }

  // ── inner timelines ───────────────────────────────────────

  /** Main events an inner timeline opens in, with some data. */
  private hostsIn(entries: Map<string, Entry>, key: string): string[] {
    const d = entries.get(key)?.data;
    return [...(d?.items ?? []), ...(d?.hosts ?? [])].filter((id) => entries.has(id) && !entries.get(id)!.data.inner);
  }

  /**
   * Puts an event in an inner timeline. Without one, it makes a new one with that name, opened from
   * `host`. Returns the id of the timeline among the changes.
   */
  putIn(event: string, line: { key: string | null; title: string; host: string }): string {
    const { key, title, host } = line;
    if (!key) return this.save(null, { title, items: [event], hosts: event === host ? [] : [host] }, undefined, LINE);
    this.save(key, { items: [...new Set([...(this.now(key).items ?? []), event])] });
    return key;
  }

  /** Takes an event out of an inner timeline. A new one that would be in none goes away. */
  takeOut(event: string, line: InnerLine): void {
    const item = this.data.get(event)!;
    if (this.isMine(event) && !item.main && item.lines.length === 1) {
      this.undo(event);
      return;
    }
    this.save(line.key, { items: (this.now(line.key).items ?? []).filter((id) => id !== event) });
  }

  /** An event can be taken out of an inner timeline by whoever reviews, or if it was added in this draft. */
  canTakeOut(event: string, line: InnerLine): boolean {
    // something else has to be left to open it from
    if (!this.canChange(line.key) || !line.hosts.some((h) => h.id !== event)) return false;
    // an official inner event is not left in none: it is deleted, or goes to the main timeline first
    const item = this.data.get(event);
    return this.addedTo(line, 'items', event)
      || (this.reviewer() && line.events.length > 1 && (!!item?.main || (item?.lines.length ?? 0) > 1));
  }

  /** It was added to that list of the inner timeline in this draft. */
  private addedTo(line: InnerLine, list: 'items' | 'hosts', event: string): boolean {
    const drafted = this.draft().find((c) => c.id === line.key);
    return !!drafted?.data?.[list]?.includes(event) && !drafted.from?.[list]?.includes(event);
  }

  /** Main events that show an inner timeline without being a point of it. */
  setHosts(line: InnerLine, hosts: string[]): void {
    this.save(line.key, { hosts });
  }

  canTakeHost(event: string, line: InnerLine): boolean {
    return line.shown.includes(event) && line.hosts.length > 1 && (this.reviewer() || this.addedTo(line, 'hosts', event));
  }

  /** Puts an event in the main timeline too, or leaves it only in the inner ones. */
  setMain(event: string, main: boolean): void {
    this.save(event, { inner: !main });
  }

  /** The inner timelines that could no longer be opened without an event in the main timeline. */
  aloneWithout(item: TimelineItem): InnerLine[] {
    return item.main ? item.lines.filter((l) => l.hosts.length === 1) : [];
  }

  /** Whether an event can change between the main timeline and the inner ones (see also aloneWithout). */
  canSetMain(item: TimelineItem): boolean {
    if (!this.canCorrect(item) || !(this.reviewer() || this.isMine(item.id))) return false;
    return !item.main || this.data.lines.some((l) => l.events.includes(item));
  }

  /** The inner timeline that opens by itself in an event. */
  openFirst(host: TimelineItem, line: InnerLine): void {
    this.save(host.id, { lines: [line.id, ...host.lines.filter((l) => l !== line).map((l) => l.id)] });
  }

  /** The inner events that would be in no timeline without that one. */
  orphans(line: InnerLine): TimelineItem[] {
    return line.events.filter((e) => !e.main && e.lines.length === 1);
  }

  /** Deletes an inner timeline. Its main events stay; the inner ones that were only there go where it was chosen. */
  dropLine(line: InnerLine, fates: Record<string, Fate>): void {
    const host = line.hosts[0].id;
    if (this.isMine(line.key)) {
      this.undo(line.key);
      this.nav.goTo(host);
      return;
    }
    const orphans = this.orphans(line);
    for (const e of orphans) {
      const fate = fates[e.id] ?? 'main';
      if (this.isMine(e.id) && fate === 'delete') this.undo(e.id);
      else if (fate === 'delete') this.setDraft([...this.draft().filter((c) => c.id !== e.id), { id: e.id, removed: true }]);
      else if (fate === 'main') this.setMain(e.id, true);
      else this.putIn(e.id, { key: fate, title: '', host: '' });
    }
    this.drop(line.key);
    this.nav.goTo(host);
  }

  /** A category that does not exist yet; the one with that name if it does. Returns its id. */
  addTag(label: string, color: string): string {
    const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
    const known = this.data.tags.find((t) => [t.label, this.i18n.text(`tag.${t.id}.label`, t.label)].some((n) => norm(n) === norm(label)));
    return known ? known.id : this.save(null, { label, color, order: this.nextOrder(TAG) }, undefined, TAG).slice(TAG.length);
  }

  // ── order, eras, categories and guides (reviewer) ─────────

  nextOrder(prefix: string): number {
    const orders = [...this.data.apply(this.layers())].filter(([id]) => id.startsWith(prefix)).map(([, e]) => e.data.order ?? 0);
    return Math.max(0, ...orders) + 1;
  }

  /** Changes places with its neighbour. */
  move(id: string, neighbour: string): void {
    const now = this.data.apply(this.layers());
    const [a, b] = [now.get(id)?.data.order, now.get(neighbour)?.data.order];
    this.save(id, { order: b });
    this.save(neighbour, { order: a });
  }

  /** Deletes an event, an era, a category, a guide or an inner timeline. */
  drop(id: string): void {
    const drafted = this.draft().find((c) => c.id === id);
    if (drafted?.isNew) this.undo(id);
    else this.setDraft([...this.draft().filter((c) => c.id !== id), { id, removed: true }]);
  }

  // ── deletion of events (reviewer) ─────────────────────────

  affectedBy(id: string): Affected {
    const item = this.data.get(id)!;
    const custom = this.data.custom;
    const mentions = (e: TimelineItem) =>
      e.fullDesc.includes(`data-event='${id}'`) || e.fullDesc.includes(`data-event="${id}"`)
      || JSON.stringify(custom.events[e.id]?.blocks ?? []).includes(`"event":"${id}"`);
    return {
      lines: this.data.lines.filter((l) => l.events.includes(item)),
      alone: this.aloneWithout(item),
      guides: this.data.guides.filter((g) => g.entries.some((e) => e.id === id)).map((g) => this.i18n.text(`guide.${g.id}.title`, g.title)),
      steps: custom.events[id]?.steps?.length ?? 0,
      links: this.data.events.filter((e) => e.id !== id && mentions(e)),
    };
  }

  /** Deletes an event, everywhere it is. */
  remove(id: string): void {
    const item = this.data.get(id)!;
    const { lines } = this.affectedBy(id);
    const host = item.main ? null : this.lines.hostOf(item.lines[0]).id;
    this.drop(id);
    // an inner timeline does not stay without events
    const empty = lines.filter((l) => l.events.length === 1);
    for (const l of empty) if (!this.isMine(l.key)) this.drop(l.key);
    this.nav.goTo(!host ? item.era.id : this.lines.openIn(host) ? withPart(host, LINE_PART) : host);
  }

  // ── summary, to read what changes ─────────────────────────

  private official(): Map<string, Entry> {
    return this.data.apply(this.officialLayers());
  }

  private summary(changes: EventChange[]): CambioPropuesta[] {
    const base = this.official();
    const seen = this.data.apply(this.layers(false));
    const words = english(this.officialLayers());
    return changes.map((c): CambioPropuesta => {
      const before = (base.get(c.id) ?? seen.get(c.id))?.data;
      const que = c.id.startsWith(TAG) ? 'categoria' : c.id.startsWith(GUIDE) ? 'guia' : c.id.startsWith(LINE) ? 'linea'
        : (before ?? c.data)?.era ? 'era' : 'evento';
      const nameField = que === 'categoria' ? 'label' : 'title';
      const both = (f: TextField, d?: ChangeData) => ({
        es: d?.[f] ?? '', en: this.i18n.english(`${c.id}.${f}`, d?.[f] ?? '', words),
      });
      const name = before ? both(nameField, before) : { es: c.data?.[nameField] ?? '', en: c.en?.[nameField] || c.data?.[nameField] || '' };
      if (c.removed) return { tipo: 'quitado', que, titulo: name, nodo: c.id, campos: [] };

      const fields: CampoPropuesta[] = [];
      let agreed = false;
      for (const [field, key] of Object.entries(FIELDS)) {
        // of something new, its name is already the heading and its place in the list says nothing
        if (c.isNew && (key === 'order' || key === nameField)) continue;
        if (isText(key)) {
          const es = c.data?.[key];
          const en = c.en?.[key];
          if (es === undefined && en === undefined) continue;
          if (es !== undefined && !es && !before?.[key]) continue;
          const was = both(key, before);
          // the translation is the same: whoever reviews agreed with it
          if (es === undefined && before && en === was.en) {
            agreed = true;
            continue;
          }
          const pair =(lang: 'es' | 'en', now: string) => this.readable(key, was[lang], now);
          if (es !== undefined && en !== undefined && es !== en) {
            const a = pair('es', es);
            const b = pair('en', en);
            fields.push({ campo: field, antes: { es: a[0], en: b[0] }, despues: { es: a[1], en: b[1] } });
          } else {
            const [antes, despues] = es !== undefined ? pair('es', es) : pair('en', en!);
            fields.push({ campo: field, antes, despues });
          }
        } else if (key in (c.data ?? {})) {
          // whether a new event is also in the main timeline is a suggestion of whoever proposes it
          const antes = key === 'inner' && c.isNew ? { es: '', en: '' } : this.value(key, before);
          const despues = key === 'inner' && c.isNew && !c.data!.inner ? { es: 'Sí, lo sugiere', en: 'Yes, as suggested' }
            : this.value(key, key === 'items' || key === 'hosts' ? changed(before ?? {}, c) : c.data);
          if (squeeze(antes.es) || squeeze(despues.es)) fields.push({ campo: field, antes, despues });
        }
      }
      if (agreed) {
        fields.push({ campo: 'traduccion', antes: { es: 'Por revisar', en: 'To review' }, despues: { es: 'Revisada', en: 'Reviewed' } });
      }
      return { tipo: c.isNew ? 'agregado' : 'cambiado', que, titulo: name, nodo: c.id, campos: fields };
    });
  }

  /** Two versions of a text without its format, unless the format is all that changes. */
  private readable(f: TextField, before: string, after: string): [string, string] {
    if (f !== 'fullDesc') return [before, after];
    const plain: [string, string] = [plainText(before), plainText(after)];
    return plain[0] === plain[1] ? [plainText(before, true), plainText(after, true)] : plain;
  }

  private value(key: keyof ChangeData, d?: ChangeData): { es: string; en: string } {
    const nameOf = (id: string) => {
      const title = this.data.get(id)?.title ?? '';
      return { es: title, en: title && this.i18n.english(`${id}.title`, title) };
    };
    const list = (names: { es: string; en: string }[]) => ({ es: names.map((n) => n.es).join(', '), en: names.map((n) => n.en).join(', ') });
    if (key === 'tags' || key === 'tag') {
      const ids = key === 'tags' ? d?.tags ?? [] : d?.tag ? [d.tag] : [];
      return list(ids.map((t) => this.data.tag(t)).filter((t) => !!t).map((t) => ({ es: t.label, en: this.i18n.english(`tag.${t.id}.label`, t.label) })));
    }
    if (key === 'items' || key === 'hosts') return list((d?.[key] ?? []).map(nameOf).filter((n) => n.es));
    if (key === 'lines') {
      const lines = (d?.lines ?? []).map((id) => this.data.line(id)).filter((l) => !!l);
      return list(lines.map((l) => ({ es: l.title, en: this.i18n.english(`${l.key}.title`, l.title) })));
    }
    if (key === 'inner') return d?.inner ? { es: 'No', en: 'No' } : { es: 'Sí', en: 'Yes' };
    if (key === 'year') return { es: d?.year ?? '', en: this.i18n.englishYear(d?.year ?? '') };
    if (key === 'pendingReview') return d?.pendingReview ? { es: 'Pendiente de revisión', en: 'Pending review' } : { es: 'Revisado', en: 'Reviewed' };
    const v = String(d?.[key] ?? '');
    return { es: v, en: v };
  }

  /** What the official content says today in a field of a proposal. */
  private today(change: CambioPropuesta, field: string, lang: IdiomaPlataforma): string | null {
    const d = this.official().get(change.nodo)?.data;
    if (!d) return null;
    const key = FIELDS[field];
    // the agreement with a translation does not depend on what it says today
    if (!key) return (change.campos.find((c) => c.campo === field)!.antes as Record<IdiomaPlataforma, string>)[lang];
    if (!isText(key)) return this.value(key, d)[lang];
    const words = english(this.officialLayers());
    const now = { es: d[key] ?? '', en: this.i18n.english(`${change.nodo}.${key}`, d[key] ?? '', words) };
    // the proposal may be written in either language, and with its format when only that changes
    const before = change.campos.find((c) => c.campo === field)!.antes;
    if (typeof before === 'string') {
      for (const text of [now.es, now.en]) {
        if ([text, plainText(text), plainText(text, true)].some((v) => squeeze(v) === squeeze(before))) return before;
      }
    } else if (squeeze(plainText(now[lang], true)) === squeeze(before[lang])) return before[lang];
    return key === 'fullDesc' ? plainText(now[lang]) : now[lang];
  }

  private without(p: Propuesta<EventChange[]>, out: { cambio: CambioPropuesta; campo: string }[]): ContenidoPropuesta<EventChange[]> {
    const dropped = (id: string, field: string) => out.some((o) => o.cambio.nodo === id && FIELDS[o.campo] === field);
    const keep = <T extends object>(id: string, fields?: T): T | undefined =>
      fields && (Object.fromEntries(Object.entries(fields).filter(([f]) => !dropped(id, f))) as T);
    const cambios = p.cambios
      .map((c) => ({ ...c, data: keep(c.id, c.data), en: keep(c.id, c.en) }))
      .filter((c) => c.isNew || c.removed || Object.keys({ ...c.data, ...c.en }).length);
    const resumen = p.resumen
      .map((r) => ({ ...r, campos: r.campos.filter((f) => !out.some((o) => o.cambio.nodo === r.nodo && o.campo === f.campo)) }))
      .filter((r) => r.tipo !== 'cambiado' || r.campos.length);
    return { cambios, resumen };
  }

  // ── marks and pending texts ───────────────────────────────

  /** What the mark of an event means. */
  markText(mark: ItemMark): string {
    const t = this.i18n.ui();
    if (mark.kind === 'draft') return this.reviewer() ? t.markUnsaved : t.markDraft;
    if (mark.kind === 'sent') return t.markSent;
    if (mark.kind === 'published') return mark.change === 'quitado' ? t.markToDelete : `${t.markPublished} ${mark.author || t.anonymous}`;
    if (mark.today) return mark.change === 'quitado' ? t.markRemoved : t.markToday;
    return mark.change === 'agregado' ? t.markNew : t.markChanged;
  }

  /** The other version of a text that changed, to show which of its words are different. */
  versus(item: Pick<TimelineItem, 'id' | 'mark'>, field: 'title' | 'shortDesc' | 'fullDesc'): string | null {
    const mark = item.mark;
    if (!mark || mark.change !== 'cambiado' || !mark.fields.includes(field)) return null;
    const layers = mark.kind === 'draft' ? this.layers(false) : this.officialLayers();
    const review = this.reviewing();
    if (review?.today) layers.push({ changes: safe(review.proposal.cambios), mark: null });
    return this.read(item.id, layers)[field] ?? '';
  }

  /** Pictures that could not be loaded; they are tried when the list of pending texts is opened. */
  readonly brokenImages = signal<Set<string>>(new Set());
  private triedImages = new Set<string>();
  tryImages(): void {
    for (const { image } of [...this.data.eras, ...this.data.events]) {
      if (!image || this.triedImages.has(image)) continue;
      this.triedImages.add(image);
      const img = new Image();
      img.onerror = () => this.brokenImages.set(new Set([...this.brokenImages(), image]));
      img.src = image;
    }
  }

  /**
   * Events with something to check: pending or doubtful text, a translation that is not up to date,
   * a picture that fails. And inner timelines whose name is not translated.
   */
  readonly pending = computed(() => [
    ...this.data.events.map((item) => ({ item, line: null, notes: this.notesOf(item) })),
    ...this.data.lines.map((line) => ({ item: line.hosts[0], line, notes: this.lineNotes(line) })),
  ].filter((p) => p.notes.length));

  lineNotes(line: InnerLine): PendingNote[] {
    const state = this.i18n.englishStatus(`${line.key}.title`, line.title);
    return state === 'missing' || state === 'stale' ? [state] : state === 'pending' ? ['unreviewed'] : [];
  }

  notesOf(e: TimelineItem): PendingNote[] {
    const notes: PendingNote[] = [];
    if (e.pendingReview) notes.push('pending');
    if (/<mark/.test(e.fullDesc)) notes.push('doubtful');
    const states = EVENT_TEXTS.map((f) => this.i18n.englishStatus(`${e.id}.${f}`, e[f]));
    if (states.includes('missing')) notes.push('missing');
    else if (states.includes('stale')) notes.push('stale');
    else if (states.includes('pending')) notes.push('unreviewed');
    if (this.brokenImages().has(e.image)) notes.push('brokenImage');
    return notes;
  }

  /** The reviewer agrees with the texts as they are: they stop being pending, in both languages. */
  approve(item: TimelineItem): void {
    if (item.pendingReview) this.save(item.id, { pendingReview: false });
    this.approveTexts(item.id, { title: item.title, shortDesc: item.shortDesc, fullDesc: item.fullDesc });
  }

  /** The translations of something, as they are, are the good ones. */
  approveTexts(id: string, texts: ChangeTexts): void {
    const en: ChangeTexts = {};
    for (const [f, text] of Object.entries(texts) as [TextField, string][]) {
      const key = `${id}.${f}`;
      if (['stale', 'pending'].includes(this.i18n.englishStatus(key, text))) en[f] = this.i18n.english(key, text);
    }
    if (!Object.keys(en).length) return;
    // the same words are not a change to read, but they are now the ones that go with this text
    const change = this.draft().find((c) => c.id === id) ?? { id, data: {} };
    this.setDraft([...this.draft().filter((c) => c.id !== id), { ...change, en: { ...en, ...change.en } }]);
  }
}

/** English of the texts changed by the layers (see I18nService.changed). */
function english(layers: ChangeLayer[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const layer of layers) {
    if (layer.onlyMark) continue;
    for (const c of layer.changes) {
      for (const f of TEXTS) {
        if (c.en?.[f] !== undefined) out[`${c.id}.${f}`] = c.en[f]!;
        else if (c.data?.[f] !== undefined) out[`${c.id}.${f}`] = '';
      }
    }
  }
  return out;
}

/** What someone wrote, as it is stored. */
function tidy(input: ChangeData): ChangeData {
  const out: ChangeData = { ...input };
  for (const f of TEXTS) if (out[f] !== undefined) out[f] = f === 'fullDesc' ? cleanHtml(out[f]!) : squeeze(out[f]);
  if (out.image !== undefined) out.image = webAddress(out.image);
  for (const f of ['yearText', 'imageCredit'] as const) if (out[f] !== undefined) out[f] = squeeze(out[f]);
  return out;
}

function same(key: string, a: unknown, b: unknown, id = ''): boolean {
  if (Array.isArray(a) || Array.isArray(b)) {
    // the order says something in the events of a guide and in the inner timelines of an event;
    // not in the categories of an event, nor in the events of an inner timeline (they go by date)
    const ordered = key === 'lines' || (key === 'items' && !id.startsWith(LINE));
    const list = (v: unknown) => (Array.isArray(v) ? (ordered ? v : [...v].sort()) : []).join();
    return list(a) === list(b);
  }
  if (typeof a === 'string' || typeof b === 'string') return squeeze(a as string) === squeeze(b as string);
  return (a ?? false) === (b ?? false);
}

/** The changes without what they say about a category, an inner timeline or an event that is no longer there. */
function leave(changes: EventChange[], id: string): EventChange[] {
  const [fields, name] = id.startsWith(TAG) ? [['tags'] as const, id.slice(TAG.length)]
    : id.startsWith(LINE) ? [['lines'] as const, id.slice(LINE.length)] : [['items', 'hosts'] as const, id];
  return changes.map((c): EventChange => {
    const data: ChangeData = { ...c.data };
    let left = false;
    for (const f of fields) {
      if (!data[f]?.includes(name)) continue;
      data[f] = data[f].filter((x) => x !== name);
      left = true;
      // an inner timeline that is as it was does not change
      if ((f === 'items' || f === 'hosts') && c.from && same(f, data[f], c.from[f], c.id)) delete data[f];
    }
    return left ? { ...c, data } : c;
  }).filter((c) => (c.isNew ? !c.id.startsWith(LINE) || !!c.data?.items?.length : c.removed || Object.keys({ ...c.data, ...c.en }).length));
}

/**
 * Changes only whoever reviews can make: eras, guides, a category that already existed, the order
 * of the inner timelines, what is agreed as reviewed, and taking away something official.
 */
function reservado(c: CambioPropuesta): boolean {
  if (c.tipo === 'quitado' || c.que === 'era' || c.que === 'guia') return true;
  if (c.tipo === 'agregado') return false;
  if (c.que === 'categoria') return true;
  const has = (field: string) => c.campos.find((f) => f.campo === field);
  if (has('pendiente') || has('traduccion') || has('lineas') || has('principal')) return true;
  // events that leave an inner timeline, or main events that stop showing it
  return c.que === 'linea' && ['eventos', 'principales'].some((field) => {
    const f = has(field);
    const names = (v: TextoPropuesta) => (typeof v === 'string' ? v : v.es).split(', ');
    return !!f && names(f.antes).some((n) => n && !names(f.despues).includes(n));
  });
}

const safeCache = new WeakMap<EventChange, EventChange>();

/** A proposal is written by someone else: its text and its picture are cleaned before they are shown. */
function safe(changes: EventChange[]): EventChange[] {
  return changes.map((c) => {
    let out = safeCache.get(c);
    if (!out) {
      out = { ...c };
      if (c.data) {
        out.data = { ...c.data };
        if (!/^#[0-9a-f]{6}$/i.test(c.data.color ?? '')) delete out.data.color;
        if (c.data.fullDesc !== undefined) out.data.fullDesc = cleanHtml(c.data.fullDesc);
        if (c.data.image !== undefined) out.data.image = webAddress(c.data.image);
      }
      if (c.en?.fullDesc !== undefined) out.en = { ...c.en, fullDesc: cleanHtml(c.en.fullDesc) };
      safeCache.set(c, out);
    }
    return out;
  });
}

/** An id that does not change with the title, the date or the place of the event. */
function newId(title: string): string {
  const slug = title.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40).replace(/^-|-$/g, '');
  return `${slug || 'evento'}-${Math.random().toString(36).slice(2, 6)}`;
}
