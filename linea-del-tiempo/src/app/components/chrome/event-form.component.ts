import {
  ChangeDetectionStrategy, Component, ElementRef, computed, effect, inject, signal, untracked, viewChild,
} from '@angular/core';
import { DateFieldComponent } from './date-field.component';
import { IconComponent } from './icon.component';
import { TagPickerComponent } from './tag-picker.component';
import { TextToolsComponent } from './text-tools.component';
import { I18nService } from '../../services/i18n.service';
import { NavigationService } from '../../services/navigation.service';
import { EventForm, EventInput, Fate, ProposalsService } from '../../services/proposals.service';
import { TimelineDataService } from '../../services/timeline-data.service';
import { InnerLine, TimelineItem } from '../../models/timeline.models';
import { readDate } from '../../utils/date-input.util';
import { inside } from '../../utils/place.util';
import { webAddress } from '../../utils/rich-text.util';
import type { Lang } from '../../models/i18n.models';

/** Longest summary that still reads as one or two lines. */
const SHORT_MAX = 180;
const EMPTY: EventInput = {
  title: '', year: '', yearText: '', tags: [], shortDesc: '', fullDesc: '', image: '', imageCredit: '',
};

/** Which window it is, in which language. */
const keyOf = (form: EventForm, lang: Lang) => JSON.stringify([form.id, form.year, form.host, form.line, lang]);

/**
 * The window of an event, in the standard format: data and texts, with no charts, videos or
 * steps. It is where a new one is written; on phones, where the card is too small to write on
 * it, also where one is corrected. Asked for from an inner timeline, the event goes in it (or in a
 * new one, which gets its name here), and it can be one that already exists. Nothing is sent from
 * here: the change goes to the visitor's own timeline, and from there it is sent
 * (compartido/propuestas-vista.js).
 */
@Component({
  selector: 'tl-event-form',
  standalone: true,
  imports: [IconComponent, DateFieldComponent, TagPickerComponent, TextToolsComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (proposals.form(); as form) {
      @let t = i18n.ui();
      <div class="udf-velo" (click)="close()"></div>
      <section class="udf-ventana udp-panel-base" [class.corta]="known()" role="dialog" aria-modal="true" [attr.aria-label]="form.id ? t.fixEvent : t.newEvent" (keydown)="onKey($event)">
        <header class="udp-encabezado">
          <h2>{{ form.id ? t.fixEvent : t.newEvent }}
            @if (line(); as l) { <small>{{ t.fInLine }} «{{ lineName(l) }}»</small> }
            @else if (host(); as h) { <small>{{ t.fInNewLine }} «{{ name(h) }}»</small> }
          </h2>
          <button type="button" class="ud-boton udp-cerrar" (click)="close()" [title]="t.fCancel" [attr.aria-label]="t.fCancel"><tl-icon name="close" /></button>
        </header>
        @if (host()) {
          <div class="udf-linea">
            @if (!line()) {
              <label class="udp-campo">
                <span>{{ t.fLineName }} <em class="udf-obligatorio">{{ t.fRequired }}</em></span>
                <input #lineBox type="text" maxlength="80" [value]="lineTitle()" (input)="lineTitle.set(val($event))" [placeholder]="t.fLineNameHint"
                       [attr.aria-invalid]="tried() && !lineTitle().trim()">
              </label>
            }
            <div class="df-par" role="group" [attr.aria-label]="t.addEvent">
              <button type="button" [attr.aria-pressed]="!known()" (click)="known.set(false)">{{ t.newEvent }}</button>
              <button type="button" [attr.aria-pressed]="known()" (click)="known.set(true)">{{ t.fKnown }}</button>
            </div>
            @if (known()) {
              <label class="udp-campo">
                <span>{{ t.fKnownWhich }} <em class="udf-obligatorio">{{ t.fRequired }}</em></span>
                <input type="text" list="udf-eventos" [value]="knownTitle()" (input)="knownTitle.set(val($event))" [placeholder]="t.fKnownHint"
                       [attr.aria-invalid]="tried() && !knownEvent()">
                <small [class.udf-mal]="knownTitle().trim() && tried() && !knownEvent()">{{ knownTitle().trim() && tried() && !knownEvent() ? t.fKnownBad : t.fKnownText }}</small>
              </label>
              <datalist id="udf-eventos">@for (e of others(); track e.id) { <option [value]="name(e)">{{ i18n.year(e.yearLabel) }}</option> }</datalist>
            }
          </div>
        }
        <div class="udp-cuerpo udf-columnas" [hidden]="known()">
          <div>
            @if (own()) { <p class="udp-nota">{{ t.fOwn }}</p> }
            @if (form.id) { <p class="udp-nota">{{ t.fEnglish }}</p> }
            <label class="udp-campo">
              <span>{{ t.fTitle }} <em class="udf-obligatorio">{{ t.fRequired }}</em></span>
              <input #first type="text" maxlength="90" [value]="input().title" (input)="set('title', $event)" [placeholder]="t.fTitleHint"
                     [attr.aria-invalid]="tried() && !input().title.trim()">
            </label>
            <div class="udp-campo">
              <span>{{ t.fDate }} <em class="udf-obligatorio">{{ t.fRequired }}</em></span>
              <tl-date-field [value]="input().year" (changed)="put({ year: $event })" [text]="input().yearText" (textChanged)="put({ yearText: $event })" />
            </div>
            <label class="udp-campo">
              <span>{{ t.fShort }} <em class="udf-obligatorio">{{ t.fRequired }}</em></span>
              <textarea rows="3" [value]="input().shortDesc" (input)="set('shortDesc', $event)" [placeholder]="t.fShortHint"
                        [attr.aria-invalid]="tried() && !input().shortDesc.trim()"></textarea>
              <small [class.udf-mal]="input().shortDesc.length > max">{{ input().shortDesc.length }} / {{ max }}
                @if (input().shortDesc.length > max) { · {{ t.fShortLong }} }</small>
            </label>
          </div>
          <div>
            <div class="udp-campo">
              <span id="udf-texto">{{ t.fFull }} <em class="udf-obligatorio">{{ t.fRequired }}</em></span>
              <div class="udf-escribir" [class.mal]="tried() && !textLength()">
                <tl-text-tools [target]="text" (changed)="onText()" />
                <div #text class="udp-editor" contenteditable="true" role="textbox" aria-multiline="true" aria-labelledby="udf-texto"
                     (input)="onText()" (paste)="onPaste($event)"></div>
              </div>
              <small>{{ t.fFullHint }}</small>
            </div>
            <div class="udp-campo" role="group" [attr.aria-label]="t.fTags">
              <span>{{ t.fTags }} <em>{{ t.fOptional }}</em></span>
              <tl-tag-picker [value]="input().tags" (changed)="put({ tags: $event })" />
            </div>
            <label class="udp-campo">
              <span>{{ t.fImage }} <em>{{ t.fOptional }}</em></span>
              <input type="url" [value]="input().image" (input)="setImage($event)" placeholder="https://…">
              @if (imageUrl()) { <img class="udf-imagen" [src]="imageUrl()" alt="" (error)="imageBad.set(true)" (load)="imageBad.set(false)" [hidden]="imageBad()"> }
              <small [class.udf-mal]="imageProblem()">{{ imageProblem() ? t.fImageBad : t.fImageHint }}</small>
            </label>
            @if (imageUrl()) {
              <label class="udp-campo">
                <span>{{ t.fCredit }} <em>{{ t.fOptional }}</em></span>
                <input type="text" maxlength="120" [value]="input().imageCredit" (input)="set('imageCredit', $event)" [placeholder]="t.fCreditHint">
              </label>
            }
            @if (canChooseMain()) {
              <label class="udf-si">
                <input type="checkbox" [checked]="inMain()" [disabled]="alone().length > 0" (change)="inMain.set($any($event.target).checked)">
                <span>{{ proposals.reviewer() ? t.fInMain : t.fInMainSuggest }}
                  @if (alone().length) { <small>{{ t.needsHost }} «{{ lineName(alone()[0]) }}». {{ t.needsHostDo }}</small> }</span>
              </label>
            }
          </div>
        </div>
        <footer class="udp-pie">
          @if (tried() && missing().length) { <p class="udp-error" role="alert">{{ t.fMissing }} {{ missing().join(', ') }}.</p> }
          <button type="button" class="ud-boton" (click)="close()">{{ t.fCancel }}</button>
          <button type="button" class="udp-oro" (click)="save()">{{ t.fPreview }}</button>
        </footer>
      </section>
    }
  `,
})
export class EventFormComponent {
  readonly i18n = inject(I18nService);
  readonly data = inject(TimelineDataService);
  readonly proposals = inject(ProposalsService);
  private nav = inject(NavigationService);
  private lineBox = viewChild<ElementRef<HTMLInputElement>>('lineBox');
  private first = viewChild<ElementRef<HTMLInputElement>>('first');
  private text = viewChild<ElementRef<HTMLDivElement>>('text');

  readonly max = SHORT_MAX;
  readonly input = signal<EventInput>(EMPTY);
  readonly imageBad = signal(false);
  /** There was an attempt to save: what is missing is said from then on. */
  readonly tried = signal(false);
  /** Length of the full text, to know whether it is empty. */
  readonly textLength = signal(0);

  readonly date = computed(() => readDate(this.input().year));
  /** The event whose inner timeline it goes in, and that timeline; without one, a new one is made. */
  readonly host = computed(() => this.data.get(this.proposals.form()?.host ?? '') ?? null);
  readonly line = computed(() => (this.host() ? this.data.line(this.proposals.form()!.line ?? '') ?? null : null));
  readonly lineTitle = signal('');
  /** It is an event that already exists, and which one. */
  readonly known = signal(false);
  readonly knownTitle = signal('');
  readonly others = computed(() => this.data.events.filter((e) => !this.line()?.events.includes(e)));
  readonly knownEvent = computed(() => this.others().find((e) => this.name(e) === this.knownTitle().trim()) ?? null);
  /** Whether it is also in the main timeline; whoever proposes suggests it. */
  readonly inMain = signal(false);
  private readonly corrected = computed(() => this.data.get(this.proposals.form()?.id ?? '') ?? null);
  readonly canChooseMain = computed(() => !!this.host() || (!!this.corrected() && this.proposals.canSetMain(this.corrected()!)));
  readonly alone = computed(() => (this.corrected() ? this.proposals.aloneWithout(this.corrected()!) : []));
  readonly own = computed(() => {
    const c = this.data.custom.events[this.proposals.form()?.id ?? ''];
    return !!(c?.blocks?.length || c?.steps?.length);
  });
  readonly imageUrl = computed(() => webAddress(this.input().image));
  readonly imageProblem = computed(() => !!this.input().image.trim() && (!this.imageUrl() || this.imageBad()));

  readonly missing = computed(() => {
    const t = this.i18n.ui();
    const v = this.input();
    const out: string[] = [];
    if (this.host() && !this.line() && !this.lineTitle().trim()) out.push(t.fLineName);
    if (this.known()) {
      if (!this.knownEvent()) out.push(t.fKnownWhich);
    } else {
      if (!v.title.trim()) out.push(t.fTitle);
      if (!this.date().year) out.push(t.fDate);
      if (!v.shortDesc.trim()) out.push(t.fShort);
      if (!this.textLength()) out.push(t.fFull);
      if (this.imageProblem()) out.push(t.fImage);
    }
    return out.map((s) => s.toLowerCase());
  });

  constructor() {
    // opened, or the language changed while it is open → start from what the visitor sees
    let before: { form: unknown; lang: Lang } = { form: null, lang: 'es' };
    effect(() => {
      const form = this.proposals.form();
      const lang = this.i18n.lang();
      untracked(() => {
        const same = !!form && before.form === form;
        const written = before.lang;
        before = { form, lang };
        if (same) {
          // a new event keeps what is written; a correction is about the texts of one language
          if (!form.id || this.missing().length) return;
          this.proposals.save(form.id, this.written(), written);
        }
        this.tried.set(false);
        this.imageBad.set(false);
        if (!form) return;
        const left = this.left?.of === keyOf(form, lang) ? this.left : null;
        this.left = null;
        const input = left?.input ?? (form.id ? this.proposals.inputOf(form.id) : { ...EMPTY, year: form.year ?? '' });
        this.input.set(input);
        this.lineTitle.set(left?.lineTitle ?? '');
        this.known.set(left?.known ?? false);
        this.knownTitle.set(left?.knownTitle ?? '');
        this.inMain.set(left?.inMain ?? !!this.corrected()?.main);
        setTimeout(() => {
          const el = this.text()?.nativeElement;
          if (el) el.innerHTML = input.fullDesc;
          this.onText();
          if (!form.id) (this.lineBox() ?? this.first())?.nativeElement.focus({ preventScroll: true });
        });
      });
    });
  }

  /** What was written in the window that the back button closed: it is there when the same window is opened again. */
  private left: { of: string; input: EventInput; lineTitle: string; known: boolean; knownTitle: string; inMain: boolean } | null = null;

  leave(): void {
    const form = this.proposals.form();
    if (!form) return;
    this.left = {
      of: keyOf(form, this.i18n.lang()),
      input: { ...this.input(), fullDesc: this.text()?.nativeElement.innerHTML ?? '' },
      lineTitle: this.lineTitle(), known: this.known(), knownTitle: this.knownTitle(), inMain: this.inMain(),
    };
    this.close();
  }

  put(some: Partial<EventInput>): void {
    this.input.set({ ...this.input(), ...some });
  }

  set(field: 'title' | 'shortDesc' | 'image' | 'imageCredit', ev: Event): void {
    this.put({ [field]: (ev.target as HTMLInputElement).value });
  }

  setImage(ev: Event): void {
    this.imageBad.set(false);
    this.set('image', ev);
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

  onText(): void {
    this.textLength.set(this.text()?.nativeElement.innerText.trim().length ?? 0);
  }

  onPaste(ev: ClipboardEvent): void {
    ev.preventDefault();
    document.execCommand('insertText', false, ev.clipboardData?.getData('text/plain') ?? '');
  }

  // ── save ──────────────────────────────────────────────────

  private written(): EventInput {
    return { ...this.input(), year: this.date().year!, fullDesc: this.text()!.nativeElement.innerHTML };
  }

  save(): void {
    this.tried.set(true);
    if (this.missing().length) return;
    const host = this.host();
    const line = this.line();
    const item = this.corrected();
    let id: string;
    if (host) {
      id = this.known() ? this.knownEvent()!.id : this.proposals.save(null, { ...this.written(), inner: !this.inMain() });
      const key = this.proposals.putIn(id, { key: line?.key ?? null, title: this.lineTitle(), host: host.id });
      const at = id === host.id ? key : inside(host.id, id);
      setTimeout(() => this.nav.goTo(at, { line: this.data.line(key)?.id }));
    } else {
      id = this.proposals.save(this.proposals.form()!.id, this.written());
      if (item && this.canChooseMain() && this.inMain() !== item.main) this.proposals.setMain(id, this.inMain());
      setTimeout(() => this.nav.goTo(id));
    }
    this.proposals.form.set(null);
  }

  close(): void {
    this.proposals.form.set(null);
  }

  onKey(ev: KeyboardEvent): void {
    // the shortcuts of the canvas stay out while someone writes
    ev.stopPropagation();
    if (ev.key === 'Escape') this.close();
  }
}

/** Asks before an event or an inner timeline is deleted, saying what is affected (only for the reviewer). */
@Component({
  selector: 'tl-delete-event',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (item(); as it) {
      @let t = i18n.ui();
      @let a = affected();
      <div class="udf-velo" (click)="cancel()"></div>
      <section class="udf-borrar" role="alertdialog" aria-modal="true" [attr.aria-label]="t.deleteEvent" (keydown)="onKey($event)">
        <h2>{{ t.dTitle }} «{{ name(it) }}»</h2>
        @if (a.alone.length) {
          <p class="udf-mal">{{ t.needsHost }} «{{ lineName(a.alone[0]) }}». {{ t.needsHostDo }}</p>
        } @else { <p>{{ t.dText }}</p> }
        @if (a.lines.length) { <p><b>{{ t.dLines }}</b> {{ lineNames(a.lines) }}.</p> }
        @if (a.guides.length) { <p><b>{{ t.dGuides }}</b> {{ a.guides.join(', ') }}.</p> }
        @if (a.steps) { <p><b>{{ t.dSteps }}</b> {{ a.steps }}.</p> }
        @if (a.links.length) { <p><b>{{ t.dLinks }}</b> {{ names(a.links) }}.</p> }
        <footer>
          <button #no type="button" class="ud-boton" (click)="cancel()">{{ t.fCancel }}</button>
          <button type="button" class="udp-borde udp-peligro" [disabled]="a.alone.length > 0" (click)="remove(it)">{{ t.dYes }}</button>
        </footer>
      </section>
    } @else if (line(); as l) {
      @let t = i18n.ui();
      @let only = orphans();
      <div class="udf-velo" (click)="cancel()"></div>
      <section class="udf-borrar" role="alertdialog" aria-modal="true" [attr.aria-label]="t.dLineYes" (keydown)="onKey($event)">
        <h2>{{ t.dTitle }} «{{ lineName(l) }}»</h2>
        <p>{{ t.dText }}</p>
        <p><b>{{ t.dLineHosts }}</b> {{ names(l.hosts) }}.</p>
        @if (only.length) {
          <p><b>{{ t.dLineAlone }}</b></p>
          <ul>
            @for (e of only; track e.id) {
              <li><label><span>{{ name(e) }}</span>
                <select (change)="choose(e.id, $event)">
                  <option value="main">{{ t.dToMain }}</option>
                  @for (o of otherLines(); track o.key) { <option [value]="o.key">{{ t.dToLine }} «{{ lineName(o) }}»</option> }
                  <option value="delete">{{ t.dToo }}</option>
                </select></label></li>
            }
          </ul>
        }
        <footer>
          <button #no type="button" class="ud-boton" (click)="cancel()">{{ t.fCancel }}</button>
          <button type="button" class="udp-borde udp-peligro" (click)="removeLine(l)">{{ t.dLineYes }}</button>
        </footer>
      </section>
    }
  `,
})
export class DeleteEventComponent {
  readonly i18n = inject(I18nService);
  private proposals = inject(ProposalsService);
  private data = inject(TimelineDataService);
  private no = viewChild<ElementRef<HTMLButtonElement>>('no');

  readonly item = computed(() => this.data.get(this.proposals.deleting() ?? '') ?? null);
  readonly affected = computed(() => this.proposals.affectedBy(this.item()!.id));
  readonly line = computed(() => this.data.line(this.proposals.deleting() ?? '') ?? null);
  /** Its events that are nowhere else, and where they could go. */
  readonly orphans = computed(() => (this.line() ? this.proposals.orphans(this.line()!) : []));
  readonly otherLines = computed(() => this.data.lines.filter((l) => l !== this.line() && this.proposals.canChange(l.key)));
  private fates: Record<string, Fate> = {};

  constructor() {
    effect(() => {
      if (this.item() || this.line()) untracked(() => {
        this.fates = {};
        setTimeout(() => this.no()?.nativeElement.focus());
      });
    });
  }

  name(e: TimelineItem): string {
    return this.i18n.text(`${e.id}.title`, e.title);
  }

  names(list: TimelineItem[]): string {
    return list.map((e) => this.name(e)).join(', ');
  }

  lineName(l: InnerLine): string {
    return this.i18n.text(`${l.key}.title`, l.title);
  }

  lineNames(list: InnerLine[]): string {
    return list.map((l) => this.lineName(l)).join(', ');
  }

  choose(event: string, ev: Event): void {
    this.fates[event] = (ev.target as HTMLSelectElement).value;
  }

  remove(it: TimelineItem): void {
    this.proposals.deleting.set(null);
    this.proposals.remove(it.id);
  }

  removeLine(l: InnerLine): void {
    this.proposals.deleting.set(null);
    this.proposals.dropLine(l, this.fates);
  }

  cancel(): void {
    this.proposals.deleting.set(null);
  }

  onKey(ev: KeyboardEvent): void {
    ev.stopPropagation();
    if (ev.key === 'Escape') this.cancel();
  }
}
