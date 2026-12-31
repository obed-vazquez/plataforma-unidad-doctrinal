import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, input, output, signal, viewChild } from '@angular/core';
import { IconComponent } from './icon.component';
import { I18nService } from '../../services/i18n.service';
import { TimelineDataService } from '../../services/timeline-data.service';
import { TimelineItem } from '../../models/timeline.models';
import { webAddress } from '../../utils/rich-text.util';

/**
 * The format the full text of an event can have, in the panel and on its card: bold, italics,
 * lists, links, facts to be confirmed and pictures.
 */
@Component({
  selector: 'tl-text-tools',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let t = i18n.ui();
    <div class="udf-formato" role="toolbar" (mousedown)="$event.preventDefault()">
      <button type="button" class="ud-boton" (click)="format('bold')" [title]="t.fBold" [attr.aria-label]="t.fBold"><b>B</b></button>
      <button type="button" class="ud-boton" (click)="format('italic')" [title]="t.fItalic" [attr.aria-label]="t.fItalic"><i>I</i></button>
      <button type="button" class="ud-boton" (click)="format('insertUnorderedList')" [title]="t.fList" [attr.aria-label]="t.fList"><tl-icon name="list" /></button>
      <button type="button" class="ud-boton" [class.activo]="row()?.kind === 'link'" (click)="ask('link')" [title]="t.fLink" [attr.aria-label]="t.fLink"><tl-icon name="link" /></button>
      <button type="button" class="ud-boton" [class.activo]="row()?.kind === 'image'" (click)="ask('image')" [title]="t.fPicture" [attr.aria-label]="t.fPicture"><tl-icon name="image" /></button>
      <button type="button" class="ud-boton" [class.activo]="row()?.kind === 'doubt'" (click)="doubt()" [title]="t.fDoubt" [attr.aria-label]="t.fDoubt"><tl-icon name="doubt" /></button>
    </div>
    @if (row(); as r) {
      <div class="udf-enlace">
        @if (r.kind === 'link') {
          <input #address type="text" [attr.list]="listId" [placeholder]="t.fLinkHint" [attr.aria-label]="t.fLinkHint" (keydown.enter)="setLink(address.value)">
          <datalist [id]="listId">@for (e of events(); track e.id) { <option [value]="name(e)"></option> }</datalist>
          <button type="button" class="ud-boton udp-si" (click)="setLink(address.value)">{{ t.fLinkSet }}</button>
        } @else if (r.kind === 'image') {
          <input #address type="url" placeholder="https://…" [attr.aria-label]="t.fImageHint" (keydown.enter)="setImage(address.value, large.checked)">
          <label class="udf-grande"><input #large type="checkbox">{{ t.fPictureLarge }}</label>
          <button type="button" class="ud-boton udp-si" (click)="setImage(address.value, large.checked)">{{ t.fLinkSet }}</button>
        }
        @if (r.problem) { <small class="udf-mal">{{ r.problem }}</small> }
      </div>
    }
  `,
})
export class TextToolsComponent {
  /** The editable text. */
  readonly target = input<HTMLElement | null | undefined>(null);
  readonly changed = output<void>();
  readonly i18n = inject(I18nService);
  private data = inject(TimelineDataService);
  private address = viewChild<ElementRef<HTMLInputElement>>('address');
  readonly listId = `udf-eventos-${Math.random().toString(36).slice(2, 7)}`;

  /** The row under the tools: where an address is written, or what is missing to go on. */
  readonly row = signal<{ kind: 'link' | 'image' | 'doubt'; range: Range; problem: string } | null>(null);
  readonly events = computed(() => [...this.data.events].sort((a, b) => a.start - b.start));

  name(e: TimelineItem): string {
    return this.i18n.text(`${e.id}.title`, e.title);
  }

  format(command: string): void {
    this.target()?.focus({ preventScroll: true });
    document.execCommand('styleWithCSS', false, 'false');
    document.execCommand(command);
    this.changed.emit();
  }

  /** What is selected in the text; without a selection there, its end. */
  private selection(): Range | null {
    const el = this.target();
    if (!el) return null;
    const sel = getSelection();
    if (sel?.rangeCount && el.contains(sel.getRangeAt(0).commonAncestorContainer)) return sel.getRangeAt(0).cloneRange();
    const range = document.createRange();
    range.selectNodeContents(el);
    range.collapse(false);
    return range;
  }

  /** Writes over what was selected when the row was opened. */
  private restore(range: Range): void {
    this.target()!.focus({ preventScroll: true });
    const sel = getSelection()!;
    sel.removeAllRanges();
    sel.addRange(range);
  }

  ask(kind: 'link' | 'image'): void {
    const range = this.selection();
    if (this.row()?.kind === kind || !range) {
      this.row.set(null);
      return;
    }
    const missing = kind === 'link' && range.collapsed;
    this.row.set({ kind, range, problem: missing ? this.i18n.t('fLinkSelect') : '' });
    if (!missing) setTimeout(() => this.address()?.nativeElement.focus());
  }

  setLink(value: string): void {
    const r = this.row();
    const el = this.target();
    if (!r || !el) return;
    if (r.range.collapsed || !el.contains(r.range.commonAncestorContainer)) {
      this.row.set({ ...r, problem: this.i18n.t('fLinkSelect') });
      return;
    }
    const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
    const event = this.events().find((e) => norm(this.name(e)) === norm(value));
    const href = webAddress(value);
    if (!event && !href) {
      this.row.set({ ...r, problem: this.i18n.t('fLinkBad') });
      return;
    }
    this.restore(r.range);
    document.execCommand('createLink', false, href || `#${event!.id}`);
    if (event) el.querySelectorAll<HTMLAnchorElement>(`a[href="#${event.id}"]`).forEach((a) => (a.dataset['event'] = event.id));
    this.row.set(null);
    this.changed.emit();
  }

  /** The picture goes in once it has been seen to load. */
  setImage(value: string, large: boolean): void {
    const r = this.row();
    const src = webAddress(value);
    if (!r) return;
    const bad = () => this.row.set({ ...r, problem: this.i18n.t('fImageBad') });
    if (!src) return bad();
    const img = new Image();
    img.className = `modal-inline-img${large ? ' img-large' : ''}`;
    img.alt = '';
    img.onerror = bad;
    img.onload = () => {
      if (this.row() !== r || !this.target()) return;
      this.restore(r.range);
      document.execCommand('insertHTML', false, img.outerHTML);
      this.row.set(null);
      this.changed.emit();
    };
    img.src = src;
  }

  /** Marks what is selected as a fact to be confirmed, or takes the mark away. */
  doubt(): void {
    const range = this.selection();
    const el = this.target();
    if (!range || !el) return;
    const from = range.commonAncestorContainer;
    const mark = (from instanceof Element ? from : from.parentElement)?.closest('mark');
    if (mark && el.contains(mark)) {
      mark.replaceWith(...mark.childNodes);
    } else if (range.collapsed) {
      this.row.set({ kind: 'doubt', range, problem: this.i18n.t('fDoubtSelect') });
      return;
    } else {
      const made = document.createElement('mark');
      made.className = 'dudoso';
      made.append(range.extractContents());
      made.querySelectorAll('mark').forEach((m) => m.replaceWith(...m.childNodes));
      range.insertNode(made);
      this.restore(range);
    }
    this.row.set(null);
    this.changed.emit();
  }
}
