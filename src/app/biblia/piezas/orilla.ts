import { Directive, ElementRef, inject, input, output } from '@angular/core';

/** Lo que se mueve con cada toque de una flecha del teclado, en pixeles. */
const PASO = 24;

/**
 * La orilla de una columna: se arrastra para hacerla más ancha o más angosta. La de arriba de un
 * panel, para hacerlo más alto o más bajo. Quien la usa decide qué hacer con el lugar a donde se
 * lleva. También se mueve con las flechas del teclado.
 */
@Directive({
  selector: '[appOrilla]',
  host: {
    class: 'orilla',
    role: 'separator',
    tabindex: '0',
    '[attr.aria-orientation]': "deArriba() ? 'horizontal' : 'vertical'",
    '(pointerdown)': 'tomar($event)',
    '(mousedown)': '$event.preventDefault()',
    '(click)': '$event.stopPropagation()',
    '(keydown)': 'alTeclear($event)',
  },
})
export class Orilla {
  readonly deArriba = input(false);
  /** A dónde se lleva, en pixeles desde la izquierda de la ventana, o desde arriba. */
  readonly lleva = output<number>();
  /** Se dejó ahí. */
  readonly deja = output<void>();

  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  private centro(): number {
    const { left, top, width } = this.elemento.getBoundingClientRect();
    return this.deArriba() ? top : left + width / 2;
  }

  private donde({ clientX, clientY }: PointerEvent): number {
    return this.deArriba() ? clientY : clientX;
  }

  protected tomar(evento: PointerEvent): void {
    if (evento.button) return;
    evento.stopPropagation();
    // Lo que hay entre el puntero y la orilla se conserva: así no brinca al tomarla.
    const aparte = this.donde(evento) - this.centro();
    this.elemento.setPointerCapture(evento.pointerId);
    this.elemento.classList.add('tomada');
    const seguir = (movido: PointerEvent) => this.lleva.emit(this.donde(movido) - aparte);
    const soltar = () => {
      this.elemento.classList.remove('tomada');
      this.elemento.removeEventListener('pointermove', seguir);
      this.elemento.removeEventListener('lostpointercapture', soltar);
      this.deja.emit();
    };
    this.elemento.addEventListener('pointermove', seguir);
    this.elemento.addEventListener('lostpointercapture', soltar);
  }

  protected alTeclear(evento: KeyboardEvent): void {
    const teclas: Record<string, number> = this.deArriba() ? { ArrowUp: -PASO, ArrowDown: PASO } : { ArrowLeft: -PASO, ArrowRight: PASO };
    const hacia = teclas[evento.key];
    if (!hacia) return;
    evento.preventDefault();
    this.lleva.emit(this.centro() + hacia);
    this.deja.emit();
  }
}
