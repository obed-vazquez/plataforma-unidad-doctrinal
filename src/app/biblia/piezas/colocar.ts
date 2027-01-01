const MARGEN = 12;
const SEPARACION = 8;

/**
 * Pone un cuadro debajo de lo que lo abrió, o encima si no cabe, sin que se salga de la pantalla.
 * `tamano` es el de los menús y paneles, en porcentaje. En el teléfono lo coloca el estilo.
 */
export function colocarJunto(caja: HTMLElement, ancla: Pick<Element, 'getBoundingClientRect'>, tamano: number): void {
  const junto = ancla.getBoundingClientRect();
  const { width, height } = caja.getBoundingClientRect();
  const escala = tamano / 100;
  const x = Math.max(MARGEN, Math.min(junto.left + junto.width / 2 - width / 2, innerWidth - width - MARGEN));
  const cabe = junto.bottom + SEPARACION + height < innerHeight - MARGEN;
  const y = cabe ? junto.bottom + SEPARACION : Math.max(MARGEN, junto.top - height - SEPARACION);
  caja.style.setProperty('--x', `${x / escala}px`);
  caja.style.setProperty('--y', `${y / escala}px`);
}
