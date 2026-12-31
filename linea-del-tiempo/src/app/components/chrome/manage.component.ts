import { ChangeDetectionStrategy, Component, ElementRef, computed, effect, inject, signal, untracked, viewChild } from '@angular/core';
import { DateFieldComponent } from './date-field.component';
import { EventListComponent } from './event-list.component';
import { IconComponent } from './icon.component';
import { SWATCHES, SwatchesComponent } from './tag-picker.component';
import { SealComponent } from '../nodes/seal.component';
import { ChangeData, ItemMark } from '../../models/change.models';
import { InnerLine, TimelineItem } from '../../models/timeline.models';
import { I18nService } from '../../services/i18n.service';
import { NavigationService } from '../../services/navigation.service';
import { PendingNote, ProposalsService } from '../../services/proposals.service';
import { ThemeService } from '../../services/theme.service';
import { GUIDE, LINE, TAG, TimelineDataService } from '../../services/timeline-data.service';
import { themed } from '../../utils/color.util';
import { readDate } from '../../utils/date-input.util';

type Tab = 'eras' | 'tags' | 'guides' | 'lines' | 'pending';

const PREFIX: Record<Tab, string> = { eras: '', tags: TAG, guides: GUIDE, lines: LINE, pending: '' };

/** One row of a list: an era, a category, a guide or an inner timeline. */
interface Row {
  /** Id of its change (see EventChange). */
  key: string;
  name: string;
  note: string;
  color: string;
  mark: ItemMark | null;
}

const BLANK: ChangeData = { title: '', label: '', description: '', shortDesc: '', year: '', image: '', color: SWATCHES[0], items: [] };

/**
 * What whoever reviews takes care of besides the events: eras, categories, guides and inner
 * timelines (add, correct, sort and delete), and the list of what is still to be checked. Like
 * everything in edit mode, the changes go to the draft and become official when it is saved.
 */
@Component({
  selector: 'tl-manage',
  standalone: true,
  imports: [DateFieldComponent, EventListComponent, IconComponent, SealComponent, SwatchesComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (proposals.managing()) {
      @let t = i18n.ui();
      <div class="udf-velo" (click)="close()"></div>
      <section class="udf-ventana adm udp-panel-base" role="dialog" aria-modal="true" [attr.aria-label]="t.manage" (keydown)="onKey($event)">
        <header class="udp-encabezado">
          <h2>{{ t.manage }}</h2>
          <button type="button" class="ud-boton udp-cerrar" (click)="close()" [title]="t.closePlayer" [attr.aria-label]="t.closePlayer"><tl-icon name="close" /></button>
        </header>
        <div class="adm-fichas" role="tablist">
          @for (x of tabs(); track x.id) {
            <button type="button" role="tab" [attr.aria-selected]="tab() === x.id" (click)="go(x.id)">{{ x.name }}<small>{{ x.count }}</small></button>
          }
        </div>
        @if (tab() === 'pending') {
          <div class="adm-uno">
            <div class="udf-fichas adm-notas">
              @for (n of noteCounts(); track n.id) {
                <button type="button" [attr.aria-pressed]="note() === n.id" (click)="note.set(note() === n.id ? null : n.id)">{{ t[n.id] }}<small>{{ n.count }}</small></button>
              }
            </div>
            <ul class="adm-lista">
              @for (p of pending(); track p.line?.key ?? p.item.id) {
                <li><button type="button" class="adm-fila" (click)="visit(p.line?.key ?? p.item.id)">
                  <i [style.background]="color(p.item.color)"></i>
                  <span><b>{{ p.line ? lineName(p.line) : name(p.item) }}</b><small>{{ p.line ? t.innerLine : i18n.year(p.item.yearLabel) }} · {{ notes(p.notes) }}</small></span>
                  <tl-icon name="next" />
                </button></li>
              } @empty { <li class="adm-nada">{{ t.pendingNone }}</li> }
            </ul>
          </div>
        } @else {
          <div class="adm-dos" [class.abierta]="chosen() !== null">
            <div class="adm-indice">
              <ul class="adm-lista">
                @for (r of rows(); track r.key; let i = $index) {
                  <li>
                    <button type="button" class="adm-fila" [attr.aria-current]="chosen() === r.key" (click)="choose(r.key)">
                      <i [style.background]="color(r.color)"></i>
                      <span><b>{{ r.name }}</b><small>{{ r.note }}</small></span>
                      @if (r.mark; as m) { <tl-seal [mark]="m" [small]="true" /> }
                    </button>
                    @if (tab() !== 'eras' && tab() !== 'lines') {
                      <span class="adm-orden">
                        <button type="button" [disabled]="i === 0" (click)="proposals.move(r.key, rows()[i - 1].key)" [title]="t.moveUp" [attr.aria-label]="t.moveUp + ': ' + r.name"><tl-icon name="arrowUp" /></button>
                        <button type="button" [disabled]="i === rows().length - 1" (click)="proposals.move(r.key, rows()[i + 1].key)" [title]="t.moveDown" [attr.aria-label]="t.moveDown + ': ' + r.name"><tl-icon name="arrowDown" /></button>
                      </span>
                    }
                  </li>
                }
              </ul>
              <button type="button" class="udp-borde adm-mas" (click)="choose('')"><tl-icon name="plus" />{{ addText() }}</button>
            </div>
            <div class="adm-ficha">
              @if (chosen() === null) {
                <p class="adm-nada">{{ hint() }}</p>
              } @else {
                @let v = input();
                <button type="button" class="ud-boton adm-volver" (click)="chosen.set(null)"><tl-icon name="back" />{{ t.back }}</button>
                @if (tab() === 'tags') {
                  <label class="udp-campo"><span>{{ t.fName }}</span>
                    <input #first type="text" maxlength="40" [value]="v.label" (input)="put({ label: val($event) })"></label>
                } @else {
                  <label class="udp-campo"><span>{{ t.fTitle }}</span>
                    <input #first type="text" maxlength="80" [value]="v.title" (input)="put({ title: val($event) })"></label>
                }
                @if (tab() === 'eras') {
                  <div class="udp-campo"><span>{{ t.fDate }}</span><tl-date-field [value]="v.year ?? ''" (changed)="put({ year: $event })" [text]="v.yearText ?? ''" (textChanged)="put({ yearText: $event })" /></div>
                  <label class="udp-campo"><span>{{ t.fShort }}</span>
                    <textarea rows="2" [value]="v.shortDesc" (input)="put({ shortDesc: val($event) })"></textarea></label>
                  <label class="udp-campo"><span>{{ t.fImage }} <em>{{ t.fOptional }}</em></span>
                    <input type="url" [value]="v.image" (input)="put({ image: val($event) })" placeholder="https://…"></label>
                }
                @if (tab() === 'guides') {
                  <label class="udp-campo"><span>{{ t.fShort }}</span>
                    <textarea rows="2" [value]="v.description" (input)="put({ description: val($event) })"></textarea></label>
                  <div class="udp-campo"><span>{{ t.gEvents }}</span>
                    <div class="df-par" role="group">
                      <button type="button" [attr.aria-pressed]="!byList()" (click)="setList(false)">{{ t.gByTag }}</button>
                      <button type="button" [attr.aria-pressed]="byList()" (click)="setList(true)">{{ t.gByList }}</button>
                    </div>
                    @if (!byList()) {
                      <select [attr.aria-label]="t.gByTag" (change)="put({ tag: val($event) })">
                        @for (g of data.tags; track g.id) { <option [value]="g.id" [selected]="v.tag === g.id">{{ i18n.text('tag.' + g.id + '.label', g.label) }}</option> }
                      </select>
                    } @else {
                      <tl-event-list [events]="chosenEvents()" [free]="data.events" [sortable]="true" (moved)="moveEvent($event)"
                                     (taken)="takeOut('items', $event)" (added)="addEvent('items', $event)" />
                    }
                  </div>
                }
                @if (tab() === 'lines') {
                  <div class="udp-campo"><span>{{ t.lEvents }}</span>
                    <tl-event-list [events]="chosenEvents()" [free]="data.events" [fixed]="onlyHere()"
                                   (taken)="takeOut('items', $event)" (added)="addEvent('items', $event)" /></div>
                  <div class="udp-campo"><span>{{ t.lHosts }}</span>
                    <tl-event-list [events]="hosts()" [free]="freeHosts()" (taken)="takeOut('hosts', $event)" (added)="addEvent('hosts', $event)" />
                    <small>{{ t.lHostsHint }}</small></div>
                } @else {
                  <div class="udp-campo"><span>{{ t.fColor }}</span><tl-swatches [value]="v.color ?? ''" (picked)="put({ color: $event })" /></div>
                }
                @if (removing()) {
                  <div class="adm-aviso" role="alert">
                    <p>{{ effect() }}</p>
                    <button type="button" class="ud-boton" (click)="removing.set(false)">{{ t.fCancel }}</button>
                    <button type="button" class="udp-borde udp-peligro" (click)="remove()">{{ t.dConfirm }}</button>
                  </div>
                } @else {
                  <footer class="adm-pie">
                    @if (chosen() && canRemove()) { <button type="button" class="ud-boton udp-peligro" (click)="askRemove()"><tl-icon name="trash" />{{ t.deleteEvent }}</button> }
                    <button type="button" class="udp-oro" [disabled]="!ready()" (click)="save()">{{ chosen() ? t.fDone : t.newTagAdd }}</button>
                  </footer>
                }
              }
            </div>
          </div>
        }
      </section>
    }
  `,
})
export class ManageComponent {
  readonly proposals = inject(ProposalsService);
  readonly data = inject(TimelineDataService);
  readonly i18n = inject(I18nService);
  private nav = inject(NavigationService);
  private theme = inject(ThemeService);
  private first = viewChild<ElementRef<HTMLInputElement>>('first');

  readonly tab = signal<Tab>('eras');
  /** Key of the row being changed; '' for a new one. */
  readonly chosen = signal<string | null>(null);
  readonly input = signal<ChangeData>(BLANK);
  readonly removing = signal(false);
  /** Kind of pending text shown; null for all. */
  readonly note = signal<PendingNote | null>(null);

  readonly tabs = computed(() => {
    const t = this.i18n.ui();
    return [
      { id: 'eras' as const, name: t.eras, count: this.data.eras.length },
      { id: 'tags' as const, name: t.fTags, count: this.data.tags.length },
      { id: 'guides' as const, name: t.guidesHeading, count: this.data.guides.length },
      { id: 'lines' as const, name: t.innerLines, count: this.data.lines.length },
      { id: 'pending' as const, name: t.pendingList, count: this.proposals.pending().length },
    ];
  });

  readonly rows = computed<Row[]>(() => {
    const t = this.i18n.ui();
    const many = (n: number) => `${n} ${n === 1 ? t.printEvent : t.printEvents}`;
    if (this.tab() === 'eras') {
      return this.data.eras.map((e) => ({
        key: e.id, name: this.name(e), color: e.color, mark: e.mark,
        note: `${this.i18n.year(e.yearLabel)} · ${many(this.data.events.filter((x) => x.era.id === e.id).length)}`,
      }));
    }
    if (this.tab() === 'tags') {
      return this.data.tags.map((g) => ({
        key: TAG + g.id, name: this.i18n.text(`tag.${g.id}.label`, g.label), color: g.color, mark: g.mark,
        note: many(this.data.events.filter((e) => e.tags.includes(g.id)).length),
      }));
    }
    if (this.tab() === 'lines') {
      return this.data.lines.map((l) => ({
        key: l.key, name: this.lineName(l), color: l.hosts[0].color, mark: l.mark,
        note: `${many(l.events.length)} · ${l.hosts.map((h) => this.name(h)).join(', ')}`,
      }));
    }
    return this.data.guides.map((g) => ({
      key: GUIDE + g.id, name: this.i18n.text(`guide.${g.id}.title`, g.title), color: g.color, mark: g.mark, note: many(g.entries.length),
    }));
  });

  readonly noteCounts = computed(() => {
    const kinds: PendingNote[] = ['pending', 'doubtful', 'missing', 'stale', 'unreviewed', 'brokenImage'];
    return kinds.map((id) => ({ id, count: this.proposals.pending().filter((p) => p.notes.includes(id)).length })).filter((k) => k.count);
  });
  readonly pending = computed(() => {
    const note = this.note();
    return this.proposals.pending().filter((p) => !note || p.notes.includes(note));
  });

  readonly byList = computed(() => !!this.input().items);
  /** The events of the guide, in the order they are shown, or the ones of the inner timeline, by date. */
  readonly chosenEvents = computed(() => {
    const events = this.eventsOf(this.input().items);
    return this.tab() === 'lines' ? events.sort((a, b) => a.start - b.start || a.end - b.end) : events;
  });
  /** Main events the inner timeline opens from without having them in it. */
  readonly hosts = computed(() => this.eventsOf(this.input().hosts));
  readonly freeHosts = computed(() => this.data.events.filter((e) => e.main && !this.input().items?.includes(e.id)));
  /** Its inner events that are in no other one stay in it: they are deleted, or go to the main timeline, on the canvas. */
  readonly onlyHere = computed(() => {
    const now = this.data.line(this.chosen() ?? '');
    return Object.fromEntries((now ? this.proposals.orphans(now) : []).map((e) => [e.id, this.i18n.t('lOnly')]));
  });

  readonly ready = computed(() => {
    const v = this.input();
    if (this.tab() === 'tags') return !!v.label?.trim();
    if (!v.title?.trim()) return false;
    if (this.tab() === 'lines') return this.chosenEvents().length > 0 && (this.hosts().length > 0 || this.chosenEvents().some((e) => e.main));
    return this.tab() === 'eras' ? !!readDate(v.year ?? '').year : !v.items || v.items.length > 0;
  });
  /** There is always an era for the events to be in. */
  readonly canRemove = computed(() => this.tab() !== 'eras' || this.data.eras.length > 1);
  readonly addText = computed(() => {
    const t = this.i18n.ui();
    return { eras: t.newEra, tags: t.newTag, guides: t.newGuide, lines: t.newInner, pending: '' }[this.tab()];
  });
  readonly hint = computed(() => {
    const t = this.i18n.ui();
    return { eras: t.manageErasHint, tags: t.manageTagsHint, guides: t.manageGuidesHint, lines: t.manageLinesHint, pending: '' }[this.tab()];
  });

  /** What deleting it changes in the rest. */
  readonly effect = computed(() => {
    const t = this.i18n.ui();
    const key = this.chosen() ?? '';
    const row = this.rows().find((r) => r.key === key);
    if (this.tab() === 'guides') return `${t.dGuide} «${row?.name}»`;
    if (this.tab() === 'eras') return `${t.dEra} «${row?.name}». ${t.dEraText}`;
    const id = key.slice(TAG.length);
    const guides = this.data.guides.filter((g) => !g.items && g.tag === id).map((g) => this.i18n.text(`guide.${g.id}.title`, g.title));
    return `${t.dTag} «${row?.name}». ${t.dTagText} ${this.data.events.filter((e) => e.tags.includes(id)).length}.`
      + (guides.length ? ` ${t.dTagGuides} ${guides.join(', ')}.` : '');
  });

  constructor() {
    effect(() => {
      const open = this.proposals.managing();
      untracked(() => {
        if (!open) return;
        this.tab.set(open.tab);
        this.note.set(null);
        this.removing.set(false);
        if (open.id) this.choose(PREFIX[open.tab] + open.id);
        else this.chosen.set(null);
      });
    });
    // the texts are the ones of the active language
    effect(() => {
      this.i18n.lang();
      untracked(() => {
        if (this.chosen()) this.choose(this.chosen()!);
      });
    });
  }

  go(tab: Tab): void {
    this.tab.set(tab);
    this.chosen.set(null);
    this.removing.set(false);
    if (tab === 'pending') this.proposals.tryImages();
  }

  choose(key: string): void {
    this.removing.set(false);
    const blank: ChangeData = this.tab() === 'lines' ? { title: '', items: [], hosts: [] } : { ...BLANK, items: undefined, tag: this.data.tags[0]?.id };
    this.input.set(key ? this.proposals.now(key) : blank);
    this.chosen.set(key);
    if (!key) setTimeout(() => this.first()?.nativeElement.focus());
  }

  put(some: ChangeData): void {
    this.input.set({ ...this.input(), ...some });
  }

  val(ev: Event): string {
    return (ev.target as HTMLInputElement).value;
  }

  name(e: TimelineItem): string {
    return this.i18n.text(`${e.id}.title`, e.title);
  }

  lineName(l: InnerLine): string {
    return this.i18n.text(`${l.key}.title`, l.title);
  }

  color(c: string): string {
    return themed(c, this.theme.dark());
  }

  notes(keys: PendingNote[]): string {
    return keys.map((k) => this.i18n.t(k)).join(' · ');
  }

  // ── events of a guide or of an inner timeline ─────────────

  private eventsOf(ids: string[] | undefined): TimelineItem[] {
    return (ids ?? []).map((id) => this.data.get(id)).filter((e): e is TimelineItem => !!e);
  }

  setList(list: boolean): void {
    if (list === this.byList()) return;
    // a list starts from what the guide shows now
    const now = this.data.guides.find((g) => GUIDE + g.id === this.chosen())?.entries.map((e) => e.id) ?? [];
    this.put(list ? { items: now } : { items: undefined, tag: this.input().tag ?? this.data.tags[0]?.id });
  }

  moveEvent([i, by]: [number, number]): void {
    const items = this.chosenEvents().map((e) => e.id);
    items.splice(i + by, 0, ...items.splice(i, 1));
    this.put({ items });
  }

  takeOut(list: 'items' | 'hosts', id: string): void {
    this.put({ [list]: this.input()[list]?.filter((x) => x !== id) });
  }

  addEvent(list: 'items' | 'hosts', id: string): void {
    this.put({ [list]: [...(this.input()[list] ?? []), id] });
  }

  // ── save and delete ───────────────────────────────────────

  save(): void {
    if (!this.ready()) return;
    const v = this.input();
    const key = this.chosen() || null;
    const prefix = PREFIX[this.tab()];
    let data: ChangeData;
    if (this.tab() === 'lines') {
      // (an event that is a point of it already shows it)
      this.proposals.save(key, { title: v.title, items: v.items, hosts: v.hosts?.filter((id) => !v.items?.includes(id)) ?? [] }, undefined, prefix);
      this.chosen.set(null);
      return;
    }
    if (this.tab() === 'eras') {
      data = {
        title: v.title, year: readDate(v.year!).year!, yearText: v.yearText ?? '', shortDesc: v.shortDesc ?? '', image: v.image ?? '', color: v.color,
      };
    }
    else if (this.tab() === 'tags') data = { label: v.label, color: v.color };
    else data = { title: v.title, description: v.description ?? '', color: v.color, ...(v.items ? { items: v.items, tag: undefined } : { items: undefined, tag: v.tag }) };
    if (!key) {
      if (this.tab() === 'eras') data.era = true;
      else data.order = this.proposals.nextOrder(prefix);
    }
    this.proposals.save(key, data, undefined, prefix);
    this.chosen.set(null);
  }

  /** Of an inner timeline, it is also asked what happens to its events. */
  askRemove(): void {
    if (this.tab() !== 'lines') this.removing.set(true);
    else {
      this.proposals.deleting.set(this.chosen());
      this.close();
    }
  }

  remove(): void {
    this.proposals.drop(this.chosen()!);
    this.chosen.set(null);
    this.removing.set(false);
  }

  /** Goes to the event or to the inner timeline, to check it there. */
  visit(id: string): void {
    this.close();
    this.proposals.editing.set(true);
    this.nav.goTo(id);
  }

  close(): void {
    this.proposals.managing.set(null);
  }

  onKey(ev: KeyboardEvent): void {
    ev.stopPropagation();
    if (ev.key !== 'Escape') return;
    if (this.removing()) this.removing.set(false);
    else this.close();
  }
}
