import { DestroyRef, Directive, ElementRef, Injector, afterNextRender, inject, input } from '@angular/core';
import { DEFINICION, Estudio, LETRA } from '../estudio';

const medio = (uno: number, otro: number) => (uno + otro) / 2;

/** De cada letra que se cambia así: hasta dónde llega, y qué partes sirven para saber qué había entre los dedos. */
const LETRAS = {
  letra: { ...LETRA, partes: '[data-v]' },
  definicionLetra: { ...DEFINICION, partes: 'section > :not(details), summary, details p' },
};

/** Pellizcar el texto, o la definición de una palabra, lo hace más grande o más chico. Lo que estaba entre los dedos se queda ahí. */
@Directive({ selector: '[appPellizco]' })
export class Pellizco {
  readonly campo = input('letra', { alias: 'appPellizco', transform: (campo: keyof typeof LETRAS | '') => campo || 'letra' });

  private readonly estudio = inject(Estudio);
  private readonly injector = inject(Injector);
  private readonly rollo = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  /** Lo que se recorre: el texto mismo, o el panel donde está la definición. */
  private get recorrido(): HTMLElement {
    return this.rollo.closest('aside') ?? this.rollo;
  }

  private pellizco: { lejos: number; letra: number; y: number; verso: Element; parte: number } | null = null;
  /** El dedo que queda al soltar el otro sigue recorriendo el texto, como en los mapas. */
  private resto: { dedo: number; y: number } | null = null;

  constructor() {
    const tocar = (evento: TouchEvent) => this.tocar(evento);
    const mover = (evento: TouchEvent) => this.mover(evento);
    const soltar = (evento: TouchEvent) => this.soltar(evento);
    // Hay que poder impedir lo que haría el navegador.
    this.rollo.addEventListener('touchstart', tocar, { passive: false });
    this.rollo.addEventListener('touchmove', mover, { passive: false });
    this.rollo.addEventListener('touchend', soltar);
    this.rollo.addEventListener('touchcancel', soltar);
    inject(DestroyRef).onDestroy(() => {
      this.rollo.removeEventListener('touchstart', tocar);
      this.rollo.removeEventListener('touchmove', mover);
      this.rollo.removeEventListener('touchend', soltar);
      this.rollo.removeEventListener('touchcancel', soltar);
    });
  }

  private tocar(evento: TouchEvent): void {
    this.resto = null;
    this.pellizco = null;
    if (evento.touches.length !== 2) return;
    const [uno, otro] = evento.touches;
    const y = medio(uno.clientY, otro.clientY);
    const verso = this.versoEn(y);
    if (!verso) return;
    if (evento.cancelable) evento.preventDefault();
    const { top, height } = verso.getBoundingClientRect();
    this.pellizco = { lejos: this.entre(evento.touches), letra: this.estudio.ajustes()[this.campo()], y, verso, parte: (y - top) / (height || 1) };
  }

  private mover(evento: TouchEvent): void {
    if (this.pellizco && evento.touches.length === 2) {
      if (evento.cancelable) evento.preventDefault();
      const [uno, otro] = evento.touches;
      this.pellizco.y = medio(uno.clientY, otro.clientY);
      const pedida = Math.round((this.pellizco.letra * this.entre(evento.touches)) / this.pellizco.lejos);
      const { menor, mayor } = LETRAS[this.campo()];
      const letra = Math.min(mayor, Math.max(menor, pedida));
      if (letra === this.estudio.ajustes()[this.campo()]) return this.acomodar();
      this.estudio.ajustar({ [this.campo()]: letra });
      afterNextRender(() => this.acomodar(), { injector: this.injector });
    } else if (this.resto && evento.touches.length === 1) {
      const [dedo] = evento.touches;
      // Si el navegador ya lo está recorriendo, no se recorre dos veces.
      if (dedo.identifier !== this.resto.dedo || !evento.cancelable) return;
      evento.preventDefault();
      this.recorrido.scrollTop -= dedo.clientY - this.resto.y;
      this.resto.y = dedo.clientY;
    }
  }

  private soltar({ touches }: TouchEvent): void {
    this.resto = this.pellizco && touches.length === 1 ? { dedo: touches[0].identifier, y: touches[0].clientY } : null;
    this.pellizco = null;
  }

  private entre([uno, otro]: TouchList): number {
    return Math.max(1, Math.hypot(uno.clientX - otro.clientX, uno.clientY - otro.clientY));
  }

  /** El versículo, o la parte de la definición, a esa altura, o lo más cercano. */
  private versoEn(y: number): Element | undefined {
    const lejos = (verso: Element) => {
      const { top, bottom } = verso.getBoundingClientRect();
      return Math.max(top - y, y - bottom, 0);
    };
    return [...this.rollo.querySelectorAll(LETRAS[this.campo()].partes)]
      .map((verso) => ({ verso, lejos: lejos(verso) }))
      .sort((a, b) => a.lejos - b.lejos)[0]?.verso;
  }

  private acomodar(): void {
    if (!this.pellizco) return;
    const { verso, parte, y } = this.pellizco;
    const { top, height } = verso.getBoundingClientRect();
    this.recorrido.scrollTop += top + parte * height - y;
  }
}
