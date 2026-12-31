import { Injectable, computed, inject, signal } from '@angular/core';
import { ItemMark } from '../models/change.models';
import { InnerLine, TimelineItem } from '../models/timeline.models';
import { LINE_PART, inside, readPlace, withPart } from '../utils/place.util';
import { FilterService } from './filter.service';
import { LINE, TimelineDataService } from './timeline-data.service';

/**
 * Which inner timeline is open in each event (one at a time; the others are listed by name), and
 * where on the canvas an event is seen: an inner one has a place in every event its timeline
 * opens in.
 */
@Injectable({ providedIn: 'root' })
export class LinesService {
  private data = inject(TimelineDataService);
  private filters = inject(FilterService);

  /** The one chosen in each event; without a choice, its first one. */
  private readonly chosen = signal<Record<string, string>>({});

  private readonly open = computed(() => {
    const chosen = this.chosen();
    return new Map(this.data.events.filter((e) => e.main && e.lines.length).map((e) => [e.id, e.lines.find((l) => l.id === chosen[e.id]) ?? e.lines[0]]));
  });

  /** The inner timeline open in an event of the main one. */
  openIn(host: string): InnerLine | null {
    return this.open().get(host) ?? null;
  }

  /** It is not the one that opens by itself. */
  isChosen(host: string): boolean {
    return !!this.data.get(host) && this.openIn(host) !== (this.data.get(host)!.lines[0] ?? null);
  }

  choose(host: string, line: string): void {
    if (this.openIn(host)?.id !== line) this.chosen.set({ ...this.chosen(), [host]: line });
  }

  /** What changes in an inner timeline or in the events that are only seen in it. */
  changeIn(line: InnerLine): ItemMark | null {
    return line.mark ?? line.events.find((e) => !e.main && e.mark)?.mark ?? null;
  }

  /** The event an inner timeline is entered from: the earliest one that the filter leaves in sight. */
  hostOf(line: InnerLine): TimelineItem {
    return line.hosts.find((h) => this.filters.isVisible(h)) ?? line.hosts[0];
  }

  /**
   * Where to go to see something (an event, a part of it, an inner timeline or a place of the
   * canvas), opening the inner timeline it is in. `near` is the event the visitor is in: if its
   * timelines have it, it is seen there.
   */
  place(node: string, near: string | null = null): string {
    if (node.startsWith(LINE)) {
      const line = this.data.line(node);
      if (!line) return node;
      const host = this.hostOf(line).id;
      this.choose(host, line.id);
      return withPart(host, LINE_PART);
    }
    const at = readPlace(node);
    const item = this.data.get(at.event);
    if (!item || (item.main && !at.host)) return node;
    const has = (l: InnerLine) => l.events.includes(item);
    const here = (id: string | null) => {
      const host = id ? this.data.get(id) : null;
      const open = host && this.openIn(host.id);
      const line = open && has(open) ? open : host?.lines.find(has);
      return host?.main && line ? { host, line } : null;
    };
    const found = here(at.host) ?? (item.main ? null : here(near));
    // (an event of the main timeline has its text and its charts only there)
    if (found && !(item.main && at.part)) {
      this.choose(found.host.id, found.line.id);
      return withPart(inside(found.host.id, item.id), at.part);
    }
    const line = item.main ? undefined : item.lines.find((l) => l.hosts.some((h) => this.filters.isVisible(h))) ?? item.lines[0];
    if (!line) return withPart(item.id, at.part);
    const host = this.hostOf(line).id;
    this.choose(host, line.id);
    return withPart(inside(host, item.id), at.part);
  }

  /** The shortest link to a place: an inner event is named by itself where it is seen by default. */
  linkOf(node: string): string {
    const at = readPlace(node);
    const item = this.data.get(at.event);
    if (!at.host || !item || item.main) return node;
    const first = item.lines[0];
    const usual = first && this.hostOf(first).id === at.host && this.openIn(at.host) === first;
    return usual ? withPart(at.event, at.part) : node;
  }
}
