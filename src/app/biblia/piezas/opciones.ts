import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { Instalar } from '../../plataforma/instalar';
import { Tema } from '../../plataforma/tema';
import { Color, Estudio } from '../estudio';
import { DE_ESTUDIO, Lectura } from '../lectura';
import { claveDe, tituloDe } from '../modelo/libros';
import { TEXTOS } from '../textos';
import { Voz } from '../voz';
import { Trazo } from './trazo';

/** En el teléfono, los resaltados, las notas, los tópicos y los análisis comparten un botón que abre este menú. */
@Component({
  selector: 'app-menu-de-estudio',
  imports: [Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul>
      @for (uno of deEstudio; track uno.panel) {
        <li><button type="button" class="opcion" (click)="l.alternarPanel(uno.panel)"><app-trazo [n]="uno.trazo" /><b>{{ t()[uno.panel] }}</b></button></li>
      }
    </ul>
  `,
})
export class MenuDeEstudio {
  protected readonly l = inject(Lectura);
  protected readonly t = inject(Idioma).textos(TEXTOS);
  protected readonly deEstudio = DE_ESTUDIO;
}

/** El menú del clic derecho: lo que más se hace con lo elegido. Sin nada elegido, lo que se puede hacer con el capítulo. */
@Component({
  selector: 'app-menu-contextual',
  imports: [Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Sin esto, tocar un botón quitaría la selección del texto.
  host: { '(mousedown)': '$event.preventDefault()' },
  template: `
    @let conAlgo = l.elegidos().length > 0;
    <h3>{{ conAlgo ? l.cita() : capitulo() }}</h3>
    <ul>
      @if (conAlgo) {
        <li class="opcion de-colores" role="group" [attr.aria-label]="t().resaltar"><app-trazo n="marcatextos" /><b>{{ t().resaltar }}</b>
          <span class="colores">
            @for (color of estudio.masUsados(); track color) {
              @let puesto = l.color() === color;
              <button type="button" [style.--resaltado]="'var(--' + color + ')'" [style.--orilla]="'var(--' + color + '-filo)'" [title]="puesto ? t().quitarResaltado : t().colores[color]"
                      [attr.aria-label]="t().colores[color]" [attr.aria-pressed]="puesto" (click)="resaltar(color, puesto)"></button>
            }
          </span></li>
        <li><button type="button" class="opcion" (click)="cerrar(); l.anotar()"><app-trazo n="nota" /><b>{{ t().crearNota }}</b></button></li>
        <li><button type="button" class="opcion" (click)="cerrar(); l.copiar()"><app-trazo n="copiar" /><b>{{ t().copiarTexto }}</b></button></li>
      }
      <li><button type="button" class="opcion" [title]="t().copiarEnlaceDe(conAlgo ? l.cita() : capitulo())" (click)="cerrar(); l.copiarEnlace()"><app-trazo n="enlace" /><b>{{ t().copiarEnlace }}</b></button></li>
      @if (conAlgo ? voz.puedeLeerSolo(l.elegidos()) : voz.tiene(inicio())) {
        <li><button type="button" class="opcion" (click)="conAlgo ? voz.leerSolo(l.elegidos()) : voz.leerDesde(inicio())"><app-trazo n="voz" /><b>{{ t().leerEnVozAlta }}</b></button></li>
      }
      <li><button type="button" class="opcion" (click)="l.abrirPanel('texto')"><app-trazo n="texto" /><b>{{ t().formatoDelTexto }}</b></button></li>
    </ul>
  `,
})
export class MenuContextual {
  protected readonly l = inject(Lectura);
  protected readonly t = inject(Idioma).textos(TEXTOS);
  protected readonly estudio = inject(Estudio);
  protected readonly voz = inject(Voz);
  private readonly idioma = inject(Idioma).actual;

  protected readonly capitulo = computed(() => tituloDe(this.l.deContexto(), this.idioma()));
  protected readonly inicio = computed(() => claveDe(this.l.deContexto().libro, this.l.deContexto().capitulo, 1));

  protected cerrar(): void {
    this.l.menu.set(null);
  }

  /** El color que ya tiene lo quita. */
  protected resaltar(color: Color, puesto: boolean): void {
    this.cerrar();
    if (puesto) this.l.quitarResaltado();
    else this.l.resaltar(color);
  }
}

/** El menú «Configuración», con todo lo que no necesita estar a la vista mientras se lee. */
@Component({
  selector: 'app-opciones',
  imports: [Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul>
      <li>
        <button type="button" class="opcion" (click)="abrir('cuenta')"><app-trazo n="persona" /><b>{{ estudio.datos().cuenta ? t().tuCuenta : t().entrar }}</b>
          @if (estudio.datos().cuenta; as cuenta) { <small>{{ cuenta.nombre || t().anonimo }}</small> }</button>
      </li>
      <li><button type="button" class="opcion" (click)="l.abrirPanel('texto')"><app-trazo n="texto" /><b>{{ t().formatoDelTexto }}</b></button></li>
      <li><label class="opcion"><app-trazo n="senalar" /><b>{{ t().strongEnLinea }}</b><input type="checkbox" role="switch" [checked]="l.enLinea()" (change)="l.ponerEnLinea(!l.enLinea())"></label></li>
      <li><label class="opcion"><app-trazo n="numeros" /><b>{{ t().strongCalculado }}<small>{{ t().queEsCalculado }}</small></b><input type="checkbox" role="switch" [checked]="estudio.datos().strongCalculado" (change)="l.ponerCalculado(!estudio.datos().strongCalculado)"></label></li>
      <li><button type="button" class="opcion" (click)="abrir('configuracion')"><app-trazo n="nota" /><b>{{ t().configuracionDeNotas }}</b></button></li>
      @if (l.telefono()) {
        <!-- En una pantalla más ancha están en la barra. -->
        <li class="opcion"><app-trazo n="mundo" /><b>{{ t().idiomaDeLaPagina }}</b>
          <div class="segmentos" role="radiogroup" [attr.aria-label]="t().idiomaDeLaPagina">
            @for (opcion of idiomas; track opcion) {
              <label><input type="radio" name="idioma" [checked]="idioma() === opcion" (change)="plataforma.alternarIdioma()"><span>{{ opcion.toUpperCase() }}</span></label>
            }
          </div></li>
        <li class="opcion"><app-trazo n="ajuste" /><b>{{ t().tema }}</b>
          <div class="segmentos" role="radiogroup" [attr.aria-label]="t().tema">
            @for (opcion of temas; track opcion) {
              <label><input type="radio" name="tema-de-la-pagina" [checked]="tema() === opcion" (change)="plataforma.alternarTema()"><span>{{ t().temas[opcion] }}</span></label>
            }
          </div></li>
      }
      @if (l.telefono() && instalar.como()) {
        <li><button type="button" class="opcion" (click)="instalarla()"><app-trazo n="instalar" /><b>{{ t().instalar }}</b></button></li>
      }
      <li><button type="button" class="opcion" (click)="abrir('fuentes')"><app-trazo n="libro" /><b>{{ t().fuentes }}</b></button></li>
      <li><button type="button" class="opcion" (click)="abrir('terminos')"><app-trazo n="lista" /><b>{{ t().terminos }}</b></button></li>
    </ul>
  `,
})
export class Opciones {
  protected readonly l = inject(Lectura);
  protected readonly estudio = inject(Estudio);
  protected readonly idioma = inject(Idioma).actual;
  protected readonly t = inject(Idioma).textos(TEXTOS);
  protected readonly tema = inject(Tema).actual;
  protected readonly plataforma = window.UnidadDoctrinal;
  protected readonly idiomas = ['es', 'en'] as const;
  protected readonly temas = ['oscuro', 'claro'] as const;

  protected readonly instalar = inject(Instalar);

  protected instalarla(): void {
    this.l.menu.set(null);
    if (this.instalar.como() === 'boton') void this.instalar.pedir();
    else this.l.dialogo.set({ tipo: 'aviso', titulo: this.t().instalar, texto: this.t().instalarAMano });
  }

  protected abrir(tipo: 'cuenta' | 'configuracion' | 'fuentes' | 'terminos'): void {
    this.l.menu.set(null);
    this.l.dialogo.set({ tipo });
  }
}
