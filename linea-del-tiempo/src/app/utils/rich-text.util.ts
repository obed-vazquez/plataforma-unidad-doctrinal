/**
 * The text of an event: a small HTML with bold, italics, lists, links and pictures.
 * What someone writes on the page passes through cleanHtml before it is stored or shown.
 */

const INLINE: Record<string, string> = { b: 'strong', strong: 'strong', i: 'em', em: 'em' };
const BLOCKS = new Set(['div', 'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'section', 'article', 'blockquote', 'tr']);
const IMAGE_CLASSES = ['modal-inline-img', 'img-large'];

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const attr = (name: string, value: string | null) => (value ? ` ${name}="${esc(value).replace(/"/g, '&quot;')}"` : '');

/** Only addresses of the web: never a script. */
export function webAddress(value: string | null): string {
  const v = (value ?? '').trim();
  return /^https?:\/\/[^\s"'<>]+$/i.test(v) ? v : '';
}

/** Keeps only the format an event can have, always written in the same way. */
export function cleanHtml(html: string): string {
  const root = new DOMParser().parseFromString(html, 'text/html').body;
  return clean(root)
    .replace(/[ \t\n\r]+/g, ' ')
    .replace(/ ?<br> ?/g, '<br>')
    .replace(/(<br>){3,}/g, '<br><br>')
    .replace(/(?:<br>)*(<\/?(?:ul|ol|li)[^>]*>)(?:<br>)?/g, '$1')
    .replace(/ *(<\/?(?:ul|ol|li|p)[^>]*>) */g, '$1')
    .replace(/<p>(?:<br>|\s)*<\/p>/g, '')
    .replace(/^(?:<br>|\s)+|(?:<br>|\s)+$/g, '');
}

function clean(node: Node): string {
  let out = '';
  node.childNodes.forEach((child) => {
    if (child.nodeType === Node.TEXT_NODE) {
      out += esc((child.nodeValue ?? '').replace(/\u00a0/g, ' '));
      return;
    }
    if (child.nodeType !== Node.ELEMENT_NODE) return;
    const el = child as HTMLElement;
    const tag = el.tagName.toLowerCase();
    if (/^(script|style|template|iframe|object|title)$/.test(tag)) return;
    const inner = clean(el);
    if (tag === 'br') out += '<br>';
    else if (tag === 'img') {
      const src = webAddress(el.getAttribute('src'));
      const large = el.classList.contains(IMAGE_CLASSES[1]);
      if (src) {
        out += `<img${attr('src', src)} class="${large ? IMAGE_CLASSES.join(' ') : IMAGE_CLASSES[0]}"`
          + `${attr('alt', el.getAttribute('alt'))}${attr('title', el.getAttribute('title'))}>`;
      }
    } else if (!inner.trim()) out += inner;
    else if (INLINE[tag]) out += `<${INLINE[tag]}>${inner}</${INLINE[tag]}>`;
    else if (tag === 'ul') out += `<ul class="modal-list">${inner}</ul>`;
    else if (tag === 'ol' || tag === 'li') out += `<${tag}>${inner}</${tag}>`;
    else if (tag === 'mark') out += `<mark class="dudoso">${inner}</mark>`;
    else if (tag === 'a') out += link(el, inner);
    else if (tag === 'p') out += `<p>${inner}</p>`;
    // the browser separates the lines of an editable text with <div>
    else if (BLOCKS.has(tag)) out += `<br>${inner}`;
    else out += inner;
  });
  return out;
}

function link(el: HTMLElement, inner: string): string {
  const event = (el.dataset['event'] ?? '').replace(/[^\w-]/g, '');
  if (event) return `<a href="#${event}" class="inline-link" data-event="${event}">${inner}</a>`;
  const href = webAddress(el.getAttribute('href'));
  if (!href) return inner;
  return `<a${attr('href', href)} target="_blank" rel="noopener" class="inline-link"${attr('data-preview', el.dataset['preview'] ?? null)}>${inner}</a>`;
}

/** The text alone, to read it in a summary of changes; `marks` also writes its format. */
export function plainText(html: string, marks = false): string {
  const read = (node: Node): string => {
    let out = '';
    node.childNodes.forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) out += child.nodeValue ?? '';
      if (child.nodeType !== Node.ELEMENT_NODE) return;
      const el = child as HTMLElement;
      const tag = el.tagName.toLowerCase();
      const inner = read(el);
      if (tag === 'br') out += '\n';
      else if (tag === 'li') out += `\n• ${inner}`;
      else if (tag === 'p' || tag === 'ul' || tag === 'ol') out += `\n${inner}\n`;
      else if (tag === 'a') out += `${inner} [${el.dataset['event'] ? '#' + el.dataset['event'] : el.getAttribute('href')}]`;
      else if (tag === 'img') out += ` [${el.getAttribute('src')}] `;
      else if (marks && tag === 'strong') out += `**${inner}**`;
      else if (marks && tag === 'em') out += `_${inner}_`;
      else out += inner;
    });
    return out;
  };
  return read(new DOMParser().parseFromString(cleanHtml(html), 'text/html').body).replace(/\n{2,}/g, '\n').trim();
}
