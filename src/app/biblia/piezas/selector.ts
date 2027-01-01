import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, computed, inject, linkedSignal, signal, viewChild } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { Biblioteca } from '../biblioteca';
import { Lectura } from '../lectura';
import { LIBROS, Pasaje, citaDe, leerCita, libroDe } from '../modelo/libros';
import { TEXTOS } from '../textos';
import { Trazo } from './trazo';

/** Elegir a dónde ir: escribiendo la cita, o por libro, capítulo y versículo. */
@Component({
  selector: 'app-selector',
  imports: [Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:pointerup)': 'terminar()', '(document:pointercancel)': 'orillas.set(null)' },
  template: `
    <form class="cita" (submit)="$event.preventDefault(); irAloEscrito()">
      <app-trazo n="buscar" />
      <input #campo type="text" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" [placeholder]="t().escribeUnaCita" [attr.aria-label]="t().escribeUnaCita"
             [value]="escrito()" (input)="escrito.set(campo.value)">
    </form>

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
      <nav class="migas" [attr.aria-label]="t().pasaje">
        <button type="button" [attr.aria-current]="paso() === 'libro' ? 'step' : null" (click)="paso.set('libro')">{{ nombre(libro()) }}</button>
        <app-trazo n="derecha" />
        <button type="button" [attr.aria-current]="paso() === 'capitulo' ? 'step' : null" (click)="paso.set('capitulo')">{{ t().capituloN(capitulo()) }}</button>
        <app-trazo n="derecha" />
        <button type="button" [attr.aria-current]="paso() === 'versiculo' ? 'step' : null" (click)="paso.set('versiculo')">{{ t().versiculoCorto }}</button>
      </nav>

      @switch (paso()) {
        @case ('libro') {
          @for (grupo of grupos; track grupo.testamento) {
            <h3>{{ t().testamentos[grupo.testamento] }}</h3>
            <div class="libros">
              @for (opcion of grupo.libros; track opcion.id) {
                <button type="button" [attr.aria-pressed]="opcion.id === libro()" (click)="elegirLibro(opcion.id)">{{ opcion.nombre[idioma()] }}</button>
              }
            </div>
          }
        }
        @case ('capitulo') {
          <div class="numeros">
            @for (cuantos of capitulos(); track $index) {
              <button type="button" [attr.aria-pressed]="$index + 1 === capitulo()" (click)="elegirCapitulo($index + 1)">{{ $index + 1 }}</button>
            }
          </div>
        }
        @case ('versiculo') {
          <button type="button" class="boton principal chico" (click)="l.abrir({ libro: libro(), capitulo: capitulo(), versiculos: [] })">{{ t().abrirCapitulo }}</button>
          <p class="como-elegir">@if (rango(); as rango) { <b>{{ cita(rango) }}</b> } @else { {{ t().arrastraVersiculos }} }</p>
          <div class="numeros se-arrastra" (pointerdown)="empezar($event)" (pointermove)="extender($event)">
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
  private readonly campo = viewChild.required<ElementRef<HTMLInputElement>>('campo');

  protected readonly grupos = (['AT', 'NT'] as const).map((testamento) => ({
    testamento,
    libros: LIBROS.filter((libro) => libro.testamento === testamento),
  }));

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
      if (!matchMedia('(pointer: coarse)').matches) this.campo().nativeElement.focus();
    });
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

  /** Desde el versículo donde se apretó el botón del ratón hasta donde va el puntero. */
  protected readonly orillas = signal<[number, number] | null>(null);
  protected readonly rango = computed<Pasaje | null>(() => {
    const orillas = this.orillas();
    if (!orillas) return null;
    const [desde, hasta] = [Math.min(...orillas), Math.max(...orillas)];
    return { libro: this.libro(), capitulo: this.capitulo(), versiculos: this.versiculos().slice(desde - 1, hasta) };
  });

  /** Con el dedo se recorre la lista, así que ahí cada versículo se toca. */
  protected empezar(evento: PointerEvent): void {
    const numero = this.numeroEn(evento);
    if (evento.pointerType !== 'touch' && evento.button === 0 && numero) this.orillas.set([numero, numero]);
  }

  protected extender(evento: PointerEvent): void {
    const numero = this.numeroEn(evento);
    if (numero) this.orillas.update((orillas) => orillas && [orillas[0], numero]);
  }

  /** También si el botón se suelta fuera de la lista. */
  protected terminar(): void {
    const rango = this.rango();
    if (rango) void this.l.abrir(rango);
  }

  /** El clic del ratón ya lo atendió el arrastre; este es el del teclado y el del dedo. */
  protected elegirVersiculo(numero: number): void {
    if (!this.orillas()) void this.l.abrir({ libro: this.libro(), capitulo: this.capitulo(), versiculos: [numero] });
  }

  private numeroEn({ clientX, clientY }: PointerEvent): number {
    return Number(document.elementFromPoint(clientX, clientY)?.closest<HTMLElement>('[data-n]')?.dataset['n'] ?? 0);
  }

  protected irAloEscrito(): void {
    const pasaje = this.leida().pasaje;
    if (pasaje) this.l.abrir(pasaje);
  }
}
