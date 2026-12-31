import type { ItemMark } from './change.models';

// ─────────────────────────────────────────────────────────────
// Data as written in timeline.data.ts (user-editable, Spanish)
// ─────────────────────────────────────────────────────────────

export interface TimelineTagData {
  id: string;
  label: string;
  color: string;
}

export interface TimelineItemData {
  id: string;
  /** Marks a root era. */
  era?: boolean;
  /** Id of the era it goes in, when it is not the one its year says. */
  parent?: string;
  /** It only appears in inner timelines (see TimelineLineData), not in the main one. */
  inner?: boolean;
  /** Ids of its inner timelines, in the order they are offered: the first one is open. */
  lines?: string[];
  year: string;
  /** Year text shown instead of `year` (which still places the item). */
  yearText?: string;
  title: string;
  color?: string;
  tags?: string[];
  shortDesc?: string;
  fullDesc?: string;
  image?: string;
  /** Who made the picture or its licence, shown at its foot. */
  imageCredit?: string;
  pendingReview?: boolean;
}

/** An inner timeline: a story with a name, seen from the detail of its main events. */
export interface TimelineLineData {
  id: string;
  title: string;
  /** Its events. The ones that are also in the main timeline show it in their detail. */
  items: string[];
  /** Main events that show it without being a point of it, because it is what they are about. */
  hosts?: string[];
}

// ─────────────────────────────────────────────────────────────
// Resolved runtime model
// ─────────────────────────────────────────────────────────────

export type ItemKind = 'era' | 'event';

export interface TimelineItem {
  id: string;
  kind: ItemKind;
  /** Year label exactly as written in the data (Spanish). */
  yearLabel: string;
  start: number;
  /** Equal to start for single-year events. */
  end: number;
  isRange: boolean;
  ongoing: boolean;
  /** The start / end year is written as approximate ('~'). */
  approxStart: boolean;
  approxEnd: boolean;
  title: string;
  shortDesc: string;
  fullDesc: string;
  image: string;
  imageCredit: string;
  tags: string[];
  color: string;
  pendingReview: boolean;
  /** Set while the event differs from the official content (a draft or a proposal). */
  mark: ItemMark | null;
  /** It is in the main timeline; otherwise, only in inner ones. Eras always are. */
  main: boolean;
  /**
   * Inner timelines: of a main event, the ones that open in its detail, in their order; of an
   * inner event, the ones it is part of, the one of the earliest main event first.
   */
  lines: InnerLine[];
  /** Eras: their events of the main timeline. */
  children: TimelineItem[];
  /** Root era this item belongs to (itself for eras). */
  era: TimelineItem;
  /** 1-based era number (eras only). */
  eraIndex: number;
}

export interface InnerLine {
  /** `line.<id>`, the id of its changes and of its texts. */
  key: string;
  id: string;
  title: string;
  /** By date. */
  events: TimelineItem[];
  /** The main events it opens in, by date: those of its events that are in the main timeline, and `shown`. */
  hosts: TimelineItem[];
  /** Hosts that are not a point of it. */
  shown: string[];
  start: number;
  end: number;
  /** Set while the timeline itself (its name, its events or where it opens) differs from the official content. */
  mark: ItemMark | null;
}

export interface TimelineTag {
  id: string;
  label: string;
  color: string;
  /** Set while the category differs from the official content. */
  mark: ItemMark | null;
}
