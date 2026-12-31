import { ChangeDetectionStrategy, Component, ElementRef, OnDestroy, computed, effect, inject, input, untracked } from '@angular/core';
import { Orientation, SceneNode } from '../../engine/scene';
import { InnerLine, TimelineItem } from '../../models/timeline.models';
import { EditingService } from '../../services/editing.service';
import { I18nService } from '../../services/i18n.service';
import { LinesService } from '../../services/lines.service';
import { NavigationService } from '../../services/navigation.service';
import { ProposalsService } from '../../services/proposals.service';
import { ThemeService } from '../../services/theme.service';
import { themed } from '../../utils/color.util';
import { WordMarks } from '../../utils/word-marks.util';
import { IconComponent } from '../chrome/icon.component';
import { EditTextDirective } from './edit-text.directive';
import { SealComponent } from './seal.component';

/**
 * The inner timeline open in an event: its name and, when the event has more, the list of the
 * others, to change to one of them in the same place. Its axis and its events are painted like the
 * ones of the main timeline.
 *
 * In edit mode its name is written right here, and from here an event is added to it, where it
 * appears is chosen and, for whoever reviews, it is deleted or made the one that opens first.
 */
@Component({
  selector: 'tl-line',
  standalone: true,
  imports: [EditTextDirective, IconComponent, SealComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let l = line();
    @let t = i18n.ui();
    @let on = open();
    <section class="linea" [class.is-portrait]="orient() === 'v'" [style.--c]="color()">
      @if (l.mark; as m) { <div [class]="'ud-marco cv-marco ' + m.change"></div> }
      <header class="ln-cabeza">
        <h3 class="ln-titulo" tlEdit="title" [tlEditItem]="l.key" [tlEditOn]="on" [textContent]="name(l)"></h3>
        @if (also(); as names) { <p class="ln-tambien">{{ t.alsoIn }} {{ names }}</p> }
        @if (on) {
          <div class="cv-pie corto" data-nopan>
            <button type="button" (click)="add($event)" [title]="t.addEvent" [attr.aria-label]="t.addEvent"><tl-icon name="plus" /></button>
            <button #by type="button" (click)="hosts($event, by)" [title]="t.appearsIn" [attr.aria-label]="t.appearsIn"><tl-icon name="target" /></button>
            <button type="button" (click)="addLine($event)" [title]="t.newLine" [attr.aria-label]="t.newLine"><tl-icon name="lines" /></button>
            @if (proposals.reviewer()) {
              @if (host().lines[0] !== l) {
                <button type="button" (click)="first($event)" [title]="t.openFirst" [attr.aria-label]="t.openFirst"><tl-icon name="arrowUp" /></button>
              }
              @if (proposals.lineNotes(l).length && !missing()) {
                <button type="button" (click)="approve($event)" [title]="t.approveTexts" [attr.aria-label]="t.approveTexts"><tl-icon name="check" /></button>
              }
            }
            @if (proposals.hasDraft(l.key)) {
              <button type="button" (click)="undo($event)" [title]="t.undoChanges" [attr.aria-label]="t.undoChanges"><tl-icon name="undo" /></button>
            }
            @if (proposals.reviewer()) {
              <button type="button" class="peligro" (click)="remove($event)" [title]="t.dLineYes" [attr.aria-label]="t.dLineYes"><tl-icon name="trash" /></button>
            }
          </div>
        }
      </header>
      @if (others().length) {
        <nav class="ln-lista" [attr.aria-label]="t.otherLines" data-nopan>
          @if (orient() === 'h') { <span>{{ t.otherLines }}</span> }
          @for (o of others(); track o.id) {
            <button type="button" (click)="change($event, o)"><tl-icon name="lines" /><b>{{ name(o) }}</b>
              @if (lines.changeIn(o); as m) { <tl-seal [mark]="m" [small]="true" /> }
            </button>
          }
        </nav>
      }
      @if (l.mark; as m) {
        <tl-seal class="cv-sello" [mark]="m" [of]="l.key" />
      } @else if (nav.reviewMode() && note()) {
        <div class="review-badge">{{ note() }}</div>
      }
    </section>
  `,
})
export class LineComponent implements OnDestroy {
  readonly node = input.required<SceneNode>();
  readonly orient = input.required<Orientation>();
  readonly i18n = inject(I18nService);
  readonly nav = inject(NavigationService);
  readonly lines = inject(LinesService);
  readonly proposals = inject(ProposalsService);
  private editing = inject(EditingService);
  private theme = inject(ThemeService);
  private el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private marks = new WordMarks();

  readonly line = computed(() => this.node().line!);
  readonly host = computed<TimelineItem>(() => this.node().host!);
  readonly others = computed(() => this.host().lines.filter((l) => l !== this.line()));
  readonly color = computed(() => themed(this.host().color, this.theme.dark()));
  /** The visitor is in it, in edit mode, and it can be changed. */
  readonly open = computed(() => this.editing.isIn(this.node()) && this.proposals.canChange(this.line().key));
  /** While something of it changes, the other events that show it. */
  readonly also = computed(() => {
    if (!this.lines.changeIn(this.line()) && !this.open()) return '';
    return this.line().hosts.filter((h) => h !== this.host()).map((h) => this.i18n.text(`${h.id}.title`, h.title)).join(', ');
  });
  readonly missing = computed(() => this.i18n.englishStatus(`${this.line().key}.title`, this.line().title) === 'missing');
  readonly note = computed(() => {
    if (this.i18n.lang() === 'es') return '';
    const [state] = this.proposals.lineNotes(this.line());
    return state ? this.i18n.t(state) : '';
  });

  constructor() {
    // which words of its name are different
    effect(() => {
      const l = this.line();
      this.name(l);
      untracked(() => {
        this.marks.clear();
        const other = this.proposals.versus({ id: l.key, mark: l.mark }, 'title');
        if (other === null) return;
        setTimeout(() => this.marks.add(this.el.querySelector('.ln-titulo'), other, l.mark?.today ? 'ud-quitado' : 'ud-cambio'));
      });
    });
  }

  ngOnDestroy(): void {
    this.marks.clear();
  }

  name(l: InnerLine): string {
    return this.i18n.text(`${l.key}.title`, l.title);
  }

  change(ev: Event, l: InnerLine): void {
    ev.stopPropagation();
    this.nav.openLine(this.host().id, l.id);
  }

  // ── edit mode ─────────────────────────────────────────────

  add(ev: Event): void {
    ev.stopPropagation();
    this.proposals.form.set({ id: null, host: this.host().id, line: this.line().id });
  }

  addLine(ev: Event): void {
    ev.stopPropagation();
    this.proposals.form.set({ id: null, host: this.host().id });
  }

  hosts(ev: Event, by: HTMLElement): void {
    ev.stopPropagation();
    if (!this.editing.justClosed) this.editing.window.set({ id: this.line().key, field: 'hosts', by });
  }

  first(ev: Event): void {
    ev.stopPropagation();
    this.proposals.openFirst(this.host(), this.line());
  }

  approve(ev: Event): void {
    ev.stopPropagation();
    this.proposals.approveTexts(this.line().key, { title: this.line().title });
  }

  undo(ev: Event): void {
    ev.stopPropagation();
    this.proposals.undo(this.line().key);
  }

  remove(ev: Event): void {
    ev.stopPropagation();
    this.proposals.deleting.set(this.line().key);
  }
}
