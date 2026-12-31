import { Directive, ElementRef, OnDestroy, inject, input, signal } from '@angular/core';
import { EditingService } from '../../services/editing.service';
import { I18nService } from '../../services/i18n.service';
import { ProposalsService } from '../../services/proposals.service';
import { TimelineDataService } from '../../services/timeline-data.service';

/**
 * A text of an event, or the name of an inner timeline, that is written where it is read. The
 * first touch puts the cursor in it; touching anywhere else saves it in the draft, and Escape
 * leaves it as it was. Until then the text can still be dragged, like the rest of the canvas.
 */
@Directive({
  selector: '[tlEdit]',
  standalone: true,
  host: {
    '[class.ed]': 'on()',
    '[class.is-editing]': 'active()',
    '[attr.data-nopan]': 'active() ? "" : null',
    '[attr.tabindex]': 'on() ? 0 : null',
    '[attr.role]': 'on() ? "textbox" : null',
    '(click)': 'onClick($event)',
    '(keydown)': 'onKey($event)',
    '(input)': 'onInput()',
    '(paste)': 'onPaste($event)',
  },
})
export class EditTextDirective implements OnDestroy {
  readonly field = input.required<'title' | 'shortDesc' | 'fullDesc'>({ alias: 'tlEdit' });
  /** Id of what changes: the event, or `line.<id>`. */
  readonly item = input.required<string>({ alias: 'tlEditItem' });
  readonly on = input(false, { alias: 'tlEditOn' });
  readonly active = signal(false);

  private el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private editing = inject(EditingService);
  private proposals = inject(ProposalsService);
  private data = inject(TimelineDataService);
  private i18n = inject(I18nService);
  /** What was there when it started, to know whether it changed. */
  private before = '';

  ngOnDestroy(): void {
    if (this.active()) this.finish(true);
  }

  onClick(ev: MouseEvent): void {
    if (!this.on()) return;
    ev.stopPropagation();
    ev.preventDefault();
    if (!this.active()) this.start(ev);
  }

  private get rich(): boolean {
    return this.field() === 'fullDesc';
  }

  private start(at?: MouseEvent): void {
    const el = this.el;
    this.active.set(true);
    this.before = this.written();
    el.classList.add('is-editing');
    el.contentEditable = this.rich ? 'true' : 'plaintext-only';
    el.focus({ preventScroll: true });
    const sel = getSelection();
    const range = (at && document.caretRangeFromPoint?.(at.clientX, at.clientY)) || document.createRange();
    if (!el.contains(range.startContainer) || range.startContainer === document) {
      range.selectNodeContents(el);
      range.collapse(false);
    }
    sel?.removeAllRanges();
    sel?.addRange(range);
    if (this.rich) this.editing.writing.set(el);
    document.addEventListener('pointerdown', this.onOutside, true);
    document.addEventListener('focusin', this.onOutside, true);
  }

  private onOutside = (ev: Event) => {
    const target = ev.target as HTMLElement | null;
    if (!target || this.el.contains(target) || target.closest?.('.udf-flotante')) return;
    if (ev.type === 'pointerdown') this.editing.closed();
    this.finish(true);
  };

  private written(): string {
    return this.rich ? this.el.innerHTML : this.el.innerText;
  }

  private finish(save: boolean): void {
    if (!this.active()) return;
    document.removeEventListener('pointerdown', this.onOutside, true);
    document.removeEventListener('focusin', this.onOutside, true);
    this.active.set(false);
    this.el.removeAttribute('contenteditable');
    if (this.rich) this.editing.writing.set(null);
    const now = this.written();
    const id = this.item();
    // the texts of an event are required: an empty one goes back to what it said
    if (save && now !== this.before && this.el.innerText.trim()) this.proposals.save(id, { [this.field()]: now });
    this.show();
    if (document.activeElement === this.el) this.el.blur();
  }

  /** What is on the card is always what was saved. */
  private show(): void {
    const id = this.item();
    const source = this.data.get(id)?.[this.field()] ?? this.data.line(id)?.title ?? '';
    const text = this.i18n.text(`${id}.${this.field()}`, source);
    if (this.rich) this.el.innerHTML = text;
    else this.el.textContent = text;
    this.unscroll();
    if (this.rich) this.editing.refit(id, text);
  }

  /** The browser scrolls to the cursor even where nothing scrolls. */
  private unscroll(): void {
    for (let el: HTMLElement | null = this.el; el && !el.classList.contains('stage'); el = el.parentElement) {
      el.scrollLeft = 0;
      el.scrollTop = 0;
    }
  }

  onInput(): void {
    if (this.active() && this.rich) this.editing.refit(this.item(), this.el.innerHTML);
    this.unscroll();
  }

  onKey(ev: KeyboardEvent): void {
    if (!this.on()) return;
    if (!this.active()) {
      if (ev.key !== 'Enter') return;
      ev.preventDefault();
      ev.stopPropagation();
      this.start();
      return;
    }
    // the shortcuts of the canvas stay out while someone writes
    ev.stopPropagation();
    if (ev.key === 'Escape') this.finish(false);
    else if (ev.key === 'Enter' && !this.rich) {
      ev.preventDefault();
      this.finish(true);
    }
  }

  onPaste(ev: ClipboardEvent): void {
    if (!this.active() || !this.rich) return;
    ev.preventDefault();
    document.execCommand('insertText', false, ev.clipboardData?.getData('text/plain') ?? '');
  }
}
