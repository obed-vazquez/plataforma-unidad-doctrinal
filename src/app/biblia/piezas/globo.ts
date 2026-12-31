import { ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, computed, inject, resource, viewChild } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { Biblioteca } from '../biblioteca';
import { Estudio } from '../estudio';
import { Lectura } from '../lectura';
import { Pasaje, citaDe, deClave } from '../modelo/libros';
import { TEXTOS } from '../textos';
import { colocarJunto } from './colocar';
import { Trazo } from './trazo';

interface Referencia {
  pasaje: Pasaje;
  cita: string;
  texto: string;
}

/** Junto a lo que se tocó: las referencias de un versículo o la palabra original. */
@Component({
  selector: 'app-globo',
  imports: [Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (l.globo(); as globo) {
      <div #caja class="globo" role="dialog" [attr.aria-label]="titulo()">
        <header>
          <h2>{{ titulo() }}</h2>
          <button type="button" class="ud-boton" [title]="t().cerrar" [attr.aria-label]="t().cerrar" (click)="l.globo.set(null)"><app-trazo n="cerrar" /></button>
        </header>
        @if (globo.tipo === 'referencias') {
          <ul>
            @for (referencia of referencias.value(); track referencia.cita) {
              <li>
                <button type="button" (click)="l.seguir(referencia.pasaje, l.version())">
                  <b>{{ referencia.cita }}</b>
                  <span>{{ referencia.texto }}</span>
                </button>
              </li>
            }
          </ul>
        } @else {
          @for (palabra of palabras.value(); track palabra.numero) {
            <section>
              @if (palabra.dice; as dice) {
                <p class="original" [lang]="palabra.numero[0] === 'H' ? 'he' : 'el'">{{ dice.original }}</p>
                <p class="pronunciacion">{{ dice.pronunciacion }} <small>{{ palabra.numero }}</small></p>
                <p [lang]="dice.idioma">{{ dice.definicion }}</p>
                @if (dice.idioma !== idioma()) { <p class="tenue">{{ t().definicionEnIngles }}</p> }
                @if (dice.usos) { <p class="tenue">{{ t().usos }} <span lang="en">{{ dice.usos }}</span></p> }
              } @else {
                <p class="pronunciacion">Strong {{ palabra.numero }}</p>
                <p class="tenue">{{ t().sinDefinicion }}</p>
              }
            </section>
          }
        }
      </div>
    }
  `,
})
export class Globo {
  protected readonly l = inject(Lectura);
  protected readonly t = inject(Idioma).textos(TEXTOS);
  protected readonly idioma = inject(Idioma).actual;
  private readonly biblioteca = inject(Biblioteca);
  private readonly estudio = inject(Estudio);
  private readonly caja = viewChild<ElementRef<HTMLElement>>('caja');

  protected readonly titulo = computed(() => {
    const globo = this.l.globo();
    if (!globo) return '';
    return globo.tipo === 'strong' ? this.t().entreComillas(globo.palabra.trim()) : this.t().referenciasDe(citaDe(deClave(globo.clave), this.idioma()));
  });

  protected readonly palabras = resource({
    params: () => {
      const globo = this.l.globo();
      return globo?.tipo === 'strong' ? { numeros: globo.numeros, idioma: this.idioma() } : undefined;
    },
    loader: ({ params: { numeros, idioma } }) =>
      Promise.all(numeros.map(async (numero) => ({ numero, dice: await this.biblioteca.palabra(numero, idioma) }))),
  });

  /** Cada referencia con su texto, en la versión que se lee. */
  protected readonly referencias = resource({
    params: () => {
      const globo = this.l.globo();
      return globo?.tipo === 'referencias' ? { clave: globo.clave, version: this.l.version(), idioma: this.idioma() } : undefined;
    },
    loader: async ({ params: { clave, version, idioma } }): Promise<Referencia[]> => {
      const pasajes = await this.biblioteca.referencias(deClave(clave));
      return Promise.all(
        pasajes.map(async (pasaje) => {
          const textos = await Promise.all(pasaje.versiculos.map((n) => this.biblioteca.texto(version, pasaje, n)));
          return { pasaje, cita: citaDe(pasaje, idioma), texto: textos.join(' ') };
        }),
      );
    },
  });

  constructor() {
    // Cambia de tamaño cuando llegan los textos.
    afterRenderEffect(() => {
      const caja = this.caja()?.nativeElement;
      const globo = this.l.globo();
      this.referencias.value();
      this.palabras.value();
      if (caja && globo) colocarJunto(caja, globo.ancla, this.estudio.ajustes().pagina);
    });
  }
}
