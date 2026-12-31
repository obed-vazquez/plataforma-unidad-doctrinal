import { ChangeDetectionStrategy, Component, ElementRef, inject, input, output, signal, viewChild } from '@angular/core';
import { IconComponent } from './icon.component';
import { I18nService } from '../../services/i18n.service';
import { ProposalsService } from '../../services/proposals.service';
import { ThemeService } from '../../services/theme.service';
import { TimelineDataService } from '../../services/timeline-data.service';
import { themed } from '../../utils/color.util';

/** Colours offered for a category, an era or a guide: as strong as the ones in use, and apart from each other. */
export const SWATCHES = ['#c9963a', '#d9793f', '#d65d72', '#c66bb0', '#9b7fe0', '#4f86c6', '#3fa3b5', '#3fa58f', '#7ba84a', '#a88b67'];

/** Row of colours to choose from. */
@Component({
  selector: 'tl-swatches',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="udf-colores" role="group" [attr.aria-label]="i18n.t('fColor')">
      @for (c of list(); track c) {
        <button type="button" [style.--c]="shown(c)" [attr.aria-pressed]="value().toLowerCase() === c" [attr.aria-label]="i18n.t('fColor') + ' ' + ($index + 1)"
                (click)="picked.emit(c)"></button>
      }
    </div>
  `,
})
export class SwatchesComponent {
  readonly value = input('');
  readonly picked = output<string>();
  readonly i18n = inject(I18nService);
  private theme = inject(ThemeService);

  /** The offered colours and, if it is another one, the colour in use. */
  list(): string[] {
    const now = this.value().toLowerCase();
    return now && !SWATCHES.includes(now) ? [now, ...SWATCHES] : SWATCHES;
  }

  shown(c: string): string {
    return themed(c, this.theme.dark());
  }
}

/** The categories of an event, with room to propose one that does not exist yet. */
@Component({
  selector: 'tl-tag-picker',
  standalone: true,
  imports: [IconComponent, SwatchesComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let t = i18n.ui();
    <div class="udf-fichas">
      @for (g of data.tags; track g.id) {
        <button type="button" [style.--c]="color(g.color)" [attr.aria-pressed]="value().includes(g.id)" (click)="toggle(g.id)">
          <i></i>{{ i18n.text('tag.' + g.id + '.label', g.label) }}
        </button>
      }
      @if (!writing()) {
        <button type="button" class="nueva" (click)="start()"><tl-icon name="plus" />{{ t.newTag }}</button>
      }
    </div>
    @if (writing()) {
      <div class="udf-nueva" (keydown)="onKey($event)">
        <input #name type="text" maxlength="40" [placeholder]="t.newTagHint" [attr.aria-label]="t.newTag" (input)="label.set(name.value)">
        <tl-swatches [value]="hue()" (picked)="hue.set($event)" />
        <div class="udf-nueva-pie">
          <button type="button" class="ud-boton" (click)="writing.set(false)">{{ t.fCancel }}</button>
          <button type="button" class="udp-borde" [disabled]="!label().trim()" (click)="add()">{{ t.newTagAdd }}</button>
        </div>
      </div>
    }
  `,
})
export class TagPickerComponent {
  readonly value = input<string[]>([]);
  readonly changed = output<string[]>();
  readonly i18n = inject(I18nService);
  readonly data = inject(TimelineDataService);
  private proposals = inject(ProposalsService);
  private theme = inject(ThemeService);
  private name = viewChild<ElementRef<HTMLInputElement>>('name');

  readonly writing = signal(false);
  readonly label = signal('');
  readonly hue = signal(SWATCHES[0]);

  color(c: string): string {
    return themed(c, this.theme.dark());
  }

  toggle(id: string): void {
    const v = this.value();
    this.changed.emit(v.includes(id) ? v.filter((t) => t !== id) : [...v, id]);
  }

  start(): void {
    // the first colour that no category uses
    const used = this.data.tags.map((t) => t.color.toLowerCase());
    this.hue.set(SWATCHES.find((c) => !used.includes(c)) ?? SWATCHES[0]);
    this.label.set('');
    this.writing.set(true);
    setTimeout(() => this.name()?.nativeElement.focus());
  }

  add(): void {
    if (!this.label().trim()) return;
    const id = this.proposals.addTag(this.label(), this.hue());
    this.writing.set(false);
    if (!this.value().includes(id)) this.changed.emit([...this.value(), id]);
  }

  onKey(ev: KeyboardEvent): void {
    if (ev.key === 'Enter' && (ev.target as HTMLElement).tagName === 'INPUT') {
      ev.preventDefault();
      this.add();
    }
    if (ev.key === 'Escape') {
      ev.stopPropagation();
      this.writing.set(false);
    }
  }
}
