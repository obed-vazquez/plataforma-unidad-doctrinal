import { Directive, computed, inject, input } from '@angular/core';
import { Navegacion } from './navegacion';

/** Enlace a una herramienta: <a irA="arbol">, o a algo dentro de ella: <a irA="arbol" dentro="?…">. */
@Directive({
  selector: 'a[irA]',
  host: {
    '[attr.href]': 'direccion()',
    'data-plataforma': '',
    '(click)': 'alPulsar($event)',
  },
})
export class IrA {
  readonly irA = input.required<IdHerramienta>();
  readonly dentro = input('');

  private readonly navegacion = inject(Navegacion);

  protected readonly direccion = computed(
    () => window.UnidadDoctrinal.direcciones[this.irA()] + this.dentro(),
  );

  protected alPulsar(evento: MouseEvent): void {
    if (evento.button || evento.ctrlKey || evento.metaKey || evento.shiftKey) return;
    if (this.navegacion.abrir(this.irA())) evento.preventDefault();
  }
}
