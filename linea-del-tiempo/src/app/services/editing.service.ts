import { Injectable, computed, inject, signal } from '@angular/core';
import { SceneNode } from '../engine/scene';
import { cardOf } from '../utils/place.util';
import { NavigationService } from './navigation.service';
import { ProposalsService } from './proposals.service';

/** The small window that changes a fact of an event, or where an inner timeline appears, next to what was touched. */
export interface FactWindow {
  /** Id of what changes: the event, or `line.<id>`. */
  id: string;
  field: 'year' | 'tags' | 'image' | 'hosts';
  by: HTMLElement;
}

/** What is being changed on the timeline itself, in edit mode (the changes go to ProposalsService). */
@Injectable({ providedIn: 'root' })
export class EditingService {
  private proposals = inject(ProposalsService);
  private nav = inject(NavigationService);

  readonly window = signal<FactWindow | null>(null);
  /** The full text being written on a card. */
  readonly writing = signal<HTMLElement | null>(null);
  /** Something was just closed by touching outside of it: that touch does not move the visitor. */
  private closedAt = -Infinity;

  /** The card or the inner timeline the visitor is in, in edit mode. */
  private readonly place = computed(() => {
    const cur = this.proposals.editing() ? this.nav.current() : null;
    if (!cur || !this.nav.currentEvent()) return null;
    return cur.kind === 'line' ? cur.id : cardOf(cur.id);
  });

  /** The visitor is in it, and can change something there. */
  isIn(node: SceneNode): boolean {
    return this.place() === (node.kind === 'line' ? node.id : node.card);
  }

  /** The visitor is in this event, and it can be changed. (What an inner timeline shows of a main event is changed in the main one.) */
  isOpen(node: SceneNode): boolean {
    return this.isIn(node) && !node.glimpse && this.proposals.canCorrect(node.item ?? null);
  }

  /** The stage fits the type of a card to a text while it is written. */
  refit: (id: string, html: string) => void = () => {};

  closed(): void {
    this.closedAt = performance.now();
  }

  get justClosed(): boolean {
    return performance.now() - this.closedAt < 400;
  }
}
