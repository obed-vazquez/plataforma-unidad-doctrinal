import { parseYearString } from './parse-year.util';

/** One end of a date, as the date control shows it. */
export interface YearPart {
  /** Digits as typed; empty while there is nothing. */
  n: string;
  bc: boolean;
  about: boolean;
}

export interface DateParts {
  /** A period instead of a single year. */
  range: boolean;
  from: YearPart;
  to: YearPart;
  /** The period has not ended. */
  now: boolean;
}

const NOTHING: YearPart = { n: '', bc: false, about: false };
export const NO_DATE: DateParts = { range: false, from: NOTHING, to: NOTHING, now: false };

/** `~250 a.C.`, `382 – 405` or `1800 – presente`, taken apart. */
export function partsOf(year: string): DateParts {
  if (!/\d/.test(year)) return NO_DATE;
  const y = parseYearString(year);
  const part = (value: number, about: boolean): YearPart => ({ n: `${Math.abs(value)}`, bc: value < 0, about });
  const range = y.end !== null || y.ongoing;
  return {
    range,
    from: part(y.start, y.approxStart),
    to: range && !y.ongoing ? part(y.end!, y.approxEnd) : NOTHING,
    now: y.ongoing,
  };
}

/** The same date, written as the data of the timeline writes it. */
export function yearOf({ range, from, to, now }: DateParts): string {
  const side = (p: YearPart) => (p.n ? `${p.about ? '~' : ''}${p.n}${p.bc ? ' a.C.' : ''}` : '');
  if (!range) return side(from);
  if (!from.n && !to.n && !now) return '';
  return `${side(from)} – ${now ? 'presente' : side(to)}`;
}

/** The year as a number (negative before Christ); null while it is empty. */
export function numberOf(p: YearPart): number | null {
  return p.n ? (p.bc ? -1 : 1) * Number(p.n) : null;
}
