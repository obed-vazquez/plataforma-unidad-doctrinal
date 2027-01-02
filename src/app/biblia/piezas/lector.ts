import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { Estudio } from '../estudio';
import { citaDe } from '../modelo/libros';
import { TEXTOS } from '../textos';
import { Voz } from '../voz';
import { Trazo } from './trazo';

/** Los controles de la lectura en voz alta, y el botón que sale donde se tocó para seguir desde ahí. */
@Component({
  selector: 'app-lector',
  imports: [Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (voz.activa()) {
      <div class="lector" role="group" [attr.aria-label]="t().lecturaEnVozAlta">
        @let atajos = t().atajosDeVoz;
        <button type="button" class="ud-boton tocar" [title]="etiqueta() + ' (' + atajos.alternar + ')'" [attr.aria-label]="etiqueta()" (click)="voz.alternar()"><app-trazo [n]="voz.sonando() ? 'pausa' : 'tocar'" /></button>
        <span [title]="atajos.lugar">{{ cita() }}</span>
        <button type="button" class="ud-boton velocidad" [title]="t().velocidad + ' (' + atajos.velocidad + ')'" [attr.aria-label]="t().velocidad" (click)="voz.cambiarVelocidad()">{{ voz.velocidad() }}×</button>
        <button type="button" class="ud-boton" [title]="t().dejarDeLeer + ' (' + atajos.parar + ')'" [attr.aria-label]="t().dejarDeLeer" (click)="voz.parar()"><app-trazo n="cerrar" /></button>
      </div>
      @if (voz.senal(); as senal) {
        <div class="senal-de-voz {{ senal.que }}" role="status">{{ t().senalDeVoz[senal.que](senal.cuanto) }}</div>
      }
      @if (voz.ofrecido(); as aqui) {
        <button type="button" class="leer-desde" [style.left.px]="aqui.x / escala()" [style.top.px]="aqui.y / escala()" (click)="voz.leerDesde(aqui.clave)"><app-trazo n="tocar" />{{ t().leerDesde(aqui.versiculo) }}</button>
      }
    }
  `,
})
export class Lector {
  protected readonly voz = inject(Voz);
  protected readonly t = inject(Idioma).textos(TEXTOS);
  private readonly idioma = inject(Idioma).actual;
  private readonly estudio = inject(Estudio);

  protected readonly escala = computed(() => this.estudio.ajustes().pagina / 100);
  protected readonly etiqueta = computed(() => (this.voz.sonando() ? this.t().pausar : this.t().continuar));
  protected readonly cita = computed(() => citaDe({ ...this.voz.lugar(), versiculos: this.voz.versiculo() ? [this.voz.versiculo()] : [] }, this.idioma()));
}
