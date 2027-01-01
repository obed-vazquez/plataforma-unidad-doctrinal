import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { Estudio } from '../estudio';
import { Lectura } from '../lectura';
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
        <button type="button" class="ud-boton" [title]="etiqueta()" [attr.aria-label]="etiqueta()" (click)="voz.alternar()"><app-trazo [n]="voz.sonando() ? 'pausa' : 'tocar'" /></button>
        <span>{{ cita() }}</span>
        <button type="button" class="ud-boton velocidad" [title]="t().velocidad" [attr.aria-label]="t().velocidad" (click)="voz.cambiarVelocidad()">{{ voz.velocidad() }}×</button>
        <button type="button" class="ud-boton" [title]="t().dejarDeLeer" [attr.aria-label]="t().dejarDeLeer" (click)="voz.parar()"><app-trazo n="cerrar" /></button>
      </div>
      @if (voz.ofrecido(); as aqui) {
        <button type="button" class="leer-desde" [style.left.px]="aqui.x / escala()" [style.top.px]="aqui.y / escala()" (click)="voz.leerDesde(aqui.versiculo)"><app-trazo n="tocar" />{{ t().leerDesde(aqui.versiculo) }}</button>
      }
    }
  `,
})
export class Lector {
  protected readonly voz = inject(Voz);
  protected readonly t = inject(Idioma).textos(TEXTOS);
  private readonly idioma = inject(Idioma).actual;
  private readonly l = inject(Lectura);
  private readonly estudio = inject(Estudio);

  protected readonly escala = computed(() => this.estudio.ajustes().pagina / 100);
  protected readonly etiqueta = computed(() => (this.voz.sonando() ? this.t().pausar : this.t().continuar));
  protected readonly cita = computed(() => citaDe({ ...this.l.lugar(), versiculos: [this.voz.versiculo()] }, this.idioma()));
}
