import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { Instalar } from '../../plataforma/instalar';
import { Estudio } from '../estudio';
import { DE_ESTUDIO, Lectura } from '../lectura';
import { TEXTOS } from '../textos';
import { BarraDe } from './ajustes-texto';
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

/** El menú del clic derecho: las herramientas de estudio para lo elegido, y lo que más se cambia del formato. */
@Component({
  selector: 'app-menu-contextual',
  imports: [BarraDe, Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h3>{{ l.cita() }}</h3>
    <ul>
      @for (uno of deEstudio; track uno.panel) {
        <li><button type="button" class="opcion" (click)="l.abrirPanel(uno.panel)"><app-trazo [n]="uno.trazo" /><b>{{ t()[uno.panel] }}</b></button></li>
      }
    </ul>
    <div class="del-formato">
      <app-barra-de campo="letra" [nombre]="t().tamano" />
      <app-barra-de campo="entreRenglones" [nombre]="t().entreRenglones" />
    </div>
    <button type="button" class="opcion" (click)="l.abrirPanel('texto')"><app-trazo n="texto" /><b>{{ t().formatoDelTexto }}</b></button>
  `,
})
export class MenuContextual {
  protected readonly l = inject(Lectura);
  protected readonly t = inject(Idioma).textos(TEXTOS);
  protected readonly deEstudio = DE_ESTUDIO;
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
      <li><button type="button" class="opcion" (click)="abrir('configuracion')"><app-trazo n="nota" /><b>{{ t().configuracionDeNotas }}</b></button></li>
      <li><button type="button" class="opcion" (click)="l.abrirPanel('ia')"><app-trazo n="ia" /><b>{{ estudio.datos().ia ? t().preguntar : t().conectarIa }}</b></button></li>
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
  protected readonly t = inject(Idioma).textos(TEXTOS);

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
