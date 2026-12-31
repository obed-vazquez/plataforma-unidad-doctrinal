import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { Tema } from '../../plataforma/tema';
import { Estudio } from '../estudio';
import { Lectura } from '../lectura';
import { TEXTOS } from '../textos';
import { Trazo } from './trazo';

const TAMANO = { menor: 90, mayor: 130, paso: 10 };

/** El menú con todo lo que no necesita estar a la vista mientras se lee. */
@Component({
  selector: 'app-opciones',
  imports: [Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul>
      <li><button type="button" class="opcion" (click)="l.abrirPanel('buscar')"><app-trazo n="buscar" /><b>{{ t().buscar }}</b><kbd>Ctrl F</kbd></button></li>
      <li><button type="button" class="opcion" [attr.aria-pressed]="l.modo() === 'paralelo'" (click)="l.cambiarModo('paralelo')"><app-trazo n="paralelo" /><b>{{ t().paralelo }}</b></button></li>
      <li><button type="button" class="opcion" [attr.aria-pressed]="l.modo() === 'comparar'" (click)="l.cambiarModo('comparar')"><app-trazo n="comparar" /><b>{{ t().comparar }}</b></button></li>
      <li><button type="button" class="opcion" (click)="l.abrirPanel('mis-notas')"><app-trazo n="lista" /><b>{{ t().misNotas }}</b><small>{{ estudio.notas().length }}</small></button></li>
      <li><button type="button" class="opcion" (click)="l.abrirPanel('ia')"><app-trazo n="ia" /><b>{{ estudio.datos().ia ? t().preguntar : t().conectarIa }}</b></button></li>
    </ul>

    <ul>
      <li><button type="button" class="opcion" (click)="l.abrirPanel('texto')"><app-trazo n="texto" /><b>{{ t().textoDeLaBiblia }}</b></button></li>
      <li>
        <label class="interruptor"><span>{{ t().verNotas }}</span>
          <input type="checkbox" role="switch" [checked]="estudio.ajustes().verNotas" (change)="estudio.ajustar({ verNotas: !estudio.ajustes().verNotas })"></label>
      </li>
      <li>
        <label class="interruptor"><span>{{ t().verReferencias }}</span>
          <input type="checkbox" role="switch" [checked]="estudio.ajustes().verReferencias" (change)="estudio.ajustar({ verReferencias: !estudio.ajustes().verReferencias })"></label>
      </li>
      <li>
        <label class="interruptor"><span>{{ t().temaOscuro }}</span>
          <input type="checkbox" role="switch" [checked]="tema() === 'oscuro'" (change)="plataforma.alternarTema()"></label>
      </li>
      <li class="medida">
        <span>{{ t().tamanoDeLaPagina }}</span>
        <button type="button" class="ud-boton" [disabled]="estudio.ajustes().pagina <= tamano.menor" [attr.aria-label]="t().masChico" [title]="t().masChico" (click)="medir(-1)">A</button>
        <output>{{ estudio.ajustes().pagina }}%</output>
        <button type="button" class="ud-boton mayor" [disabled]="estudio.ajustes().pagina >= tamano.mayor" [attr.aria-label]="t().masGrande" [title]="t().masGrande" (click)="medir(1)">A</button>
      </li>
    </ul>

    <ul>
      <li>
        <button type="button" class="opcion" (click)="abrir('cuenta')"><app-trazo n="persona" /><b>{{ estudio.datos().cuenta ? t().tuCuenta : t().entrar }}</b>
          @if (estudio.datos().cuenta; as cuenta) { <small>{{ cuenta.nombre || t().anonimo }}</small> }</button>
      </li>
      <li><button type="button" class="opcion" (click)="abrir('copia')"><app-trazo n="copiar" /><b>{{ t().formatoParaCopiar }}</b></button></li>
      <li><button type="button" class="opcion" (click)="abrir('terminos')"><app-trazo n="nota" /><b>{{ t().terminos }}</b></button></li>
    </ul>
  `,
})
export class Opciones {
  protected readonly l = inject(Lectura);
  protected readonly estudio = inject(Estudio);
  protected readonly t = inject(Idioma).textos(TEXTOS);
  protected readonly tema = inject(Tema).actual;
  protected readonly plataforma = window.UnidadDoctrinal;
  protected readonly tamano = TAMANO;

  protected medir(hacia: 1 | -1): void {
    const pagina = this.estudio.ajustes().pagina + hacia * TAMANO.paso;
    this.estudio.ajustar({ pagina: Math.min(TAMANO.mayor, Math.max(TAMANO.menor, pagina)) });
  }

  protected abrir(tipo: 'cuenta' | 'copia' | 'terminos'): void {
    this.l.menu.set(null);
    this.l.dialogo.set({ tipo });
  }
}
