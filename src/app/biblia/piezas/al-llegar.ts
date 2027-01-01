import { Directive, ElementRef, afterRenderEffect, inject, input, output } from '@angular/core';

/** Va al final de una lista que se carga por tandas: avisa cuando quien lee llega ahí, para traer las que siguen. */
@Directive({ selector: '[appAlLlegar]' })
export class AlLlegar {
  /** Cuántas hay cargadas. Al cambiar se vuelve a ver, por si la tanda no llenó la pantalla. */
  readonly appAlLlegar = input.required<number>();
  readonly llega = output<void>();

  constructor() {
    const fin = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    afterRenderEffect((alLimpiar) => {
      this.appAlLlegar();
      const vigia = new IntersectionObserver(([{ isIntersecting }]) => {
        if (isIntersecting) this.llega.emit();
      });
      vigia.observe(fin);
      alLimpiar(() => vigia.disconnect());
    });
  }
}
