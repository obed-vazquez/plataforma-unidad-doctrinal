import { ChangeDetectionStrategy, Component, ElementRef, Injector, afterNextRender, computed, inject, linkedSignal } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { Estudio } from '../estudio';
import { Lectura, SE_COMPARTE } from '../lectura';
import { versionDe } from '../modelo/versiones';
import { TEXTOS } from '../textos';
import { Voz } from '../voz';
import { Topicos } from './topicos';
import { Trazo } from './trazo';

const recortar = (texto: string, largo: number) => (texto.length > largo ? `${texto.slice(0, largo).trimEnd()}…` : texto);

/** Lo que se puede hacer con los versículos enfocados o con la parte del texto que se seleccionó. */
@Component({
  selector: 'app-acciones',
  imports: [Topicos, Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (l.elegidos().length && !l.enLinea()) {
      <div class="acciones" role="toolbar" [attr.aria-label]="t().acciones" (mousedown)="alPresionar($event)">
        <div class="que">
          <b>{{ l.cita() }}</b>
          @if (l.parte(); as parte) { <span>{{ t().entreComillas(corto(parte.texto)) }}@if (soloAhi(); as sigla) { {{ t().soloEn(sigla) }}}</span> }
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

        @if (conTopicos()) {
          @if (l.topicosDeLoElegido().length) {
            <div class="fichas sus-topicos" role="group" [attr.aria-label]="t().topicosDe(l.cita())">
              @for (suyo of l.topicosDeLoElegido(); track suyo.nota.id) {
                <span class="ficha"><app-trazo n="topico" /><b>{{ suyo.nota.titulo }}</b>
                  @if (suyo.tiene < suyo.todos) { <small>{{ t().algunos(suyo.tiene, suyo.todos) }}</small> }
                  @if (suyo.seQuita) {
                    @let quitar = t().quitarDelTopico(l.cita(), suyo.nota.titulo);
                    <button type="button" [title]="quitar" [attr.aria-label]="quitar" (click)="l.desligar(suyo.nota)"><app-trazo n="cerrar" /></button>
                  }
                </span>
              }
            </div>
          }
          <app-topicos [menos]="l.topicosConLoElegido()" (elige)="l.ligar($event)" (crea)="conTopicos.set(false); l.anotar($event, citado)" />
        }

        <div class="colores" role="group" [attr.aria-label]="t().resaltar">
          @for (color of estudio.colores(); track color) {
            <button type="button" [style.--resaltado]="'var(--' + color + ')'" [style.--orilla]="'var(--' + color + '-filo)'" [title]="t().colores[color]" [attr.aria-label]="t().colores[color]"
                    [attr.aria-pressed]="l.color() === color" (click)="l.resaltar(color)"></button>
          }
          @let hayMas = estudio.hayMasColores();
          <button type="button" class="ud-boton mas-colores" [title]="hayMas ? t().masColores : t().menosColores" [attr.aria-label]="hayMas ? t().masColores : t().menosColores" (click)="estudio.cambiarColores()"><app-trazo [n]="hayMas ? 'mas' : 'menos'" /></button>
          @if (l.color() || l.objetivo()) {
            <button type="button" class="ud-boton" [title]="t().quitarResaltado" [attr.aria-label]="t().quitarResaltado" (click)="l.quitarResaltado()"><app-trazo n="borrar" /></button>
          }
        </div>

        <!-- En el teléfono van sin su nombre, en el mismo renglón que los colores. -->
        <div class="hacer">
          @if (voz.tiene(l.elegidos()[0])) {
            <button type="button" class="ud-boton" [title]="t().leerEnVozAlta" [attr.aria-label]="t().leerEnVozAlta" (click)="voz.leerDesde(l.elegidos()[0])"><app-trazo n="voz" /></button>
          }
          <!-- Con la nota abierta, el mismo botón la cierra. -->
          <button type="button" class="ud-boton" [title]="l.editando() ? t().cerrarNota : t().nota" [attr.aria-label]="l.editando() ? t().cerrarNota : t().nota" [attr.aria-pressed]="!!l.editando()" (click)="l.editando() ? l.cerrarNota() : l.anotar()"><app-trazo n="nota" /><span>{{ t().nota }}</span></button>
          <button type="button" class="ud-boton" [title]="t().topico" [attr.aria-label]="t().topico" [attr.aria-expanded]="conTopicos()" (click)="alternarTopicos()"><app-trazo n="topico" /><span>{{ t().topico }}</span></button>
          <span class="doble">
            <button type="button" class="ud-boton" [title]="t().copiar" [attr.aria-label]="t().copiar" (click)="l.copiar()"><app-trazo n="copiar" /><span>{{ t().copiar }}</span></button>
            <button type="button" class="ud-boton" [title]="t().formatoParaCopiar" [attr.aria-label]="t().formatoParaCopiar" (click)="l.dialogo.set({ tipo: 'copia' })"><app-trazo n="abajo" /></button>
          </span>
          @let enlace = seComparte ? t().compartir : t().copiarEnlace;
          <button type="button" class="ud-boton" [title]="enlace" [attr.aria-label]="enlace" (click)="l.compartirEnlace()"><app-trazo [n]="seComparte ? 'compartir' : 'enlace'" /><span>{{ enlace }}</span></button>
          <button type="button" class="ud-boton" [title]="t().marcador" [attr.aria-label]="t().marcador" [attr.aria-pressed]="l.marcado()" (click)="l.marcar()"><app-trazo n="marcador" /><span>{{ t().marcador }}</span></button>
        </div>
      </div>
    }
  `,
})
export class Acciones {
  protected readonly l = inject(Lectura);
  protected readonly t = inject(Idioma).textos(TEXTOS);
  protected readonly estudio = inject(Estudio);
  protected readonly voz = inject(Voz);
  protected readonly seComparte = SE_COMPARTE;
  /** Sin números de Strong ni liga con el original, lo resaltado no puede verse en las demás. */
  protected readonly soloAhi = computed(() => {
    const version = versionDe(this.l.parte()?.fragmento.version ?? '');
    return version && !version.strong && !version.ligada ? version.sigla : '';
  });

  /** Se cierra al elegir otra cosa. */
  protected readonly conTopicos = linkedSignal({ source: () => this.l.elegidos().join(), computation: () => false });
  /** La parte del texto que estaba seleccionada: al escribir en el campo, la página la suelta. */
  protected citado: string | undefined;

  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly inyector = inject(Injector);

  /** Sin «preventDefault», tocar un botón quitaría la selección del texto. */
  protected alPresionar(evento: Event): void {
    if (!(evento.target instanceof HTMLInputElement)) evento.preventDefault();
  }

  protected alternarTopicos(): void {
    if (this.conTopicos()) {
      this.conTopicos.set(false);
      return;
    }
    const elegidos = this.l.elegidos();
    this.citado = this.l.parte()?.texto;
    this.l.soltar();
    this.l.enfocados.set(elegidos);
    this.conTopicos.set(true);
    afterNextRender(() => this.elemento.nativeElement.querySelector<HTMLInputElement>('.topicos input')?.focus(), { injector: this.inyector });
  }

  protected corto(texto: string): string {
    return recortar(texto, 34);
  }
}
