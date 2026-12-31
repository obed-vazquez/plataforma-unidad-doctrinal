/**
 * Ids of the places of the canvas:
 *
 *   nicea                          an event of the main timeline
 *   constantino::linea             the inner timeline open in it
 *   constantino~edicto-de-milan    an event of that inner timeline
 *   …::leer, …::<block>            a part of any of them
 *
 * The same event can be in several places; its links and its QR carry only its own id.
 */
const IN = '~';

/** The part of an event where its inner timeline is. */
export const LINE_PART = 'linea';

export interface Place {
  /** Event whose inner timeline it is in; null in the main one. */
  host: string | null;
  event: string;
  /** What follows the event: its text, a block… Empty for the event itself. */
  part: string;
}

export function readPlace(node: string): Place {
  const cut = node.indexOf('::');
  const card = cut < 0 ? node : node.slice(0, cut);
  const part = cut < 0 ? '' : node.slice(cut + 2);
  const [a, b] = card.split(IN);
  return b ? { host: a, event: b, part } : { host: null, event: a, part };
}

/** Id of the card of an event inside the timeline open in `host`. */
export const inside = (host: string, event: string) => `${host}${IN}${event}`;

/** The card a place is a part of. */
export const cardOf = (node: string) => node.split('::')[0];

export const withPart =(card: string, part: string) => (part ? `${card}::${part}` : card);

/** The place `id` is `root` or lies inside it (its text, a block, its inner timeline…). */
export const within = (id: string, root: string) => id === root || id.startsWith(`${root}::`) || id.startsWith(`${root}${IN}`);
