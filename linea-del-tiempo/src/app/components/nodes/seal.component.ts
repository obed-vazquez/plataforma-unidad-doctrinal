import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { ItemMark } from '../../models/change.models';
import { I18nService } from '../../services/i18n.service';
import { ProposalsService } from '../../services/proposals.service';

/**
 * The seal of something that changes: green and a plus when it is new, gold and a pencil when it
 * is different, red and a minus when it goes away. The same one marks the cards of the tree
 * (compartido/propuestas.css). A change of one's own that has not been sent is only marked; the
 * rest also says what it is in a few words. The whole meaning shows on hover. Touching the seal of
 * something published under review compares it with what is official.
 */
@Component({
  selector: 'tl-seal',
  standalone: true,
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let m = mark();
    @if (m.kind === 'published' && !small()) {
      <button type="button" class="ud-sello-comparar" data-nopan (click)="compare($event)" [title]="text() + ' · ' + i18n.t('compareTap')"
              [attr.aria-label]="text() + ' · ' + i18n.t('compareTap')"><ng-container [ngTemplateOutlet]="seal" /></button>
    } @else {
      <ng-container [ngTemplateOutlet]="seal" />
    }
    <ng-template #seal>
      <span [class]="'ud-sello ' + m.change + (m.kind === 'sent' ? ' enviado' : '')" [title]="text()" role="img" [attr.aria-label]="text()">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="path()" /></svg>
      </span>
      @if (m.kind !== 'draft' && !small()) { <span [class]="'ud-sello-texto ' + m.change">{{ legend() }}</span> }
    </ng-template>
  `,
})
export class SealComponent {
  readonly mark = input.required<ItemMark>();
  /** Id of the change it marks (see EventChange). */
  readonly of = input('');
  /** Only the seal, without the author. */
  readonly small = input(false);
  private proposals = inject(ProposalsService);
  readonly i18n = inject(I18nService);

  readonly text = computed(() => this.proposals.markText(this.mark()));
  readonly legend = computed(() => (this.mark().kind === 'sent' ? this.i18n.t('markSentShort') : this.text()));
  readonly path = computed(() => {
    const { change } = this.mark();
    return change === 'agregado' ? 'M12 6v12M6 12h12' : change === 'quitado' ? 'M7 12h10' : 'M5.5 18.5h3.2L18 9.2a2.1 2.1 0 0 0-3-3L5.5 15.4z';
  });

  compare(ev: Event): void {
    ev.stopPropagation();
    this.proposals.compare(this.mark().proposal, this.of());
  }
}
