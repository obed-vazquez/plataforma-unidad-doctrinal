import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

const PATHS: Record<string, string> = {
  home: 'M3 7V3h4 M21 7V3h-4 M3 17v4h4 M21 17v4h-4 M8 12h8 M12 8v8',
  up: 'M9 14 4 9l5-5 M4 9h10.5a5.5 5.5 0 0 1 0 11H11',
  plus: 'M12 5v14 M5 12h14',
  minus: 'M5 12h14',
  prev: 'M15 18l-6-6 6-6',
  next: 'M9 18l6-6-6-6',
  filter: 'M4 6h16 M7 12h10 M10 18h4',
  print: 'M6 9V2h12v7 M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2 M6 14h12v8H6z',
  link: 'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71 M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71',
  expand: 'M15 3h6v6 M9 21H3v-6 M21 3l-7 7 M3 21l7-7',
  shrink: 'M4 14h6v6 M20 10h-6V4 M14 10l7-7 M3 21l7-7',
  close: 'M18 6 6 18 M6 6l12 12',
  back: 'M19 12H5 M12 19l-7-7 7-7',
  list: 'M8 6h13 M8 12h13 M8 18h13 M3 6h.01 M3 12h.01 M3 18h.01',
  check: 'M20 6 9 17l-5-5',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z M20.5 20.5 16 16',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 16.5v-5 M12 7.6v.01',
  music: 'M9 18.5V5.8l11-2.3v12.2 M9 18.5a2.6 2.6 0 1 1-5.2 0 2.6 2.6 0 0 1 5.2 0z M20 15.7a2.6 2.6 0 1 1-5.2 0 2.6 2.6 0 0 1 5.2 0z',
  play: 'M7 4.5v15l12.5-7.5z',
  target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M12 12h.01',
  more: 'M5 12h.01 M12 12h.01 M19 12h.01',
  pencil: 'M4 20h4L19.5 8.5a2.8 2.8 0 0 0-4-4L4 16v4z M13.5 6.5l4 4',
  trash: 'M4 7h16 M9.5 7V4.5h5V7 M6 7l1 13h10l1-13 M10 11v5.5 M14 11v5.5',
  chevronDown: 'M6 9l6 6 6-6',
  undo: 'M9 5L4.5 9.5 9 14 M5 9.5h9a5 5 0 0 1 0 10h-3',
  doubt: 'M8.2 8.6a3.9 3.9 0 1 1 5.6 3.5c-1.2.6-1.8 1.3-1.8 2.6v.5 M12 19.4v.01',
  arrowUp: 'M12 19V5 M6 11l6-6 6 6',
  arrowDown: 'M12 5v14 M6 13l6 6 6-6',
  /** To the main timeline, away from the inner one. */
  out: 'M7 17 17 7 M9 7h8v8',
  /** Past the inner timeline. */
  skip: 'M5 6l6 6-6 6 M12 6l6 6-6 6 M20.5 6v12',
  /** An inner timeline: one that branches off another. */
  lines: 'M3 7h18 M8 7v5a4 4 0 0 0 4 4h9 M8 7h.01 M15.5 16h.01',
  unlink: 'M4 7h9 M4 12h7 M4 17h9 M15.5 9.5l5 5 M20.5 9.5l-5 5',
  image: 'M5 4.5h14a1.5 1.5 0 0 1 1.5 1.5v12a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18V6A1.5 1.5 0 0 1 5 4.5z M4 16.5l4.5-4.5 4 4 2.5-2.5 5 5 M15.5 9.5h.01',
};

@Component({
  selector: 'tl-icon',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7"
                  stroke-linecap="round" stroke-linejoin="round"><path [attr.d]="d()" /></svg>`,
  host: { class: 'icon' },
})
export class IconComponent {
  readonly name = input.required<string>();
  readonly d = computed(() => PATHS[this.name()] ?? '');
}
