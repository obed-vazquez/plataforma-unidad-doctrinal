import { ChangeDetectionStrategy, Component, ElementRef, Injectable, afterNextRender, computed, effect, inject, signal, viewChild } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { Biblioteca } from '../biblioteca';
import { Lectura } from '../lectura';
import { buscarEn, consultar, sinAcentos } from '../modelo/busqueda';
import { LIBROS, Pasaje, citaDe, libroDe } from '../modelo/libros';
import { soloTexto } from '../modelo/marcado';
import { versionDe } from '../modelo/versiones';
import { TEXTOS } from '../textos';
import { Trazo } from './trazo';

/** De lo más cercano a lo que se lee a lo más lejano, que es el orden en que se busca. */
type Cerca = 'capitulo' | 'libro' | 'biblia';
type Parte = { desde: number; hasta: number };

interface Resultado {
  pasaje: Pasaje;
  cerca: Cerca;
  textos: string[];
  partes: Parte[][];
}

const POR_TANDA = 60;
/** Cuánto se espera después de la última letra, para no buscar cada palabra a medio escribir. */
const ESPERA = 250;

/** La búsqueda y sus resultados, que siguen ahí al volver de uno de ellos. */
@Injectable()
export class Busqueda {
  readonly texto = signal('');
  readonly exacta = signal(false);
  readonly mayusculas = signal(false);
  readonly resultados = signal<Resultado[]>([]);
  readonly cuantos = signal(POR_TANDA);
  /** Qué libro va leyendo, si todavía busca. */
  readonly leyendo = signal<string | null>(null);
  readonly hecha = signal<{ texto: string; version: string } | null>(null);
  readonly abierto = signal<number>(-1);

  private readonly biblioteca = inject(Biblioteca);
  private readonly l = inject(Lectura);
  /** El texto de cada libro sin marcas ni acentos, para no prepararlo con cada letra que se escribe. */
  private readonly preparados = new WeakMap<object, { textos: string[]; llanos: string[] }[]>();
  private turno = 0;
  private espera = 0;

  /** Busca cuando se deja de escribir. Una búsqueda nueva cancela la anterior. */
  pedir(): void {
    this.turno++;
    clearTimeout(this.espera);
    this.espera = window.setTimeout(() => void this.buscar(), ESPERA);
  }

  private async buscar(): Promise<void> {
    const turno = ++this.turno;
    const texto = this.texto().trim();
    const version = this.l.version();
    const consulta = consultar(texto, { exacta: this.exacta(), mayusculas: this.mayusculas() });
    this.abierto.set(-1);
    this.cuantos.set(POR_TANDA);
    this.resultados.set([]);
    this.hecha.set(consulta.length ? { texto, version } : null);
    this.leyendo.set(null);
    if (!consulta.length) return;

    const lugar = this.l.lugar();
    // Primero el capítulo, luego lo demás del libro y al final los demás libros.
    const vueltas: { libro: string; cerca: Cerca }[] = [
      { libro: lugar.libro, cerca: 'capitulo' },
      { libro: lugar.libro, cerca: 'libro' },
      ...LIBROS.filter(({ id }) => id !== lugar.libro).map(({ id }) => ({ libro: id, cerca: 'biblia' as const })),
    ];
    for (const { libro, cerca } of vueltas) {
      this.leyendo.set(libro);
      const leido = await this.biblioteca.pedir(version, libro);
      // Entre un libro y otro se atiende lo que se escribe.
      await new Promise((sigue) => setTimeout(sigue));
      if (turno !== this.turno) return;
      if (!leido) continue;
      const nuevos: Resultado[] = [];
      this.preparar(leido).forEach(({ textos, llanos }, i) => {
        if (cerca !== 'biblia' && (i + 1 === lugar.capitulo) !== (cerca === 'capitulo')) return;
        for (const { versiculos, partes } of buscarEn(llanos, consulta)) {
          nuevos.push({ pasaje: { libro, capitulo: i + 1, versiculos }, cerca, textos: versiculos.map((n) => textos[n - 1]), partes });
        }
      });
      if (nuevos.length) this.resultados.update((todos) => [...todos, ...nuevos]);
    }
    this.leyendo.set(null);
  }

  private preparar(libro: { c: string[][] }): { textos: string[]; llanos: string[] }[] {
    let listo = this.preparados.get(libro);
    if (!listo) {
      listo = libro.c.map((versiculos) => {
        const textos = (versiculos ?? []).map(soloTexto);
        return { textos, llanos: textos.map(sinAcentos) };
      });
      this.preparados.set(libro, listo);
    }
    return listo;
  }

  abrir(i: number): void {
    const { pasaje, partes } = this.resultados()[i];
    const version = this.hecha()!.version;
    this.abierto.set(i);
    this.l.halladas.set({
      lugar: `${pasaje.libro}.${pasaje.capitulo}`,
      version,
      partes: Object.fromEntries(pasaje.versiculos.map((numero, n) => [numero, partes[n]])),
    });
    this.l.abrir(pasaje, version);
  }
}

function senalar(texto: string, partes: Parte[]): { texto: string; hallado: boolean }[] {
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

/** Buscar en toda la Biblia mientras se escribe, empezando por lo que se está leyendo. */
@Component({
  selector: 'app-buscador',
  imports: [Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="buscar" role="search">
      <label class="campo con-icono">
        <app-trazo n="buscar" />
        <input #campo type="search" enterkeyhint="search" autocomplete="off" spellcheck="false" [value]="b.texto()" [placeholder]="t().palabras" [attr.aria-label]="t().palabras" (input)="b.texto.set(campo.value); b.pedir()">
      </label>
      <p class="regex" [class.sin-usar]="b.exacta()"><code>.*</code><span>{{ t().conRegex.antes }} <a [href]="t().conRegex.direccion" target="_blank" rel="noopener">{{ t().conRegex.que }}</a>.</span></p>
      <label class="interruptor">
        <span>{{ t().fraseExacta }}<small>{{ b.exacta() ? t().fraseExactaSi : t().fraseExactaNo }}</small></span>
        <input type="checkbox" role="switch" [checked]="b.exacta()" (change)="b.exacta.set(!b.exacta()); b.pedir()">
      </label>
      @if (b.exacta()) {
        <label class="interruptor">
          <span>{{ t().mayusculas }}<small>{{ t().mayusculasAyuda }}</small></span>
          <input type="checkbox" role="switch" [checked]="b.mayusculas()" (change)="b.mayusculas.set(!b.mayusculas()); b.pedir()">
        </label>
      }
    </div>

    @if (b.hecha(); as hecha) {
      <p class="tenue" role="status">
        @if (b.leyendo(); as libro) {
          {{ t().buscandoEn(nombre(libro), b.resultados().length) }}
        } @else {
          {{ t().resultados(b.resultados().length, hecha.texto, sigla(hecha.version)) }}
        }
      </p>
      @for (grupo of grupos(); track grupo.cerca) {
        <section class="hallados">
          <h3>{{ grupo.titulo }} <small>{{ grupo.cuantos }}</small></h3>
          <ol class="resultados">
            @for (resultado of grupo.filas; track resultado.i) {
              <li>
                <button type="button" [attr.aria-current]="b.abierto() === resultado.i ? 'true' : null" (click)="b.abrir(resultado.i)">
                  <b>{{ resultado.cita }}</b>
                  @for (renglon of resultado.renglones; track $index) {
                    <span>@for (trozo of renglon; track $index) {@if (trozo.hallado) {<mark>{{ trozo.texto }}</mark>} @else {{{ trozo.texto }}}}</span>
                  }
                </button>
              </li>
            }
          </ol>
        </section>
      }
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

  /** Los resultados que se enseñan, separados por lo cerca que están de lo que se lee. */
  protected readonly grupos = computed(() => {
    const [todos, idioma, t] = [this.b.resultados(), this.idioma(), this.t()];
    const filas = todos.slice(0, this.b.cuantos()).map(({ pasaje, cerca, textos, partes }, i) => ({
      i,
      cerca,
      cita: citaDe(pasaje, idioma),
      renglones: textos.map((texto, n) => senalar(texto, partes[n])),
    }));
    return (['capitulo', 'libro', 'biblia'] as const)
      .map((cerca) => ({
        cerca,
        titulo: t.cerca[cerca],
        cuantos: todos.filter((resultado) => resultado.cerca === cerca).length,
        filas: filas.filter((fila) => fila.cerca === cerca),
      }))
      .filter((grupo) => grupo.filas.length);
  });

  constructor() {
    afterNextRender(() => {
      const campo = this.campo().nativeElement;
      campo.focus({ preventScroll: true });
      campo.select();
    });
    // Al cambiar de versión se busca lo mismo en la nueva.
    effect(() => {
      const version = this.l.version();
      const hecha = this.b.hecha();
      if (hecha && hecha.version !== version) this.b.pedir();
    });
  }

  protected nombre(libro: string): string {
    return libroDe(libro).nombre[this.idioma()];
  }

  protected sigla(version: string): string {
    return versionDe(version)?.sigla ?? '';
  }
}
