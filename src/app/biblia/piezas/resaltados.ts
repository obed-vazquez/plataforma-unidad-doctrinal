import { ChangeDetectionStrategy, Component, computed, effect, inject, linkedSignal, untracked } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { Biblioteca } from '../biblioteca';
import { Color, Estudio, PALETA, ResaltadoParcial } from '../estudio';
import { Lectura } from '../lectura';
import { citaDeVarios, clavesDe, compararClaves, deClave, pasajesDe } from '../modelo/libros';
import { TEXTOS } from '../textos';
import { AlLlegar } from './al-llegar';
import { Topicos } from './topicos';
import { Trazo } from './trazo';

interface Resaltado {
  /** Vacío si es de versículos completos. */
  id: string;
  color: Color;
  /** Los versículos que toca, que pueden ser de varios capítulos. */
  claves: string[];
  parcial?: ResaltadoParcial;
}

/** Los filtros en los que se busca qué elegir. */
type Busca = 'topicos' | 'analisis';

/** Un tópico o un documento, con los versículos que tiene o que cita. */
interface Grupo {
  id: string;
  titulo: string;
  suyas: Set<string>;
}

const esDe = ({ claves }: Resaltado, suyas: Set<string>) => claves.some((clave) => suyas.has(clave));

const POR_LISTA = 12;
const alternar = <T>(lista: T[], uno: T): T[] => (lista.includes(uno) ? lista.filter((otro) => otro !== uno) : [...lista, uno]);

/** Lo que la persona resaltó, con cuatro filtros: dónde, de qué colores, de qué tópicos y en qué documentos se cita. La lista va por pasaje, o agrupada por cualquiera de los otros tres. */
@Component({
  selector: 'app-resaltados',
  imports: [AlLlegar, Topicos, Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let ver = l.verResaltados();
    @if (todos().length) {
      <div class="filtros">
        <h3>{{ t().filtros.donde }}</h3>
        <div class="segmentos" role="radiogroup" [attr.aria-label]="t().filtros.donde">
          @for (donde of LUGARES; track donde) {
            <label><input type="radio" name="que-resaltados" [checked]="ver.donde === donde" (change)="cambiar({ donde })"><span>{{ t().filtros[donde] }}</span></label>
          }
        </div>
        <h3>{{ t().filtros.color }}</h3>
        <div class="colores" role="group" [attr.aria-label]="t().soloDeColores">
          @for (color of colores(); track color) {
            <button type="button" [style.--resaltado]="'var(--' + color + ')'" [style.--orilla]="'var(--' + color + '-filo)'" [title]="t().soloColor(t().colores[color])" [attr.aria-label]="t().soloColor(t().colores[color])"
                    [attr.aria-pressed]="ver.colores.includes(color)" (click)="porUnColor(color)"></button>
          }
        </div>
        @for (filtro of porBuscar(); track filtro.de) {
          <h3>{{ filtro.nombre }}</h3>
          @if (filtro.hay.length) {
            <!-- Pueden ser muchos: se buscan, y a la vista solo quedan los elegidos. -->
            <div class="por-topico">
              <app-topicos [entre]="filtro.hay" [pide]="filtro.pide" [icono]="filtro.icono" [menos]="ver[filtro.de]" (filtra)="alternar(filtro.de, $event)" />
              @if (filtro.elegidos.length) {
                <div class="fichas" role="group" [attr.aria-label]="filtro.solo">
                  @for (uno of filtro.elegidos; track uno.id) {
                    <span class="ficha">{{ uno.titulo }}<button type="button" [title]="t().quitarFiltro(uno.titulo)" [attr.aria-label]="t().quitarFiltro(uno.titulo)" (click)="alternar(filtro.de, uno.id)"><app-trazo n="cerrar" /></button></span>
                  }
                </div>
              }
            </div>
          } @else {
            <p class="tenue">{{ filtro.sinNada }}</p>
          }
        }
      </div>
      <div class="cuantos-y-orden">
        <p role="status">{{ t().cuantosResaltados(filtrados().length) }}</p>
        <div class="segmentos" role="radiogroup" [attr.aria-label]="t().orden" [title]="t().orden">
          @for (orden of ORDENES; track orden) {
            <label><input type="radio" name="orden-de-resaltados" [checked]="ver.orden === orden" (change)="cambiar({ orden })"><span>{{ t().ordenes[orden] }}</span></label>
          }
        </div>
      </div>
    }
    @for (resaltado of cargados(); track resaltado.grupo + resaltado.id + resaltado.cita) {
      @if (resaltado.empieza) {
        <h3 class="de-color">
          @if (ver.orden === 'color') { <i [style.background]="'var(--' + resaltado.color + '-filo)'"></i>{{ t().colores[resaltado.color] }} }
          @else if (ver.orden === 'analisis') { <app-trazo n="analisis" />{{ resaltado.grupo || t().sinAnalisis }} }
          @else { <app-trazo n="topico" />{{ resaltado.grupo || t().sinTopico }} }
        </h3>
      }
      <button type="button" class="enlace" (click)="l.mostrarResaltado(resaltado.claves, resaltado.id)">
        <i class="muestra-de-color" [style.background]="'var(--' + resaltado.color + '-filo)'"></i>
        <span>{{ resaltado.cita }}<small class="de-la-biblia">{{ resaltado.texto }}</small></span>
      </button>
    } @empty {
      <p class="tenue">{{ ver.topicos.length || ver.analisis.length || ver.colores.length ? t().ningunResaltado : ver.donde === 'biblia' || !todos().length ? t().sinResaltar : t().sinResaltados[ver.donde] }}</p>
    }
    @if (cargados().length < agrupados().length) {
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
  protected readonly LUGARES = ['capitulo', 'libro', 'biblia'] as const;
  protected readonly ORDENES = ['pasaje', 'color', 'topico', 'analisis'] as const;

  /** Todos los de la persona, en el orden de la Biblia. */
  protected readonly todos = computed<Resaltado[]>(() => {
    const { enteros, parciales } = this.estudio.datos();
    return [
      ...Object.entries(enteros).map(([clave, color]) => ({ id: '', color: color!, claves: [clave] })),
      ...parciales.map((parcial) => ({ id: parcial.id, color: parcial.color, parcial, claves: this.l.clavesDeParte(parcial) })),
    ].sort((a, b) => compararClaves(a.claves[0], b.claves[0]));
  });

  private readonly delLugar = computed(() => {
    const { donde } = this.l.verResaltados();
    if (donde === 'biblia') return this.todos();
    const { libro, capitulo } = this.l.lugar();
    const empieza = donde === 'libro' ? `${libro}.` : `${libro}.${capitulo}.`;
    return this.todos().filter(({ claves }) => claves.some((clave) => clave.startsWith(empieza)));
  });

  private readonly resaltadas = computed(() => new Set(this.todos().flatMap(({ claves }) => claves)));
  private readonly libros = computed(() => [...new Set([...this.resaltadas()].map((clave) => deClave(clave).libro))], {
    equal: (a, b) => a.join() === b.join(),
  });

  /**
   * Los tópicos y los documentos que tienen algo resaltado, con sus versículos. Son los mismos en cualquier capítulo,
   * para que el filtro no aparezca y desaparezca.
   */
  private readonly grupos = computed<Record<Busca, Grupo[]>>(() => {
    const resaltadas = this.resaltadas();
    const topicos = this.estudio
      .notas()
      .filter(({ titulo }) => titulo.trim())
      .map(({ id, titulo, pasajes }) => ({ id, titulo, suyas: new Set(pasajes.flatMap(clavesDe)) }))
      .filter(({ suyas }) => [...suyas].some((clave) => resaltadas.has(clave)));

    const documentos = new Map<string, Grupo>();
    for (const libro of this.libros()) {
      const citas = this.biblioteca.citas(libro);
      for (const [cual, lugares] of Object.entries(citas?.versiculos ?? {})) {
        const clave = `${libro}.${cual.replace(':', '.')}`;
        if (!resaltadas.has(clave)) continue;
        for (const i of lugares) {
          const { documento } = citas!.lugares[i];
          if (!documento) continue;
          if (!documentos.has(documento)) documentos.set(documento, { id: documento, titulo: citas!.documentos[documento].titulo, suyas: new Set() });
          documentos.get(documento)!.suyas.add(clave);
        }
      }
    }
    const porTitulo = (a: Grupo, b: Grupo) => a.titulo.localeCompare(b.titulo);
    return { topicos: topicos.sort(porTitulo), analisis: [...documentos.values()].sort(porTitulo) };
  });

  private elegidos(de: Busca): Grupo[] {
    return this.grupos()[de].filter(({ id }) => this.l.verResaltados()[de].includes(id));
  }

  /** Los dos filtros en los que se busca. Cada opción dice cuántos resaltados tiene en el lugar elegido. */
  protected readonly porBuscar = computed(() => {
    const t = this.t();
    const delLugar = this.delLugar();
    const hay = (de: Busca) => this.grupos()[de].map(({ id, titulo, suyas }) => ({ id, titulo, cuantos: delLugar.filter((uno) => esDe(uno, suyas)).length }));
    return [
      { de: 'topicos' as const, icono: 'topico' as const, nombre: t.filtros.topico, pide: t.buscarTopico, solo: t.soloDeTopicos, sinNada: t.filtros.sinTopicos, hay: hay('topicos'), elegidos: this.elegidos('topicos') },
      { de: 'analisis' as const, icono: 'analisis' as const, nombre: t.filtros.analisis, pide: t.buscarDocumento, solo: t.soloDeDocumentos, sinNada: t.filtros.sinDocumentos, hay: hay('analisis'), elegidos: this.elegidos('analisis') },
    ];
  });

  /** Los que usa la persona, en cualquier capítulo. */
  protected readonly colores = computed(() => {
    const usados = new Set([...this.todos().map(({ color }) => color), ...this.l.verResaltados().colores]);
    return PALETA.filter((color) => usados.has(color));
  });

  /** Lo que cumple todos los filtros. Dentro de uno basta con ser de cualquiera de los elegidos. */
  protected readonly filtrados = computed(() => {
    const { colores } = this.l.verResaltados();
    const filtros = (['topicos', 'analisis'] as const).map((de) => this.elegidos(de)).filter((elegidos) => elegidos.length);
    return this.delLugar().filter(
      (uno) => (!colores.length || colores.includes(uno.color)) && filtros.every((elegidos) => elegidos.some(({ suyas }) => esDe(uno, suyas))),
    );
  });

  /** En el orden que se eligió. Uno que está en varios tópicos o documentos aparece en cada uno, y al final van los que no están en ninguno. */
  protected readonly agrupados = computed<(Resaltado & { grupo: string })[]>(() => {
    const quedan = this.filtrados();
    const { orden } = this.l.verResaltados();
    if (orden === 'pasaje') return quedan.map((resaltado) => ({ ...resaltado, grupo: '' }));
    if (orden === 'color') return PALETA.flatMap((color) => quedan.filter((uno) => uno.color === color).map((uno) => ({ ...uno, grupo: color })));
    const de = orden === 'topico' ? 'topicos' : 'analisis';
    const elegidos = this.elegidos(de);
    const conGrupo = new Set<Resaltado>();
    const agrupados = (elegidos.length ? elegidos : this.grupos()[de]).flatMap(({ titulo, suyas }) => {
      const suyos = quedan.filter((uno) => esDe(uno, suyas));
      for (const uno of suyos) conGrupo.add(uno);
      return suyos.map((uno) => ({ ...uno, grupo: titulo }));
    });
    return [...agrupados, ...quedan.filter((uno) => !conGrupo.has(uno)).map((uno) => ({ ...uno, grupo: '' }))];
  });
  protected readonly cuantos = linkedSignal({ source: () => [this.l.verResaltados(), this.l.titulo()], computation: () => POR_LISTA });

  protected readonly cargados = computed(() => {
    const agrupa = this.l.verResaltados().orden !== 'pasaje';
    return this.agrupados()
      .slice(0, this.cuantos())
      .map((resaltado, i, lista) => ({
        ...resaltado,
        empieza: agrupa && resaltado.grupo !== lista[i - 1]?.grupo,
        cita: citaDeVarios(pasajesDe(resaltado.claves), this.idioma()),
        texto: this.l.textoDelResaltado(resaltado.claves[0], resaltado.parcial),
      }));
  });

  constructor() {
    // En qué documentos se cita lo resaltado.
    effect(() => {
      const libros = this.libros();
      untracked(() => libros.forEach((libro) => void this.biblioteca.pedirCitas(libro)));
    });
    // El texto de cada uno se pide conforme aparece en la lista.
    effect(() => {
      const version = this.l.version();
      const faltan = this.agrupados().slice(0, this.cuantos());
      untracked(() => {
        for (const { claves, parcial } of faltan) {
          for (const pasaje of pasajesDe(claves)) void this.biblioteca.pedir(parcial?.version ?? version, pasaje);
        }
      });
    });
  }

  protected cambiar(cambio: Partial<ReturnType<Lectura['verResaltados']>>): void {
    this.l.verResaltados.update((ver) => ({ ...ver, ...cambio }));
  }

  protected alternar(de: Busca, id: string): void {
    this.cambiar({ [de]: alternar(this.l.verResaltados()[de], id) });
  }

  protected porUnColor(color: Color): void {
    this.cambiar({ colores: alternar(this.l.verResaltados().colores, color) });
  }
}
