import {
  ChangeDetectionStrategy, Component, ElementRef, computed, effect, inject, input, output, signal, untracked, viewChild,
} from '@angular/core';
import { I18nService } from '../../services/i18n.service';
import { ThemeService } from '../../services/theme.service';
import { TimelineDataService } from '../../services/timeline-data.service';
import { themed } from '../../utils/color.util';
import { readDate } from '../../utils/date-input.util';
import { DateParts, NO_DATE, YearPart, numberOf, partsOf, yearOf } from '../../utils/date-parts.util';

type End = 'from' | 'to';

/**
 * The date of an event: one year or a period, each end exact or approximate. It can be typed, or
 * chosen on a small line with the eras. It gives the date as the timeline writes it (see readDate).
 */
@Component({
  selector: 'tl-date-field',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let t = i18n.ui();
    @let p = parts();
    <div class="df-par df-modo" role="group" [attr.aria-label]="t.fDate">
      <button type="button" [attr.aria-pressed]="!p.range" (click)="setRange(false)">{{ t.dfYear }}</button>
      <button type="button" [attr.aria-pressed]="p.range" (click)="setRange(true)">{{ t.dfPeriod }}</button>
    </div>
    <div class="df-lados" [class.dos]="p.range">
      @for (end of ends(); track end) {
        @let s = p[end];
        @let off = end === 'to' && p.now;
        <div class="df-lado" role="group" [attr.aria-label]="label(end)">
          @if (p.range) {
            <div class="df-rotulo"><span>{{ label(end) }}</span>
              @if (end === 'to') {
                <label class="df-hoy"><input type="checkbox" [checked]="p.now" (change)="change({ now: !p.now })">{{ t.dfNow }}</label>
              }
            </div>
          }
          <div class="df-fila">
            <input type="text" inputmode="numeric" maxlength="4" autocomplete="off" [value]="off ? '' : s.n" [disabled]="off"
                   [placeholder]="off ? t.dfToday : t.dfHint" [attr.aria-label]="label(end)" (input)="type(end, $event)" (keydown)="step(end, $event)">
            <div class="df-par">
              <button type="button" [disabled]="off" [attr.aria-pressed]="!off && s.bc" (click)="setEnd(end, { bc: true })">{{ t.dfBc }}</button>
              <button type="button" [disabled]="off" [attr.aria-pressed]="!off && !s.bc" (click)="setEnd(end, { bc: false })">{{ t.dfAd }}</button>
            </div>
          </div>
          <div class="df-par">
            <button type="button" [disabled]="off" [attr.aria-pressed]="!off && !s.about" (click)="setEnd(end, { about: false })">{{ t.dfExact }}</button>
            <button type="button" [disabled]="off" [attr.aria-pressed]="!off && s.about" (click)="setEnd(end, { about: true })">{{ t.dfAbout }}</button>
          </div>
        </div>
      }
    </div>
    <div class="df-linea">
      <div #line class="df-eras" (pointerdown)="press($event)" (pointermove)="drag($event)" (pointerup)="held = null" (pointercancel)="held = null">
        @for (e of eras(); track e.id) {
          <i [style.left.%]="e.left" [style.width.%]="e.width" [style.background]="e.color" [title]="e.name"></i>
        }
        @if (fill(); as f) { <b [style.left.%]="f.left" [style.width.%]="f.width"></b> }
        @for (h of handles(); track h.end) {
          <span class="df-punto" [class.aprox]="h.about" [style.left.%]="h.at" role="slider" tabindex="0" [attr.aria-label]="label(h.end)"
                [attr.aria-valuenow]="h.year" [attr.aria-valuetext]="h.text" (keydown)="step(h.end, $event)"></span>
        }
      </div>
      <div class="df-marcas" aria-hidden="true">
        @for (m of ticks(); track m.year) { <span [style.left.%]="m.at">{{ m.text }}</span> }
      </div>
    </div>
    <p class="df-lee" [class.udf-mal]="problem()" role="status">{{ note() }}</p>
    @if (text() !== undefined) {
      @if (text() || writing()) {
        <label class="udp-campo df-otro">
          <span>{{ t.dfText }} <em>{{ t.fOptional }}</em></span>
          <input type="text" maxlength="40" [value]="text()" (input)="setText($event)" [placeholder]="t.dfTextHint">
        </label>
      } @else {
        <button type="button" class="df-mas" (click)="writing.set(true)">{{ t.dfTextAdd }}</button>
      }
    }
  `,
})
export class DateFieldComponent {
  readonly value = input('');
  readonly changed = output<string>();
  /** Words read instead of the date, which still places it. Without this input they are not offered. */
  readonly text = input<string>();
  readonly textChanged = output<string>();
  readonly i18n = inject(I18nService);
  private data = inject(TimelineDataService);
  private theme = inject(ThemeService);
  private line = viewChild.required<ElementRef<HTMLElement>>('line');

  /** The box of its own text was opened. */
  readonly writing = signal(false);
  readonly parts = signal<DateParts>(NO_DATE);
  readonly ends = computed<End[]>(() => (this.parts().range ? ['from', 'to'] : ['from']));
  /** What this control last gave: a value that comes back from outside does not rewrite it. */
  private given: string | null = null;
  /** End held by the pointer. */
  held: End | null = null;

  private readonly t0 = computed(() => Math.min(...this.data.eras.map((e) => e.start)));
  private readonly t1 = computed(() => Math.max(...this.data.eras.map((e) => e.end)));
  private at(year: number): number {
    return Math.max(0, Math.min(100, ((year - this.t0()) / (this.t1() - this.t0())) * 100));
  }

  readonly eras = computed(() =>
    this.data.eras.map((e) => ({
      id: e.id, left: this.at(e.start), width: this.at(e.end) - this.at(e.start),
      color: themed(e.color, this.theme.dark()), name: this.i18n.text(`${e.id}.title`, e.title),
    })),
  );
  readonly ticks = computed(() =>
    [-200, 1, 500, 1000, 1500, 2000].filter((y) => y >= this.t0() && y <= this.t1()).map((year) => ({ year, at: this.at(year), text: this.name(year) })),
  );
  readonly handles = computed(() => {
    const p = this.parts();
    return this.ends().filter((end) => !(end === 'to' && p.now)).flatMap((end) => {
      const year = numberOf(p[end]);
      return year ? [{ end, year, at: this.at(year), text: this.name(year, p[end].about), about: p[end].about }] : [];
    });
  });
  readonly fill = computed(() => {
    const p = this.parts();
    const from = numberOf(p.from);
    const to = p.now ? this.t1() : numberOf(p.to);
    if (!p.range || !from || !to || to < from) return null;
    return { left: this.at(from), width: this.at(to) - this.at(from) };
  });

  private readonly reading = computed(() => readDate(yearOf(this.parts())));
  private readonly blank = computed(() => {
    const p = this.parts();
    return !p.from.n || (p.range && !p.now && !p.to.n);
  });
  readonly problem = computed(() => (this.blank() ? null : this.reading().problem));
  readonly note = computed(() => {
    const t = this.i18n.ui();
    if (this.blank()) return this.parts().range ? t.dfHowPeriod : t.dfHowYear;
    const d = this.reading();
    if (d.problem === 'order') return t.fDateOrder;
    if (d.problem === 'future') return t.fDateFuture;
    if (d.problem) return t.fDateBad;
    const p = this.parts();
    const about = (year: number, part: YearPart) => `${part.about ? t.fDateAbout + ' ' : ''}${this.name(year)}`;
    const when = !p.range ? (p.from.about ? about(d.start, p.from) : `${t.fDateYear} ${this.name(d.start)}`)
      : `${t.fDateFrom} ${about(d.start, p.from)} ${p.now ? t.fDateUntilNow : `${t.fDateTo} ${about(d.end, p.to)}`}`;
    const era = this.data.eraOf(d.start);
    return `${when[0].toUpperCase()}${when.slice(1)}. ${t.fDateEra} «${this.i18n.text(`${era.id}.title`, era.title)}».`;
  });

  constructor() {
    effect(() => {
      const value = this.value();
      untracked(() => {
        if (value === this.given) return;
        this.given = value;
        this.parts.set(partsOf(value));
      });
    });
  }

  label(end: End): string {
    const t = this.i18n.ui();
    return !this.parts().range ? t.dfYearName : end === 'from' ? t.dfFrom : t.dfTo;
  }

  private name(year: number, about = false): string {
    return this.i18n.year(`${about ? '~' : ''}${year < 0 ? `${-year} a.C.` : year}`);
  }

  // ── changes ───────────────────────────────────────────────

  setText(ev: Event): void {
    this.writing.set(true);
    this.textChanged.emit((ev.target as HTMLInputElement).value);
  }

  change(some: Partial<DateParts>): void {
    this.parts.set({ ...this.parts(), ...some });
    this.given = yearOf(this.parts());
    this.changed.emit(this.given);
  }

  setRange(range: boolean): void {
    if (range !== this.parts().range) this.change({ range, now: false });
  }

  setEnd(end: End, some: Partial<YearPart>): void {
    this.change({ [end]: { ...this.parts()[end], ...some } });
  }

  type(end: End, ev: Event): void {
    const el = ev.target as HTMLInputElement;
    const n = el.value.replace(/\D/g, '').replace(/^0+/, '');
    el.value = n;
    const part = this.parts()[end];
    // the end of a period before Christ usually starts from the side of its beginning
    this.setEnd(end, end === 'to' && !part.n && this.parts().from.bc && Number(n) < Number(this.parts().from.n) ? { n, bc: true } : { n });
  }

  /** Arrow keys: one year, or ten with Shift. */
  step(end: End, ev: KeyboardEvent): void {
    const dir = ev.key === 'ArrowUp' || ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowDown' || ev.key === 'ArrowLeft' ? -1 : 0;
    const sideways = ev.key === 'ArrowLeft' || ev.key === 'ArrowRight';
    if (!dir || (sideways && (ev.target as HTMLElement).tagName === 'INPUT')) return;
    ev.preventDefault();
    const year = numberOf(this.parts()[end]);
    if (year !== null) this.put(end, year + dir * (ev.shiftKey ? 10 : 1));
  }

  private put(end: End, year: number): void {
    const y = Math.round(Math.min(year, new Date().getFullYear())) || 1;
    this.setEnd(end, { n: `${Math.abs(y)}`, bc: y < 0 });
  }

  private yearUnder(ev: PointerEvent): number {
    const box = this.line().nativeElement.getBoundingClientRect();
    const f = Math.max(0, Math.min(1, (ev.clientX - box.left) / box.width));
    const year = this.t0() + f * (this.t1() - this.t0());
    // the line is short: it gives round years, and the box beside it the exact one
    return Math.round(year / 5) * 5;
  }

  press(ev: PointerEvent): void {
    const p = this.parts();
    const year = this.yearUnder(ev);
    const gap = (end: End) => Math.abs((numberOf(p[end]) ?? Infinity) - year);
    this.held = !p.range || p.now ? 'from' : !p.from.n ? 'from' : !p.to.n ? 'to' : gap('to') < gap('from') ? 'to' : 'from';
    try {
      this.line().nativeElement.setPointerCapture(ev.pointerId);
    } catch { /* the pointer is already gone */ }
    ev.preventDefault();
    this.put(this.held, year);
  }

  drag(ev: PointerEvent): void {
    if (this.held) this.put(this.held, this.yearUnder(ev));
  }
}
