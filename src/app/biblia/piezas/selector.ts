import {
  ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, afterRenderEffect, computed, inject, linkedSignal, signal, viewChild,
} from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { Biblioteca } from '../biblioteca';
import { Lectura } from '../lectura';
import { LIBROS, Pasaje, citaDe, leerCita, libroDe } from '../modelo/libros';
import { TEXTOS } from '../textos';
import { Trazo } from './trazo';

/** Al arrastrar: a qué distancia de la orilla empieza a moverse la lista, y lo más que avanza por cuadro. En pixeles. */
const CERCA_DE_LA_ORILLA = 36;
const MAS_RAPIDO = 9;
/** Cuántos libros van en cada renglón, como en los estilos: en un teléfono, y en una computadora, con los testamentos lado a lado. */
const EN_TELEFONO = 5;
const LADO_A_LADO = { AT: 4, NT: 3 };

/** Elegir a dónde ir: escribiendo la cita, o por libro, capítulo y versículo. */
@Component({
  selector: 'app-selector',
  imports: [Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:pointerup)': 'terminar()', '(document:pointercancel)': 'dejar()' },
  template: `
    <!-- Sigue a la vista al recorrer los libros. -->
    <div class="para-elegir">
      <div class="con-salida">
        <form class="cita" (submit)="$event.preventDefault(); irAloEscrito()">
          <app-trazo n="buscar" />
          <input #campo type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" [placeholder]="t().escribeUnaCita" [attr.aria-label]="t().escribeUnaCita"
                 [value]="escrito()" (input)="escrito.set(campo.value)">
        </form>
        @if (l.telefono()) {
          <button type="button" class="ud-boton" [attr.aria-label]="t().cerrar" (click)="l.menu.set(null)"><app-trazo n="cerrar" /></button>
        }
      </div>
      <!-- Al elegir el libro todavía no hay a qué regresar, y el lugar es para que se vean todos. -->
      @if (!escrito().trim() && paso() !== 'libro') {
        <nav class="migas" [attr.aria-label]="t().pasaje">
          <button type="button" (click)="paso.set('libro')">{{ nombre(libro()) }}</button>
          <app-trazo n="derecha" />
          <button type="button" [attr.aria-current]="paso() === 'capitulo' ? 'step' : null" (click)="paso.set('capitulo')">{{ t().capituloN(capitulo()) }}</button>
          <app-trazo n="derecha" />
          <button type="button" [attr.aria-current]="paso() === 'versiculo' ? 'step' : null" (click)="paso.set('versiculo')">{{ t().versiculoCorto }}</button>
        </nav>
        @if (paso() === 'versiculo') {
          <button type="button" class="boton principal chico" (click)="l.abrir({ libro: libro(), capitulo: capitulo(), versiculos: [] })">{{ t().abrirCapitulo }}</button>
          <p class="como-elegir">@if (rango(); as rango) { <b>{{ cita(rango) }}</b> } @else { {{ t().arrastraVersiculos }} }</p>
        }
      }
    </div>

    @if (escrito().trim()) {
      <div class="lectura-de-cita" role="status">
        @if (leida().pasaje; as pasaje) {
          <button type="button" class="opcion" (click)="l.abrir(pasaje)"><b>{{ cita(pasaje) }}</b><span>{{ t().abrir }}</span></button>
        } @else {
          <p>{{ problema() }}</p>
          @if (cerca(); as pasaje) {
            <button type="button" class="opcion" (click)="l.abrir(pasaje)"><b>{{ cita(pasaje) }}</b><span>{{ t().abrir }}</span></button>
          }
        }
      </div>
    } @else {
      @switch (paso()) {
        @case ('libro') {
          <div class="testamentos">
            @for (grupo of grupos; track grupo.testamento) {
              <section class="testamento" [style.--renglones]="grupo.renglones">
                <h3>{{ t().testamentos[grupo.testamento] }}</h3>
                @for (seccion of grupo.secciones; track seccion.parte) {
                  <div class="libros" role="group" [attr.aria-label]="t().partesDeLaBiblia[seccion.parte]" [attr.data-parte]="seccion.parte" [style.--renglones]="seccion.renglones">
                    @for (opcion of seccion.libros; track opcion.id) {
                      <button type="button" [attr.aria-label]="opcion.nombre[idioma()]" [attr.aria-pressed]="opcion.id === libro()" (click)="elegirLibro(opcion.id)">{{ opcion.enLista[idioma()] }}</button>
                    }
                  </div>
                }
              </section>
            }
          </div>
        }
        @case ('capitulo') {
          <div class="numeros">
            @for (cuantos of capitulos(); track $index) {
              <button type="button" [attr.aria-pressed]="$index + 1 === capitulo()" (click)="elegirCapitulo($index + 1)">{{ $index + 1 }}</button>
            }
          </div>
        }
        @case ('versiculo') {
          <div class="numeros se-arrastra" [class.caben]="caben()" (pointerdown)="empezar($event)" (pointermove)="extender($event)">
            @for (n of versiculos(); track n) {
              <button type="button" [attr.data-n]="n" [attr.aria-pressed]="!!rango()?.versiculos?.includes(n)" (click)="elegirVersiculo(n)">{{ n }}</button>
            }
          </div>
        }
      }
    }
  `,
})
export class Selector {
  protected readonly l = inject(Lectura);
  protected readonly idioma = inject(Idioma).actual;
  protected readonly t = inject(Idioma).textos(TEXTOS);
  private readonly biblioteca = inject(Biblioteca);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly campo = viewChild.required<ElementRef<HTMLInputElement>>('campo');

  /** Cada testamento con sus secciones, y cuántos renglones ocupa cada una para repartir lo alto. */
  protected readonly grupos = (['AT', 'NT'] as const).map((testamento) => {
    const suyos = LIBROS.filter((libro) => libro.testamento === testamento);
    const porRenglon = this.l.telefono() ? EN_TELEFONO : LADO_A_LADO[testamento];
    const secciones = [...new Set(suyos.map(({ parte }) => parte))].map((parte) => {
      const libros = suyos.filter((libro) => libro.parte === parte);
      return { parte, libros, renglones: Math.ceil(libros.length / porRenglon) };
    });
    return { testamento, secciones, renglones: secciones.reduce((suma, { renglones }) => suma + renglones, 0) };
  });

  protected readonly escrito = signal('');
  protected readonly paso = signal<'libro' | 'capitulo' | 'versiculo'>('libro');
  protected readonly libro = linkedSignal(() => this.l.lugar().libro);
  protected readonly capitulo = linkedSignal(() => this.l.lugar().capitulo);

  protected readonly capitulos = computed(() => this.biblioteca.capitulos(this.libro()));
  protected readonly versiculos = computed(() => Array.from({ length: this.capitulos()[this.capitulo() - 1] ?? 0 }, (_, i) => i + 1));

  protected readonly leida = computed(() => leerCita(this.escrito(), this.biblioteca.capitulos));
  protected readonly cerca = computed(() => {
    const leida = this.leida();
    return 'cerca' in leida ? leida.cerca : null;
  });
  protected readonly problema = computed(() => {
    const leida = this.leida();
    if (!('hay' in leida)) {
      const escrito = this.escrito().trim();
      return this.t().noEntiendo(escrito.replace(/\s*\d[\d\s:.,-]*$/, '') || escrito);
    }
    const titulo = citaDe(leida.cerca, this.idioma());
    return leida.problema === 'capitulo'
      ? this.t().hastaCapitulo(leida.libro.nombre[this.idioma()], leida.hay)
      : this.t().hastaVersiculo(titulo, leida.hay);
  });

  constructor() {
    // En el teléfono no se abre el teclado hasta que se quiera escribir.
    afterNextRender(() => {
      if (!matchMedia('(pointer: coarse)').matches) this.campo().nativeElement.focus({ preventScroll: true });
    });

    // Cada lista se abre con lo que se lee al centro.
    afterRenderEffect(() => {
      const paso = this.paso();
      const lista = this.lista();
      if (!lista || this.escrito().trim()) return;
      if (paso === 'versiculo') {
        lista.scrollTop = 0;
        this.caben.set(lista.scrollHeight <= lista.clientHeight);
      } else this.elemento.querySelector(':is(.libros, .numeros) [aria-pressed="true"]')?.scrollIntoView({ block: 'center' });
    });
    inject(DestroyRef).onDestroy(() => cancelAnimationFrame(this.rodando));
  }

  /** Lo que se recorre: el menú que lo contiene. */
  private lista(): HTMLElement | null {
    return this.elemento.closest<HTMLElement>('.menu');
  }

  protected nombre(libro: string): string {
    return libroDe(libro).nombre[this.idioma()];
  }

  protected cita(pasaje: Pasaje): string {
    return citaDe(pasaje, this.idioma());
  }

  protected elegirLibro(libro: string): void {
    this.libro.set(libro);
    this.capitulo.set(1);
    this.paso.set(this.capitulos().length > 1 ? 'capitulo' : 'versiculo');
  }

  protected elegirCapitulo(capitulo: number): void {
    this.capitulo.set(capitulo);
    this.paso.set('versiculo');
  }

  // ------------------------------- varios versículos, arrastrando ---

  /** Desde el versículo donde se puso el dedo o se apretó el botón del ratón hasta donde va. */
  private readonly orillas = signal<[number, number] | null>(null);
  /** Están todos a la vista: el dedo puede arrastrarse hacia cualquier lado. Si no, hacia arriba y abajo recorre la lista. */
  protected readonly caben = signal(false);
  private soloToque = false;
  private puntero = { clientX: 0, clientY: 0 };
  private rodando = 0;
  protected readonly rango = computed<Pasaje | null>(() => {
    const orillas = this.orillas();
    if (!orillas) return null;
    const [desde, hasta] = [Math.min(...orillas), Math.max(...orillas)];
    return { libro: this.libro(), capitulo: this.capitulo(), versiculos: this.versiculos().slice(desde - 1, hasta) };
  });

  protected empezar(evento: PointerEvent): void {
    const numero = this.numeroEn(evento);
    if (!evento.isPrimary || evento.button !== 0 || !numero) return;
    this.soloToque = evento.pointerType === 'touch';
    this.orillas.set([numero, numero]);
  }

  protected extender(evento: PointerEvent): void {
    if (!this.orillas() || !evento.isPrimary) return;
    this.puntero = evento;
    this.llegar();
    if (!this.rodando) this.rodando = requestAnimationFrame(() => this.rodar());
  }

  private llegar(): void {
    const numero = this.numeroEn(this.puntero);
    const orillas = this.orillas();
    if (!numero || !orillas || numero === orillas[1]) return;
    this.soloToque = false;
    this.orillas.set([orillas[0], numero]);
  }

  /** Cerca de las orillas de la lista, la recorre para alcanzar los que no se ven. */
  private rodar(): void {
    this.rodando = 0;
    const lista = this.lista();
    if (!lista || !this.orillas() || this.soloToque) return;
    const arriba = lista.querySelector('.para-elegir')!.getBoundingClientRect().bottom + CERCA_DE_LA_ORILLA;
    const abajo = lista.getBoundingClientRect().bottom - CERCA_DE_LA_ORILLA;
    const { clientY } = this.puntero;
    const fuera = clientY > abajo ? clientY - abajo : Math.min(0, clientY - arriba);
    const antes = lista.scrollTop;
    lista.scrollTop += Math.max(-MAS_RAPIDO, Math.min(MAS_RAPIDO, fuera / 4));
    if (lista.scrollTop === antes) return;
    this.llegar();
    this.rodando = requestAnimationFrame(() => this.rodar());
  }

  /** También si se suelta fuera de la lista. */
  protected terminar(): void {
    const rango = this.rango();
    // Un toque sin arrastrar lo atiende su clic: si se abriera aquí, el clic caería en el texto.
    if (this.soloToque) this.dejar();
    else if (rango) void this.l.abrir(rango);
  }

  /** El navegador tomó el dedo para recorrer la lista. */
  protected dejar(): void {
    this.soloToque = false;
    this.orillas.set(null);
  }

  /** El clic del ratón ya lo atendió el arrastre; este es el del teclado y el del dedo. */
  protected elegirVersiculo(numero: number): void {
    if (!this.orillas()) void this.l.abrir({ libro: this.libro(), capitulo: this.capitulo(), versiculos: [numero] });
  }

  private numeroEn({ clientX, clientY }: { clientX: number; clientY: number }): number {
    return Number(document.elementFromPoint(clientX, clientY)?.closest<HTMLElement>('[data-n]')?.dataset['n'] ?? 0);
  }

  protected irAloEscrito(): void {
    const pasaje = this.leida().pasaje;
    if (pasaje) this.l.abrir(pasaje);
  }
}
