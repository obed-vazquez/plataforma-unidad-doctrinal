import { DestroyRef, Directive, inject } from '@angular/core';
import { Lectura } from '../lectura';
import { Voz } from '../voz';

/** Lo que pueden separarse los dos toques, en milisegundos y en pixeles. */
const ENTRE_TOQUES = 320;
const CERCA = 32;

/**
 * En el teléfono, dos toques en cualquier parte del texto abren la selección de pasaje. El primero
 * hace de inmediato lo de siempre, sin esperar al segundo; si llega, lo que cambió queda como estaba.
 * Al escuchar en voz alta, en cambio, adelantan o regresan la lectura.
 */
@Directive({ selector: '[appDobleToque]' })
export class DobleToque {
  private readonly l = inject(Lectura);
  private readonly voz = inject(Voz);
  private anterior: { cuando: number; x: number; y: number; deshacer: () => void } | null = null;

  /** Con el ratón, al escuchar, un doble clic sigue la lectura desde ese versículo. */
  private conDedo = false;

  constructor() {
    // Se atiende antes que nadie: el primer toque pudo abrir algo justo debajo del dedo.
    const tocar = (evento: MouseEvent) => this.alTocar(evento);
    const apoyar = ({ pointerType }: PointerEvent) => (this.conDedo = pointerType === 'touch');
    document.addEventListener('click', tocar, { capture: true });
    document.addEventListener('pointerdown', apoyar, { capture: true });
    inject(DestroyRef).onDestroy(() => {
      document.removeEventListener('click', tocar, { capture: true });
      document.removeEventListener('pointerdown', apoyar, { capture: true });
    });
  }

  private alTocar(evento: MouseEvent): void {
    const { clientX: x, clientY: y, timeStamp: cuando } = evento;
    const { anterior } = this;
    this.anterior = null;
    if (this.voz.activa()) return this.alEscuchar(evento, anterior);
    if (!this.l.telefono()) return;
    if (anterior && cuando - anterior.cuando < ENTRE_TOQUES && Math.hypot(x - anterior.x, y - anterior.y) < CERCA) {
      evento.preventDefault();
      evento.stopPropagation();
      anterior.deshacer();
      this.l.alternarMenu('pasaje');
    } else if (this.esDelTexto(evento.target as Element)) this.anterior = { cuando, x, y, deshacer: this.recordar() };
  }

  /** A la derecha adelanta unos segundos y a la izquierda los regresa. Cada toque de más, otros tantos. */
  private alEscuchar(evento: MouseEvent, anterior: typeof this.anterior): void {
    const { clientX: x, clientY: y, timeStamp: cuando } = evento;
    if (!this.conDedo) return;
    const otro = anterior && cuando - anterior.cuando < ENTRE_TOQUES && Math.hypot(x - anterior.x, y - anterior.y) < CERCA * 2;
    if (otro) {
      evento.preventDefault();
      evento.stopPropagation();
      this.voz.saltar(x > innerWidth / 2 ? 1 : -1);
    } else if (!(evento.target as Element).closest('app-texto .hoja')) return;
    this.anterior = { cuando, x, y, deshacer: () => {} };
  }

  /** Con una nota abierta, cada toque le pone o le quita un versículo. */
  private esDelTexto(tocado: Element): boolean {
    if (this.l.editando() || this.l.parte() || this.l.menu()) return false;
    return !!tocado.closest('app-texto .hoja') && !tocado.closest('button, a, select, label');
  }

  private recordar(): () => void {
    const rollo = document.querySelector('app-texto .rollo')!;
    const [enfocados, objetivo, panel, arriba] = [this.l.enfocados(), this.l.objetivo(), this.l.panel(), rollo.scrollTop];
    return () => {
      this.l.enfocados.set(enfocados);
      this.l.objetivo.set(objetivo);
      this.l.panel.set(panel);
      rollo.scrollTo({ top: arriba });
    };
  }
}
