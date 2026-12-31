import {
  ChangeDetectionStrategy, Component, ElementRef, OnDestroy, computed, effect, inject, input, untracked,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { SceneNode, coverTitleSize } from '../../engine/scene';
import { InnerLine } from '../../models/timeline.models';
import { IconComponent } from '../chrome/icon.component';
import { EditTextDirective } from './edit-text.directive';
import { SealComponent } from './seal.component';
import { EditingService, FactWindow } from '../../services/editing.service';
import { I18nService } from '../../services/i18n.service';
import { LinesService } from '../../services/lines.service';
import { TimelineDataService } from '../../services/timeline-data.service';
import { ThemeService } from '../../services/theme.service';
import { NavigationService } from '../../services/navigation.service';
import { ProposalsService } from '../../services/proposals.service';
import { READ_GEOMETRY, ReadingLayoutService } from '../../services/reading-layout.service';
import { themed } from '../../utils/color.util';
import { lazyImages } from '../../utils/lazy-images.util';
import { LINE_PART, inside, withPart } from '../../utils/place.util';
import { WordMarks } from '../../utils/word-marks.util';
import { Rect } from '../../engine/geometry';

const box = (r: Rect) => ({ left: `${r.x}px`, top: `${r.y}px`, width: `${r.w}px`, height: `${r.h}px` });

/**
 * The page of an event (default template, A62). Its states follow the zoom (the stage drives
 * --txt and --dt): the image with year and title; then categories and summary (the "header
 * view"); and, on wide screens, the "detail view": the image goes to the background, the title
 * moves up to one line, the summary spans the page and the full text fills it in columns.
 *
 * In edit mode the event the visitor is in is changed right here: its texts are written on the
 * card, and its date, categories and picture open a small window beside them (EditWindowComponent).
 */
@Component({
  selector: 'tl-cover',
  standalone: true,
  imports: [NgTemplateOutlet, EditTextDirective, IconComponent, SealComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let it = item();
    @let L = layout();
    @let on = editable() && !portrait();
    @let t = i18n.ui();
    <div class="cover" [class.no-image]="!it.image" [class.is-portrait]="portrait()" [style.--c]="color()" [style.--x.px]="L.text.x">
      @if (it.mark; as m) { <div class="ud-marco cv-marco" [class]="'ud-marco cv-marco ' + m.change"></div> }
      <div class="cv-main">
        @if (it.image) {
          <div class="cv-image" [class.chg]="changed('image')" [style]="boxOf(L.image)">
            <img [src]="it.image" [alt]="title()" loading="lazy" decoding="async" draggable="false" (error)="onImgError($event)" />
            @if (it.imageCredit) { <small class="cv-credito rv">{{ it.imageCredit }}</small> }
          </div>
        } @else {
          <div class="cv-watermark" aria-hidden="true">{{ yearNum() }}</div>
        }
        <div class="cv-text" [style]="boxOf(L.text)">
          <div class="cv-year"><span #y1 [class.chg]="changed('year')" [class.ed]="on" [attr.role]="on ? 'button' : null" [attr.tabindex]="on ? 0 : null"
               (click)="change($event, 'year', y1)" (keydown.enter)="change($event, 'year', y1)">{{ year() }}</span></div>
          <h2 class="cv-title" [style.font-size.px]="titleSize()" tlEdit="title" [tlEditItem]="it.id" [tlEditOn]="on" [textContent]="title()"></h2>
          <div class="cv-tags rv"><span #g1 class="cv-taglist" [class.chg]="changed('tags')" [class.ed]="on" [attr.role]="on ? 'button' : null" [attr.tabindex]="on ? 0 : null"
               (click)="change($event, 'tags', g1)" (keydown.enter)="change($event, 'tags', g1)">
            @for (t of tags(); track t.id) {
              <span class="cv-tag"><i [style.background]="t.color"></i>{{ t.label }}</span>
            } @empty { @if (on) { <span class="cv-tag">{{ t.addTags }}</span> } }
          </span></div>
          <p class="cv-desc rv" tlEdit="shortDesc" [tlEditItem]="it.id" [tlEditOn]="on" [textContent]="shortDesc()"></p>
          @if (node().glimpse) {
            <div class="cv-pie rv" data-nopan>
              <button type="button" (click)="leave($event)"><tl-icon name="out" /><span>{{ t.openMain }}</span></button>
              @if (here() && canTakeOut()) { <ng-container [ngTemplateOutlet]="takeOut" /> }
            </div>
          } @else {
            @if (links().length) {
              <div class="cv-lineas rv" data-nopan>
                @if (!it.main) { <span>{{ t.alsoIn }}</span> }
                @for (l of links(); track l.line.id) {
                  <button type="button" (click)="toLine($event, l.line)"><tl-icon name="lines" />@if (it.main) { {{ t.changesIn }} }<b>{{ lineName(l.line) }}</b>
                    @if (l.mark; as m) { <tl-seal [mark]="m" [small]="true" /> }
                  </button>
                }
              </div>
            }
            @if (editable()) { <div class="cv-pie rv" data-nopan><ng-container [ngTemplateOutlet]="actions" /></div> }
          }
        </div>
      </div>
      @if (!portrait() && !node().glimpse) {
        <div class="cv-detail" [style.--fs.px]="fit().font" [style.--cols]="fit().cols">
          @if (it.image) { <div class="cd-bg" [style.background-image]="'url(' + it.image + ')'"></div> }
          <div class="cd-head">
            <span #y2 class="cd-year" [class.chg]="changed('year')" [class.ed]="on" [attr.role]="on ? 'button' : null" [attr.tabindex]="on ? 0 : null"
                  (click)="change($event, 'year', y2)" (keydown.enter)="change($event, 'year', y2)">{{ year() }}</span>
            <h2 class="cd-title" tlEdit="title" [tlEditItem]="it.id" [tlEditOn]="on" [textContent]="title()"></h2>
            <span #g2 class="cd-tags" [class.chg]="changed('tags')" [class.ed]="on" [attr.role]="on ? 'button' : null" [attr.tabindex]="on ? 0 : null"
                  (click)="change($event, 'tags', g2)" (keydown.enter)="change($event, 'tags', g2)">
              @for (t of tags(); track t.id) { <i [style.background]="t.color" [title]="t.label"></i> }
              @if (on) { <tl-icon name="pencil" /> }
            </span>
            @if (editable()) { <div class="cv-pie corto" data-nopan><ng-container [ngTemplateOutlet]="actions" /></div> }
          </div>
          <p class="cd-sub" tlEdit="shortDesc" [tlEditItem]="it.id" [tlEditOn]="on" [textContent]="shortDesc()"></p>
          <div class="cd-body read-body" [style.height.px]="fit().h ?? null" [style.width.px]="fit().w ?? null">
            <div class="cd-text" tlEdit="fullDesc" [tlEditItem]="it.id" [tlEditOn]="on" [innerHTML]="html()"></div>
            @if (L.figure && fit().cols > 1) { <div class="cd-spacer" [style.height.px]="L.figure.h + 34"></div> }
          </div>
        </div>
      }
      @if (it.mark; as m) {
        <tl-seal class="cv-sello" [mark]="m" [of]="it.id" />
      } @else if (nav.reviewMode() && reviewNote()) {
        <div class="review-badge">{{ reviewNote() }}</div>
      }
    </div>
    <ng-template #actions>
      @if (portrait()) {
        <button type="button" (click)="write($event)"><tl-icon name="pencil" /><span>{{ t.fixHere }}</span></button>
      } @else {
        <button type="button" class="leer" (click)="read($event)"><tl-icon name="pencil" /><span>{{ t.fFull }}</span></button>
        <button #im type="button" (click)="change($event, 'image', im)" [title]="it.image ? t.fImage : t.addImage"><tl-icon name="image" /><span>{{ it.image ? t.fImage : t.addImage }}</span></button>
      }
      @if (it.main) {
        <button type="button" (click)="addInside($event)" [title]="t.addInside"><tl-icon name="plus" /><span>{{ t.addInside }}</span></button>
      } @else if (canTakeOut()) {
        <ng-container [ngTemplateOutlet]="takeOut" />
      }
      @if (proposals.canSetMain(it)) {
        <button type="button" class="solo" [disabled]="alone().length > 0" (click)="setMain($event)" [title]="mainText()" [attr.aria-label]="mainText()"><tl-icon [name]="it.main ? 'lines' : 'out'" /></button>
      }
      @if (proposals.hasDraft(it.id)) {
        <button type="button" class="solo" (click)="undo($event)" [title]="t.undoChanges" [attr.aria-label]="t.undoChanges"><tl-icon name="undo" /></button>
      }
      @if (proposals.reviewer()) {
        @if (canApprove()) {
          <button type="button" class="solo" (click)="approve($event)" [title]="t.approveTexts" [attr.aria-label]="t.approveTexts"><tl-icon name="check" /></button>
        }
        <button type="button" class="solo peligro" (click)="remove($event)" [title]="t.deleteEvent" [attr.aria-label]="t.deleteEvent"><tl-icon name="trash" /></button>
      }
    </ng-template>
    <ng-template #takeOut>
      <button type="button" class="solo" (click)="leaveLine($event)" [title]="t.takeOutLine" [attr.aria-label]="t.takeOutLine"><tl-icon name="unlink" /></button>
    </ng-template>
  `,
})
export class CoverComponent implements OnDestroy {
  readonly node = input.required<SceneNode>();
  readonly i18n = inject(I18nService);
  readonly nav = inject(NavigationService);
  readonly proposals = inject(ProposalsService);
  private editing = inject(EditingService);
  private data = inject(TimelineDataService);
  private lines = inject(LinesService);
  private theme = inject(ThemeService);
  private sanitizer = inject(DomSanitizer);
  private reading = inject(ReadingLayoutService);
  private host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private marks = new WordMarks();

  readonly item = computed(() => this.node().item!);
  readonly layout = computed(() => this.node().cover!);
  readonly portrait = computed(() => this.layout().w === 1000);
  readonly orient = computed(() => (this.portrait() ? 'v' : 'h'));
  readonly color = computed(() => themed(this.item().color, this.theme.dark()));
  readonly title = computed(() => this.i18n.text(`${this.item().id}.title`, this.item().title));
  readonly shortDesc = computed(() => this.i18n.text(`${this.item().id}.shortDesc`, this.item().shortDesc));
  readonly year = computed(() => this.i18n.year(this.item().yearLabel));
  readonly yearNum = computed(() => {
    const y = this.item().start;
    return y < 0 ? `${-y}` : `${y}`;
  });
  readonly tags = computed(() =>
    this.item().tags.map((id) => {
      const t = this.data.tag(id)!;
      return { id, color: themed(t.color, this.theme.dark()), label: this.i18n.text(`tag.${id}.label`, t.label) };
    }),
  );
  readonly titleSize = computed(() => coverTitleSize(this.title(), !!this.item().image, this.orient()));
  /** Type size and columns that make the full text fit the detail view. */
  readonly fit = computed(() => this.reading.detail().get(this.item().id) ?? { font: 20, cols: 3 });
  private readonly text = computed(() => this.i18n.text(`${this.item().id}.fullDesc`, this.item().fullDesc));
  readonly html = computed<SafeHtml>(() => this.sanitizer.bypassSecurityTrustHtml(lazyImages(this.text())));
  readonly reviewNote = computed(() => {
    const it = this.item();
    if (this.i18n.lang() === 'es') return it.pendingReview ? this.i18n.t('pending') : '';
    const s = this.i18n.status(`${it.id}.title`, it.title);
    const d = this.i18n.status(`${it.id}.fullDesc`, it.fullDesc);
    if (s === 'missing' || d === 'missing') return this.i18n.t('missing');
    if (s === 'stale' || d === 'stale') return this.i18n.t('stale');
    if (s === 'pending' || d === 'pending' || it.pendingReview) return this.i18n.t('pending');
    return '';
  });
  /** The visitor is in this card, in edit mode; and it can be changed there. */
  readonly here = computed(() => this.editing.isIn(this.node()));
  readonly editable = computed(() => this.editing.isOpen(this.node()));
  /**
   * Names of inner timelines, to go to them: of an inner event, the others it is in; of a main
   * one, those with something that changes inside.
   */
  readonly links = computed(() => {
    const it = this.item();
    return it.lines.map((line) => ({ line, mark: this.lines.changeIn(line) })).filter((l) => (it.main ? l.mark : l.line !== this.node().line));
  });
  readonly canTakeOut = computed(() => !!this.node().line && this.proposals.canTakeOut(this.item().id, this.node().line!));
  /** Inner timelines that could not be opened if it were not in the main one. */
  readonly alone = computed(() => this.proposals.aloneWithout(this.item()));
  readonly mainText = computed(() => {
    const t = this.i18n.ui();
    const alone = this.alone();
    return alone.length ? `${t.needsHost} «${this.lineName(alone[0])}». ${t.needsHostDo}` : this.item().main ? t.toInner : t.toMain;
  });
  readonly canApprove = computed(() => this.proposals.notesOf(this.item()).some((n) => n === 'pending' || n === 'stale' || n === 'unreviewed'));

  boxOf = box;

  constructor() {
    // which words are different, underlined on the card
    effect(() => {
      const it = this.item();
      this.title();
      this.shortDesc();
      this.text();
      untracked(() => {
        this.marks.clear();
        if (it.mark?.change === 'cambiado') setTimeout(() => this.markWords());
      });
    });
  }

  ngOnDestroy(): void {
    this.marks.clear();
  }

  private markWords(): void {
    const it = this.item();
    const tone = it.mark?.today ? 'ud-quitado' : 'ud-cambio';
    this.marks.clear();
    const places = { title: '.cv-title, .cd-title', shortDesc: '.cv-desc, .cd-sub', fullDesc: '.cd-text' } as const;
    for (const field of ['title', 'shortDesc', 'fullDesc'] as const) {
      const other = this.proposals.versus(it, field);
      if (other === null) continue;
      this.host.querySelectorAll<HTMLElement>(places[field]).forEach((el) => this.marks.add(el, other, tone));
    }
  }

  /** The field is one of those that change. */
  changed(field: string): boolean {
    const m = this.item().mark;
    const also = field === 'year' ? 'yearText' : field === 'image' ? 'imageCredit' : field;
    return m?.change === 'cambiado' && (m.fields.includes(field) || m.fields.includes(also));
  }

  // ── edit mode ─────────────────────────────────────────────

  /** Opens the window of a fact, beside it. */
  change(ev: Event, field: FactWindow['field'], by: HTMLElement): void {
    if (!this.editable() || this.portrait()) return;
    ev.stopPropagation();
    ev.preventDefault();
    if (!this.editing.justClosed) this.editing.window.set({ id: this.item().id, field, by });
  }

  write(ev: Event): void {
    ev.stopPropagation();
    this.proposals.form.set({ id: this.item().id });
  }

  /** Goes to where the full text is, to write on it. */
  read(ev: Event): void {
    ev.stopPropagation();
    this.nav.goTo(withPart(this.node().id, 'leer'));
  }

  /** In the inner timeline open in it, or in a new one. */
  addInside(ev: Event): void {
    ev.stopPropagation();
    const host = this.item().id;
    this.proposals.form.set({ id: null, host, line: this.lines.openIn(host)?.id });
  }

  lineName(l: InnerLine): string {
    return this.i18n.text(`${l.key}.title`, l.title);
  }

  toLine(ev: Event, l: InnerLine): void {
    ev.stopPropagation();
    if (this.item().main) this.nav.openLine(this.item().id, l.id);
    else this.nav.goTo(inside(this.lines.hostOf(l).id, this.item().id), { line: l.id });
  }

  /** From an inner timeline to the event in the main one. */
  leave(ev: Event): void {
    ev.stopPropagation();
    this.nav.leaveLine(this.node().host!.id, this.item().id);
  }

  leaveLine(ev: Event): void {
    ev.stopPropagation();
    const { host, line } = this.node();
    this.proposals.takeOut(this.item().id, line!);
    this.nav.goTo(withPart(host!.id, LINE_PART));
  }

  setMain(ev: Event): void {
    ev.stopPropagation();
    const { id, main } = this.item();
    this.proposals.setMain(id, !main);
    setTimeout(() => this.nav.goTo(id));
  }

  undo(ev: Event): void {
    ev.stopPropagation();
    this.proposals.undo(this.item().id);
  }

  approve(ev: Event): void {
    ev.stopPropagation();
    this.proposals.approve(this.item());
  }

  remove(ev: Event): void {
    ev.stopPropagation();
    this.proposals.deleting.set(this.item().id);
  }

  onImgError(ev: Event): void {
    const img = ev.target as HTMLImageElement;
    img.closest('.cv-image')?.classList.add('is-broken');
  }
}

/**
 * Phones: the full text of an event, a sheet laid over its card that turns on as the visitor
 * zooms past the card (A67: no scroll boxes). It repeats the year and title, as the card is under it.
 */
@Component({
  selector: 'tl-read-panel',
  standalone: true,
  imports: [IconComponent, SealComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let m = node().item!.mark;
    <article class="read" [class.is-portrait]="orient() === 'v'" [style.--c]="color()"
             [style.padding]="geo().padY + 'px ' + geo().padX + 'px'">
      @if (m) { <div class="ud-marco read-marco" [class]="'ud-marco read-marco ' + m.change"></div> }
      @if (orient() === 'v') {
        <header class="read-head"><span class="read-year">{{ year() }}</span><h3 class="read-title">{{ title() }}</h3></header>
      }
      <div class="read-body" [style.column-count]="cols()" [style.column-gap.px]="geo().gap" [innerHTML]="html()"></div>
      @if (editing.isOpen(node())) {
        <button type="button" class="read-editar" data-nopan (click)="write($event)"><tl-icon name="pencil" />{{ i18n.t('fixHere') }}</button>
      }
      @if (m) {
        <tl-seal class="cv-sello" [mark]="m" [of]="node().item!.id" />
      } @else if (nav.reviewMode() && note()) {
        <div class="review-badge">{{ note() }}</div>
      }
    </article>
  `,
})
export class ReadPanelComponent implements OnDestroy {
  readonly node = input.required<SceneNode>();
  readonly orient = input.required<'h' | 'v'>();
  readonly nav = inject(NavigationService);
  readonly editing = inject(EditingService);
  readonly i18n = inject(I18nService);
  private proposals = inject(ProposalsService);
  private theme = inject(ThemeService);
  private sanitizer = inject(DomSanitizer);
  private reading = inject(ReadingLayoutService);
  private host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private marks = new WordMarks();

  readonly geo = computed(() => READ_GEOMETRY[this.orient()]);
  readonly color = computed(() => themed(this.node().item!.color, this.theme.dark()));
  readonly cols = computed(() => this.reading.sizes().get(this.node().item!.id)?.cols ?? 1);
  readonly year = computed(() => this.i18n.year(this.node().item!.yearLabel));
  readonly title = computed(() => this.i18n.text(`${this.node().item!.id}.title`, this.node().item!.title));
  private readonly text = computed(() => this.i18n.text(`${this.node().item!.id}.fullDesc`, this.node().item!.fullDesc));
  readonly html = computed<SafeHtml>(() => this.sanitizer.bypassSecurityTrustHtml(lazyImages(this.text())));
  readonly note = computed(() => {
    const it = this.node().item!;
    if (this.i18n.lang() === 'es') return it.pendingReview ? this.i18n.t('pending') : '';
    const s = this.i18n.status(`${it.id}.fullDesc`, it.fullDesc);
    return s === 'missing' ? this.i18n.t('missing') : s === 'stale' ? this.i18n.t('stale') : s === 'pending' ? this.i18n.t('pending') : '';
  });

  constructor() {
    effect(() => {
      const it = this.node().item!;
      this.text();
      untracked(() => {
        this.marks.clear();
        const other = this.proposals.versus(it, 'fullDesc');
        if (other === null) return;
        setTimeout(() => {
          this.marks.clear();
          this.marks.add(this.host.querySelector('.read-body'), other, it.mark?.today ? 'ud-quitado' : 'ud-cambio');
        });
      });
    });
  }

  ngOnDestroy(): void {
    this.marks.clear();
  }

  write(ev: Event): void {
    ev.stopPropagation();
    this.proposals.form.set({ id: this.node().item!.id });
  }
}
