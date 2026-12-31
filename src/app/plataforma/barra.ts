import { CUSTOM_ELEMENTS_SCHEMA, ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { Navegacion } from './navegacion';

/**
 * La barra de la plataforma (compartido/barra.css): el menú, los ajustes y, si la página los pone,
 * un grupo «ud-centro» con lo que se está viendo y otro «ud-propios» con sus controles.
 * Flota encima de la página sin ocupar espacio.
 */
@Component({
  selector: 'app-barra',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="ud-barra difumina">
      <ud-menu [attr.actual]="actual()" (ud-ir)="alIr($event)"></ud-menu>
      <ng-content select=".ud-centro" />
      <div class="ud-derecha">
        <ng-content select=".ud-propios" />
        <ud-ajustes></ud-ajustes>
      </div>
    </header>
  `,
  styles: ':host { position: sticky; z-index: 40; top: 0; display: block; height: 0; }',
})
export class Barra {
  readonly actual = input.required<IdHerramienta>();

  private readonly navegacion = inject(Navegacion);

  protected alIr(evento: Event): void {
    const { id } = (evento as CustomEvent<{ id: IdHerramienta }>).detail;
    if (this.navegacion.abrir(id)) evento.preventDefault();
  }
}
