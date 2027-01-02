/** Lo que se abre encima del texto, abajo. En el teléfono también los paneles y la nota que se escribe. */
const ENCIMA = '.acciones, .tira, .ventana.pegada';
const ENCIMA_EN_TELEFONO = `${ENCIMA}, .al-pie, main > aside, .ventana`;
const AIRE = 12;

/** La parte de la pantalla donde el texto se ve sin que nada lo tape, de arriba a abajo. */
export function espacioLibre(rollo: HTMLElement, telefono: boolean): { arriba: number; abajo: number } {
  const marco = rollo.getBoundingClientRect();
  const barra = document.querySelector('.ud-barra')?.getBoundingClientRect().bottom ?? marco.top;
  const techos = [...document.querySelectorAll(telefono ? ENCIMA_EN_TELEFONO : ENCIMA)]
    .map((encima) => encima.getBoundingClientRect())
    .filter(({ height }) => height)
    .map(({ top }) => top);
  return { arriba: Math.max(marco.top, barra) + AIRE, abajo: Math.min(marco.bottom, ...techos) - AIRE };
}

/** Lleva unos versículos al centro de lo que se ve. Si no caben todos, el que esté más cerca de ahí. */
export function centrar(rollo: HTMLElement, claves: string[], telefono: boolean): void {
  const versos = claves.flatMap((clave) => rollo.querySelector(`[data-v="${clave}"]`)?.getBoundingClientRect() ?? []);
  if (!versos.length) return;
  const { arriba, abajo } = espacioLibre(rollo, telefono);
  const centro = (arriba + abajo) / 2;
  const lejos = ({ top, bottom }: { top: number; bottom: number }) => Math.abs((top + bottom) / 2 - centro);
  const todos = { top: Math.min(...versos.map(({ top }) => top)), bottom: Math.max(...versos.map(({ bottom }) => bottom)) };
  const { top, bottom } = todos.bottom - todos.top <= abajo - arriba ? todos : versos.sort((a, b) => lejos(a) - lejos(b))[0];
  // De uno más alto que el espacio se ve el principio.
  rollo.scrollTop += bottom - top > abajo - arriba ? top - arriba : (top + bottom) / 2 - centro;
}
