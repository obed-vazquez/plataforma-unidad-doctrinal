import { ChangeDetectionStrategy, Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { Estudio } from '../estudio';
import { Lectura } from '../lectura';
import { citaDe } from '../modelo/libros';
import { TEXTOS } from '../textos';
import { Editor } from './editor';
import { Trazo } from './trazo';

const MARGEN = 12;
const ANCHO = 420;
/** Debajo de la barra. */
const ARRIBA = 72;

/**
 * La nota que se escribe, en una ventana que se mueve y cambia de tamaño. No depende del capítulo
 * que está abierto: se puede cambiar de lugar, elegir otros versículos y copiar del texto.
 */
@Component({
  selector: 'app-nota-abierta',
  imports: [Editor, Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (nota(); as nota) {
      <section #ventana class="ventana" role="dialog" [attr.aria-label]="titulo()" [style.left.px]="sitio().x" [style.top.px]="sitio().y">
        <header [title]="t().moverVentana" (pointerdown)="tomar($event)">
          <app-trazo [n]="nota.titulo ? 'topico' : 'nota'" />
          <h3>{{ titulo() }}</h3>
          <button type="button" class="ud-boton" [title]="t().cancelar" [attr.aria-label]="t().cancelar" (click)="l.cancelarNota()"><app-trazo n="cerrar" /></button>
        </header>
        <app-editor [id]="nota.id" />
      </section>
    }
  `,
  host: { '(window:resize)': 'acomodar()' },
})
export class NotaAbierta {
  protected readonly l = inject(Lectura);
  protected readonly t = inject(Idioma).textos(TEXTOS);
  private readonly estudio = inject(Estudio);
  private readonly idioma = inject(Idioma).actual;
  private readonly ventana = viewChild<ElementRef<HTMLElement>>('ventana');

  protected readonly nota = computed(() => this.estudio.notas().find(({ id }) => id === this.l.editando()));
  /** El tópico, o los versículos que tiene la nota, que no son siempre los que se enfocan en el texto. */
  protected readonly titulo = computed(() => {
    const nota = this.nota();
    return nota ? nota.titulo || nota.pasajes.map((pasaje) => citaDe(pasaje, this.idioma())).join('; ') : '';
  });

  /** La siguiente nota se abre donde se dejó la anterior. */
  protected readonly sitio = signal({ x: Math.max(MARGEN, innerWidth / this.escala() - ANCHO - MARGEN), y: ARRIBA });

  private escala(): number {
    return this.estudio.ajustes().pagina / 100;
  }

  protected tomar(evento: PointerEvent): void {
    if ((evento.target as Element).closest('button')) return;
    evento.preventDefault();
    const escala = this.escala();
    const { x, y } = this.sitio();
    const mover = ({ clientX, clientY }: PointerEvent) =>
      this.poner(x + (clientX - evento.clientX) / escala, y + (clientY - evento.clientY) / escala);
    const soltar = () => {
      document.removeEventListener('pointermove', mover);
      document.removeEventListener('pointerup', soltar);
      document.removeEventListener('pointercancel', soltar);
    };
    document.addEventListener('pointermove', mover);
    document.addEventListener('pointerup', soltar);
    document.addEventListener('pointercancel', soltar);
  }

  /** Nunca se sale de la pantalla. */
  private poner(x: number, y: number): void {
    const escala = this.escala();
    const caja = this.ventana()?.nativeElement.getBoundingClientRect();
    const [ancho, alto] = [(caja?.width ?? ANCHO) / escala, (caja?.height ?? 0) / escala];
    this.sitio.set({
      x: Math.max(MARGEN, Math.min(x, innerWidth / escala - ancho - MARGEN)),
      y: Math.max(MARGEN, Math.min(y, innerHeight / escala - Math.min(alto, 120) - MARGEN)),
    });
  }

  protected acomodar(): void {
    this.poner(this.sitio().x, this.sitio().y);
  }
}
