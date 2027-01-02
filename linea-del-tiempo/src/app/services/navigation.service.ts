import { Injectable, computed, inject, signal, untracked } from '@angular/core';
import { TimelineDataService } from './timeline-data.service';
import { FilterService } from './filter.service';
import { LinesService } from './lines.service';
import { SceneKind } from '../engine/scene';
import { TimelineItem } from '../models/timeline.models';
import { LINE_PART, inside, readPlace, withPart, within } from '../utils/place.util';

export interface PathEntry {
  id: string;
  kind: SceneKind;
  item?: TimelineItem;
  guideId?: string;
}

export interface TourStep {
  /** Scene node to frame. */
  node: string;
  /** Event of the main timeline the step belongs to (with its inner timeline, also its stops). */
  main?: string;
  /** Event whose own steps show and hide objects; the stops of an inner timeline have none. */
  event?: string;
  /** A stop of the inner timeline open in the event. */
  line?: boolean;
  /** Hidden objects shown from this step on (point ids of the event's charts). */
  show?: string[];
  /** The step's node is a video: it plays on arrival. */
  play?: boolean;
}

/** A link followed inside the content. */
interface Jump {
  /** Where the visitor was, and the inner timeline that was open there. */
  origin: string;
  line: string | null;
  target: string;
  arrived: boolean;
}

/** What the canvas exposes to the rest of the app. Implemented by the stage component. */
export interface StageEngine {
  flyTo(nodeId: string, opts?: { instant?: boolean }): Promise<void>;
  home(opts?: { instant?: boolean }): Promise<void>;
  zoomBy(factor: number): void;
  hasNode(id: string): boolean;
}

@Injectable({ providedIn: 'root' })
export class NavigationService {
  private data = inject(TimelineDataService);
  private filters = inject(FilterService);
  private lines = inject(LinesService);
  private engine: StageEngine | null = null;

  /** Where the visitor is: from the outermost frame to the innermost one on screen. */
  readonly path = signal<PathEntry[]>([]);
  readonly activeGuide = signal<string | null>(null);
  readonly tourIndex = signal(-1);
  /** Objects hidden by presentation steps (keys "<event>:<point>"). */
  readonly hidden = signal<Set<string>>(new Set());
  readonly reviewMode = signal(false);
  /** The search box (Ctrl+F) is open. */
  readonly searchOpen = signal(false);
  /** The link points to an event that no longer exists. */
  readonly missing = signal(false);

  readonly current = computed(() => {
    const p = this.path();
    return p.length ? p[p.length - 1] : null;
  });
  readonly currentEra = computed(() => this.path().find((p) => p.kind === 'era')?.item ?? this.current()?.item?.era ?? null);
  readonly currentEvent = computed(() => {
    const p = this.path();
    for (let i = p.length - 1; i >= 0; i--) if (p[i].item && p[i].item!.kind === 'event') return p[i].item!;
    return null;
  });
  readonly atHome = computed(() => this.path().length === 0);

  readonly guide = computed(() => this.data.guides.find((g) => g.id === this.activeGuide()) ?? null);

  /** Steps of the active path: the guide's points, or the whole presentation. */
  readonly steps = computed<TourStep[]>(() => {
    this.filters.version();
    const g = this.guide();
    const steps: TourStep[] = [];
    // every event has two stops, its header view and its detail view, then its charts' steps, and
    // then one stop for each event of its inner timeline
    const pushEvent = (e: TimelineItem) => {
      if (!this.filters.isVisible(e)) return;
      const step = { main: e.id, event: e.id };
      steps.push({ ...step, node: e.id });
      steps.push({ ...step, node: withPart(e.id, 'leer') });
      for (const s of this.data.custom.events[e.id]?.steps ?? []) {
        steps.push({ ...step, node: withPart(e.id, s.focus ?? ''), show: s.show, play: s.play });
      }
      for (const inner of this.lines.openIn(e.id)?.events ?? []) {
        if (this.filters.isVisible(inner)) steps.push({ node: inside(e.id, inner.id), main: e.id, line: true });
      }
    };
    if (g) {
      // an inner event has its stop where its timeline is walked; on its own, only if no other point of the guide does
      const walked = new Set(g.entries.filter((e) => e.main && this.filters.isVisible(e)).flatMap((e) => this.lines.openIn(e.id)?.events ?? []));
      for (const e of g.entries) {
        if (e.main) pushEvent(e);
        else if (!walked.has(e) && this.filters.isVisible(e)) {
          const host = this.lines.hostOf(e.lines[0]).id;
          steps.push({ node: inside(host, e.id), main: host, line: true });
        }
      }
      return steps;
    }
    const order = this.data.custom.tour;
    if (order) {
      for (const id of order) {
        const it = this.data.get(id);
        if (!it) continue;
        if (it.kind === 'era') steps.push({ node: it.id });
        else pushEvent(it);
      }
      return steps;
    }
    for (const era of this.data.eras) {
      steps.push({ node: era.id });
      era.children.forEach(pushEvent);
    }
    return steps;
  });

  /** The visitor is walking an inner timeline: it can be skipped. */
  readonly walkingLine = computed(() => {
    const step = this.steps()[this.tourIndex()];
    return !!step?.line && within(this.current()?.id ?? '', step.main!);
  });

  register(engine: StageEngine | null): void {
    this.engine = engine;
  }

  // ── movement ──────────────────────────────────────────────

  /** Goes to a place of the canvas, or to an event or an inner timeline wherever it is seen. `line` is the one to open there. */
  goTo(nodeId: string, opts: { instant?: boolean; keepPresentation?: boolean; line?: string } = {}): Promise<void> {
    if (!opts.keepPresentation) this.hidden.set(new Set());
    const at = readPlace(nodeId);
    if (opts.line) this.lines.choose(at.host ?? at.event, opts.line);
    return this.engine?.flyTo(this.lines.place(nodeId, this.hostNow()), opts) ?? Promise.resolve();
  }

  /** The event of the main timeline the visitor is in. */
  private hostNow(): string | null {
    const cur = untracked(this.current);
    if (cur?.item?.kind !== 'event') return null;
    const at = readPlace(cur.id);
    return at.host ?? at.event;
  }

  /** Opens another inner timeline of the event, in the same place. */
  openLine(host: string, line: string): void {
    this.lines.choose(host, line);
    // walked from its first event
    this.tourIndex.set(-1);
    this.goTo(withPart(host, LINE_PART));
  }

  home(): void {
    this.hidden.set(new Set());
    this.engine?.home();
  }

  zoomIn(): void {
    this.engine?.zoomBy(1.8);
  }

  zoomOut(): void {
    this.engine?.zoomBy(1 / 1.8);
  }

  /** One level out: from a detail to its event, from an event to its era, from an era to the overview. */
  up(): void {
    const p = this.path();
    if (!p.length) return;
    const cur = p[p.length - 1];
    if (cur.kind === 'era' || cur.kind === 'title' || cur.kind === 'hub' || (cur.kind === 'guide' && p.length < 2)) {
      this.home();
      return;
    }
    if (p.length >= 2) this.goTo(p[p.length - 2].id);
    else this.home();
  }

  /** For the back button: how to leave each level the visitor is in, from the outermost to the innermost. */
  readonly exits = computed<(() => void)[]>(() => {
    const path = this.path();
    return path.map((_, i) => () => {
      // after a link, the way back is to where it was followed
      if (i === path.length - 1 && this.returnTo()?.arrived) this.goBack();
      else if (i) this.goTo(path[i - 1].id);
      else this.home();
    });
  });

  next(): void {
    this.step(1);
  }

  prev(): void {
    this.step(-1);
  }

  private step(dir: 1 | -1): void {
    this.stepTo(this.tourIndex() + dir, dir);
  }

  /** Past the rest of the event and its inner timeline, to the next one; back, to where it starts or to the one before. */
  skip(dir: 1 | -1): void {
    const steps = this.steps();
    const group = (i: number) => steps[i]?.main ?? steps[i]?.node;
    const starts = (i: number) => i <= 0 || i >= steps.length || group(i) !== group(i - 1);
    let i = this.tourIndex() + dir;
    while (!starts(i)) i += dir;
    this.stepTo(i, dir);
  }

  private stepTo(i: number, dir: 1 | -1): void {
    const steps = this.steps();
    if (!steps.length) return;
    if (i < 0) {
      this.tourIndex.set(-1);
      if (this.guide()) this.goTo(`guia:${this.guide()!.id}`);
      else this.home();
      return;
    }
    if (i >= steps.length) {
      // after the last point: back to the start, as if the page had just been opened
      this.tourIndex.set(-1);
      if (this.guide()) this.goTo(`guia:${this.guide()!.id}`);
      else this.home();
      return;
    }
    // (a stop of an inner timeline that is not open opens it)
    while (i >= 0 && i < steps.length && this.engine && !this.engine.hasNode(this.lines.place(steps[i].node))) i += dir;
    if (i < 0 || i >= steps.length) return;
    const step = steps[i];
    // opening another inner timeline changes the stops: the same one, in the new list
    const at = this.steps() === steps ? i : this.steps().findIndex((s) => s.node === step.node);
    this.tourIndex.set(at);
    this.hidden.set(this.hiddenAt(i, steps));
    this.tourFlight = true;
    this.engine?.flyTo(step.node).then(() => {
      // a video step plays once the camera is on it (if the visitor is still at that step)
      if (step.play && this.tourIndex() === at) this.playRequest.set(step.node);
    });
  }

  /** A video block (scene node id) the presentation asks to play; the block plays it and clears it. */
  readonly playRequest = signal<string | null>(null);

  /** Objects still hidden when the presentation is at step i. */
  private hiddenAt(i: number, steps: TourStep[]): Set<string> {
    const ev = steps[i].event;
    const out = new Set<string>();
    if (!ev) return out;
    const blocks = this.data.custom.events[ev]?.blocks ?? [];
    for (const b of blocks) {
      if (b.type === 'lineage') for (const n of b.nodes) if (n.startsHidden) out.add(`${ev}:${n.id}`);
      if (b.type === 'compare') for (const r of b.rows) if (r.startsHidden) out.add(`${ev}:${r.id}`);
    }
    for (let j = i; j >= 0 && steps[j].event === ev; j--) for (const s of steps[j].show ?? []) out.delete(`${ev}:${s}`);
    // arriving at the event itself (before its own steps) keeps everything hidden
    return out;
  }

  // ── links inside the content ──────────────────────────────

  /**
   * Where the visitor was before each link followed inside the content (a chart, a text, a point of
   * an inner timeline), so the bottom bar can offer the way back, one by one. Cleared when the
   * visitor leaves the event the last link led to.
   */
  private readonly trail = signal<Jump[]>([]);
  readonly returnTo = computed<Jump | null>(() => this.trail()[this.trail().length - 1] ?? null);

  /** Follows a link inside the content to another event, remembering the way back. */
  jumpTo(to: string): void {
    const origin = this.current()?.id;
    const line = origin ? this.openAt(origin) : null;
    const target = this.lines.place(to, this.hostNow());
    const { host, event } = readPlace(target);
    const from = origin ? readPlace(origin) : null;
    if (origin && (from!.event !== event || from!.host !== host)) {
      this.trail.set([...this.trail(), { origin, line, target: host ? inside(host, event) : event, arrived: false }]);
    }
    this.goTo(target);
  }

  /** From a point of an inner timeline to that event in the main one, with the same inner timeline open. */
  leaveLine(host: string, event: string): void {
    const line = this.lines.openIn(host);
    if (event === host || !line) {
      this.goTo(event);
      return;
    }
    this.lines.choose(event, line.id);
    // the way back leads to the inner timeline, not to the point that was followed
    const origin = withPart(host, LINE_PART);
    this.trail.set([...this.trail(), { origin, line: line.id, target: event, arrived: false }]);
    this.goTo(event);
  }

  goBack(): void {
    const back = this.returnTo();
    if (!back) return;
    this.trail.set(this.trail().slice(0, -1));
    const at = readPlace(back.origin);
    if (back.line) this.lines.choose(at.host ?? at.event, back.line);
    this.goTo(back.origin);
  }

  clearReturn(): void {
    this.trail.set([]);
  }

  /** The inner timeline open in the event of a place. */
  private openAt(node: string): string | null {
    const at = readPlace(node);
    return this.lines.openIn(at.host ?? at.event)?.id ?? null;
  }

  // ── guides ────────────────────────────────────────────────

  openGuideItem(guideId: string, itemId: string): void {
    this.activeGuide.set(guideId);
    const steps = this.steps();
    const own = steps.findIndex((s) => s.node === itemId);
    const idx = own >= 0 ? own : steps.findIndex((s) => readPlace(s.node).event === itemId);
    this.tourIndex.set(idx);
    this.tourFlight = true;
    this.goTo(steps[idx]?.node ?? itemId);
  }

  backToGuide(): void {
    const g = this.activeGuide();
    if (g) this.goTo(`guia:${g}`);
  }

  exitGuide(): void {
    this.activeGuide.set(null);
    this.syncTourIndex();
  }

  // ── called by the stage when the camera stops ────────────

  setPath(path: PathEntry[]): void {
    this.path.set(path);
    // the way back after a link: offered while the visitor stays at the event the link led to
    const back = this.returnTo();
    if (back) {
      const there = within(path[path.length - 1]?.id ?? '', back.target);
      if (there && !back.arrived) this.trail.set([...this.trail().slice(0, -1), { ...back, arrived: true }]);
      else if (!there && back.arrived) this.clearReturn();
    }
    // arriving at a guide (or at the menu of guides) closes the guide in progress
    const last = path[path.length - 1];
    if (last && (last.kind === 'guide' || last.kind === 'hub') && this.activeGuide()) {
      this.activeGuide.set(null);
      this.tourIndex.set(-1);
    }
    const hidden = this.hidden();
    if (hidden.size) {
      const ev = [...hidden][0].split(':')[0];
      if (!path.some((p) => p.item?.id === ev)) this.hidden.set(new Set());
    }
    if (!this.tourFlight) this.syncTourIndex();
    this.tourFlight = false;
  }

  /** The visitor took the camera (drag, wheel, pinch). */
  userInteracted(): void {
    this.tourFlight = false;
  }

  private tourFlight = false;

  /** Keeps "next" continuing from the last point of the path the visitor reached (A54). */
  syncTourIndex(): void {
    const steps = this.steps();
    const p = this.path();
    // back in an inner timeline that was being walked, the walk goes on from where it was
    const now = steps[this.tourIndex()];
    if (now?.line && p[p.length - 1]?.id === withPart(now.main!, LINE_PART)) return;
    for (let i = p.length - 1; i >= 0; i--) {
      if (p[i].kind === 'line') {
        // reached without walking it: the walk goes on with its first event
        let last = steps.findIndex((s) => s.main === p[i].item!.id);
        while (last >= 0 && steps[last + 1]?.main === p[i].item!.id && !steps[last + 1].line) last++;
        if (last >= 0) this.tourIndex.set(last);
        return;
      }
      const idx = steps.findIndex((s) => s.node === p[i].id);
      if (idx >= 0) {
        this.tourIndex.set(idx);
        return;
      }
    }
    if (!p.length) this.tourIndex.set(-1);
  }
}
