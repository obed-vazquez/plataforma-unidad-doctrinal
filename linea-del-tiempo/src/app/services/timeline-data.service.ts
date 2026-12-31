import { Injectable, computed, isDevMode, signal } from '@angular/core';
import { TIMELINE_ITEMS, TIMELINE_LINES, TIMELINE_TAGS } from '../data/timeline.data';
import { TIMELINE_CUSTOM } from '../data/timeline.custom';
import { ChangeData, ChangeLayer, EventChange, ItemMark } from '../models/change.models';
import { InnerLine, TimelineItem, TimelineTag } from '../models/timeline.models';
import { Customization, GuideDef } from '../models/custom.models';
import { parseYearString } from '../utils/parse-year.util';

export interface Guide extends GuideDef {
  entries: TimelineItem[];
  mark: ItemMark | null;
}

/** Anything of the content that can change: an event, an era, a category, a guide or an inner timeline. */
export interface Entry {
  data: ChangeData;
  mark: ItemMark | null;
}

/** Ids of the categories, the guides and the inner timelines among the changes (events and eras use their own). */
export const TAG = 'tag.';
export const GUIDE = 'guide.';
export const LINE = 'line.';

interface Model {
  eras: TimelineItem[];
  byId: Map<string, TimelineItem>;
  /** Every event in chronological order, the inner ones after the main event they open in. */
  events: TimelineItem[];
  guides: Guide[];
  lines: InnerLine[];
  tags: TimelineTag[];
  tagMap: Map<string, TimelineTag>;
}

const inOrder = (a: Entry, b: Entry) => (a.data.order ?? 0) - (b.data.order ?? 0);
const byDate = (a: TimelineItem, b: TimelineItem) => a.start - b.start || a.end - b.end;

/** A list with what was added to it and taken out of it, whatever else changed since. */
export function relist(now: string[] = [], from: string[] | undefined, to: string[]): string[] {
  if (!from) return to;
  return [...new Set([...now.filter((id) => to.includes(id) || !from.includes(id)), ...to.filter((id) => !from.includes(id))])];
}

/** The fields of a change, over the ones there are. */
export function changed(before: ChangeData, c: EventChange): ChangeData {
  const data = { ...before, ...c.data };
  // a date written in another way goes with the year it was written for
  if (c.data?.year !== undefined && c.data.yearText === undefined) delete data.yearText;
  for (const f of ['items', 'hosts'] as const) if (c.from && c.data?.[f]) data[f] = relist(before[f], c.from[f], c.data[f]);
  return data;
}

/**
 * Turns the flat list of timeline.data.ts, with the changes laid over it (drafts and
 * proposals), into the tree used by the app. Read it from a computed to follow the changes.
 */
@Injectable({ providedIn: 'root' })
export class TimelineDataService {
  readonly custom: Customization = TIMELINE_CUSTOM;

  /** Changes laid over the data, in order (see ProposalsService). */
  readonly layers = signal<ChangeLayer[]>([]);
  private readonly model = computed<Model>(() => this.build(this.layers()));

  get eras(): TimelineItem[] {
    return this.model().eras;
  }
  get events(): TimelineItem[] {
    return this.model().events;
  }
  get guides(): Guide[] {
    return this.model().guides;
  }
  get tags(): TimelineTag[] {
    return this.model().tags;
  }
  get lines(): InnerLine[] {
    return this.model().lines;
  }

  /** An inner timeline, by its id or by the one of its changes. */
  line(id: string): InnerLine | undefined {
    return this.lines.find((l) => l.id === id || l.key === id);
  }

  get(id: string): TimelineItem | undefined {
    return this.model().byId.get(id);
  }

  tag(id: string): TimelineTag | undefined {
    return this.model().tagMap.get(id);
  }

  /** The data with some changes applied, by id. */
  apply(layers: ChangeLayer[]): Map<string, Entry> {
    const out = new Map<string, Entry>();
    for (const { id, ...data } of TIMELINE_ITEMS) {
      if (out.has(id) && isDevMode()) console.error(`[timeline] id repetido: "${id}"`);
      out.set(id, { data, mark: null });
    }
    TIMELINE_TAGS.forEach(({ id, ...data }, i) => out.set(TAG + id, { data: { ...data, order: i + 1 }, mark: null }));
    this.custom.guides.forEach(({ id, ...data }, i) => out.set(GUIDE + id, { data: { ...data, order: i + 1 }, mark: null }));
    TIMELINE_LINES.forEach(({ id, ...data }) => out.set(LINE + id, { data, mark: null }));

    for (const layer of layers) {
      for (const c of layer.changes) {
        const before = out.get(c.id);
        const change = c.isNew ? 'agregado' : c.removed ? 'quitado' : 'cambiado';
        const fields = c.isNew ? [] : [...new Set([...Object.keys(c.data ?? {}), ...Object.keys(c.en ?? {})])];
        const mark: ItemMark | null = layer.mark ? { ...layer.mark, change, today: !!layer.onlyMark, fields } : null;
        // published under review, what would be deleted stays in its place, marked
        if (layer.onlyMark || (c.removed && mark?.kind === 'published')) {
          if (before) out.set(c.id, { ...before, mark });
        } else if (c.removed) {
          out.delete(c.id);
        } else if (before) {
          out.set(c.id, { data: changed(before.data, c), mark: mark ?? before.mark });
        } else if (c.isNew) {
          out.set(c.id, { data: { ...c.data }, mark });
        }
      }
    }
    return out;
  }

  /** The era an event of that year falls in. */
  eraOf(year: number): TimelineItem {
    return this.eraFor(year, this.eras);
  }

  private build(layers: ChangeLayer[]): Model {
    const problems: string[] = [];
    const byId = new Map<string, TimelineItem>();
    const source = this.apply(layers);
    const part = (prefix: string) => [...source].filter(([key]) => key.startsWith(prefix)).sort((a, b) => inOrder(a[1], b[1]));
    const tags = part(TAG).map(([key, { data: d, mark }]): TimelineTag =>
      ({ id: key.slice(TAG.length), label: d.label ?? '', color: d.color ?? '#8a8f9c', mark }));
    const tagMap = new Map(tags.map((t) => [t.id, t]));
    const items = [...source].filter(([key]) => ![TAG, GUIDE, LINE].some((prefix) => key.startsWith(prefix)));

    for (const [id, { data: d, mark }] of items) {
      const written = d.year ?? '';
      const y = parseYearString(written);
      const end = y.end ?? (y.ongoing ? new Date().getFullYear() : y.start);
      byId.set(id, {
        id,
        kind: d.era ? 'era' : 'event',
        yearLabel: d.yearText || written,
        start: Math.min(y.start, end),
        end: Math.max(y.start, end),
        isRange: y.end !== null || y.ongoing,
        ongoing: y.ongoing,
        approxStart: y.approxStart,
        approxEnd: y.approxEnd,
        title: d.title ?? '',
        shortDesc: d.shortDesc ?? '',
        fullDesc: d.fullDesc ?? '',
        image: d.image ?? '',
        imageCredit: d.imageCredit ?? '',
        tags: (d.tags ?? []).filter((t) => {
          // a category that was deleted leaves its events without it
          if (!tagMap.has(t) && !layers.length) problems.push(`"${id}": categoría desconocida "${t}"`);
          return tagMap.has(t);
        }),
        color: d.color ?? '',
        pendingReview: !!d.pendingReview,
        mark,
        main: true,
        lines: [],
        children: [],
        era: null as unknown as TimelineItem,
        eraIndex: 0,
      });
    }

    const eras = [...byId.values()].filter((i) => i.kind === 'era').sort((a, b) => a.start - b.start);
    eras.forEach((e, i) => {
      e.era = e;
      e.eraIndex = i + 1;
    });

    const lines = this.innerLines(source, byId, layers.length ? [] : problems);

    for (const [id, { data: d }] of items) {
      const item = byId.get(id)!;
      if (item.kind === 'era') continue;
      const asked = d.parent ? byId.get(d.parent) : undefined;
      if (d.parent && asked?.kind !== 'era' && !layers.length) problems.push(`"${id}": la era "${d.parent}" no existe`);
      item.era = asked?.kind === 'era' ? asked : this.eraFor(item.start, eras);
      if (item.main) {
        // the order chosen for its inner timelines; the ones it does not mention go last
        const place = (l: InnerLine) => ((d.lines ?? []).indexOf(l.id) + 1) || Infinity;
        item.lines.sort((a, b) => (place(a) === place(b) ? a.start - b.start : place(a) - place(b)));
        item.era.children.push(item);
      }
    }

    const events: TimelineItem[] = [];
    const listed = new Set<TimelineItem>();
    const list = (e: TimelineItem) => {
      if (listed.has(e)) return;
      listed.add(e);
      if (!e.color) e.color = tagMap.get(e.tags[0])?.color ?? e.era.color;
      events.push(e);
    };
    for (const era of eras) {
      era.children.sort(byDate);
      for (const main of era.children) {
        list(main);
        for (const line of main.lines) {
          for (const e of line.events) {
            if (e.main) continue;
            if (!listed.has(e)) e.era = era;
            list(e);
          }
        }
      }
    }

    const guides = part(GUIDE).map(([key, { data: d, mark }]): Guide => ({
      id: key.slice(GUIDE.length),
      title: d.title ?? '',
      description: d.description ?? '',
      tag: d.tag,
      items: d.items,
      color: d.color ?? '#8a8f9c',
      mark,
      entries: d.items
        ? d.items.map((id) => byId.get(id)).filter((x): x is TimelineItem => !!x)
        : events.filter((e) => d.tag && e.tags.includes(d.tag)).sort(byDate),
    }));

    if (!layers.length) {
      for (const id of Object.keys(this.custom.events)) {
        if (!byId.has(id)) problems.push(`timeline.custom.ts: evento "${id}" no existe`);
      }
    }
    if (problems.length && isDevMode()) console.error('[timeline] Problemas en los datos:\n' + problems.join('\n'));
    return { eras, byId, events, guides, lines, tags, tagMap };
  }

  /**
   * The inner timelines, with their events and the main events they open in. An event that asks to
   * be only in inner timelines goes to the main one if there is none left to see it in.
   */
  private innerLines(source: Map<string, Entry>, byId: Map<string, TimelineItem>, problems: string[]): InnerLine[] {
    const event = (id: string) => {
      const e = byId.get(id);
      return e?.kind === 'event' ? e : undefined;
    };
    const drafts = [...source].filter(([key]) => key.startsWith(LINE)).map(([key, { data: d, mark }]) => {
      const missing = [...(d.items ?? []), ...(d.hosts ?? [])].filter((id) => !event(id));
      if (missing.length) problems.push(`línea interna "${key.slice(LINE.length)}": no existe ${missing.join(', ')}`);
      const events = [...new Set(d.items ?? [])].map(event).filter((e): e is TimelineItem => !!e).sort(byDate);
      return { key, title: d.title ?? '', mark, events, shown: (d.hosts ?? []).filter((id) => event(id) && !events.includes(event(id)!)) };
    }).filter((l) => l.events.length);

    for (const l of drafts) for (const e of l.events) if (source.get(e.id)!.data.inner) e.main = false;
    const hostsOf = (l: (typeof drafts)[number]) =>
      [...l.events, ...l.shown.map((id) => event(id)!)].filter((e) => e.main).sort(byDate);
    const seen = new Set(drafts.filter((l) => hostsOf(l).length).flatMap((l) => l.events));
    for (const l of drafts) for (const e of l.events) if (!e.main && !seen.has(e)) e.main = true;

    const lines = drafts.map((l): InnerLine => ({
      ...l,
      id: l.key.slice(LINE.length),
      hosts: hostsOf(l),
      start: Math.min(...l.events.map((e) => e.start)),
      end: Math.max(...l.events.map((e) => e.end)),
    })).sort((a, b) => a.hosts[0].start - b.hosts[0].start || a.start - b.start);
    for (const l of lines) {
      for (const e of l.hosts) e.lines.push(l);
      for (const e of l.events) if (!e.main) e.lines.push(l);
    }
    return lines;
  }

  private eraFor(year: number, eras: TimelineItem[]): TimelineItem {
    for (let i = 0; i < eras.length; i++) {
      const next = eras[i + 1];
      if (!next || year < next.start) return eras[i];
    }
    return eras[eras.length - 1];
  }
}
