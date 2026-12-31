/**
 * Shows which words of a text changed, without touching the text: the ranges are handed to the
 * browser (CSS Custom Highlight API) and `::highlight(ud-cambio)` underlines them. A browser
 * without it shows the text alone; the frame and the seal of the event still say it changed.
 */

export type WordTone = 'ud-cambio' | 'ud-quitado';

interface Word {
  text: string;
  node: Text;
  start: number;
  end: number;
}

function wordsOf(root: Node): Word[] {
  const out: Word[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
    for (const m of node.data.matchAll(/\S+/g)) out.push({ text: m[0], node, start: m.index, end: m.index + m[0].length });
  }
  return out;
}

function highlight(tone: WordTone): Highlight {
  let h = CSS.highlights.get(tone);
  if (!h) CSS.highlights.set(tone, (h = new Highlight()));
  return h;
}

/** The marked words of one card. */
export class WordMarks {
  private put: { tone: WordTone; range: Range }[] = [];

  clear(): void {
    for (const { tone, range } of this.put) highlight(tone).delete(range);
    this.put = [];
  }

  /** Marks in `el` the words that the other version (`html`) does not have. */
  add(el: HTMLElement | null, html: string, tone: WordTone): void {
    if (!el || !('highlights' in CSS)) return;
    const now = wordsOf(el);
    const before = wordsOf(new DOMParser().parseFromString(html, 'text/html').body);
    const join = (words: Word[]) => words.map((w) => w.text).join(' ');
    let i = 0;
    for (const part of window.UnidadDoctrinal.propuestas.comparar(join(before), join(now))) {
      if (part.tipo === 'quitado') continue;
      const words = now.slice(i, i + part.palabras.length);
      i += words.length;
      if (part.tipo !== 'agregado' || !words.length) continue;
      const range = new Range();
      range.setStart(words[0].node, words[0].start);
      range.setEnd(words[words.length - 1].node, words[words.length - 1].end);
      highlight(tone).add(range);
      this.put.push({ tone, range });
    }
  }
}
