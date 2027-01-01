import { ChangeDetectionStrategy, Component, computed, effect, inject, linkedSignal, untracked } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { Biblioteca } from '../biblioteca';
import { Color, Estudio, PALETA, ResaltadoParcial } from '../estudio';
import { Lectura } from '../lectura';
import { LIBROS, Pasaje, citaDe, claveDe, deClave } from '../modelo/libros';
import { TEXTOS } from '../textos';
import { AlLlegar } from './al-llegar';
import { Trazo } from './trazo';

interface Resaltado {
  /** Vacío si es de versículos completos. */
  id: string;
  color: Color;
  pasaje: Pasaje;
  parcial?: ResaltadoParcial;
}

const POR_LISTA = 12;
const ORDEN = new Map(LIBROS.map(({ id }, i) => [id, i]));
const clavesDe = ({ libro, capitulo, versiculos }: Pasaje) => versiculos.map((n) => claveDe(libro, capitulo, n));
const alternar = <T>(lista: T[], uno: T): T[] => (lista.includes(uno) ? lista.filter((otro) => otro !== uno) : [...lista, uno]);

/** Lo que la persona resaltó, en el capítulo o en toda la Biblia: por pasaje o por color, y de los tópicos que elija. */
@Component({
  selector: 'app-resaltados',
  imports: [AlLlegar, Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let ver = l.verResaltados();
    @if (todos().length) {
      <div class="segmentos" role="radiogroup" [attr.aria-label]="t().resaltados">
        <label><input type="radio" name="que-resaltados" [checked]="!ver.todos" (change)="cambiar({ todos: false })"><span>{{ l.titulo() }}</span></label>
        <label><input type="radio" name="que-resaltados" [checked]="ver.todos" (change)="cambiar({ todos: true })"><span>{{ t().todaLaBiblia }}</span></label>
      </div>
      <div class="segmentos" role="radiogroup" [attr.aria-label]="t().orden">
        <label><input type="radio" name="orden-de-resaltados" [checked]="!ver.porColor" (change)="cambiar({ porColor: false })"><span>{{ t().porPasaje }}</span></label>
        <label><input type="radio" name="orden-de-resaltados" [checked]="ver.porColor" (change)="cambiar({ porColor: true })"><span>{{ t().porColor }}</span></label>
      </div>
      @if (topicos().length) {
        <div class="fichas de-topicos" role="group" [attr.aria-label]="t().soloDeTopicos">
          @for (topico of topicos(); track topico.id) {
            <button type="button" class="ficha" [attr.aria-pressed]="ver.topicos.includes(topico.id)" (click)="porTopico(topico.id)"><app-trazo n="topico" />{{ topico.titulo }}</button>
          }
        </div>
      }
      @if (colores().length > 1 || ver.colores.length) {
        <div class="colores" role="group" [attr.aria-label]="t().soloDeColores">
          @for (color of colores(); track color) {
            <button type="button" [style.--resaltado]="'var(--' + color + ')'" [style.--orilla]="'var(--' + color + '-filo)'" [title]="t().soloColor(t().colores[color])" [attr.aria-label]="t().soloColor(t().colores[color])"
                    [attr.aria-pressed]="ver.colores.includes(color)" (click)="porUnColor(color)"></button>
          }
        </div>
      }
    }
    @for (resaltado of cargados(); track resaltado.id + resaltado.cita) {
      @if (resaltado.empieza) {
        <h3 class="de-color"><i [style.background]="'var(--' + resaltado.color + '-filo)'"></i>{{ t().colores[resaltado.color] }}</h3>
      }
      <button type="button" class="enlace" (click)="l.mostrarResaltado(resaltado.pasaje, resaltado.id)">
        <i class="muestra-de-color" [style.background]="'var(--' + resaltado.color + '-filo)'"></i>
        <span>{{ resaltado.cita }}<small class="de-la-biblia">{{ resaltado.texto }}</small></span>
      </button>
    } @empty {
      <p class="tenue">{{ ver.topicos.length || ver.colores.length ? t().ningunResaltado : ver.todos || !todos().length ? t().sinResaltar : t().sinResaltados }}</p>
    }
    @if (cargados().length < filtrados().length) {
      <div class="esperando" [appAlLlegar]="cargados().length" (llega)="cuantos.set(cuantos() + POR_LISTA)"><i></i><i></i></div>
    }
  `,
})
export class Resaltados {
  protected readonly l = inject(Lectura);
  protected readonly t = inject(Idioma).textos(TEXTOS);
  private readonly idioma = inject(Idioma).actual;
  private readonly estudio = inject(Estudio);
  private readonly biblioteca = inject(Biblioteca);

  protected readonly POR_LISTA = POR_LISTA;

  /** Todos los de la persona, en el orden de la Biblia. */
  protected readonly todos = computed<Resaltado[]>(() => {
    const { enteros, parciales } = this.estudio.datos();
    return [
      ...Object.entries(enteros).map(([clave, color]) => ({ id: '', color: color!, pasaje: deClave(clave) })),
      ...parciales.map((parcial) => {
        const { libro, capitulo, desde, hasta, id, color } = parcial;
        const versiculos = Array.from({ length: hasta.versiculo - desde.versiculo + 1 }, (_, i) => desde.versiculo + i);
        return { id, color, parcial, pasaje: { libro, capitulo, versiculos } };
      }),
    ].sort(
      ({ pasaje: a }, { pasaje: b }) =>
        ORDEN.get(a.libro)! - ORDEN.get(b.libro)! || a.capitulo - b.capitulo || a.versiculos[0] - b.versiculos[0],
    );
  });

  private readonly delLugar = computed(() => {
    if (this.l.verResaltados().todos) return this.todos();
    const { libro, capitulo } = this.l.lugar();
    return this.todos().filter(({ pasaje }) => pasaje.libro === libro && pasaje.capitulo === capitulo);
  });

  /** Los tópicos que tienen algo resaltado ahí, y los que ya se eligieron. */
  protected readonly topicos = computed(() => {
    const aqui = new Set(this.delLugar().flatMap(({ pasaje }) => clavesDe(pasaje)));
    const elegidos = this.l.verResaltados().topicos;
    return this.estudio
      .notas()
      .filter(({ id, titulo, pasajes }) => titulo && (elegidos.includes(id) || pasajes.flatMap(clavesDe).some((clave) => aqui.has(clave))))
      .sort((a, b) => a.titulo.localeCompare(b.titulo));
  });

  /** Con varios tópicos, lo que esté en cualquiera de ellos. */
  private readonly deLosTopicos = computed(() => {
    const elegidos = this.topicos().filter(({ id }) => this.l.verResaltados().topicos.includes(id));
    if (!elegidos.length) return this.delLugar();
    const claves = new Set(elegidos.flatMap(({ pasajes }) => pasajes.flatMap(clavesDe)));
    return this.delLugar().filter(({ pasaje }) => clavesDe(pasaje).some((clave) => claves.has(clave)));
  });

  protected readonly colores = computed(() => {
    const hay = new Set([...this.deLosTopicos().map(({ color }) => color), ...this.l.verResaltados().colores]);
    return PALETA.filter((color) => hay.has(color));
  });

  protected readonly filtrados = computed(() => {
    const { colores, porColor } = this.l.verResaltados();
    const quedan = this.deLosTopicos().filter(({ color }) => !colores.length || colores.includes(color));
    return porColor ? quedan.sort((a, b) => PALETA.indexOf(a.color) - PALETA.indexOf(b.color)) : quedan;
  });
  protected readonly cuantos = linkedSignal({ source: () => [this.l.verResaltados(), this.l.titulo()], computation: () => POR_LISTA });

  protected readonly cargados = computed(() => {
    const porColor = this.l.verResaltados().porColor;
    return this.filtrados()
      .slice(0, this.cuantos())
      .map((resaltado, i, lista) => ({
        ...resaltado,
        empieza: porColor && resaltado.color !== lista[i - 1]?.color,
        cita: citaDe(resaltado.pasaje, this.idioma()),
        texto: this.l.textoDelResaltado(clavesDe(resaltado.pasaje)[0], resaltado.parcial),
      }));
  });

  constructor() {
    // El texto de cada uno se pide conforme aparece en la lista.
    effect(() => {
      const version = this.l.version();
      const faltan = this.filtrados().slice(0, this.cuantos());
      untracked(() => faltan.forEach(({ pasaje, parcial }) => void this.biblioteca.pedir(parcial?.version ?? version, pasaje.libro)));
    });
  }

  protected cambiar(cambio: Partial<ReturnType<Lectura['verResaltados']>>): void {
    this.l.verResaltados.update((ver) => ({ ...ver, ...cambio }));
  }

  protected porTopico(id: string): void {
    this.cambiar({ topicos: alternar(this.l.verResaltados().topicos, id) });
  }

  protected porUnColor(color: Color): void {
    this.cambiar({ colores: alternar(this.l.verResaltados().colores, color) });
  }
}
