import { ChangeDetectionStrategy, Component, ElementRef, inject, input } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { Altos } from '../estudio';
import { Lectura } from '../lectura';
import { TEXTOS } from '../textos';
import { Orilla } from './orilla';

/** Si al soltarlo queda más bajo que esto, se cierra. En pixeles. */
const CASI_CERRADO = 104;
/** También si se avienta hacia abajo: qué tan rápido, en pixeles por milisegundo, y cuánto tiene que haber bajado. */
const AVENTADO = 0.35;
const BAJADO = 30;
/** La rapidez se mide con lo que se movió en este tiempo. */
const MEDIDA = 100;

/**
 * En el teléfono, de donde se toma un panel para hacerlo más alto o más bajo, o para cerrarlo al
 * llevarlo hasta abajo. Va al principio de él.
 */
@Component({
  selector: 'app-asa',
  imports: [Orilla],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (l.telefono()) {
      <div appOrilla [deArriba]="true" class="de-arriba" [title]="t().altoDelPanel" [attr.aria-label]="t().altoDelPanel" [attr.aria-valuenow]="l.altos()[de()]"
           (lleva)="llevar($event)" (deja)="dejar()" (dblclick)="l.dejarAlto(de(), null)"></div>
    }
  `,
})
export class Asa {
  readonly de = input.required<keyof Altos>();
  protected readonly l = inject(Lectura);
  protected readonly t = inject(Idioma).textos(TEXTOS);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /** Cómo estaba al tomarlo, y por dónde ha pasado. */
  private tomado: { alto: number | null; desde: number; abajo: number } | null = null;
  private pasos: { y: number; cuando: number }[] = [];

  protected llevar(y: number): void {
    const panel = this.elemento.parentElement!;
    if (!this.tomado) {
      const { top, bottom } = panel.getBoundingClientRect();
      this.tomado = { alto: this.l.altos()[this.de()] ?? null, desde: top, abajo: bottom };
      this.pasos = [];
    }
    const { abajo } = this.tomado;
    const cuando = performance.now();
    this.pasos = [...this.pasos.filter((paso) => cuando - paso.cuando < MEDIDA), { y, cuando }];
    this.l.llevarAlto(this.de(), y, abajo);
    // Más bajo de lo que puede quedar, baja con el dedo: así se ve que se va a cerrar.
    panel.style.translate = abajo - y < CASI_CERRADO ? `0 ${Math.round(CASI_CERRADO - abajo + y)}px` : '';
  }

  protected dejar(): void {
    const { tomado } = this;
    const [primero, ultimo] = [this.pasos[0], this.pasos.at(-1)];
    this.tomado = null;
    if (!tomado || !primero || !ultimo) return;
    this.elemento.parentElement!.style.translate = '';
    // Quien se detuvo antes de soltarlo ya no lo está aventando.
    const rapidez = performance.now() - ultimo.cuando < MEDIDA ? (ultimo.y - primero.y) / Math.max(16, ultimo.cuando - primero.cuando) : 0;
    const aventado = rapidez > AVENTADO && ultimo.y - tomado.desde > BAJADO;
    if (!aventado && tomado.abajo - ultimo.y >= CASI_CERRADO) return this.l.dejarAlto(this.de());
    // Al abrirlo otra vez mide lo mismo que antes de cerrarlo.
    this.l.dejarAlto(this.de(), tomado.alto);
    this.cerrar();
  }

  private cerrar(): void {
    if (this.de() === 'nota') this.l.cerrarNota();
    else if (this.de() === this.l.menu()) this.l.menu.set(null);
    else this.l.panel.set(null);
  }
}
