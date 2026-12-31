import {
  ChangeDetectionStrategy, Component, ElementRef, NgZone, OnDestroy, computed, effect, inject, signal, untracked, viewChild,
} from '@angular/core';
import { DateFieldComponent } from './date-field.component';
import { EventListComponent } from './event-list.component';
import { TagPickerComponent } from './tag-picker.component';
import { TextToolsComponent } from './text-tools.component';
import { InnerLine } from '../../models/timeline.models';
import { EditingService } from '../../services/editing.service';
import { I18nService } from '../../services/i18n.service';
import { NavigationService } from '../../services/navigation.service';
import { ProposalsService } from '../../services/proposals.service';
import { TimelineDataService } from '../../services/timeline-data.service';
import { readDate } from '../../utils/date-input.util';
import { webAddress } from '../../utils/rich-text.util';

/**
 * What floats next to the card while an event is changed in edit mode: the window of its date,
 * its categories or its picture, the one of where an inner timeline appears, and the tools of the
 * full text. They follow what they belong to.
 */
@Component({
  selector: 'tl-edit-window',
  standalone: true,
  imports: [DateFieldComponent, EventListComponent, TagPickerComponent, TextToolsComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let t = i18n.ui();
    @if (editing.window(); as w) {
      <section #box class="udf-flotante udp-panel-base" [class.ancha]="w.field === 'year'" role="dialog" [attr.aria-label]="heading()" (keydown)="onKey($event)">
        <h3>{{ heading() }}</h3>
        @switch (w.field) {
          @case ('year') { <tl-date-field [value]="year()" (changed)="year.set($event)" [text]="yearText()" (textChanged)="yearText.set($event)" /> }
          @case ('tags') { <tl-tag-picker [value]="tags()" (changed)="tags.set($event)" /> }
          @case ('hosts') {
            @if (line(); as l) {
              <div class="udp-campo">
                <tl-event-list [events]="l.hosts" [free]="mainEvents()" [fixed]="fixedHosts()"
                               (added)="addHost(l, $event)" (taken)="takeHost(l, $event)" />
                <small>{{ t.lHostsHint }}</small>
              </div>
            }
          }
          @default {
            <div class="udp-campo">
              <input type="url" [value]="image()" (input)="setImage($event)" placeholder="https://…" [attr.aria-label]="t.fImage">
              @if (imageUrl()) { <img class="udf-imagen" [src]="imageUrl()" alt="" (error)="imageBad.set(true)" (load)="imageBad.set(false)" [hidden]="imageBad()"> }
              <small [class.udf-mal]="imageProblem()">{{ imageProblem() ? t.fImageBad : t.fImageHint }}</small>
            </div>
            <label class="udp-campo udf-credito">
              <span>{{ t.fCredit }} <em>{{ t.fOptional }}</em></span>
              <input type="text" maxlength="120" [value]="credit()" (input)="setCredit($event)" [placeholder]="t.fCreditHint">
            </label>
          }
        }
        <footer>
          @if (w.field !== 'hosts') { <button type="button" class="ud-boton" (click)="close(false)">{{ t.fCancel }}</button> }
          <button type="button" class="udp-oro" [disabled]="!ready()" (click)="close(true)">{{ t.fDone }}</button>
        </footer>
      </section>
    }
    @if (editing.writing(); as el) {
      <div #tools class="udf-flotante udf-barrita udp-panel-base"><tl-text-tools [target]="el" (changed)="onText(el)" /></div>
    }
  `,
})
export class EditWindowComponent implements OnDestroy {
  readonly editing = inject(EditingService);
  readonly i18n = inject(I18nService);
  readonly proposals = inject(ProposalsService);
  private data = inject(TimelineDataService);
  private nav = inject(NavigationService);
  private zone = inject(NgZone);
  private box = viewChild<ElementRef<HTMLElement>>('box');
  private tools = viewChild<ElementRef<HTMLElement>>('tools');

  readonly year = signal('');
  readonly yearText = signal('');
  readonly tags = signal<string[]>([]);
  readonly image = signal('');
  readonly credit = signal('');
  readonly imageBad = signal(false);
  readonly imageUrl = computed(() => webAddress(this.image()));
  readonly imageProblem = computed(() => !!this.image().trim() && (!this.imageUrl() || this.imageBad()));

  readonly heading = computed(() => {
    const t = this.i18n.ui();
    const field = this.editing.window()?.field;
    return field === 'year' ? t.fDate : field === 'tags' ? t.fTags : field === 'hosts' ? t.appearsIn : t.fImage;
  });
  /** Where an inner timeline appears: each change is kept right away. */
  readonly line = computed(() => this.data.line(this.editing.window()?.id ?? '') ?? null);
  readonly mainEvents = computed(() => this.data.events.filter((e) => e.main));
  readonly fixedHosts = computed(() => {
    const l = this.line();
    const t = this.i18n.ui();
    return Object.fromEntries((l?.hosts ?? []).filter((h) => !this.proposals.canTakeHost(h.id, l!)).map((h) => [h.id, l!.shown.includes(h.id) ? ' ' : t.lPart]));
  });
  readonly ready = computed(() => {
    const field = this.editing.window()?.field;
    return field === 'year' ? !!readDate(this.year()).year : field === 'image' ? !this.imageProblem() : true;
  });

  private raf = 0;

  constructor() {
    effect(() => {
      const w = this.editing.window();
      untracked(() => {
        document.removeEventListener('pointerdown', this.onOutside, true);
        if (!w) return;
        document.addEventListener('pointerdown', this.onOutside, true);
        if (w.field === 'hosts') return;
        const now = this.proposals.inputOf(w.id);
        this.year.set(now.year);
        this.yearText.set(now.yearText);
        this.tags.set(now.tags);
        this.image.set(now.image);
        this.credit.set(now.imageCredit);
        this.imageBad.set(false);
        setTimeout(() => this.box()?.nativeElement.querySelector<HTMLElement>('input, button')?.focus({ preventScroll: true }));
      });
    });
    effect(() => {
      const on = !!this.editing.window() || !!this.editing.writing();
      cancelAnimationFrame(this.raf);
      if (on) this.zone.runOutsideAngular(() => this.follow());
    });
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.raf);
    document.removeEventListener('pointerdown', this.onOutside, true);
  }

  setImage(ev: Event): void {
    this.imageBad.set(false);
    this.image.set((ev.target as HTMLInputElement).value);
  }

  setCredit(ev: Event): void {
    this.credit.set((ev.target as HTMLInputElement).value);
  }

  onText(el: HTMLElement): void {
    el.dispatchEvent(new Event('input'));
  }

  /** Closes the window; `save` keeps what it says. */
  close(save: boolean): void {
    const w = this.editing.window();
    if (!w) return;
    const keep = save && this.ready() && w.field !== 'hosts';
    const input = w.field === 'year' ? { year: readDate(this.year()).year!, yearText: this.yearText() }
      : w.field === 'tags' ? { tags: this.tags() } : { image: this.image(), imageCredit: this.credit() };
    this.editing.window.set(null);
    if (keep) this.proposals.save(w.id, input);
  }

  addHost(line: InnerLine, event: string): void {
    this.proposals.setHosts(line, [...line.shown, event]);
  }

  /** Without the event the visitor is looking at it from, it goes on in another one. */
  takeHost(line: InnerLine, event: string): void {
    this.proposals.setHosts(line, line.shown.filter((id) => id !== event));
    if (this.nav.current()?.item?.id !== event) return;
    this.editing.window.set(null);
    setTimeout(() => this.nav.goTo(line.key));
  }

  private onOutside = (ev: Event) => {
    if (this.box()?.nativeElement.contains(ev.target as Node)) return;
    this.editing.closed();
    this.close(true);
  };

  onKey(ev: KeyboardEvent): void {
    ev.stopPropagation();
    if (ev.key === 'Escape') this.close(false);
    else if (ev.key === 'Enter' && (ev.target as HTMLElement).tagName === 'INPUT') this.close(true);
  }

  // ── place ─────────────────────────────────────────────────

  /** Keeps each window beside its text while the canvas moves. */
  private follow = () => {
    const w = this.editing.window();
    const box = this.box()?.nativeElement;
    if (w && box) {
      const r = w.by.getBoundingClientRect();
      if (!r.width) {
        this.zone.run(() => this.close(false));
        return;
      }
      const below = r.bottom + 12;
      const top = below + box.offsetHeight > innerHeight - 12 ? Math.max(72, r.top - 12 - box.offsetHeight) : below;
      this.place(box, r.left, Math.min(top, innerHeight - 12 - box.offsetHeight));
    }
    const el = this.editing.writing();
    const tools = this.tools()?.nativeElement;
    if (el && tools) {
      // above the title, where they cover nothing that is being read
      const r = (el.closest('.cover')?.querySelector('.cd-head') ?? el).getBoundingClientRect();
      this.place(tools, r.left, Math.max(64, r.top - tools.offsetHeight - 12));
    }
    this.raf = requestAnimationFrame(this.follow);
  };

  private place(el: HTMLElement, x: number, y: number): void {
    const left = Math.max(12, Math.min(x, innerWidth - 12 - el.offsetWidth));
    el.style.transform = `translate(${Math.round(left)}px, ${Math.round(y)}px)`;
    el.style.visibility = 'visible';
  }
}
