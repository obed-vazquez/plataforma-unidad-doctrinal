import { DestroyRef, Directive, ElementRef, inject } from '@angular/core';

/** Desde qué rapidez se frena, en pixeles por milisegundo. Más despacio, el texto se recorre sin que nada lo detenga. */
const RAPIDO = 1.6;
/** Con cuánta anticipación se empieza a frenar. */
const ANTES = 250;
/** La rapidez se mide con lo que se avanzó en este tiempo. */
const MEDIDA = 90;
/** Cuánto después de soltar el dedo el texto sigue moviéndose por ese impulso. */
const IMPULSO = 3000;

/** A qué altura del texto empieza un capítulo: con su título debajo de la barra, como cuando se abre. */
export function inicioDeCapitulo(rollo: HTMLElement, capitulo: Element): number {
  return rollo.scrollTop + capitulo.getBoundingClientRect().top - rollo.getBoundingClientRect().top - parseFloat(getComputedStyle(rollo).paddingTop);
}

/**
 * Al recorrer el texto muy rápido con el dedo, se baja la velocidad al llegar a otro capítulo y el
 * texto se detiene en su título. Hacia arriba es igual: en el título del que se lee y después en el del
 * anterior. Con la rueda nada lo detiene. Con las flechas del teclado se va a esos mismos lugares.
 */
@Directive({ selector: '[appFreno]', exportAs: 'freno' })
export class Freno {
  private readonly rollo = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /** Mientras frena no se quitan capítulos ni se agregan arriba. */
  frenando = false;

  private tocando = false;
  private soltado = -Infinity;
  /** Por dónde iba, contado desde un capítulo: los que se agregan arriba no lo alteran. */
  private pasos: { desde: Element; donde: number; cuando: number }[] = [];
  private cuadro = 0;
  /** Hacia dónde lo lleva el teclado, y si mientras tanto se pidió un capítulo más. */
  private conTeclas: { sentido: 1 | -1; otro: boolean } | null = null;

  constructor() {
    const pasivo = { passive: true };
    const oyentes: [string, (evento: never) => void][] = [
      ['scroll', () => this.medir()],
      ['touchstart', () => this.tocar()],
      ['touchend', (evento: TouchEvent) => this.soltar(evento)],
      ['touchcancel', (evento: TouchEvent) => this.soltar(evento)],
      ['wheel', (evento: WheelEvent) => this.girar(evento)],
      ['pointerdown', () => this.dejar()],
    ];
    for (const [nombre, oyente] of oyentes) this.rollo.addEventListener(nombre, oyente as EventListener, pasivo);
    inject(DestroyRef).onDestroy(() => {
      this.dejar();
      for (const [nombre, oyente] of oyentes) this.rollo.removeEventListener(nombre, oyente as EventListener);
    });
  }

  /**
   * Lleva el texto al título del capítulo que sigue. Hacia arriba, al principio del que se lee o, si ya
   * está ahí, al del anterior. Da «false» si ese capítulo no está en la página.
   */
  llevar(sentido: 1 | -1): boolean {
    if (this.conTeclas?.sentido === sentido) {
      this.conTeclas.otro = true;
      return true;
    }
    this.dejar();
    const cerca = this.cerca(sentido);
    if (!cerca) return false;
    this.conTeclas = { sentido, otro: false };
    const { capitulo, falta } = cerca;
    this.mover(capitulo, falta * sentido, Math.min(1100, 380 + falta * 0.12), 4);
    return true;
  }

  /** El principio de capítulo más cercano en ese sentido. */
  private cerca(sentido: number, alcance = Infinity): { capitulo: Element; falta: number } | undefined {
    const arriba = this.rollo.scrollTop;
    return [...this.rollo.querySelectorAll('[data-capitulo]')]
      .map((capitulo) => ({ capitulo, falta: (inicioDeCapitulo(this.rollo, capitulo) - arriba) * sentido }))
      .filter(({ falta }) => falta > 2 && falta <= alcance)
      .sort((a, b) => a.falta - b.falta)[0];
  }

  private tocar(): void {
    this.tocando = true;
    this.pasos = [];
    this.dejar();
  }

  private soltar({ touches }: TouchEvent): void {
    this.tocando = touches.length > 0;
    this.soltado = performance.now();
  }

  /** La rueda solo suelta el texto, si algo lo estaba llevando. */
  private girar({ ctrlKey }: WheelEvent): void {
    this.soltado = -Infinity;
    if (!ctrlKey) this.dejar();
  }

  private medir(): void {
    if (this.frenando) return;
    const cuando = performance.now();
    const porImpulso = this.tocando || cuando - this.soltado < IMPULSO;
    const desde = this.pasos[0]?.desde.isConnected ? this.pasos[0].desde : this.rollo.querySelector('[data-capitulo]');
    if (!porImpulso || !desde) {
      this.pasos = [];
      return;
    }
    const donde = -desde.getBoundingClientRect().top;
    this.pasos = [...this.pasos.filter((paso) => paso.desde === desde && cuando - paso.cuando < MEDIDA), { desde, donde, cuando }];
    const [primero] = this.pasos;
    // Con el dedo puesto solo se mide: al soltarlo ya se sabe qué tan rápido iba.
    if (this.tocando || cuando - primero.cuando < 24) return;
    const rapidez = (donde - primero.donde) / (cuando - primero.cuando);
    if (Math.abs(rapidez) < RAPIDO) return;

    const alcance = Math.min(Math.abs(rapidez) * ANTES, this.rollo.clientHeight * 1.5);
    const sentido = Math.sign(rapidez);
    const cerca = this.cerca(sentido, alcance);
    // Empieza a la velocidad que llevaba y la pierde poco a poco.
    if (cerca) this.mover(cerca.capitulo, cerca.falta * sentido, Math.min(650, Math.max(220, (2 * cerca.falta) / Math.abs(rapidez))), 2);
  }

  /** Primero rápido y después despacio; «calma» dice qué tanto. */
  private mover(capitulo: Element, falta: number, tiempo: number, calma: number): void {
    this.frenando = true;
    this.pasos = [];
    // Sin poder moverse por su cuenta, el impulso se acaba; desde aquí lo lleva el freno.
    this.rollo.classList.add('frenando');
    const empezo = performance.now();
    const dura = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : tiempo;
    const avanzar = () => {
      const va = dura ? Math.min(1, (performance.now() - empezo) / dura) : 1;
      if (!capitulo.isConnected) return this.dejar();
      this.rollo.scrollTop = inicioDeCapitulo(this.rollo, capitulo) - falta * (1 - va) ** calma;
      if (va < 1) {
        this.cuadro = requestAnimationFrame(avanzar);
        return;
      }
      const { conTeclas } = this;
      this.dejar();
      // El que sigue a este apenas se va a poner en la página.
      if (conTeclas?.otro) setTimeout(() => this.llevar(conTeclas.sentido), 80);
    };
    this.cuadro = requestAnimationFrame(avanzar);
  }

  private dejar(): void {
    if (!this.frenando) return;
    cancelAnimationFrame(this.cuadro);
    this.frenando = false;
    this.conTeclas = null;
    this.pasos = [];
    this.soltado = -Infinity;
    this.rollo.classList.remove('frenando');
    // Lo que se dejó pendiente al frenar se revisa como en cualquier otro movimiento.
    this.rollo.dispatchEvent(new Event('scroll'));
  }
}
