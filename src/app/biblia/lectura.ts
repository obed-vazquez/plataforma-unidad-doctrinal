import { Injectable, computed, effect, inject, linkedSignal, signal, untracked } from '@angular/core';
import { Router } from '@angular/router';
import { Idioma } from '../plataforma/idioma';
import { Biblioteca } from './biblioteca';
import { CLAVES_DE, COMUNIDAD } from './datos/comunidad';
import { Reportes } from './datos/reportes';
import { cuantosEnlaces } from './enlaces';
import { Altos, Color, Estudio, Fragmento, Nota, ResaltadoParcial } from './estudio';
import { FormatoDeCopia, componer } from './modelo/copiar';
import { LIBROS, Lugar, Pasaje, agregarPasaje, citaDe, claveDe, conVersiculo, direccionDe, faltanEn, libroDe, tituloDe } from './modelo/libros';
import { Capa, Trozo, Verso, leerMarcado, partir } from './modelo/marcado';
import { desdeElOriginal, haciaElOriginal } from './modelo/originales';
import { LEGIBLES, POR_DEFECTO, Version, carpetaDe, lenguaDe, nombreDe, originalDe, versionDe, versionEn } from './modelo/versiones';
import { TEXTOS } from './textos';

/** «alternar» muestra una sola a todo lo ancho, y se cambia de una a otra con un toque. */
export type Vista = 'paralelo' | 'comparar' | 'alternar';
export type Modo = 'leer' | Vista;
/** Cómo se dice cada vista en un enlace. */
export const VISTAS: Record<Vista, string> = { paralelo: 'parallel', comparar: 'compare', alternar: 'switch' };
/** Lo que se guarda o se consulta sobre un pasaje, en el orden en que se ofrece. Cada uno tiene su panel. */
export const DE_ESTUDIO = [
  { panel: 'resaltados', trazo: 'marcatextos' },
  { panel: 'notas', trazo: 'nota' },
  { panel: 'topicos', trazo: 'topico' },
  { panel: 'analisis', trazo: 'enlace' },
] as const;
type DeEstudio = (typeof DE_ESTUDIO)[number]['panel'];

export type Menu = 'pasaje' | 'version' | 'agregar' | 'opciones' | 'historial' | 'marcadores' | 'estudio' | 'contexto';
export type Panel = DeEstudio | 'buscar' | 'texto' | 'ia' | 'strong';
/** Las del panel de notas. */
export type Pestana = 'notas' | 'comunidad';

export type Dialogo =
  | { tipo: 'copia' | 'terminos' | 'fuentes' | 'configuracion' | 'cargar' | 'limpiar' }
  | { tipo: 'cuenta'; motivo?: string }
  | { tipo: 'lleno'; clave: string }
  /** Solo informa: no hay nada que elegir. */
  | { tipo: 'aviso'; titulo: string; texto: string }
  | { tipo: 'confirmar'; titulo: string; texto: string; si: string; peligro?: boolean; hacer: () => void };

/** Lo que miden, en pixeles, las columnas que acompañan al texto. La del panel la cambia cada quien. */
export const RIEL = 240;
const RIEL_ANGOSTO = 180;
export const PANEL = 360;
const PANEL_ANGOSTO = 300;
/** Lo que siempre queda a la vista a un lado de un panel que se abre encima del texto. */
const AL_LADO = 60;
/** Hasta qué ancho de pantalla los paneles se abren abajo, como en los estilos. */
const TELEFONO = 700;
/** Lo menos alto que se puede hacer un panel del teléfono, y lo que queda libre arriba de él. */
const PANEL_BAJO = 140;
const ARRIBA_DEL_PANEL = 70;
/** Lo menos que debe quedarle al texto cuando hay algo a sus lados. */
const TEXTO = 620;
/** Lo más angosta que se puede hacer la columna del texto. */
const COLUMNA = 280;

/** Donde se usa con el dedo, el dispositivo tiene su propia ventana para compartir; en la computadora basta con copiar. */
export const SE_COMPARTE = !!navigator.share && matchMedia('(pointer: coarse)').matches;

/** Las referencias de un versículo, junto a la marca que las abrió. */
export interface Globo {
  ancla: HTMLElement;
  clave: string;
}

/** Lo que se tocó en el texto y los números de Strong que traduce. */
export interface PalabraTocada {
  /** Vacío si se llegó a ella desde la definición de otra. */
  texto: string;
  numeros: string[];
  /** La palabra a la que se puede volver. */
  anterior?: PalabraTocada;
}

export interface Celda {
  version: Version;
  lengua: string;
  /** Vacío si esa versión no tiene el versículo. */
  trozos: Trozo[] | null;
  titulo: string;
  /** Se lee con sus números de Strong. */
  strong: boolean;
}

export interface Fila {
  numero: number;
  clave: string;
  parrafo: boolean;
  celdas: Celda[];
  entero: Color | null;
  /** Las notas propias que son públicas y las que solo ve su dueño. */
  propias: number;
  privadas: number;
  topicos: number;
  comunidad: number;
  referencias: string;
  enlaces: number;
  marcador: boolean;
}

/** La letra de cada referencia en el capítulo: a, b… z, aa, ab… */
const letraDe = (n: number): string => (n >= 26 ? letraDe(Math.floor(n / 26) - 1) : '') + String.fromCharCode(97 + (n % 26));

const lugarDe = ({ libro, capitulo }: Lugar) => `${libro}.${capitulo}`;

/** Qué se está leyendo, qué se eligió del texto y qué está abierto en la pantalla. */
@Injectable()
export class Lectura {
  private readonly router = inject(Router);
  private readonly biblioteca = inject(Biblioteca);
  private readonly estudio = inject(Estudio);
  private readonly reportes = inject(Reportes);
  private readonly idioma = inject(Idioma).actual;
  private readonly t = inject(Idioma).textos(TEXTOS);

  readonly lugar = signal<Lugar>(this.estudio.datos().lectura);
  /** Las versiones que se leen: son las mismas en la barra, en paralelo y al comparar. */
  readonly versiones = computed(() => this.estudio.datos().versiones);
  /** Con dos o más versiones se leen juntas; con una sola no hay nada que activar ni que cerrar. */
  readonly modo = computed<Modo>(() => (this.versiones().length > 1 ? this.estudio.datos().vista : 'leer'));
  /** Al alternar, la que está a la vista. */
  readonly alterna = signal('');
  /** De la que se copia, se busca y se escucha: la principal o, al alternar, la que está a la vista. */
  readonly version = computed(() =>
    this.modo() === 'alternar' && this.versiones().includes(this.alterna()) ? this.alterna() : this.versiones()[0],
  );
  /** Dónde se pidió el menú contextual. */
  readonly punto = signal({ x: 0, y: 0 });
  /** Qué resaltados se ven en su panel, y en qué orden. */
  readonly verResaltados = signal<{ todos: boolean; porColor: boolean; colores: Color[]; topicos: string[] }>({
    todos: false,
    porColor: false,
    colores: [],
    topicos: [],
  });

  // Lo elegido: versículos completos, o una parte del texto.
  readonly enfocados = signal<number[]>([]);
  readonly parte = signal<{ fragmento: Fragmento; texto: string } | null>(null);
  /** El resaltado parcial al que se aplican los colores; sin él, los versículos enfocados. */
  readonly objetivo = signal<string | null>(null);

  readonly menu = signal<Menu | null>(null);
  /** Lo que se pidió ver a la derecha del texto; «null» es cerrado. */
  readonly panel = signal<Panel | null>(null);
  readonly pestana = signal<Pestana>('notas');
  /** Lo ancho de la ventana del navegador. */
  readonly pantalla = signal(innerWidth);
  /** Si el panel no cabe a un lado del texto, se abre encima. */
  readonly panelEncima = computed(() => this.pantalla() < TEXTO + this.enPantalla(PANEL));
  private readonly panelGuardado = computed(() => this.estudio.datos().anchoPanel);
  /** Mientras se arrastra su orilla todavía no se guarda. */
  private readonly panelPedido = linkedSignal(this.panelGuardado);
  /** Lo ancho del panel: lo que se eligió, sin quitarle al texto lo que necesita. */
  readonly anchoPanel = computed(() => {
    const libre = this.pantalla() - (this.panelEncima() ? AL_LADO : TEXTO);
    return Math.round(Math.max(PANEL_ANGOSTO, Math.min(this.panelPedido(), this.enMenus(libre))));
  });
  /** En el teléfono, los paneles y los menús se abren abajo y se ajustan a lo alto. */
  readonly telefono = computed(() => this.pantalla() <= TELEFONO);
  /** Lo alto de cada uno, en pixeles; sin él, mide lo que necesita. */
  readonly altos = linkedSignal<Altos>(() => this.estudio.datos().altos);
  /** Lo ancho de la columna del texto, en pixeles; «null» es todo lo que haya. */
  readonly anchoTexto = linkedSignal(() => this.estudio.ajustes().ancho);
  /** Los recientes y los marcadores, a la izquierda, mientras quepan y no se hayan contraído. */
  readonly cabeRiel = computed(() => {
    const panel = this.panel() && !this.panelEncima() ? this.anchoPanel() : 0;
    return this.pantalla() >= TEXTO + this.enPantalla(RIEL + panel);
  });
  readonly conRiel = computed(() => this.estudio.datos().riel && this.cabeRiel());
  private readonly rielPedido = linkedSignal(() => this.estudio.datos().anchoRiel);
  /** Lo ancho de los recientes y los marcadores: lo que se eligió, sin quitarle al texto lo que necesita. */
  readonly anchoRiel = computed(() => {
    const panel = this.panel() && !this.panelEncima() ? this.anchoPanel() : 0;
    return Math.round(Math.max(RIEL_ANGOSTO, Math.min(this.rielPedido(), this.enMenus(this.pantalla() - TEXTO) - panel)));
  });
  readonly dialogo = signal<Dialogo | null>(null);
  readonly globo = signal<Globo | null>(null);
  /** La palabra de la que habla el panel de Strong. */
  readonly palabra = signal<PalabraTocada | null>(null);
  readonly aviso = signal<{ texto: string; boton?: string; hacer?: () => void } | null>(null);
  /** La nota que se está escribiendo. */
  readonly editando = signal<string | null>(null);
  /** Cambia cada vez que la nota se coloca sobre los controles, para que no tape lo elegido. */
  readonly notaPuesta = signal(0);
  /** El pasaje al que se vuelve después de seguir una referencia. */
  readonly regreso = signal<(Pasaje & { version: string }) | null>(null);
  /** Las palabras que se buscaron, para señalarlas al llegar. */
  readonly halladas = signal<{ lugar: string; version: string; partes: Record<number, { desde: number; hasta: number }[]> } | null>(null);
  /** Caben más de dos columnas. */
  readonly ancha = signal(true);
  /**
   * A dónde llevar la vista cuando llegue el texto; el versículo 0 es el principio del capítulo.
   * Con una parte, que trae un enlace compartido, esas palabras quedan seleccionadas.
   */
  readonly colocar = signal<{ versiculo: number; centro: boolean; parte?: Fragmento | null } | null>(null);
  /** Los versículos que se comparan; sin ellos, todo el capítulo. */
  readonly comparados = signal<number[] | null>(null);

  readonly testamento = computed(() => libroDe(this.lugar().libro).testamento);
  readonly titulo = computed(() => tituloDe(this.lugar(), this.idioma()));
  readonly pasaje = computed<Pasaje>(() => ({ ...this.lugar(), versiculos: this.elegidos() }));
  readonly cita = computed(() => citaDe(this.pasaje(), this.idioma()));

  /** Los versículos que toca lo elegido, sea completo o en parte. */
  readonly elegidos = computed(() => {
    if (this.estado() !== 'listo') return [];
    const parte = this.parte()?.fragmento;
    if (!parte) return this.enfocados();
    const { desde, hasta } = parte;
    return Array.from({ length: hasta.versiculo - desde.versiculo + 1 }, (_, i) => desde.versiculo + i);
  });

  /** Las versiones que se leen, con el nombre que les toca en este libro. */
  readonly leidas = computed<Version[]>(() => this.versiones().flatMap((id) => versionEn(id, this.lugar().libro, this.idioma()) ?? []));
  readonly columnas = computed<Version[]>(() => {
    const [modo, leidas] = [this.modo(), this.leidas()];
    if (modo === 'alternar') return leidas.filter(({ id }) => id === this.version());
    return modo === 'paralelo' && !this.ancha() ? leidas.slice(0, 2) : leidas;
  });

  /** Si el texto ya llegó, si viene en camino o si falló. */
  readonly estado = computed(() => {
    const estados = this.columnas().map(({ id }) => this.biblioteca.leer(id, this.lugar()));
    if (estados.some((estado) => typeof estado === 'object')) return 'listo';
    return estados.includes('cargando') ? 'cargando' : 'falla';
  });

  private readonly notasPorVersiculo = computed(() => {
    const cuenta: Record<string, { propias: number; privadas: number; topicos: number }> = {};
    for (const nota of this.estudio.notas()) {
      for (const { libro, capitulo, versiculos } of nota.pasajes) {
        // La nota de varios versículos se liga al primero; la de tópico, a todos.
        for (const numero of nota.titulo ? versiculos : versiculos.slice(0, 1)) {
          const suma = (cuenta[claveDe(libro, capitulo, numero)] ??= { propias: 0, privadas: 0, topicos: 0 });
          suma[nota.titulo ? 'topicos' : nota.publica ? 'propias' : 'privadas']++;
        }
      }
    }
    return cuenta;
  });

  /** Las notas públicas de otras personas, sin las que bloqueó quien lee ni las que se quitaron de la plataforma. */
  readonly comunidad = computed(() => {
    const ocultas = [...this.estudio.datos().reportadas, ...this.reportes.quitadas()];
    return COMUNIDAD.filter(({ id }) => !ocultas.includes(id));
  });

  private readonly ajenasPorVersiculo = computed(() => {
    const cuenta: Record<string, number> = {};
    for (const { id } of this.comunidad()) {
      for (const clave of CLAVES_DE.get(id)!) cuenta[clave] = (cuenta[clave] ?? 0) + 1;
    }
    return cuenta;
  });

  // -------------------------------------- los resaltados parciales ---

  private readonly parcialesDelLugar = computed(() => {
    const lugar = lugarDe(this.lugar());
    return this.estudio.datos().parciales.filter((parcial) => lugarDe(parcial) === lugar);
  });

  /** Los textos que hacen falta para llevar esos resaltados de una versión a otra. */
  private readonly necesarios = computed(
    () => {
      const { libro } = this.lugar();
      const textos = this.parcialesDelLugar().flatMap((parcial) =>
        this.porLigar(parcial) ? [carpetaDe(parcial.version, libro), originalDe(libro)] : parcial.original ? [parcial.original.texto] : [],
      );
      return { libro, textos: [...new Set(textos)] };
    },
    { equal: (a, b) => a.libro === b.libro && a.textos.join() === b.textos.join() },
  );

  constructor() {
    effect(() => {
      const { libro, textos } = this.necesarios();
      untracked(() => textos.forEach((texto) => void this.biblioteca.pedir(texto, libro)));
    });

    // Lo que se resalta en una versión con Strong se guarda sobre el original en cuanto llega su texto.
    effect(() => {
      const lugar = this.lugar();
      const texto = originalDe(lugar.libro);
      const ligados = new Map<string, ResaltadoParcial['original']>();
      for (const parcial of this.parcialesDelLugar()) {
        if (!this.porLigar(parcial)) continue;
        const [version, original] = [this.biblioteca.leer(parcial.version, lugar), this.biblioteca.leer(texto, lugar)];
        if (typeof version !== 'object' || typeof original !== 'object') continue;
        const palabras: Record<number, number[]> = {};
        for (let numero = parcial.desde.versiculo; numero <= parcial.hasta.versiculo; numero++) {
          const [aqui, alla] = [version.versiculos[numero - 1], original.versiculos[numero - 1]];
          if (!aqui || !alla) continue;
          const verso = leerMarcado(aqui);
          for (const parte of capaDe(parcial, numero, verso.texto.length)) {
            palabras[numero] = haciaElOriginal(verso, leerMarcado(alla), this.letra(), parte);
          }
        }
        ligados.set(parcial.id, { texto, palabras });
      }
      if (ligados.size) untracked(() => this.estudio.ligarAlOriginal(ligados));
    });
  }

  /** Lo que mide en la pantalla algo que crece con los menús y los paneles. */
  private enPantalla(pixeles: number): number {
    return (pixeles * this.estudio.ajustes().pagina) / 100;
  }

  /** Al revés: lo que mide, antes de crecer con ellos, algo de la pantalla. */
  private enMenus(pixeles: number): number {
    return (pixeles * 100) / this.estudio.ajustes().pagina;
  }

  /** Lleva la orilla del panel a un lugar de la pantalla; el texto se acomoda en lo que queda. */
  llevarPanel(x: number): void {
    this.panelPedido.set(this.enMenus(this.pantalla() - x));
  }

  dejarPanel(anchoPanel = this.anchoPanel()): void {
    this.estudio.cambiar({ anchoPanel });
  }

  /** Lo mismo con la de los recientes y los marcadores. */
  llevarRiel(x: number): void {
    this.rielPedido.set(this.enMenus(x));
  }

  dejarRiel(anchoRiel = this.anchoRiel()): void {
    this.estudio.cambiar({ anchoRiel });
  }

  /** En el teléfono, lleva la orilla de arriba de un panel, que termina en `abajo`. */
  llevarAlto(cual: keyof Altos, y: number, abajo: number): void {
    const alto = Math.round(Math.max(PANEL_BAJO, Math.min(abajo - y, abajo - ARRIBA_DEL_PANEL)));
    this.altos.update((altos) => ({ ...altos, [cual]: alto }));
  }

  /** Lo conserva así; con `null`, vuelve a medir lo que necesita. */
  dejarAlto(cual: keyof Altos, alto = this.altos()[cual]): void {
    this.estudio.cambiar(({ altos }) => ({ altos: { ...altos, [cual]: alto } }));
  }

  /** Lleva una orilla de la columna del texto a un lugar de la pantalla. Al llegar a los lados, vuelve a ocuparla toda. */
  llevarTexto(x: number, { left, width }: { left: number; width: number }): void {
    const ancho = Math.round(2 * Math.abs(x - left - width / 2));
    this.anchoTexto.set(ancho > width - 16 ? null : Math.max(COLUMNA, ancho));
  }

  dejarTexto(ancho = this.anchoTexto()): void {
    this.estudio.ajustar({ ancho });
  }

  /** Le falta guardarse sobre el original, o se guardó sobre uno que ya no es el de la plataforma. */
  private porLigar({ libro, version, original }: ResaltadoParcial): boolean {
    if (!versionDe(version)?.strong) return false;
    return !original || (version !== 'original' && original.texto !== originalDe(libro));
  }

  /** Con la que empiezan los números de Strong de cada testamento. */
  private readonly letra = computed(() => (this.testamento() === 'AT' ? 'H' : 'G'));

  /** Un resaltado hecho en esa misma versión: se sabe hasta la letra dónde empieza y dónde termina. */
  private esDeAqui({ version, original }: ResaltadoParcial, id: string): boolean {
    return version === id && (id !== 'original' || !original || original.texto === originalDe(this.lugar().libro));
  }

  /** Lo que cubre un resaltado en un versículo de cualquier versión, por las palabras que traducen lo mismo. */
  private capasDe(parcial: ResaltadoParcial, { id, strong }: Version, numero: number, verso: Verso): Capa[] {
    if (this.esDeAqui(parcial, id)) return capaDe(parcial, numero, verso.texto.length);
    const palabras = parcial.original?.palabras[numero];
    if (!strong || !palabras?.length) return [];
    const leido = this.biblioteca.leer(parcial.original!.texto, this.lugar());
    const marcado = typeof leido === 'object' ? leido.versiculos[numero - 1] : '';
    if (!marcado) return [];
    return desdeElOriginal(verso, leerMarcado(marcado), this.letra(), palabras).map((parte) => ({ ...parte, id: parcial.id, color: parcial.color }));
  }

  /** Las palabras que cubre un resaltado en la primera versión donde se ve; vacío si no se ve en ninguna. */
  private textoVisto(parcial: ResaltadoParcial): string {
    const versiones = this.columnas();
    if (versiones.some(({ id }) => this.esDeAqui(parcial, id))) return this.textoDe(parcial);
    for (const version of versiones) {
      const leido = this.biblioteca.leer(version.id, this.lugar());
      if (typeof leido !== 'object') continue;
      const partes: string[] = [];
      for (let numero = parcial.desde.versiculo; numero <= parcial.hasta.versiculo; numero++) {
        const verso = leerMarcado(leido.versiculos[numero - 1] ?? '');
        partes.push(...this.capasDe(parcial, version, numero, verso).map(({ desde, hasta }) => verso.texto.slice(desde, hasta)));
      }
      if (partes.length) return partes.join(' ');
    }
    return '';
  }

  readonly filas = computed<Fila[]>(() => {
    const lugar = this.lugar();
    const { enteros, marcadores } = this.estudio.datos();
    const parciales = this.parcialesDelLugar();
    const [propias, ajenas] = [this.notasPorVersiculo(), this.ajenasPorVersiculo()];
    const columnas = this.columnas().map((version) => {
      const leido = this.biblioteca.leer(version.id, lugar);
      return {
        version,
        lengua: lenguaDe(version, lugar.libro),
        strong: this.strongEn(version.id),
        leido: typeof leido === 'object' ? leido : null,
      };
    });
    const cuantos = Math.max(0, ...columnas.map(({ leido }) => leido?.versiculos.length ?? 0));
    let conReferencias = 0;

    return Array.from({ length: cuantos }, (_, i) => {
      const numero = i + 1;
      const clave = claveDe(lugar.libro, lugar.capitulo, numero);
      const alcanzan = parciales.filter(({ desde, hasta }) => numero >= desde.versiculo && numero <= hasta.versiculo);
      const celdas = columnas.map(({ version, lengua, strong, leido }): Celda & { parrafo: boolean } => {
        const marcado = leido?.versiculos[i];
        if (!marcado) return { version, lengua, strong, trozos: null, titulo: '', parrafo: false };
        const verso = leerMarcado(marcado);
        const capas = [...alcanzan.flatMap((parcial) => this.capasDe(parcial, version, numero, verso)), ...this.capasHalladas(version.id, numero)];
        return { version, lengua, strong, trozos: partir(verso, capas), titulo: leido.titulos[numero] ?? '', parrafo: verso.parrafo };
      });
      return {
        numero,
        clave,
        parrafo: celdas[0]?.parrafo ?? false,
        celdas,
        entero: enteros[clave] ?? null,
        propias: propias[clave]?.propias ?? 0,
        privadas: propias[clave]?.privadas ?? 0,
        topicos: propias[clave]?.topicos ?? 0,
        comunidad: ajenas[clave] ?? 0,
        referencias: this.biblioteca.conReferencias(lugar, numero) ? letraDe(conReferencias++) : '',
        enlaces: cuantosEnlaces(clave),
        marcador: marcadores.some((marcador) => marcador.clave === clave),
      };
    });
  });

  /** De lo que habla el panel de notas: los versículos elegidos y, sin elegir ninguno, todo el capítulo. */
  readonly enFoco = computed(() => {
    const elegidos = this.elegidos();
    return elegidos.length ? this.filas().filter(({ numero }) => elegidos.includes(numero)) : this.filas();
  });
  private readonly clavesEnFoco = computed(() => this.enFoco().map(({ clave }) => clave));

  /** Las notas propias de esos versículos, en el orden del texto. */
  readonly notasEnFoco = computed(() => {
    const claves = this.clavesEnFoco();
    const primero = ({ pasajes }: Nota) =>
      claves.findIndex((clave) => pasajes.some(({ libro, capitulo, versiculos }) => versiculos.some((n) => clave === claveDe(libro, capitulo, n))));
    return this.estudio
      .notas()
      .map((nota) => ({ nota, lugar: primero(nota) }))
      .filter(({ lugar }) => lugar >= 0)
      .sort((a, b) => a.lugar - b.lugar)
      .map(({ nota }) => nota);
  });

  /** Con algo elegido, lo de los demás puede verse también de todo el capítulo. Al elegir otra cosa se vuelve a lo de ahí. */
  readonly todoElCapitulo = linkedSignal({ source: this.cita, computation: () => false });

  /** Las públicas de otras personas sobre esos versículos o, si así se pidió, sobre el capítulo. */
  readonly ajenas = computed(() => {
    const claves = new Set(this.todoElCapitulo() ? this.filas().map(({ clave }) => clave) : this.clavesEnFoco());
    return this.comunidad().filter(({ id }) => CLAVES_DE.get(id)!.some((clave) => claves.has(clave)));
  });

  /** Las demás de la comunidad, que llenan el panel después de las de aquí: del capítulo (0), del libro (1) y del resto de la Biblia (2). */
  readonly ajenasDeOtros = computed(() => {
    const deAqui = new Set(this.ajenas());
    const { libro, capitulo } = this.lugar();
    return this.comunidad()
      // Lejos de su pasaje solo se ofrecen las que a alguien ya le sirvieron.
      .filter((nota) => !deAqui.has(nota) && nota.votos > 0)
      .map((nota) => {
        const claves = CLAVES_DE.get(nota.id)!;
        const lejos = claves.some((c) => c.startsWith(`${libro}.${capitulo}.`)) ? 0 : claves.some((c) => c.startsWith(`${libro}.`)) ? 1 : 2;
        return { ...nota, lejos };
      });
  });

  /** Las palabras de un resaltado de cualquier lugar de la Biblia; vacío mientras llega su texto. */
  textoDelResaltado(clave: string, parcial?: ResaltadoParcial): string {
    if (parcial) return this.textoDe(parcial);
    const [libro, capitulo, numero] = clave.split('.');
    const leido = this.biblioteca.leer(this.version(), { libro, capitulo: +capitulo });
    return typeof leido === 'object' ? leerMarcado(leido.versiculos[+numero - 1] ?? '').texto : '';
  }

  /** Los resaltados del capítulo que se ven en lo que se lee, en el orden del texto. */
  readonly resaltados = computed(() => {
    const enteros = this.filas().flatMap(({ numero, entero, celdas }) => {
      const texto = celdas.find(({ trozos }) => trozos)?.trozos?.map((trozo) => trozo.texto).join('') ?? '';
      return entero ? [{ id: '', color: entero, desde: numero, hasta: numero, texto }] : [];
    });
    const parciales = this.parcialesDelLugar()
      .map((parcial) => ({ id: parcial.id, color: parcial.color, desde: parcial.desde.versiculo, hasta: parcial.hasta.versiculo, texto: this.textoVisto(parcial) }))
      .filter(({ texto }) => texto);
    return [...enteros, ...parciales].sort((a, b) => a.desde - b.desde);
  });

  /** Los resaltados parciales que tocan los versículos enfocados y se ven en lo que se lee. */
  readonly parcialesElegidos = computed(() => {
    const numeros = this.enfocados();
    return this.parcialesDelLugar()
      .filter(({ desde, hasta }) => numeros.some((numero) => numero >= desde.versiculo && numero <= hasta.versiculo))
      .map((parcial) => ({ ...parcial, texto: this.textoVisto(parcial) }))
      .filter(({ texto }) => texto);
  });

  // ------------------------------------------------------ moverse ---

  /** Abre un pasaje. Su dirección queda en la barra del navegador, y «atrás» regresa. */
  async abrir(pasaje: Pasaje, version = this.version()): Promise<void> {
    this.leerEn(version);
    this.menu.set(null);
    this.globo.set(null);
    this.regreso.set(null);
    // Encima del texto, el panel taparía lo que se acaba de abrir.
    if (this.panelEncima()) this.panel.set(null);
    await this.router.navigateByUrl(direccionDe(pasaje), { onSameUrlNavigation: 'reload' });
  }

  /** Sigue una referencia y deja a la mano cómo volver. */
  seguir(pasaje: Pasaje, version: string): void {
    const [desde] = this.enfocados();
    const globo = this.globo();
    const origen = globo ? Number(globo.clave.split('.')[2]) : desde;
    const regreso = { ...this.lugar(), versiculos: origen ? [origen] : [], version: this.version() };
    void this.abrir(pasaje, version);
    this.regreso.set(regreso);
  }

  readonly vecinos = computed(() => {
    const { libro, capitulo } = this.lugar();
    const i = LIBROS.findIndex(({ id }) => id === libro);
    const [antes, despues] = [LIBROS[i - 1]?.id, LIBROS[i + 1]?.id];
    const anterior: Lugar | null =
      capitulo > 1 ? { libro, capitulo: capitulo - 1 } : antes ? { libro: antes, capitulo: this.biblioteca.capitulos(antes).length } : null;
    const siguiente: Lugar | null =
      capitulo < this.biblioteca.capitulos(libro).length ? { libro, capitulo: capitulo + 1 } : despues ? { libro: despues, capitulo: 1 } : null;
    return { anterior, siguiente };
  });

  /** La que se abre por defecto: la que eligió la persona o la de la plataforma en su idioma. */
  readonly preferida = computed(() => versionDe(this.estudio.datos().preferida ?? '')?.id ?? POR_DEFECTO[this.idioma()]);

  // ---------------------------------------------------- versiones ---

  /** Pone una versión en lugar de la principal, si no está ya entre las que se leen. */
  leerEn(id: string): void {
    if (!versionDe(id)) return;
    const aLaVista = this.version();
    if (!this.versiones().includes(id)) this.ponVersiones(this.versiones().map((otra) => (otra === aLaVista ? id : otra)));
    this.alterna.set(id);
  }

  /** Abre varias a la vez, en una de las dos vistas. */
  leerJuntas(versiones: string[], vista: Vista): void {
    this.ponVersiones(versiones);
    this.estudio.cambiar({ vista });
  }

  agregarVersion(id: string): void {
    if (!this.versiones().includes(id)) this.ponVersiones([...this.versiones(), id]);
  }

  /** Siempre queda por lo menos una. */
  quitarVersion(id: string): void {
    if (this.versiones().length > 1) this.ponVersiones(this.versiones().filter((otra) => otra !== id));
  }

  cambiarVersion(id: string, por: string): void {
    if (this.alterna() === id) this.alterna.set(por);
    this.ponVersiones(this.versiones().map((otra) => (otra === id ? por : otra === por ? id : otra)));
  }

  /** El mismo pasaje, sin moverse de lugar. */
  private ponVersiones(versiones: string[]): void {
    const [enfocado] = this.enfocados();
    this.globo.set(null);
    this.estudio.cambiar(({ lectura }) => ({ versiones, lectura: { ...lectura, version: versiones[0] } }));
    this.colocar.set({ versiculo: enfocado ?? this.estudio.datos().arriba, centro: !!enfocado });
  }

  /** Los números de Strong son de cada versión: se ven en unas y en otras no. */
  strongEn(id: string): boolean {
    return !!versionDe(id)?.strong && this.estudio.datos().conStrong.includes(id);
  }

  alternarStrong(id: string): void {
    this.globo.set(null);
    this.estudio.cambiar(({ conStrong }) => ({
      conStrong: conStrong.includes(id) ? conStrong.filter((otra) => otra !== id) : [...conStrong, id],
    }));
  }

  /** Las versiones de un enlace compartido que se tienen, o la de por defecto si no se tiene ninguna, y las que faltan. */
  reconocerVersiones(pedidas: string): { ids: string[]; faltan: string[] } {
    const ids = new Set<string>();
    const faltan: string[] = [];
    for (const pedida of pedidas.split(',').filter(Boolean)) {
      const version = LEGIBLES.find((v) => v.id === pedida.replace('+', '').toLowerCase());
      if (version) ids.add(version.id);
      else faltan.push(pedida.toUpperCase().slice(0, 14));
    }
    return { ids: ids.size ? [...ids] : [this.preferida()], faltan };
  }

  // ------------------------------------------------------- elegir ---

  /** El último versículo que se tocó: de ahí parte lo que se elige con Mayúsculas. */
  private ancla = 0;

  /**
   * Elige un versículo en lugar de los que había; si era el único, lo suelta. Con «sumar», lo agrega
   * a los demás o lo quita de ellos. Con una nota abierta siempre se suman, porque se juntan para ella.
   */
  enfocar(numero: number, sumar = false): void {
    this.parte.set(null);
    this.objetivo.set(null);
    this.ancla = numero;
    const todos = this.enfocados();
    const estaba = todos.includes(numero);
    if (sumar || this.editando()) this.enfocados.set(estaba ? todos.filter((n) => n !== numero) : [...todos, numero].sort((a, b) => a - b));
    else this.enfocados.set(estaba && todos.length === 1 ? [] : [numero]);
    this.llevarANota([numero]);
  }

  /** Con una nota abierta, los versículos que se tocan entran en ella o salen de ella. */
  private llevarANota(numeros: number[]): void {
    const nota = this.estudio.notas().find(({ id }) => id === this.editando());
    if (!nota) return;
    const pasajes = numeros.reduce((van, n) => conVersiculo(van, this.lugar(), n, this.enfocados().includes(n)), nota.pasajes);
    if (pasajes !== nota.pasajes) this.estudio.cambiarNota(nota.id, { pasajes });
  }

  /** Elige desde el último que se tocó hasta este, con todos los de en medio. Con «sumar», conserva los que ya estaban. */
  enfocarHasta(numero: number, sumar = false): void {
    const todos = this.enfocados();
    if (!todos.includes(this.ancla)) this.ancla = todos.at(-1) ?? numero;
    const [a, b] = [Math.min(this.ancla, numero), Math.max(this.ancla, numero)];
    const tramo = Array.from({ length: b - a + 1 }, (_, i) => a + i);
    this.parte.set(null);
    this.objetivo.set(null);
    this.enfocados.set(sumar || this.editando() ? [...new Set([...todos, ...tramo])].sort((x, y) => x - y) : tramo);
    this.llevarANota(tramo);
  }

  soltar(): void {
    if (this.parte()) getSelection()?.removeAllRanges();
    this.parte.set(null);
    this.enfocados.set([]);
    this.objetivo.set(null);
  }

  // ------------------------------------------------- lo que se hace ---

  /** Sin cuenta se puede leer, buscar, copiar y compartir; lo demás pide entrar. */
  conCuenta(motivo: string): boolean {
    if (this.estudio.datos().cuenta) return true;
    this.dialogo.set({ tipo: 'cuenta', motivo });
    return false;
  }

  private claves(): string[] {
    const { libro, capitulo } = this.lugar();
    return this.elegidos().map((numero) => claveDe(libro, capitulo, numero));
  }

  /** El color de lo que se eligió, si ya tiene uno. */
  readonly color = computed<Color | null>(() => {
    if (this.parte()) return null;
    const objetivo = this.objetivo();
    const { enteros, parciales } = this.estudio.datos();
    if (objetivo) return parciales.find(({ id }) => id === objetivo)?.color ?? null;
    const colores = new Set(this.claves().map((clave) => enteros[clave] ?? null));
    return colores.size === 1 ? [...colores][0] : null;
  });

  resaltar(color: Color): void {
    if (!this.conCuenta(this.t().cuentaPara.resaltar)) return;
    const parte = this.parte();
    const objetivo = this.objetivo();
    if (parte) {
      // Lo recién resaltado queda elegido, para poder cambiarle el color de inmediato.
      const id = this.estudio.resaltarParte(parte.fragmento, color);
      this.soltar();
      this.enfocados.set(Array.from({ length: parte.fragmento.hasta.versiculo - parte.fragmento.desde.versiculo + 1 }, (_, i) => parte.fragmento.desde.versiculo + i));
      this.objetivo.set(id);
    } else if (objetivo) this.estudio.cambiarParte(objetivo, color);
    else this.estudio.resaltarEnteros(this.claves(), color);
  }

  quitarResaltado(): void {
    const objetivo = this.objetivo();
    if (objetivo) {
      this.estudio.cambiarParte(objetivo, null);
      this.objetivo.set(null);
    } else this.estudio.resaltarEnteros(this.claves(), null);
  }

  readonly marcado = computed(() => {
    const { marcadores } = this.estudio.datos();
    return marcadores.some(({ clave }) => clave === this.claves()[0]);
  });

  marcar(clave = this.claves()[0]): void {
    if (!clave || !this.conCuenta(this.t().cuentaPara.marcar)) return;
    if (!this.estudio.marcar(clave)) this.dialogo.set({ tipo: 'lleno', clave });
  }

  // -------------------------------------------------------- notas ---

  /** Cómo estaban las notas que cambia la que se escribe; «null» si no existían. */
  private readonly antes = new Map<string, { nota: Nota | null; dice: string }>();

  private dice(id: string): string {
    const nota = this.estudio.notas().find((otra) => otra.id === id);
    return nota ? JSON.stringify([nota.titulo, nota.texto, nota.pasajes]) : '';
  }

  /** Los tópicos que ya incluyen todo lo elegido. */
  readonly topicosConLoElegido = computed(() =>
    this.estudio.notas().filter(({ pasajes }) => !faltanEn(pasajes, this.pasaje())).map(({ id }) => id),
  );

  /** Los tópicos que tienen algo de lo elegido, y cuántos de esos versículos. */
  readonly topicosDeLoElegido = computed(() => {
    const pasaje = this.pasaje();
    const todos = pasaje.versiculos.length;
    return this.estudio.notas().flatMap((nota) => {
      const tiene = todos - (faltanEn(nota.pasajes, pasaje)?.versiculos.length ?? 0);
      if (!tiene || !nota.titulo.trim()) return [];
      const suyos = nota.pasajes.reduce((suma, { versiculos }) => suma + versiculos.length, 0);
      return [{ nota, tiene, todos, seQuita: suyos > tiene }];
    });
  });

  /** Quita lo elegido de un tópico, al que siempre le queda algún versículo. */
  desligar(nota: Nota): void {
    const { versiculos } = this.pasaje();
    this.estudio.cambiarNota(nota.id, { pasajes: versiculos.reduce((van, n) => conVersiculo(van, this.lugar(), n, false), nota.pasajes) });
    this.aviso.set({ texto: this.t().quitadoDelTopico(this.cita(), nota.titulo), boton: this.t().deshacer, hacer: () => this.estudio.cambiarNota(nota.id, { pasajes: nota.pasajes }) });
  }

  /** Agrega lo elegido a un tópico que ya existe. */
  ligar({ id, titulo, pasajes }: Nota): void {
    if (!this.elegidos().length || !this.conCuenta(this.t().cuentaPara.anotar)) return;
    const pasaje = this.pasaje();
    this.estudio.cambiarNota(id, { pasajes: agregarPasaje(pasajes, pasaje) });
    this.aviso.set({ texto: this.t().agregadoAlTopico(citaDe(pasaje, this.idioma()), titulo) });
  }

  /** Empieza una nota de lo elegido. Si es solo una parte del texto, la nota empieza citándola. */
  anotar(titulo = '', parte = this.parte()?.texto): void {
    if (!this.elegidos().length || !this.conCuenta(this.t().cuentaPara.anotar)) return;
    this.cerrarNota();
    const pasaje = this.pasaje();
    this.soltar();
    this.enfocados.set(pasaje.versiculos);
    const id = this.estudio.crearNota(pasaje, { titulo, texto: parte ? `> ${parte}` : '' });
    this.antes.set(id, { nota: null, dice: this.dice(id) });
    this.editando.set(id);
  }

  editarNota(id: string): void {
    if (this.editando() === id) return;
    this.cerrarNota();
    this.antes.set(id, { nota: this.estudio.notas().find((nota) => nota.id === id) ?? null, dice: this.dice(id) });
    this.editando.set(id);
  }

  /** Pasa a un tópico que ya existe los versículos y el texto de la nota que se escribe. */
  juntarNota(topico: Nota): void {
    const nota = this.estudio.notas().find(({ id }) => id === this.editando());
    if (!nota) return;
    this.antes.set(topico.id, { nota: topico, dice: this.dice(topico.id) });
    this.estudio.cambiarNota(topico.id, {
      texto: [topico.texto, nota.texto].filter((texto) => texto.trim()).join('\n\n'),
      pasajes: nota.pasajes.reduce(agregarPasaje, topico.pasajes),
    });
    this.estudio.borrarNota(nota.id);
    this.editando.set(topico.id);
  }

  /** Cierra la nota y conserva lo escrito. Una en la que no se escribió nada no se conserva. */
  cerrarNota(): void {
    const nota = this.estudio.notas().find(({ id }) => id === this.editando());
    if (nota && !nota.texto.trim() && !nota.titulo.trim()) this.estudio.borrarNota(nota.id);
    this.antes.clear();
    this.editando.set(null);
  }

  /** Cierra la nota y deja todo como estaba. Pregunta antes de perder lo que se escribió. */
  cancelarNota(): void {
    const nota = this.estudio.notas().find(({ id }) => id === this.editando());
    // Una nueva sin nada escrito no es una pérdida, aunque se le hayan agregado versículos.
    const vacia = this.antes.size === 1 && !this.antes.get(nota?.id ?? '')?.nota && !nota?.texto.trim() && !nota?.titulo.trim();
    if (vacia || ![...this.antes].some(([id, { dice }]) => this.dice(id) !== dice)) return this.descartarNota();
    const t = this.t();
    this.dialogo.set({
      tipo: 'confirmar',
      titulo: t.descartar,
      texto: t.descartarTexto,
      si: t.descartarSi,
      peligro: true,
      hacer: () => this.descartarNota(),
    });
  }

  private descartarNota(): void {
    for (const [id, { nota }] of this.antes) {
      if (nota) this.estudio.reponerNota(nota);
      else this.estudio.borrarNota(id);
    }
    this.antes.clear();
    this.editando.set(null);
  }

  /** Lleva la vista a unos versículos del capítulo y los enfoca, con uno de sus resaltados o sin él. */
  mostrar(desde: number, hasta = desde, resaltado = ''): void {
    this.soltar();
    this.enfocados.set(Array.from({ length: hasta - desde + 1 }, (_, i) => desde + i));
    this.objetivo.set(resaltado || null);
    this.colocar.set({ versiculo: desde, centro: true });
    if (this.panelEncima()) this.panel.set(null);
  }

  /** Abre un resaltado de cualquier lugar y lo deja elegido. */
  async mostrarResaltado(pasaje: Pasaje, id: string): Promise<void> {
    if (lugarDe(pasaje) === lugarDe(this.lugar())) return this.mostrar(pasaje.versiculos[0], pasaje.versiculos.at(-1), id);
    await this.abrir(pasaje);
    this.objetivo.set(id || null);
  }

  /** Las letras elegidas son de una versión: al pasar a otra quedan elegidos sus versículos. */
  soltarParte(): void {
    if (!this.parte()) return;
    const elegidos = this.elegidos();
    this.soltar();
    this.enfocados.set(elegidos);
  }

  /** El alto que se cambia al llevar la orilla del panel. */
  readonly altoDelPanel = computed(() => (this.panel() === 'texto' ? 'formato' : 'panel'));

  /** El menú contextual, sobre un versículo. Lo que ya estaba elegido se conserva si lo incluye. */
  abrirContexto(punto: { x: number; y: number }, numero: number): void {
    if (!this.elegidos().includes(numero)) {
      this.soltar();
      this.enfocados.set([numero]);
    }
    this.globo.set(null);
    this.punto.set(punto);
    this.menu.set('contexto');
  }

  /** Abre el panel de notas en una de sus pestañas. */
  ver(pestana: Pestana): void {
    this.pestana.set(pestana);
    this.abrirPanel('notas');
  }

  abrirPanel(panel: Panel): void {
    this.menu.set(null);
    this.panel.set(panel);
  }

  /** El mismo botón que lo abre lo cierra. Las notas empiezan por las propias, si hay. */
  alternarPanel(panel: Panel): void {
    if (panel === 'notas') this.pestana.set(this.notasEnFoco().some(({ titulo }) => !titulo) ? 'notas' : 'comunidad');
    this.menu.set(null);
    this.panel.update((abierto) => (abierto === panel ? null : panel));
  }

  readonly enEstudio = computed(() => DE_ESTUDIO.some(({ panel }) => panel === this.panel()));

  /** Las mismas versiones, lado a lado o una debajo de otra. */
  cambiarVista(vista: Vista): void {
    if (vista === this.modo()) return;
    this.menu.set(null);
    this.globo.set(null);
    const elegidos = this.elegidos();
    const [versiculo] = elegidos;
    this.estudio.cambiar({ vista });
    this.comparados.set(this.modo() === 'comparar' && elegidos.length ? elegidos : null);
    this.soltar();
    this.colocar.set({ versiculo: this.modo() === 'comparar' ? 0 : (versiculo ?? this.estudio.datos().arriba), centro: !!versiculo });
  }

  alternarMenu(menu: Menu): void {
    this.globo.set(null);
    // Los dos se abren en el mismo lugar.
    if (this.telefono()) this.panel.set(null);
    this.menu.update((abierto) => (abierto === menu ? null : menu));
  }

  // --------------------------------------------- copiar y compartir ---

  private textoDe({ version, desde, hasta, ...lugar }: Fragmento): string {
    const leido = this.biblioteca.leer(version, lugar);
    if (typeof leido !== 'object') return '';
    return leido.versiculos
      .slice(desde.versiculo - 1, hasta.versiculo)
      .map((marcado, i, todos) => {
        const { texto } = leerMarcado(marcado);
        return texto.slice(i ? 0 : desde.letra, i === todos.length - 1 ? hasta.letra : undefined);
      })
      .join(' ');
  }

  private readonly versionCopiada = computed(() => versionEn(this.parte()?.fragmento.version ?? this.version(), this.lugar().libro, this.idioma())!);
  /** En el que se escriben la cita y las comillas. */
  readonly idiomaDeLoCopiado = computed(() => {
    const { idioma } = this.versionCopiada();
    return idioma === 'original' ? this.idioma() : idioma;
  });

  /** Lo elegido, con el formato que prefiere cada quien. */
  paraCopiar(formato: FormatoDeCopia): string {
    const parte = this.parte();
    const version = this.versionCopiada();
    const leido = this.biblioteca.leer(version.id, this.lugar());
    const versiculos = typeof leido === 'object' ? leido.versiculos : [];
    const texto = parte?.texto ?? this.elegidos().map((n) => (versiculos[n - 1] ? leerMarcado(versiculos[n - 1]).texto : '')).join(' ');
    const idioma = this.idiomaDeLoCopiado();
    const partes = {
      texto,
      cita: citaDe(this.pasaje(), idioma, formato.libroCorto),
      version: formato.versionCorta ? version.sigla : nombreDe(version, idioma),
      enlace: this.enlace(),
    };
    return componer(formato, partes, idioma);
  }

  async copiar(): Promise<void> {
    await this.alPortapapeles(this.paraCopiar(this.estudio.datos().copia), {
      texto: this.t().copiado,
      boton: this.t().cambiarFormato,
      hacer: () => this.dialogo.set({ tipo: 'copia' }),
    });
  }

  /** En el teléfono o la tableta se abre lo que ofrece el dispositivo para compartir, que también copia. */
  async compartirEnlace(): Promise<void> {
    if (!SE_COMPARTE) return this.alPortapapeles(this.enlace(), { texto: this.t().enlaceCopiado });
    // Cerrar esa ventana sin elegir a nadie no es un error.
    await navigator.share({ title: this.cita(), url: this.enlace() }).catch(() => undefined);
  }

  async alPortapapeles(texto: string, aviso: { texto: string; boton?: string; hacer?: () => void }): Promise<void> {
    try {
      await navigator.clipboard.writeText(texto);
      this.aviso.set(aviso);
    } catch {
      this.aviso.set({ texto: this.t().noSeCopio });
    }
  }

  /**
   * Lleva exactamente a lo elegido, en el idioma en que se está viendo: /bible/john/3/16?v=kjv&lang=es. Si es una parte del texto dice también
   * de qué letra a qué letra, la primera en el primer versículo y la segunda en el último: &text=4-27
   * Con varias versiones a la vez lleva todas y cómo se ven, y la parte dice en cuál está:
   * /bible/john/3/16?v=rv1602p,kjv&view=parallel&text=4-27&in=kjv
   */
  readonly enlace = computed(() => {
    const parte = this.parte()?.fragmento;
    const letras = parte ? `&text=${parte.desde.letra}-${parte.hasta.letra}` : '';
    const direccion = `${location.origin}${direccionDe(this.pasaje())}?v=`;
    const modo = this.modo();
    const idioma = `&lang=${this.idioma()}`;
    if (modo === 'leer') return `${direccion}${parte?.version ?? this.version()}${letras}${idioma}`;
    // Al alternar, primero la que está a la vista: con ella se abre.
    const versiones = modo === 'alternar' ? [this.version(), ...this.versiones().filter((id) => id !== this.version())] : this.versiones();
    return `${direccion}${versiones.join(',')}&view=${VISTAS[modo]}${letras}${parte ? `&in=${parte.version}` : ''}${idioma}`;
  });

  /** La parte del texto que dice un enlace, o «null» si no dice ninguna. */
  parteDe(letras: string, { versiculos, ...lugar }: Pasaje, version: string): Fragmento | null {
    const [, desde, hasta] = /^(\d+)-(\d+)$/.exec(letras) ?? [];
    if (!hasta || !versiculos.length) return null;
    return { ...lugar, version, desde: { versiculo: versiculos[0], letra: +desde }, hasta: { versiculo: versiculos.at(-1)!, letra: +hasta } };
  }

  private capasHalladas(version: string, numero: number): Capa[] {
    const halladas = this.panel() === 'buscar' ? this.halladas() : null;
    if (halladas?.version !== version || halladas.lugar !== lugarDe(this.lugar())) return [];
    return (halladas.partes[numero] ?? []).map((parte) => ({ ...parte, id: 'hallada' }));
  }
}

/** Lo que cubre un resaltado parcial dentro de uno de sus versículos. */
function capaDe({ id, color, desde, hasta }: ResaltadoParcial, numero: number, largo: number): Capa[] {
  if (numero < desde.versiculo || numero > hasta.versiculo) return [];
  return [{ id, color, desde: numero === desde.versiculo ? desde.letra : 0, hasta: numero === hasta.versiculo ? hasta.letra : largo }];
}
