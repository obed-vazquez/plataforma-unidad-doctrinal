import { ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, computed, inject, resource, viewChild } from '@angular/core';
import { Biblioteca } from '../biblioteca';
import { Estudio } from '../estudio';
import { Lectura } from '../lectura';
import { colocarJunto } from './colocar';
import { colorDeStrong } from './fuentes';

/** Con Strong en línea, la definición breve de la palabra que se señala con el puntero. El resto está en el panel. */
@Component({
  selector: 'app-al-paso',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[style.--strong-color]': 'colorDelNumero()' },
  template: `
    @if (l.senalada() && palabras.value()?.length) {
      <div #caja class="al-paso" role="tooltip">
        @for (palabra of palabras.value(); track palabra.numero) {
          <section>
            <p class="cual"><span class="original" [lang]="palabra.numero[0] === 'H' ? 'he' : 'el'">{{ palabra.dice.original }}</span>
              <span class="pronunciacion">{{ palabra.dice.pronunciacion }}</span> <small class="numero-strong">{{ palabra.numero }}</small></p>
            <div class="definicion breve" [lang]="palabra.dice.idioma" [innerHTML]="palabra.dice.definicion"></div>
          </section>
        }
      </div>
    }
  `,
})
export class AlPaso {
  protected readonly l = inject(Lectura);
  private readonly biblioteca = inject(Biblioteca);
  private readonly estudio = inject(Estudio);
  private readonly caja = viewChild<ElementRef<HTMLElement>>('caja');

  protected readonly colorDelNumero = computed(() => colorDeStrong(this.estudio.ajustes().strongColor));

  protected readonly palabras = resource({
    params: () => {
      const senalada = this.l.senalada();
      return senalada ? { numeros: senalada.numeros, idioma: this.l.idiomaStrong() } : undefined;
    },
    loader: async ({ params: { numeros, idioma } }) => {
      const leidas = await Promise.all(numeros.map(async (numero) => ({ numero, dice: await this.biblioteca.palabra(numero, idioma) })));
      return leidas.flatMap(({ numero, dice }) => (dice ? [{ numero, dice }] : []));
    },
  });

  constructor() {
    // Cambia de tamaño cuando llega la definición.
    afterRenderEffect(() => {
      const caja = this.caja()?.nativeElement;
      const senalada = this.l.senalada();
      this.palabras.value();
      if (caja && senalada) colocarJunto(caja, senalada.ancla, this.estudio.ajustes().pagina);
    });
  }
}
