import { DestroyRef, Directive, ElementRef, inject, output } from '@angular/core';
import { Voz } from '../voz';

/** Lo que se recorre a un lado, en pixeles, y lo más que puede tardar, en milisegundos. */
const A_UN_LADO = 56;
const DE_PRISA = 650;
/** Lo que se deja el dedo para acelerar la lectura, y lo que se baja para que se quede así. */
const DEJAR_PUESTO = 450;
const PARA_FIJAR = 60;
const QUIETO = 10;

/**
 * Lo que hace el dedo sobre el texto, además de recorrerlo. Arrastrarlo a un lado avisa hacia dónde:
 * 1 a la derecha y -1 a la izquierda. Al escuchar, dejarlo puesto acelera la lectura mientras está
 * ahí, y bajarlo sin soltar la deja acelerada.
 */
@Directive({ selector: '[appDeslices]' })
export class Deslices {
  readonly deslizo = output<1 | -1>();

  private readonly voz = inject(Voz);
  private inicio: { x: number; y: number; cuando: number } | null = null;
  private espera = 0;
  private acelerando = false;

  constructor() {
    const rollo = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const oyentes: [string, (evento: never) => void][] = [
      ['touchstart', (evento: TouchEvent) => this.poner(evento)],
      ['touchmove', (evento: TouchEvent) => this.mover(evento)],
      ['touchend', (evento: TouchEvent) => this.soltar(evento)],
      ['touchcancel', () => this.dejar()],
      // Dejar el dedo puesto también abriría el menú del navegador.
      ['contextmenu', (evento: Event) => (this.acelerando || this.inicio) && this.voz.activa() && evento.preventDefault()],
    ];
    for (const [nombre, oyente] of oyentes) rollo.addEventListener(nombre, oyente as EventListener, { passive: false });
    inject(DestroyRef).onDestroy(() => {
      this.dejar();
      for (const [nombre, oyente] of oyentes) rollo.removeEventListener(nombre, oyente as EventListener);
    });
  }

  private poner({ touches, timeStamp }: TouchEvent): void {
    this.dejar();
    if (touches.length > 1) return;
    this.inicio = { x: touches[0].clientX, y: touches[0].clientY, cuando: timeStamp };
    if (!this.voz.sonando() || !this.voz.activa()) return;
    this.espera = window.setTimeout(() => {
      this.acelerando = true;
      this.voz.acelerar();
    }, DEJAR_PUESTO);
  }

  private mover(evento: TouchEvent): void {
    if (!this.inicio) return;
    const [dedo] = evento.touches;
    const baja = dedo.clientY - this.inicio.y;
    if (this.acelerando) {
      // El texto no se recorre: bajar el dedo es para dejar la velocidad fija.
      if (evento.cancelable) evento.preventDefault();
      if (baja > PARA_FIJAR) this.voz.fijarVelocidad();
    } else if (Math.hypot(dedo.clientX - this.inicio.x, baja) > QUIETO) clearTimeout(this.espera);
  }

  private soltar(evento: TouchEvent): void {
    const { inicio, acelerando } = this;
    this.dejar();
    if (acelerando) {
      // Al soltar no se cuenta también como un toque.
      if (evento.cancelable) evento.preventDefault();
      return;
    }
    if (!inicio || evento.touches.length) return;
    const [dedo] = evento.changedTouches;
    const [ancho, alto] = [dedo.clientX - inicio.x, dedo.clientY - inicio.y];
    if (Math.abs(ancho) < A_UN_LADO || Math.abs(ancho) < Math.abs(alto) * 1.8 || evento.timeStamp - inicio.cuando > DE_PRISA) return;
    if (getSelection()?.isCollapsed !== false) this.deslizo.emit(ancho > 0 ? 1 : -1);
  }

  private dejar(): void {
    clearTimeout(this.espera);
    this.inicio = null;
    if (this.acelerando) this.voz.soltarVelocidad();
    this.acelerando = false;
  }
}
