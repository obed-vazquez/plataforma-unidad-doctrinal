import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { Biblioteca } from '../biblioteca';
import { Color, Estudio } from '../estudio';
import { Lectura } from '../lectura';
import { Lugar, citaDe, tituloDe } from '../modelo/libros';
import { leerMarcado, partir } from '../modelo/marcado';
import { POR_DEFECTO, lenguaDe, versionDe } from '../modelo/versiones';
import { TEXTOS } from '../textos';
import { estiloDe } from './fuentes';
import { Trazo } from './trazo';

/** Un salmo, que tiene título, y un versículo con palabras de Cristo. */
const SALMO: Lugar = { libro: 'sal', capitulo: 23 };
const CRISTO: Lugar = { libro: 'jn', capitulo: 8 };
const DICHO_POR_CRISTO = 12;

type Senal = 'enlaces' | 'propia' | 'privada' | 'ajena' | 'topico';

/** Lo que lleva cada versículo de la muestra, para que entre todos esté todo lo que se puede ver en un capítulo. */
const LLEVAN: { senales: Senal[]; referencia: string; entero?: Color; parte?: Color }[] = [
  { senales: ['enlaces', 'propia', 'topico'], referencia: 'a', parte: 'amarillo' },
  { senales: ['privada', 'ajena'], referencia: 'b', entero: 'azul' },
];

/**
 * Un texto de la Biblia con todo lo que puede llevar un capítulo, aunque el que se lee no lo tenga.
 * Usa los mismos estilos que el capítulo, así que se ve igual que él.
 */
@Component({
  selector: 'app-muestra',
  imports: [Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let a = estudio.ajustes();
    @let conMarcas = de() === 'texto';
    <div class="hoja" inert [style]="estilo()" [class.corrido]="conMarcas && a.corrido" [class.justificado]="conMarcas && a.justificado" [class.sin-rojo]="!a.rojo">
      @if (de() === 'titulos') { <div class="titulo"><h1>{{ titulo() }}</h1></div> }
      <div class="capitulo">
        @for (verso of versos(); track verso.numero) {
          @let deSeccion = a.verTitulos ? verso.seccion : '';
          @if (de() !== 'strong' && (deSeccion || verso.titulo)) {
            <div class="encabezado"><div [lang]="lengua()">
              @if (deSeccion) { <span class="titulo-del-texto">{{ deSeccion }}</span> }
              @if (verso.titulo) { <span class="titulo-del-texto">{{ verso.titulo }}</span> }
            </div></div>
          }
          <div class="verso" [style.--entero]="conMarcas && verso.entero ? 'var(--' + verso.entero + ')' : null">
            <span class="numero">{{ verso.numero }}</span>
            <div class="celda" [lang]="lengua()">
              @if (conMarcas) {
                <span class="senales">
                  @for (senal of verso.senales; track senal) {
                    @if (senal === 'topico' ? a.verTopicos : senal === 'enlaces' || a.verNotas) {
                      <span class="senal {{ senal }}">@if (senal !== 'enlaces') { <app-trazo [n]="senal === 'topico' ? 'topico' : 'nota'" /> }@if (senal === 'ajena') {2}</span>
                    }
                  }
                </span>
              }
              <span class="palabras">@for (trozo of verso.trozos; track trozo.desde) {<span [class.junto]="de() === 'strong' && trozo.strong.length" [class.pintado]="conMarcas && trozo.capas.length" [style]="conMarcas ? pintura(trozo.capas[0]?.color) : null"><span class="t" [class.anadida]="trozo.anadida" [class.cristo]="trozo.cristo">{{ trozo.texto }}</span>@if (de() === 'strong' && trozo.strong.length) {<span class="strong">{{ trozo.strong.join(' ') }}</span>}</span>}</span>
              @if (conMarcas && a.verReferencias && verso.referencia) {<span class="referencia">{{ verso.referencia }}</span>}
            </div>
          </div>
        }
      </div>
    </div>
    <small>{{ t().muestraDe(de() === 'texto' ? citas() : titulo()) }}</small>
  `,
})
export class Muestra {
  /** Qué parte del formato se está cambiando. */
  readonly de = input.required<'texto' | 'titulos' | 'strong'>();

  protected readonly estudio = inject(Estudio);
  protected readonly t = inject(Idioma).textos(TEXTOS);
  private readonly idioma = inject(Idioma).actual;
  private readonly biblioteca = inject(Biblioteca);
  private readonly l = inject(Lectura);

  protected readonly estilo = computed(() => estiloDe(this.estudio.ajustes()));

  /** La que se lee; si no separa los títulos o no tiene números de Strong, la de su idioma que sí. */
  private readonly version = computed(() => {
    const version = versionDe(this.l.version())!;
    const suplente = POR_DEFECTO[version.idioma === 'original' ? this.idioma() : version.idioma];
    const leido = this.biblioteca.leer(version.id, SALMO);
    const completa = version.strong && (typeof leido !== 'object' || leido.titulos[1]);
    return completa ? version : versionDe(suplente)!;
  });
  protected readonly lengua = computed(() => lenguaDe(this.version(), SALMO.libro));

  private readonly enSuIdioma = computed(() => {
    const { idioma } = this.version();
    return idioma === 'original' ? this.idioma() : idioma;
  });
  protected readonly titulo = computed(() => tituloDe(SALMO, this.enSuIdioma()));
  protected readonly citas = computed(() => {
    const cita = citaDe({ ...CRISTO, versiculos: [DICHO_POR_CRISTO] }, this.enSuIdioma());
    return this.t().yTambien(cita, this.titulo());
  });

  protected readonly versos = computed(() => {
    const { id } = this.version();
    const [salmo, evangelio] = [this.biblioteca.leer(id, SALMO), this.biblioteca.leer(id, CRISTO)];
    if (typeof salmo !== 'object') return [];
    const cuantos = this.de() === 'texto' ? LLEVAN.length : 1;
    const versos = LLEVAN.slice(0, cuantos).map(({ parte, ...lleva }, i) => {
      const verso = leerMarcado(salmo.versiculos[i]);
      // Se resalta desde la última coma o punto y coma: una frase completa.
      const desde = Math.max(0, verso.texto.search(/[^,;:]*$/));
      const capas = parte ? [{ id: 'muestra', color: parte, desde, hasta: verso.texto.length }] : [];
      return { ...lleva, numero: i + 1, titulo: salmo.titulos[i + 1] ?? '', seccion: salmo.secciones[i + 1] ?? '', trozos: partir(verso, capas) };
    });
    if (this.de() !== 'texto' || typeof evangelio !== 'object') return versos;
    // Va primero, para que se vea al abrir. En la muestra sus palabras se distinguen siempre, también
    // en las versiones que no las marcan: empiezan en «Yo soy», o después de «diciendo:».
    const dicho = leerMarcado(evangelio.versiculos[DICHO_POR_CRISTO - 1]);
    const griego = dicho.texto.search(/[ἘἐΕε]γ[ώὼω]/);
    const empiezan = griego >= 0 ? griego : dicho.texto.indexOf(':');
    const trozos = partir(dicho, []);
    const yaVienen = trozos.some(({ cristo }) => cristo);
    const deCristo = trozos.map((trozo) => ({ ...trozo, cristo: yaVienen ? trozo.cristo : empiezan >= 0 && trozo.desde > empiezan }));
    return [{ senales: [], referencia: '', entero: undefined, numero: DICHO_POR_CRISTO, titulo: '', seccion: '', trozos: deCristo }, ...versos];
  });

  constructor() {
    effect(() => {
      const { id } = this.version();
      for (const lugar of [SALMO, CRISTO]) void this.biblioteca.pedir(id, lugar);
    });
  }

  protected pintura(color: string | undefined): Record<string, string> | null {
    return color ? { '--capa': `var(--${color})`, '--filo': `var(--${color}-filo)`, '--grueso': '.09em' } : null;
  }
}
