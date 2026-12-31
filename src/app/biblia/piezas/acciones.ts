import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { COLORES } from '../estudio';
import { Lectura } from '../lectura';
import { versionDe } from '../modelo/versiones';
import { TEXTOS } from '../textos';
import { Trazo } from './trazo';

const recortar = (texto: string, largo: number) => (texto.length > largo ? `${texto.slice(0, largo).trimEnd()}…` : texto);

/** Lo que se puede hacer con los versículos enfocados o con la parte del texto que se seleccionó. */
@Component({
  selector: 'app-acciones',
  imports: [Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (l.elegidos().length) {
      <!-- Sin «preventDefault», tocar un botón quitaría la selección del texto. -->
      <div class="acciones" role="toolbar" [attr.aria-label]="t().acciones" (mousedown)="$event.preventDefault()">
        <div class="que">
          <b>{{ l.cita() }}</b>
          @if (l.parte(); as parte) { <span>{{ t().entreComillas(corto(parte.texto)) }} {{ t().soloEn(sigla()) }}</span> }
          <button type="button" class="ud-boton" [title]="t().soltar" [attr.aria-label]="t().soltar" (click)="l.soltar()"><app-trazo n="cerrar" /></button>
        </div>

        @if (l.parcialesElegidos().length) {
          <div class="partes" role="group" [attr.aria-label]="t().queResaltado">
            <button type="button" class="ficha" [attr.aria-pressed]="!l.objetivo()" (click)="l.objetivo.set(null)">{{ t().completo(l.enfocados().length) }}</button>
            @for (parcial of l.parcialesElegidos(); track parcial.id) {
              <button type="button" class="ficha" [style.--punto]="'var(--' + parcial.color + '-filo)'" [attr.aria-pressed]="l.objetivo() === parcial.id"
                      (click)="l.objetivo.set(parcial.id)"><i></i>{{ corto(parcial.texto) }}</button>
            }
          </div>
        }

        <div class="colores" role="group" [attr.aria-label]="t().resaltar">
          @for (color of colores; track color) {
            <button type="button" [style.--resaltado]="'var(--' + color + ')'" [style.--orilla]="'var(--' + color + '-filo)'" [title]="t().colores[color]" [attr.aria-label]="t().colores[color]"
                    [attr.aria-pressed]="l.color() === color" (click)="l.resaltar(color)"></button>
          }
          @if (l.color() || l.objetivo()) {
            <button type="button" class="ud-boton" [title]="t().quitarResaltado" [attr.aria-label]="t().quitarResaltado" (click)="l.quitarResaltado()"><app-trazo n="borrar" /></button>
          }
        </div>

        <div class="hacer">
          <button type="button" class="ud-boton" (click)="l.anotar()"><app-trazo n="nota" /><span>{{ t().nota }}</span></button>
          <span class="doble">
            <button type="button" class="ud-boton" (click)="l.copiar()"><app-trazo n="copiar" /><span>{{ t().copiar }}</span></button>
            <button type="button" class="ud-boton" [title]="t().formatoParaCopiar" [attr.aria-label]="t().formatoParaCopiar" (click)="l.dialogo.set({ tipo: 'copia' })"><app-trazo n="abajo" /></button>
          </span>
          <button type="button" class="ud-boton" (click)="l.dialogo.set({ tipo: 'compartir' })"><app-trazo n="compartir" /><span>{{ t().compartir }}</span></button>
          <button type="button" class="ud-boton" [attr.aria-pressed]="l.marcado()" (click)="l.marcar()"><app-trazo n="marcador" /><span>{{ t().marcador }}</span></button>
          <button type="button" class="ud-boton detalles" (click)="l.ver(l.pestana())"><app-trazo n="panel" /><span>{{ t().detalles }}</span></button>
        </div>
      </div>
    }
  `,
})
export class Acciones {
  protected readonly l = inject(Lectura);
  protected readonly t = inject(Idioma).textos(TEXTOS);
  protected readonly colores = COLORES;
  protected readonly sigla = computed(() => versionDe(this.l.parte()?.fragmento.version ?? '')?.sigla ?? '');

  protected corto(texto: string): string {
    return recortar(texto, 34);
  }
}
