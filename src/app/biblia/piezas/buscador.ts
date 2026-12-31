import { ChangeDetectionStrategy, Component, ElementRef, Injectable, afterNextRender, computed, inject, signal, viewChild } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { Biblioteca } from '../biblioteca';
import { Lectura } from '../lectura';
import { buscarEn } from '../modelo/busqueda';
import { LIBROS, Pasaje, citaDe, libroDe } from '../modelo/libros';
import { soloTexto } from '../modelo/marcado';
import { versionDe } from '../modelo/versiones';
import { TEXTOS } from '../textos';
import { Trazo } from './trazo';

type Alcance = 'capitulo' | 'libro' | 'biblia';

interface Resultado {
  pasaje: Pasaje;
  /** El texto partido en lo que coincide y lo que no. */
  renglones: { numero: number; trozos: { texto: string; hallado: boolean }[] }[];
  partes: Record<number, { desde: number; hasta: number }[]>;
}

const POR_TANDA = 60;

/** La búsqueda y sus resultados, que siguen ahí al volver de uno de ellos. */
@Injectable()
export class Busqueda {
  readonly texto = signal('');
  readonly alcance = signal<Alcance>('capitulo');
  readonly exactas = signal(false);
  readonly resultados = signal<Resultado[]>([]);
  readonly cuantos = signal(POR_TANDA);
  /** Qué libro va leyendo, si todavía busca. */
  readonly leyendo = signal<string | null>(null);
  readonly hecha = signal<{ texto: string; version: string } | null>(null);
  readonly abierto = signal<number>(-1);

  private readonly biblioteca = inject(Biblioteca);
  private readonly l = inject(Lectura);
  private turno = 0;

  async buscar(): Promise<void> {
    const turno = ++this.turno;
    const texto = this.texto().trim();
    const version = this.l.version();
    this.abierto.set(-1);
    this.cuantos.set(POR_TANDA);
    if (!texto) {
      this.resultados.set([]);
      this.hecha.set(null);
      this.leyendo.set(null);
      return;
    }
    const lugar = this.l.lugar();
    const alcance = this.alcance();
    const libros = alcance === 'biblia' ? LIBROS.map(({ id }) => id) : [lugar.libro];
    const todos: Resultado[] = [];
    for (const libro of libros) {
      this.leyendo.set(libro);
      const leido = await this.biblioteca.pedir(version, libro);
      // Se cambió la búsqueda mientras tanto: esta ya no interesa.
      if (turno !== this.turno) return;
      (leido?.c ?? []).forEach((versiculos, i) => {
        if (!versiculos || (alcance === 'capitulo' && i + 1 !== lugar.capitulo)) return;
        const textos = versiculos.map(soloTexto);
        for (const { versiculos: numeros, partes } of buscarEn(textos, texto, this.exactas())) {
          todos.push({
            pasaje: { libro, capitulo: i + 1, versiculos: numeros },
            renglones: numeros.map((numero, n) => ({ numero, trozos: senalar(textos[numero - 1], partes[n]) })),
            partes: Object.fromEntries(numeros.map((numero, n) => [numero, partes[n]])),
          });
        }
      });
    }
    this.resultados.set(todos);
    this.leyendo.set(null);
    this.hecha.set({ texto, version });
  }

  abrir(i: number): void {
    const { pasaje, partes } = this.resultados()[i];
    const version = this.hecha()!.version;
    this.abierto.set(i);
    this.l.halladas.set({ lugar: `${pasaje.libro}.${pasaje.capitulo}`, version, partes });
    this.l.abrir(pasaje, version);
  }
}

function senalar(texto: string, partes: { desde: number; hasta: number }[]): { texto: string; hallado: boolean }[] {
  const trozos: { texto: string; hallado: boolean }[] = [];
  let desde = 0;
  for (const parte of partes) {
    if (parte.desde > desde) trozos.push({ texto: texto.slice(desde, parte.desde), hallado: false });
    trozos.push({ texto: texto.slice(parte.desde, parte.hasta), hallado: true });
    desde = parte.hasta;
  }
  if (desde < texto.length) trozos.push({ texto: texto.slice(desde), hallado: false });
  return trozos;
}

/** Buscar palabras en el capítulo, en el libro o en toda la Biblia. */
@Component({
  selector: 'app-buscador',
  imports: [Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form class="buscar" (submit)="$event.preventDefault(); b.buscar()">
      <label class="campo con-icono">
        <app-trazo n="buscar" />
        <input #campo type="search" enterkeyhint="search" autocomplete="off" [value]="b.texto()" [placeholder]="t().palabras" [attr.aria-label]="t().palabras" (input)="b.texto.set(campo.value)">
      </label>
      <div class="segmentos" role="radiogroup" [attr.aria-label]="t().donde">
        @for (alcance of alcances(); track alcance.id) {
          <label><input type="radio" name="alcance" [checked]="b.alcance() === alcance.id" (change)="b.alcance.set(alcance.id); b.buscar()"><span>{{ alcance.nombre }}</span></label>
        }
      </div>
      <label class="interruptor">
        <span>{{ t().fraseExacta }}<small>{{ b.exactas() ? t().fraseExactaSi : t().fraseExactaNo }}</small></span>
        <input type="checkbox" role="switch" [checked]="b.exactas()" (change)="b.exactas.set(!b.exactas()); b.buscar()">
      </label>
      <button type="submit" class="boton principal chico">{{ t().buscar }}</button>
    </form>

    @if (b.leyendo(); as libro) {
      <p class="tenue" role="status">{{ t().buscandoEn(nombre(libro)) }}</p>
    } @else if (b.hecha(); as hecha) {
      <p class="tenue" role="status">{{ t().resultados(b.resultados().length, hecha.texto) }} {{ sigla(hecha.version) }}.</p>
      <ol class="resultados">
        @for (resultado of b.resultados().slice(0, b.cuantos()); track $index) {
          <li>
            <button type="button" [attr.aria-current]="b.abierto() === $index ? 'true' : null" (click)="b.abrir($index)">
              <b>{{ cita(resultado.pasaje) }}</b>
              @for (renglon of resultado.renglones; track renglon.numero) {
                <span>@for (trozo of renglon.trozos; track $index) {@if (trozo.hallado) {<mark>{{ trozo.texto }}</mark>} @else {{{ trozo.texto }}}}</span>
              }
            </button>
          </li>
        }
      </ol>
      @if (b.resultados().length > b.cuantos()) {
        <button type="button" class="boton borde chico" (click)="b.cuantos.set(b.cuantos() + 120)">{{ t().verMas }}</button>
      }
    }
  `,
})
export class Buscador {
  protected readonly b = inject(Busqueda);
  protected readonly t = inject(Idioma).textos(TEXTOS);
  private readonly l = inject(Lectura);
  private readonly idioma = inject(Idioma).actual;
  private readonly campo = viewChild.required<ElementRef<HTMLInputElement>>('campo');

  protected readonly alcances = computed<{ id: Alcance; nombre: string }[]>(() => [
    { id: 'capitulo', nombre: this.l.titulo() },
    { id: 'libro', nombre: this.t().todoElLibro },
    { id: 'biblia', nombre: this.t().todaLaBiblia },
  ]);

  constructor() {
    afterNextRender(() => {
      const campo = this.campo().nativeElement;
      campo.focus({ preventScroll: true });
      campo.select();
    });
  }

  protected nombre(libro: string): string {
    return libroDe(libro).nombre[this.idioma()];
  }

  protected cita(pasaje: Pasaje): string {
    return citaDe(pasaje, this.idioma());
  }

  protected sigla(version: string): string {
    return versionDe(version)!.sigla;
  }
}
