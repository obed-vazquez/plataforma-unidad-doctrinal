/** Taller than wide: eras and events go from top to bottom. */
export function isPortrait(): boolean {
  return innerWidth / Math.max(1, innerHeight) < 0.8;
}

/** On a phone, held either way, a card is too small to write on it: in edit mode, touching an event opens its form. */
export function editsInForm(): boolean {
  return isPortrait() || matchMedia('(pointer: coarse) and (max-height: 500px)').matches;
}
