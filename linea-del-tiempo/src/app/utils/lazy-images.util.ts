/** The pictures inside a text are downloaded when its card comes near, not with the page. */
export function lazyImages(html: string): string {
  return html.replace(/<img (?![^>]*\bloading=)/g, '<img loading="lazy" decoding="async" ');
}
