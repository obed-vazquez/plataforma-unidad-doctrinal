import { ChangeDetectionStrategy, Component, ElementRef, Injector, afterNextRender, computed, effect, inject, signal, viewChild } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { Estudio } from '../estudio';
import { Lectura } from '../lectura';
import { citaDe } from '../modelo/libros';
import { TEXTOS } from '../textos';
import { Asa } from './asa';
import { Editor } from './editor';
import { Trazo } from './trazo';

const MARGEN = 12;
/** Debajo de la barra. */
const ARRIBA = 72;
/** Entre la nota y los controles de lo elegido. */
const SEPARACION = 8;
/** Lo más chica que puede quedar. */
const MENOR = { ancho: 320, alto: 240 };
/** De dónde se estira: las orillas y las esquinas, por su punto cardinal. */
const LADOS = ['n', 's', 'e', 'o', 'ne', 'no', 'se', 'so'] as const;
type Lado = (typeof LADOS)[number];

/**
 * La nota que se escribe, en una ventana que se abre pegada a los controles de lo elegido, y que se
 * mueve y cambia de tamaño. No depende del capítulo que está abierto: se puede cambiar de lugar,
 * elegir otros versículos y copiar del texto.
 */
@Component({
  selector: 'app-nota-abierta',
  imports: [Asa, Editor, Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (nota(); as nota) {
      <section #ventana class="ventana" role="dialog" [class.pegada]="!sitio()" [class.estirada]="!!medida()" [attr.aria-label]="titulo()"
               [style.width.px]="medida()?.ancho" [style.height.px]="medida()?.alto"
               [style.left.px]="sitio()?.x ?? pegada().x" [style.top.px]="sitio()?.y" [style.bottom.px]="sitio() ? null : pegada().abajo" [style.max-height.px]="sitio() ? null : pegada().alto">
        @for (lado of LADOS; track lado) {
          <i class="tirador" [attr.data-lado]="lado" (pointerdown)="estirar(lado, $event)" (dblclick)="estudio.cambiar({ ventana: null })"></i>
        }
        <app-asa de="nota" />
        <header [title]="t().moverVentana" (pointerdown)="tomar($event)">
          <app-trazo [n]="nota.titulo ? 'topico' : 'nota'" />
          <h3>{{ titulo() }}</h3>
          <button type="button" class="ud-boton" [title]="t().cerrar" [attr.aria-label]="t().cerrar" (click)="l.cerrarNota()"><app-trazo n="cerrar" /></button>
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
  protected readonly estudio = inject(Estudio);
  protected readonly LADOS = LADOS;
  /** Lo que mide si se estiró; así se abre también la siguiente. */
  protected readonly medida = computed(() => this.estudio.datos().ventana);
  private readonly idioma = inject(Idioma).actual;
  private readonly ventana = viewChild<ElementRef<HTMLElement>>('ventana');

  protected readonly nota = computed(() => this.estudio.notas().find(({ id }) => id === this.l.editando()));
  /** El tópico, o los versículos que tiene la nota, que no son siempre los que se enfocan en el texto. */
  protected readonly titulo = computed(() => {
    const nota = this.nota();
    return nota ? nota.titulo || nota.pasajes.map((pasaje) => citaDe(pasaje, this.idioma())).join('; ') : '';
  });

  /** A dónde la movió la persona; «null» mientras sigue pegada a los controles. */
  protected readonly sitio = signal<{ x: number; y: number } | null>(null);
  /** Centrada sobre los controles. Crece hacia arriba, así que se mide desde abajo. */
  protected readonly pegada = signal<{ x: number; abajo: number; alto: number | null }>({ x: MARGEN, abajo: MARGEN, alto: null });
  private readonly abierta = computed(() => !!this.nota());

  constructor() {
    const injector = inject(Injector);
    effect(() => {
      if (this.abierta()) this.sitio.set(null);
    });
    effect((alTerminar) => {
      const conControles = this.l.elegidos().length > 0;
      if (!this.abierta()) return;
      // Los controles cambian de tamaño y de lugar con lo que se elige y con los paneles.
      const vigia = new ResizeObserver(() => this.pegar());
      alTerminar(() => vigia.disconnect());
      afterNextRender(
        () => {
          this.pegar();
          this.l.notaPuesta.update((veces) => veces + 1);
          vigia.observe(document.querySelector('.lectura')!);
          const controles = conControles && document.querySelector('.acciones');
          if (controles) vigia.observe(controles);
        },
        { injector },
      );
    });
  }

  private pegar(): void {
    const ventana = this.ventana()?.nativeElement;
    if (!ventana || this.sitio()) return;
    const escala = this.escala();
    const controles = document.querySelector('.acciones')?.getBoundingClientRect();
    const { left, width } = controles?.width ? controles : document.querySelector('.lectura')!.getBoundingClientRect();
    const ancho = ventana.getBoundingClientRect().width;
    const fondo = controles?.height ? controles.top - SEPARACION : innerHeight - MARGEN;
    this.pegada.set({
      x: Math.max(MARGEN, Math.min(left + (width - ancho) / 2, innerWidth - ancho - MARGEN)) / escala,
      abajo: (innerHeight - fondo) / escala,
      // En el teléfono lo alto lo dice el estilo.
      alto: this.l.telefono() ? null : (fondo - ARRIBA) / escala,
    });
  }

  private escala(): number {
    return this.estudio.ajustes().pagina / 100;
  }

  /** Dónde se ve ahora, en las medidas de la ventana. */
  private caja(): { x: number; y: number; ancho: number; alto: number } {
    const escala = this.escala();
    const { left, top, width, height } = this.ventana()!.nativeElement.getBoundingClientRect();
    return { x: left / escala, y: top / escala, ancho: width / escala, alto: height / escala };
  }

  protected tomar(evento: PointerEvent): void {
    if (this.l.telefono() || (evento.target as Element).closest('button')) return;
    const { x, y } = this.caja();
    this.seguir(evento, (dx, dy) => this.poner(x + dx, y + dy));
  }

  /** Se estira de una orilla o de una esquina; lo del otro lado no se mueve. */
  protected estirar(lado: Lado, evento: PointerEvent): void {
    const { x, y, ancho, alto } = this.caja();
    const escala = this.escala();
    const [derecha, abajo] = [x + ancho, y + alto];
    const entre = (menor: number, valor: number, mayor: number) => Math.max(menor, Math.min(valor, mayor));
    this.seguir(evento, (dx, dy) => {
      const izquierda = lado.endsWith('o') ? entre(MARGEN, x + dx, derecha - MENOR.ancho) : x;
      const arriba = lado.startsWith('n') ? entre(MARGEN, y + dy, abajo - MENOR.alto) : y;
      const hastaX = lado.endsWith('e') ? entre(x + MENOR.ancho, derecha + dx, innerWidth / escala - MARGEN) : derecha;
      const hastaY = lado.startsWith('s') ? entre(y + MENOR.alto, abajo + dy, innerHeight / escala - MARGEN) : abajo;
      this.sitio.set({ x: izquierda, y: arriba });
      this.estudio.cambiar({ ventana: { ancho: Math.round(hastaX - izquierda), alto: Math.round(hastaY - arriba) } });
    });
  }

  private seguir(evento: PointerEvent, alMover: (dx: number, dy: number) => void): void {
    if (evento.button) return;
    evento.preventDefault();
    const escala = this.escala();
    const mover = ({ clientX, clientY }: PointerEvent) => alMover((clientX - evento.clientX) / escala, (clientY - evento.clientY) / escala);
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
    const { ancho, alto } = this.caja();
    this.sitio.set({
      x: Math.max(MARGEN, Math.min(x, innerWidth / escala - ancho - MARGEN)),
      y: Math.max(MARGEN, Math.min(y, innerHeight / escala - Math.min(alto, 120) - MARGEN)),
    });
  }

  protected acomodar(): void {
    const sitio = this.sitio();
    if (sitio && this.abierta()) this.poner(sitio.x, sitio.y);
    else this.pegar();
  }
}
