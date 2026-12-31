import { TimelineItemData } from './timeline.models';

/** Texts of an event, an era, a category or a guide that exist in both languages. */
export interface ChangeTexts {
  title?: string;
  shortDesc?: string;
  fullDesc?: string;
  /** Name of a category. */
  label?: string;
  /** Line under the title of a guide. */
  description?: string;
}

/** Fields of what can change: events and eras, categories (`tag.…`), guides (`guide.…`) and inner timelines (`line.…`). */
export interface ChangeData extends ChangeTexts, Partial<Omit<TimelineItemData, 'id'>> {
  /** Guides: the category whose events they gather, or their own list. */
  tag?: string;
  /** Events of a guide or of an inner timeline. */
  items?: string[];
  /** Inner timelines: main events that show it without being a point of it. */
  hosts?: string[];
  /** Place in the list of categories or of guides. */
  order?: number;
}

/**
 * A change over the data of timeline.data.ts. It travels inside the proposals of the platform
 * (compartido/propuestas.js), in the standard format of an event: no charts, videos or steps.
 */
export interface EventChange {
  /** Id of the event or the era; `tag.<id>` for a category, `guide.<id>` for a guide and `line.<id>` for an inner timeline. */
  id: string;
  isNew?: boolean;
  removed?: boolean;
  /** Fields as written in the data. In a correction, only the ones that change. */
  data?: ChangeData;
  en?: ChangeTexts;
  /**
   * Inner timelines: the lists it was written against. Only what was added or taken out is
   * applied, so two proposals can add events to the same timeline.
   */
  from?: Pick<ChangeData, 'items' | 'hosts'>;
}

/** Why something on the canvas is not (or not only) official content. */
export interface ItemMark {
  /** Not sent yet, sent by this visitor, published for everyone, or the one being reviewed. */
  kind: 'draft' | 'sent' | 'published' | 'review';
  change: 'agregado' | 'cambiado' | 'quitado';
  author: string;
  /** Id of its proposal; empty while it is a draft. */
  proposal: string;
  /** The event is shown as it is today, not with the change. */
  today: boolean;
  /** Names of the fields that change. */
  fields: string[];
}

/** Changes applied together, one layer over the previous one. */
export interface ChangeLayer {
  changes: EventChange[];
  /** Without a mark, the layer is official content. */
  mark: Pick<ItemMark, 'kind' | 'author' | 'proposal'> | null;
  /** Marks its events without changing them: how they are today. */
  onlyMark?: boolean;
}
