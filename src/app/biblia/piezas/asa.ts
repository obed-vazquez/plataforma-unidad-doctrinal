import { ChangeDetectionStrategy, Component, ElementRef, inject, input } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { Altos } from '../estudio';
import { Lectura } from '../lectura';
import { TEXTOS } from '../textos';
import { Orilla } from './orilla';

/** En el teléfono, de donde se toma un panel para hacerlo más alto o más bajo. Va al principio de él. */
@Component({
  selector: 'app-asa',
  imports: [Orilla],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (l.telefono()) {
      <div appOrilla [deArriba]="true" class="de-arriba" [title]="t().altoDelPanel" [attr.aria-label]="t().altoDelPanel" [attr.aria-valuenow]="l.altos()[de()]"
           (lleva)="llevar($event)" (deja)="l.dejarAlto(de())" (dblclick)="l.dejarAlto(de(), null)"></div>
    }
  `,
})
export class Asa {
  readonly de = input.required<keyof Altos>();
  protected readonly l = inject(Lectura);
  protected readonly t = inject(Idioma).textos(TEXTOS);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected llevar(y: number): void {
    this.l.llevarAlto(this.de(), y, this.elemento.parentElement!.getBoundingClientRect().bottom);
  }
}
