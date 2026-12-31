import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, input, output, viewChild } from '@angular/core';
import { IconComponent } from './icon.component';
import { TimelineItem } from '../../models/timeline.models';
import { I18nService } from '../../services/i18n.service';

let lists = 0;

/** A list of events that are taken out one by one, sorted if their order matters, and added by their name. */
@Component({
  selector: 'tl-event-list',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let t = i18n.ui();
    @if (events().length) {
      <ol class="adm-eventos">
        @for (e of events(); track e.id; let i = $index; let last = $last) {
          <li><span>{{ i18n.year(e.yearLabel) }}</span><b>{{ name(e) }}</b>
            @if (sortable()) {
              <button type="button" [disabled]="i === 0" (click)="moved.emit([i, -1])" [title]="t.moveUp" [attr.aria-label]="t.moveUp + ': ' + name(e)"><tl-icon name="arrowUp" /></button>
              <button type="button" [disabled]="last" (click)="moved.emit([i, 1])" [title]="t.moveDown" [attr.aria-label]="t.moveDown + ': ' + name(e)"><tl-icon name="arrowDown" /></button>
            }
            @if (fixed()[e.id]; as why) { <small>{{ why }}</small> } @else {
              <button type="button" (click)="taken.emit(e.id)" [title]="t.takeOut" [attr.aria-label]="t.takeOut + ': ' + name(e)"><tl-icon name="close" /></button>
            }
          </li>
        }
      </ol>
    }
    <input #search type="text" [attr.list]="list" [placeholder]="t.gAdd" [attr.aria-label]="t.gAdd" (input)="add()" (keydown.enter)="add()">
    <datalist [id]="list">@for (e of rest(); track e.id) { <option [value]="name(e)"></option> }</datalist>
  `,
})
export class EventListComponent {
  readonly events = input.required<TimelineItem[]>();
  /** The ones it can offer; those already in the list are left out. */
  readonly free = input.required<TimelineItem[]>();
  /** The ones that cannot be taken out from here, with why. */
  readonly fixed = input<Record<string, string>>({});
  readonly sortable = input(false);
  readonly added = output<string>();
  readonly taken = output<string>();
  readonly moved = output<[index: number, by: number]>();
  readonly i18n = inject(I18nService);
  private search = viewChild.required<ElementRef<HTMLInputElement>>('search');

  readonly list = `lista-eventos-${++lists}`;
  readonly rest = computed(() => this.free().filter((e) => !this.events().includes(e)));

  name(e: TimelineItem): string {
    return this.i18n.text(`${e.id}.title`, e.title);
  }

  add(): void {
    const box = this.search().nativeElement;
    const event = this.rest().find((e) => this.name(e) === box.value);
    if (!event) return;
    box.value = '';
    this.added.emit(event.id);
  }
}
