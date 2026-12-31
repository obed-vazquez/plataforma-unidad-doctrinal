import { parseYearString } from './parse-year.util';

export interface DateReading {
  /** The date as the timeline writes it; null when it cannot be understood. */
  year: string | null;
  start: number;
  end: number;
  ongoing: boolean;
  problem: 'format' | 'order' | 'future' | null;
}

const SIDE = '(~ ?)?(\\d{1,4})( a\\.C\\.)?';
const ONE = new RegExp(`^${SIDE}(\\+)?$`);
const RANGE = new RegExp(`^${SIDE} [–/] (?:${SIDE}|presente)$`);

/** Reads a date written by a person: `1517`, `~250 a.C.`, `382 – 405`, `2020+` or `1800 – presente`. */
export function readDate(value: string): DateReading {
  const year = value
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/\b(?:c|ca|circa)\. ?(?=\d)/gi, '~')
    .replace(/ ?(?:a\.? ?(?:e\.? ?)?C\.?|B\.?C\.?(?:E\.?)?)(?=$|[ –—/-])/gi, ' a.C.')
    // the years after Christ carry no mark
    .replace(/ ?(?:d\. ?C\.?|A\.?D\.?)(?=$|[ –—/-])/gi, '')
    .replace(/\b(?:present|presente|today|hoy)\b/gi, 'presente')
    .replace(/ ?[–—-] ?/g, ' – ')
    .replace(/ ?\/ ?/g, ' / ')
    .replace(/ (?:al?|to) (?=[~\d])/g, ' – ')
    .replace(/~ /g, '~')
    .replace(/ \+$/, '+');
  const nothing = { year: null, start: 0, end: 0, ongoing: false };
  if (!ONE.test(year) && !RANGE.test(year)) return { ...nothing, problem: 'format' };

  const y = parseYearString(year);
  const now = new Date().getFullYear();
  const end = y.end ?? (y.ongoing ? now : y.start);
  if (!y.start || !end) return { ...nothing, problem: 'format' };
  if (y.start > now || end > now) return { ...nothing, problem: 'future' };
  if (end < y.start) return { ...nothing, problem: 'order' };
  return { year, start: y.start, end, ongoing: y.ongoing, problem: null };
}
