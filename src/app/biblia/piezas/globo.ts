import { ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, computed, inject, resource, viewChild } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { Biblioteca } from '../biblioteca';
import { Estudio } from '../estudio';
import { Lectura } from '../lectura';
import { citaDe, deClave } from '../modelo/libros';
import { TEXTOS } from '../textos';
import { colocarJunto } from './colocar';

/**
 * Las citas de las referencias de un versículo, al señalar su marca con el puntero o al llegar a ella con
 * el teclado. El puntero puede pasar al globo, que se cierra al alejarse o con Escape. Con un clic en la
 * marca se abre el panel, donde se leen.
 */
@Component({
  selector: 'app-globo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (l.globo() && citas.value()?.length) {
      <div #caja class="globo" role="group" [attr.aria-label]="t().referencias" (pointerenter)="l.seguirEnElGlobo()" (pointerleave)="l.pasarPorReferencias(null)">
        @for (cita of citas.value(); track cita.cita) {
          <button type="button" tabindex="-1" (click)="l.seguir(cita.pasaje, l.version(), l.globo()?.clave)">{{ cita.cita }}</button>
        }
      </div>
    }
  `,
})
export class Globo {
  protected readonly l = inject(Lectura);
  protected readonly t = inject(Idioma).textos(TEXTOS);
  private readonly idioma = inject(Idioma).actual;
  private readonly biblioteca = inject(Biblioteca);
  private readonly estudio = inject(Estudio);
  private readonly caja = viewChild<ElementRef<HTMLElement>>('caja');

  private readonly clave = computed(() => this.l.globo()?.clave);

  protected readonly citas = resource({
    params: () => {
      const clave = this.clave();
      return clave ? { clave, idioma: this.idioma() } : undefined;
    },
    loader: async ({ params: { clave, idioma } }) =>
      (await this.biblioteca.referencias(deClave(clave))).map((pasaje) => ({ pasaje, cita: citaDe(pasaje, idioma, true) })),
  });

  constructor() {
    afterRenderEffect(() => {
      const caja = this.caja()?.nativeElement;
      const globo = this.l.globo();
      this.citas.value();
      if (caja && globo) colocarJunto(caja, globo.ancla, this.estudio.ajustes().pagina);
    });
  }
}
