import { Injectable, Signal, computed, effect, inject, linkedSignal, signal, untracked } from '@angular/core';
import { Router } from '@angular/router';
import { Idioma } from '../plataforma/idioma';
import { Atras } from './atras';
import { Biblioteca } from './biblioteca';
import { CLAVES_DE, COMUNIDAD } from './datos/comunidad';
import { Reportes } from './datos/reportes';
import { EnlacesDeVersiculos, cuantosEnlaces, enlacesDe, temasDe } from './enlaces';
import { Altos, Color, Estudio, Fragmento, Nota, ResaltadoParcial, finDe, inicioDe } from './estudio';
import { FormatoDeCopia, componer } from './modelo/copiar';
import {
  Lugar, Pasaje, agregarPasaje, citaDeVarios, claveDe, clavesDe, compararClaves, conVersiculo, deClave, direccionDe, faltanEn, libroDe, masPasajes, mismoLugar,
  pasajeDeDireccion, pasajesDe, tituloDe, tramoEntre, vecinosDe,
} from './modelo/libros';
import { Capa, Trozo, Verso, juntar, leerMarcado, partir } from './modelo/marcado';
import { EnElOriginal, conEsosNumeros, conNumerosCalculados, conOrillas, desdeElOriginal, haciaElOriginal, numerosPorSenalar, ponerLiga } from './modelo/originales';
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
  { panel: 'referencias', trazo: 'referencias' },
  { panel: 'analisis', trazo: 'analisis' },
] as const;
type DeEstudio = (typeof DE_ESTUDIO)[number]['panel'];

/** Un lugar del historial: lo que se leía, en qué versión y a qué altura. */
interface Paso extends Pasaje {
  version: string;
  arriba: string | null;
}
/** Cuántos lugares se recuerdan para regresar. */
const PASOS = 50;

export type Menu = 'pasaje' | 'version' | 'agregar' | 'opciones' | 'historial' | 'marcadores' | 'estudio' | 'contexto';
export type Panel = DeEstudio | 'buscar' | 'texto' | 'strong';
/** Las del panel de notas. */
export type Pestana = 'notas' | 'comunidad';

export type Dialogo =
  | { tipo: 'copia' | 'terminos' | 'fuentes' | 'configuracion' | 'cargar' | 'limpiar' }
  | { tipo: 'cuenta'; motivo?: string }
  | { tipo: 'lleno'; clave: string }
  /** Solo informa: no hay nada que elegir. */
  | { tipo: 'aviso'; titulo: string; texto: string }
  | { tipo: 'confirmar'; titulo: string; texto: string; si: string; peligro?: boolean; hacer: () => void };

/** No tiene nada escrito. */
const vacia = ({ titulo, texto }: Nota): boolean => !titulo.trim() && !texto.trim();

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

/** La marca de las referencias que se señala, y su versículo. */
export interface Globo {
  ancla: HTMLElement;
  clave: string;
}

/** Los filtros del panel de resaltados. Una lista vacía no filtra. */
export interface VerResaltados {
  donde: 'capitulo' | 'libro' | 'biblia';
  orden: 'pasaje' | 'color' | 'topico' | 'analisis';
  colores: Color[];
  topicos: string[];
  /** Los documentos que los citan, por su dirección. */
  analisis: string[];
}

/** Lo que se tocó en el texto y los números de Strong que traduce. */
export interface PalabraTocada {
  /** Vacío si se llegó a ella desde la definición de otra. */
  texto: string;
  numeros: string[];
  /** La sigla de la versión, si sus números no son propios sino calculados. */
  calculado?: string;
  /** La palabra a la que se puede volver. */
  anterior?: PalabraTocada;
}

/** Con Strong en línea, la palabra que se señala con el puntero y dónde está. */
export interface PalabraSenalada {
  numeros: string[];
  ancla: Pick<Element, 'getBoundingClientRect'>;
}

export interface Celda {
  version: Version;
  lengua: string;
  /** Vacío si esa versión no tiene el versículo. */
  trozos: Trozo[] | null;
  titulo: string;
  /** El título que pusieron ahí quienes editaron la versión. */
  seccion: string;
  /** Se lee con sus números de Strong. */
  strong: boolean;
  /** Cada palabra da su definición, sin mostrar los números. */
  enLinea: boolean;
  /** Sus números no son propios: los calculó la plataforma. */
  calculado: boolean;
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

/** Un capítulo de los que están en la página. */
export interface Hoja {
  lugar: Lugar;
  clave: string;
  titulo: string;
  /** Si el texto ya llegó, si viene en camino o si falló. */
  estado: 'listo' | 'cargando' | 'falla';
  columnas: Version[];
  filas: Fila[];
  /** Cuántos versículos tiene en cada versión, si no numeran igual. */
  distintos: { sigla: string; cuantos: number }[] | null;
}

/** La letra de cada referencia en el capítulo: a, b… z, aa, ab… */
const letraDe = (n: number): string => (n >= 26 ? letraDe(Math.floor(n / 26) - 1) : '') + String.fromCharCode(97 + (n % 26));

export const lugarDe = ({ libro, capitulo }: Lugar) => `${libro}.${capitulo}`;
/** Cuántos capítulos se conservan preparados, además de los que están en la página. */
const HOJAS = 12;

/** Qué se está leyendo, qué se eligió del texto y qué está abierto en la pantalla. */
@Injectable()
export class Lectura {
  private readonly router = inject(Router);
  private readonly atras = inject(Atras);
  private readonly biblioteca = inject(Biblioteca);
  private readonly estudio = inject(Estudio);
  private readonly reportes = inject(Reportes);
  private readonly idioma = inject(Idioma).actual;
  private readonly t = inject(Idioma).textos(TEXTOS);

  /** El capítulo que se está leyendo: de él hablan la barra, la dirección y los paneles. */
  readonly lugar = signal<Lugar>(this.estudio.datos().lectura, { equal: mismoLugar });
  /** Los que están en la página, en orden: ese y los que ya están listos antes y después. Los cambia `Seguidos`. */
  readonly capitulos = signal<Lugar[]>([this.lugar()]);
  /** Cuenta las veces que se abrió un pasaje. Recorrer el texto hasta otro capítulo no es abrirlo. */
  readonly saltos = signal(0);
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
  readonly verResaltados = signal<VerResaltados>({ donde: 'capitulo', orden: 'pasaje', colores: [], topicos: [], analisis: [] });

  // Lo elegido: versículos completos, o una parte del texto. Cualquiera de los dos puede pasar de un capítulo a otro.
  /** Las claves de los versículos, en el orden del texto. */
  readonly enfocados = signal<string[]>([]);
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
  private porElGlobo = 0;

  /** El puntero está sobre unas referencias, o ya no («null»). Da tiempo de llegar del texto al globo. */
  pasarPorReferencias(donde: Globo | null): void {
    clearTimeout(this.porElGlobo);
    if (donde?.ancla === this.globo()?.ancla) return;
    // Las que ya se leen en el panel no se repiten.
    if (donde && (this.menu() || this.dialogo() || (this.panel() === 'referencias' && this.referido() === donde.clave))) donde = null;
    this.porElGlobo = window.setTimeout(() => this.globo.set(donde), donde ? 250 : 200);
  }

  /** El puntero llegó al globo: no se cierra. */
  seguirEnElGlobo(): void {
    clearTimeout(this.porElGlobo);
  }

  cerrarGlobo(): void {
    clearTimeout(this.porElGlobo);
    this.globo.set(null);
  }

  /** El versículo de la marca que se pulsó para ver sus referencias. Al elegir otros, el panel muestra las de esos. */
  readonly referido = linkedSignal<string, string | undefined>({ source: () => this.elegidos().join(), computation: () => undefined });
  /** Los versículos de los que son las referencias del panel: lo elegido, el de la marca que se pulsó o todo el capítulo. */
  readonly conSusReferencias = computed(() => {
    const [elegidos, referido] = [this.elegidos(), this.referido()];
    if (referido) return [referido, ...elegidos.filter((clave) => clave !== referido)];
    return elegidos.length ? elegidos : this.filas().map(({ clave }) => clave);
  });

  /** La misma marca que abre el panel de sus referencias lo cierra. */
  alternarReferencias(clave: string): void {
    this.cerrarGlobo();
    const abiertas = this.panel() === 'referencias' && this.referido() === clave;
    this.referido.set(clave);
    if (abiertas) this.panel.set(null);
    else this.abrirPanel('referencias');
  }

  /** La palabra de la que habla el panel de Strong. */
  readonly palabra = signal<PalabraTocada | null>(null);
  readonly senalada = signal<PalabraSenalada | null>(null);
  readonly enLinea = computed(() => this.estudio.datos().strongEnLinea);
  /** El de las definiciones de Strong: el de la página, mientras no se elija otro. */
  readonly idiomaStrong = computed(() => this.estudio.datos().idiomaStrong ?? this.idioma());
  readonly aviso = signal<{ texto: string; boton?: string; hacer?: () => void; discreto?: boolean } | null>(null);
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
   * A dónde llevar la vista cuando llegue el texto: un versículo o, sin él, el principio del capítulo.
   * Con una parte, que trae un enlace compartido, esas palabras quedan seleccionadas.
   */
  readonly colocar = signal<{ clave: string | null; centro: boolean; parte?: Fragmento | null } | null>(null);
  /** Los versículos que se comparan; sin ellos, todo el capítulo. */
  readonly comparados = signal<string[] | null>(null);
  /** Lo que se compara de unos versículos no lleva otros capítulos alrededor. */
  readonly seguidos = computed(() => !(this.modo() === 'comparar' && this.comparados()));

  readonly testamento = computed(() => libroDe(this.lugar().libro).testamento);
  readonly titulo = computed(() => tituloDe(this.lugar(), this.idioma()));
  /** Lo elegido, un pasaje por capítulo. */
  readonly pasajes = computed<Pasaje[]>(() => pasajesDe(this.elegidos()));
  readonly cita = computed(() => (this.elegidos().length ? citaDeVarios(this.pasajes(), this.idioma()) : this.titulo()));

  /** Los versículos que toca lo elegido, sea completo o en parte. */
  readonly elegidos = computed(() => {
    if (this.estado() !== 'listo') return [];
    const parte = this.parte()?.fragmento;
    return parte ? this.clavesDeParte(parte) : this.enfocados();
  });

  /** Los versículos que toca una parte del texto. */
  clavesDeParte(parte: Fragmento): string[] {
    return tramoEntre(inicioDe(parte), finDe(parte), this.biblioteca.capitulos);
  }

  /** Las versiones que se leen, con el nombre que les toca en este libro. */
  readonly leidas = computed<Version[]>(() => this.versiones().flatMap((id) => versionEn(id, this.lugar().libro, this.idioma()) ?? []));
  /** Las que están a la vista. */
  private readonly visibles = computed(
    () => {
      const [modo, versiones] = [this.modo(), this.versiones().filter(versionDe)];
      if (modo === 'alternar') return versiones.filter((id) => id === this.version());
      return modo === 'paralelo' && !this.ancha() ? versiones.slice(0, 2) : versiones;
    },
    { equal: (a, b) => a.join() === b.join() },
  );
  readonly columnas = computed<Version[]>(() => this.leidas().filter(({ id }) => this.visibles().includes(id)));

  private readonly hojas = new Map<string, Signal<Hoja>>();

  /** Un capítulo con lo que se ve en él. Se conserva, para que pasar de uno a otro no lo prepare otra vez. */
  hojaDe(lugar: Lugar): Hoja {
    const clave = lugarDe(lugar);
    let hoja = this.hojas.get(clave);
    if (!hoja) {
      // Fuera de quien lo pide: lo van a leer varios.
      hoja = untracked(() => computed(() => this.preparar(lugar)));
      const aLaVista = untracked(this.capitulos).map(lugarDe);
      for (const otra of this.hojas.size >= HOJAS ? [...this.hojas.keys()] : []) if (!aLaVista.includes(otra)) this.hojas.delete(otra);
      this.hojas.set(clave, hoja);
    }
    return hoja();
  }

  readonly estado = computed(() => this.hojaDe(this.lugar()).estado);
  readonly filas = computed(() => this.hojaDe(this.lugar()).filas);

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

  /** Los resaltados parciales, cada uno con los versículos que toca. */
  private readonly parciales = computed(() => this.estudio.datos().parciales.map((parcial) => ({ parcial, claves: this.clavesDeParte(parcial) })));

  private parcialesEn(lugar: Lugar): ResaltadoParcial[] {
    const inicio = `${lugarDe(lugar)}.`;
    return this.parciales().flatMap(({ parcial, claves }) => (claves.some((clave) => clave.startsWith(inicio)) ? [parcial] : []));
  }

  private readonly parcialesALaVista = computed(() => [...new Set(this.capitulos().flatMap((lugar) => this.parcialesEn(lugar)))]);

  /** Los textos que hacen falta para llevar esos resaltados de una versión a otra: «kjv/jn/3». */
  private readonly necesarios = computed(
    () => {
      const ligadas = this.columnas().filter(({ ligada }) => ligada).map(({ id }) => `liga/${id}`);
      const textos = this.parcialesALaVista().flatMap((parcial) => {
        const suya = versionDe(parcial.version)?.ligada ? [`liga/${parcial.version}`] : [];
        return pasajesDe(this.clavesDeParte(parcial)).flatMap(({ libro, capitulo }) => [
          ...(this.porLigar(parcial)
            ? [carpetaDe(parcial.version, libro), originalDe(libro), ...suya]
            : parcial.original ? [textoOriginal(parcial, libro)] : []),
          ...ligadas,
        ].map((texto) => `${texto}/${libro}/${capitulo}`));
      });
      return [...new Set(textos)];
    },
    { equal: (a, b) => a.join() === b.join() },
  );

  constructor() {
    effect(() => {
      const textos = [...this.necesarios(), ...this.paraCalcular()].map((ruta) => ruta.split('/'));
      untracked(() => {
        for (const ruta of textos) {
          const [libro, capitulo] = ruta.slice(-2);
          const lugar = { libro, capitulo: +capitulo };
          if (ruta[0] === 'liga') void this.biblioteca.pedirLiga(ruta[1], lugar);
          else void this.biblioteca.pedir(ruta[0], lugar);
        }
      });
    });

    // En el teléfono solo caben dos columnas: con más versiones pasan a «Alternas», y quien quiera elige otra vista.
    let eranMuchas = false;
    effect(() => {
      const sonMuchas = this.telefono() && this.versiones().length > 2;
      if (sonMuchas && !eranMuchas && untracked(this.modo) === 'paralelo') this.estudio.cambiar({ vista: 'alternar' });
      eranMuchas = sonMuchas;
    });

    // Lo que se resalta en una versión se guarda sobre el original en cuanto llega su texto.
    effect(() => {
      const ligados = new Map<string, ResaltadoParcial['original']>();
      for (const parcial of this.parcialesALaVista()) {
        if (!this.porLigar(parcial)) continue;
        const palabras: Record<string, EnElOriginal> = {};
        const listos = pasajesDe(this.clavesDeParte(parcial)).every((pasaje) => {
          const [version, original] = [this.biblioteca.leer(parcial.version, pasaje), this.biblioteca.leer(originalDe(pasaje.libro), pasaje)];
          if (typeof version !== 'object' || typeof original !== 'object') return false;
          for (const numero of pasaje.versiculos) {
            const [aqui, alla] = [version.versiculos[numero - 1], original.versiculos[numero - 1]];
            if (!aqui || !alla) continue;
            const [verso, suyo] = [leerMarcado(aqui), leerMarcado(alla)];
            if (!this.conOriginal(versionDe(parcial.version)!, pasaje, numero, verso, suyo)) return false;
            for (const parte of capaDe(parcial, pasaje, numero, verso.texto.length)) {
              palabras[llaveDe(parcial, pasaje, numero)] = haciaElOriginal(verso, suyo, letraDeStrong(pasaje), parte);
            }
          }
          return true;
        });
        if (listos) ligados.set(parcial.id, { texto: originalDe(parcial.libro), palabras });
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

  /** Los números de la definición que está abierta, que se señalan en todo lo que se lee. */
  private readonly porSenalar = computed(() => numerosPorSenalar(this.panel() === 'strong' ? (this.palabra()?.numeros ?? []) : []));

  /** Lo que hace falta para calcular los números de las versiones que no los tienen: «liga/rvg/jn/3». */
  private readonly paraCalcular = computed(
    () => {
      const suyas = this.columnas().filter(({ id, ligada }) => ligada && (this.porSenalar().size || (this.esCalculada(id) && (this.enLinea() || this.strongEn(id)))));
      if (!suyas.length) return [];
      return this.capitulos().flatMap(({ libro, capitulo }) => [originalDe(libro), ...suyas.map(({ id }) => `liga/${id}`)].map((texto) => `${texto}/${libro}/${capitulo}`));
    },
    { equal: (a, b) => a.join() === b.join() },
  );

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
    const leida = versionDe(version);
    if (!leida?.strong && !leida?.ligada) return false;
    // Antes se guardaba solo el lugar de las palabras, sin decir cuáles son dudosas.
    if (!original || Object.values(original.palabras).some(Array.isArray)) return true;
    return version !== 'original' && original.texto !== originalDe(libro);
  }

  /** Un resaltado hecho en esa misma versión: se sabe hasta la letra dónde empieza y dónde termina. */
  private esDeAqui({ libro, version, original }: ResaltadoParcial, id: string): boolean {
    return version === id && (id !== 'original' || !original || original.texto === originalDe(libro));
  }

  /** Pone la liga con el original de las palabras sin número; «false» si todavía no llega o la versión no tiene. */
  private conOriginal({ id, strong, ligada }: Version, lugar: Lugar, numero: number, verso: Verso, original: Verso): boolean {
    if (!ligada) return strong;
    const liga = this.biblioteca.liga(id, lugar, numero);
    if (liga === null) return false;
    ponerLiga(verso, original, letraDeStrong(lugar), liga);
    return true;
  }

  /** El versículo con los números que se le calcularon a las palabras que no tienen; el mismo, si todavía no llega lo que hace falta. */
  private conCalculados({ id, ligada }: Version, lugar: Lugar, numero: number, verso: Verso): Verso {
    if (!ligada) return verso;
    const liga = this.biblioteca.liga(id, lugar, numero);
    const leido = this.biblioteca.leer(originalDe(lugar.libro), lugar);
    const marcado = typeof leido === 'object' ? leido.versiculos[numero - 1] : '';
    return liga && marcado ? conNumerosCalculados(verso, leerMarcado(marcado), liga) : verso;
  }

  /** Lo que cubre un resaltado en un versículo de cualquier versión, por las palabras que traducen lo mismo. */
  private capasDe(parcial: ResaltadoParcial, version: Version, lugar: Lugar, numero: number, leidoAqui: Verso): Capa[] {
    if (this.esDeAqui(parcial, version.id)) {
      return capaDe(parcial, lugar, numero, leidoAqui.texto.length).flatMap((capa) => this.orillasDe(capa, parcial, version, lugar, numero, leidoAqui));
    }
    const enElOriginal = parcial.original?.palabras[llaveDe(parcial, lugar, numero)];
    if (!enElOriginal?.palabras?.length) return [];
    const leido = this.biblioteca.leer(textoOriginal(parcial, lugar.libro), lugar);
    const marcado = typeof leido === 'object' ? leido.versiculos[numero - 1] : '';
    if (!marcado) return [];
    const original = leerMarcado(marcado);
    // Una versión sin números ni liga, como algunas de las que carga cada quien, no tiene con qué compararse.
    if (version.id !== 'original' && !this.conOriginal(version, lugar, numero, leidoAqui, original)) return [];
    const mismoIdioma = versionDe(parcial.version)?.idioma === version.idioma;
    return desdeElOriginal(leidoAqui, original, letraDeStrong(lugar), enElOriginal, mismoIdioma).map((parte) => ({ ...parte, id: parcial.id, color: parcial.color }));
  }

  /** En la versión donde se resaltó se ve todo, pero más tenue lo que en las orillas no está en el original. */
  private orillasDe(capa: Capa, parcial: ResaltadoParcial, version: Version, lugar: Lugar, numero: number, leidoAqui: Verso): Capa[] {
    if (version.id === 'original') return [capa];
    const leido = this.biblioteca.leer(originalDe(lugar.libro), lugar);
    const marcado = typeof leido === 'object' ? leido.versiculos[numero - 1] : '';
    if (!marcado) return [capa];
    const original = leerMarcado(marcado);
    if (!this.conOriginal(version, lugar, numero, leidoAqui, original)) return [capa];
    const clave = claveDe(lugar.libro, lugar.capitulo, numero);
    const [empieza, termina] = [clave === inicioDe(parcial), clave === finDe(parcial)];
    return conOrillas(leidoAqui, original, letraDeStrong(lugar), capa, empieza, termina).map((parte) => ({ ...capa, ...parte }));
  }

  /** Las palabras que cubre un resaltado en la primera versión donde se ve; vacío si no se ve en ninguna. */
  private textoVisto(parcial: ResaltadoParcial): string {
    const versiones = this.columnas();
    if (versiones.some(({ id }) => this.esDeAqui(parcial, id))) return this.textoDe(parcial);
    const pasajes = pasajesDe(this.clavesDeParte(parcial));
    for (const version of versiones) {
      const partes = pasajes.flatMap((pasaje) => {
        const leido = this.biblioteca.leer(version.id, pasaje);
        if (typeof leido !== 'object') return [];
        return pasaje.versiculos.flatMap((numero) => {
          const verso = leerMarcado(leido.versiculos[numero - 1] ?? '');
          return this.capasDe(parcial, version, pasaje, numero, verso).map(({ desde, hasta }) => verso.texto.slice(desde, hasta));
        });
      });
      if (partes.length) return partes.join(' ');
    }
    return '';
  }

  private preparar(lugar: Lugar): Hoja {
    const columnas = this.visibles().map((id) => versionEn(id, lugar.libro, this.idioma())!);
    const leidos = columnas.map(({ id }) => this.biblioteca.leer(id, lugar));
    const cuentas = leidos.flatMap((leido, i) => (typeof leido === 'object' ? [{ sigla: columnas[i].sigla, cuantos: leido.versiculos.length }] : []));
    return {
      lugar,
      clave: lugarDe(lugar),
      titulo: tituloDe(lugar, this.idioma()),
      estado: cuentas.length ? 'listo' : leidos.includes('cargando') ? 'cargando' : 'falla',
      columnas,
      filas: this.filasDe(lugar, columnas),
      distintos: new Set(cuentas.map(({ cuantos }) => cuantos)).size > 1 ? cuentas : null,
    };
  }

  private filasDe(lugar: Lugar, versiones: Version[]): Fila[] {
    const { enteros, marcadores } = this.estudio.datos();
    const parciales = this.parcialesEn(lugar);
    const [propias, ajenas] = [this.notasPorVersiculo(), this.ajenasPorVersiculo()];
    const columnas = versiones.map((version) => {
      const leido = this.biblioteca.leer(version.id, lugar);
      return {
        version,
        lengua: lenguaDe(version, lugar.libro),
        strong: !this.enLinea() && this.strongEn(version.id),
        enLinea: this.enLinea() && this.tieneStrong(version.id),
        calculado: this.esCalculada(version.id),
        leido: typeof leido === 'object' ? leido : null,
      };
    });
    const cuantos = Math.max(0, ...columnas.map(({ leido }) => leido?.versiculos.length ?? 0));
    let conReferencias = 0;
    const porSenalar = this.porSenalar();

    const citas = this.biblioteca.citas(lugar.libro);
    return Array.from({ length: cuantos }, (_, i) => {
      const numero = i + 1;
      const clave = claveDe(lugar.libro, lugar.capitulo, numero);
      const celdas = columnas.map(({ version, lengua, strong, enLinea, calculado, leido }): Celda & { parrafo: boolean } => {
        const marcado = leido?.versiculos[i];
        if (!marcado) return { version, lengua, strong, enLinea, calculado, trozos: null, titulo: '', seccion: '', parrafo: false };
        const verso = leerMarcado(marcado);
        const conNumeros = calculado || porSenalar.size ? this.conCalculados(version, lugar, numero, verso) : verso;
        const capas = [
          ...parciales.flatMap((parcial) => this.capasDe(parcial, version, lugar, numero, verso)),
          ...this.capasHalladas(version.id, lugar, numero),
          ...(porSenalar.size ? conEsosNumeros(conNumeros, letraDeStrong(lugar), porSenalar).map((parte) => ({ ...parte, id: 'mismo-strong' })) : []),
        ];
        const trozos = partir(calculado && (strong || enLinea) ? conNumeros : verso, capas);
        return {
          version, lengua, strong, enLinea, calculado,
          trozos: strong || enLinea ? trozos : juntar(trozos),
          titulo: leido.titulos[numero] ?? '',
          seccion: leido.secciones[numero] ?? '',
          parrafo: verso.parrafo,
        };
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
        enlaces: citas ? cuantosEnlaces(citas, `${lugar.capitulo}:${numero}`) : 0,
        marcador: marcadores.some((marcador) => marcador.clave === clave),
      };
    });
  }

  /** Lo elegido, por libro: «3:16», para buscar quién lo cita. */
  private readonly elegidosPorLibro = computed(() => {
    const libros = new Map<string, string[]>();
    for (const { libro, capitulo, versiculos } of this.pasajes()) {
      libros.set(libro, [...(libros.get(libro) ?? []), ...versiculos.map((n) => `${capitulo}:${n}`)]);
    }
    return [...libros].flatMap(([libro, versiculos]) => {
      const citas = this.biblioteca.citas(libro);
      return citas ? [{ citas, versiculos }] : [];
    });
  });

  /** Lo que cita lo elegido en los documentos, en la línea del tiempo y en el árbol. */
  readonly enlacesDeLoElegido = computed(() =>
    this.elegidosPorLibro()
      .map(({ citas, versiculos }) => enlacesDe(citas, versiculos, this.idioma()))
      .reduce((todos, { eventos, posturas, documentos }) => ({
        eventos: [...todos.eventos, ...eventos],
        posturas: [...todos.posturas, ...posturas],
        documentos: [...todos.documentos, ...documentos],
      }), { eventos: [], posturas: [], documentos: [] } as EnlacesDeVersiculos),
  );

  /** De qué hablan los documentos que lo citan, para sugerir tópicos. */
  readonly temasDeLoElegido = computed(() => this.elegidosPorLibro().flatMap(({ citas, versiculos }) => temasDe(citas, versiculos)));

  /** De lo que habla el panel de notas: los versículos elegidos y, sin elegir ninguno, todo el capítulo. */
  readonly enFoco = computed(() => {
    const elegidos = this.elegidos();
    if (!elegidos.length) return this.filas();
    return this.pasajes().flatMap((pasaje) => this.hojaDe(pasaje).filas.filter(({ clave }) => elegidos.includes(clave)));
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

  /** Los resaltados parciales que tocan los versículos enfocados y se ven en lo que se lee. */
  readonly parcialesElegidos = computed(() => {
    const enfocados = this.enfocados();
    return this.parciales()
      .filter(({ claves }) => enfocados.some((clave) => claves.includes(clave)))
      .map(({ parcial }) => ({ ...parcial, texto: this.textoVisto(parcial) }))
      .filter(({ texto }) => texto);
  });

  // ------------------------------------------------------ moverse ---

  /** Abre un pasaje. Su dirección queda en la barra del navegador, y «atrás» regresa. */
  async abrir(pasaje: Pasaje, version = this.version()): Promise<void> {
    if (!this.regresando) {
      const pasos = this.losPasos().slice(0, this.paso);
      this.pasos = [...pasos, this.dondeEstoy()].slice(-PASOS);
      this.paso = this.pasos.length;
    }
    this.leerEn(version);
    this.menu.set(null);
    this.globo.set(null);
    this.regreso.set(null);
    // Encima del texto, el panel taparía lo que se acaba de abrir.
    if (this.panelEncima()) this.panel.set(null);
    await this.atras.alAbrir(() => this.router.navigateByUrl(direccionDe(pasaje), { onSameUrlNavigation: 'reload' }));
  }

  /** Los lugares de los que se salió, del más antiguo al más nuevo. En «paso» va el que se lee. */
  private pasos: Paso[] | null = null;
  private paso = 0;
  private regresando = false;

  /** Al abrir la página empiezan con los recientes que se guardaron. */
  private losPasos(): Paso[] {
    if (!this.pasos) {
      const recientes = this.estudio.datos().historial.filter((visita) => !mismoLugar(visita, this.lugar()));
      this.pasos = recientes.map((visita) => ({ ...visita, arriba: null })).reverse();
      this.paso = this.pasos.length;
    }
    return this.pasos;
  }

  /** Con el versículo que estaba arriba, para volver a la misma altura. */
  private dondeEstoy(): Paso {
    const versiculos = this.enfocados().map(deClave).filter((uno) => mismoLugar(uno, this.lugar())).flatMap((uno) => uno.versiculos);
    return { ...this.lugar(), versiculos, version: this.version(), arriba: this.deArriba() };
  }

  /** Regresa al lugar de donde se acaba de ir, o vuelve hacia adelante. */
  async moverseEnElHistorial(hacia: -1 | 1): Promise<void> {
    const pasos = this.losPasos();
    const aqui = this.dondeEstoy();
    let paso = this.paso + hacia;
    // Con «atrás» del navegador ya se pudo haber llegado a uno de ellos.
    while (pasos[paso] && mismoLugar(pasos[paso], aqui) && pasos[paso].versiculos.join() === aqui.versiculos.join() && pasos[paso].arriba === aqui.arriba) paso += hacia;
    const destino = pasos[paso];
    if (!destino) {
      this.aviso.set({ texto: hacia < 0 ? this.t().nadaAntes : this.t().nadaDespues, discreto: true });
      return;
    }
    pasos[this.paso] = aqui;
    this.paso = paso;
    this.regresando = true;
    try {
      await this.abrir(destino, destino.version);
    } finally {
      this.regresando = false;
    }
    if (!destino.versiculos.length && destino.arriba) this.llevarA(destino.arriba, false);
  }

  /** Abre varios pasajes: va al primero y los deja elegidos todos. */
  async abrirVarios([primero, ...otros]: Pasaje[]): Promise<void> {
    await this.abrir(primero);
    this.enfocados.set([primero, ...otros].flatMap(clavesDe));
  }

  /** Lo que se abrió pasa a ser lo que se lee. Si ya estaba en la página, se queda con lo que tiene alrededor. */
  ponerLugar({ libro, capitulo }: Lugar): void {
    const lugar = { libro, capitulo };
    const comparaba = this.comparados();
    this.saltos.update((n) => n + 1);
    this.comparados.set(null);
    this.lugar.set(lugar);
    if (comparaba || !this.enLaPagina(lugar)) this.capitulos.set([lugar]);
  }

  enLaPagina(lugar: Lugar): boolean {
    return this.capitulos().some((este) => mismoLugar(este, lugar));
  }

  /** Lleva la vista a un versículo, aunque su capítulo ya no esté en la página. Sin él, al principio del que se lee. */
  llevarA(clave: string | null, centro = true): void {
    const lugar = clave ? deClave(clave) : this.lugar();
    if (!this.enLaPagina(lugar)) {
      this.pasarA(lugar);
      this.capitulos.set([this.lugar()]);
    }
    this.colocar.set({ clave, centro: centro && !!clave });
  }

  /** Si ya llegó el texto de un capítulo en todas las versiones que están a la vista. */
  completo(lugar: Lugar): boolean {
    const leidos = this.visibles().map((id) => this.biblioteca.leer(id, lugar));
    return !leidos.includes('cargando') && leidos.some((leido) => typeof leido === 'object');
  }

  /** Al recorrer el texto se llegó a otro capítulo de los que ya están en la página: pasa a ser el que se lee. */
  pasarA({ libro, capitulo }: Lugar): void {
    if (mismoLugar(this.lugar(), { libro, capitulo })) return;
    this.lugar.set({ libro, capitulo });
    const pasaje = { libro, capitulo, versiculos: [] };
    this.estudio.visitar({ ...pasaje, version: this.version() }, true);
    // «Atrás» lleva a lo que se abrió antes, no a cada capítulo que se recorrió.
    this.atras.poner(direccionDe(pasaje));
  }

  /** Sigue una referencia y deja a la mano cómo volver. */
  seguir(pasaje: Pasaje, version: string, origen: string | undefined = this.enfocados()[0]): void {
    this.cerrarGlobo();
    const regreso = { ...(origen ? deClave(origen) : { ...this.lugar(), versiculos: [] }), version: this.version() };
    void this.abrir(pasaje, version);
    this.regreso.set(regreso);
  }

  readonly vecinos = computed(() => this.vecinosDe(this.lugar()));

  vecinosDe(lugar: Lugar): ReturnType<typeof vecinosDe> {
    return vecinosDe(lugar, this.biblioteca.capitulos);
  }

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
    const nuevas = versiones.filter((id) => !this.versiones().includes(id));
    this.globo.set(null);
    this.estudio.cambiar(({ lectura }) => ({ versiones, lectura: { ...lectura, version: versiones[0] } }));
    this.llevarA(enfocado ?? this.deArriba(), !!enfocado);
    this.advertirStrong(nuevas.filter((id) => this.enLinea() || this.strongEn(id)));
  }

  /** El primer versículo que estaba a la vista; «null» si era el principio del capítulo. */
  private deArriba(): string | null {
    const { libro, capitulo } = this.lugar();
    const { arriba } = this.estudio.datos();
    return arriba > 1 ? claveDe(libro, capitulo, arriba) : null;
  }

  /** Cada vez que se activan números incompletos se dice, y la leyenda se quita sola. */
  private advertirStrong(activadas: string[]): void {
    const incompleta = activadas.map(versionDe).find((version) => version?.strongIncompleto);
    const calculada = activadas.find((id) => this.esCalculada(id));
    if (incompleta) this.aviso.set({ texto: this.t().strongIncompleto(incompleta.sigla), discreto: true });
    else if (calculada) this.aviso.set({ texto: this.t().numerosCalculados(versionDe(calculada)!.sigla), discreto: true });
    else if (this.aviso()?.discreto) this.aviso.set(null);
  }

  /** Los números de Strong son de cada versión: se ven en unas y en otras no. */
  strongEn(id: string): boolean {
    return this.tieneStrong(id) && this.estudio.datos().conStrong.includes(id);
  }

  /** No tiene números propios, y la persona pidió ver los que calculó la plataforma. */
  esCalculada(id: string): boolean {
    const version = versionDe(id);
    return !!version?.ligada && !version.strong && this.estudio.datos().strongCalculado;
  }

  /** Puede leerse con números de Strong, propios o calculados. */
  tieneStrong(id: string): boolean {
    return !!versionDe(id)?.strong || this.esCalculada(id);
  }

  /** Al activarlos se ven en todas las versiones que no tienen propios. */
  ponerCalculado(strongCalculado: boolean): void {
    const suyas = LEGIBLES.filter(({ strong, ligada }) => ligada && !strong).map(({ id }) => id);
    this.estudio.cambiar(({ conStrong }) => ({
      strongCalculado,
      conStrong: [...conStrong.filter((id) => !suyas.includes(id)), ...(strongCalculado ? suyas : [])],
    }));
    this.advertirStrong(strongCalculado ? this.versiones() : []);
  }

  alternarStrong(id: string): void {
    this.globo.set(null);
    this.estudio.cambiar(({ conStrong }) => ({
      conStrong: conStrong.includes(id) ? conStrong.filter((otra) => otra !== id) : [...conStrong, id],
    }));
    this.advertirStrong(this.strongEn(id) ? [id] : []);
  }

  /** Con Strong en línea se señalan palabras, no versículos: lo elegido se suelta. */
  ponerEnLinea(strongEnLinea: boolean): void {
    this.menu.set(null);
    this.globo.set(null);
    this.senalada.set(null);
    this.soltar();
    this.estudio.cambiar({ strongEnLinea });
    this.advertirStrong(strongEnLinea ? this.versiones() : []);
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
  private ancla = '';

  /**
   * Elige un versículo en lugar de los que había; si era el único, lo suelta. Con «sumar», lo agrega
   * a los demás o lo quita de ellos. Con una nota abierta siempre se suman, porque se juntan para ella.
   */
  enfocar(clave: string, sumar = false): void {
    this.parte.set(null);
    this.objetivo.set(null);
    this.ancla = clave;
    const todos = this.enfocados();
    const estaba = todos.includes(clave);
    if (sumar || this.editando()) this.enfocados.set(estaba ? todos.filter((otra) => otra !== clave) : [...todos, clave].sort(compararClaves));
    else this.enfocados.set(estaba && todos.length === 1 ? [] : [clave]);
    this.llevarANota([clave]);
  }

  /** Con una nota abierta, los versículos que se tocan entran en ella o salen de ella. */
  private llevarANota(claves: string[]): void {
    const nota = this.estudio.notas().find(({ id }) => id === this.editando());
    if (!nota) return;
    const pasajes = claves.reduce((van, clave) => {
      const { versiculos: [n], ...lugar } = deClave(clave);
      return conVersiculo(van, lugar, n, this.enfocados().includes(clave));
    }, nota.pasajes);
    if (pasajes !== nota.pasajes) this.estudio.cambiarNota(nota.id, { pasajes });
  }

  /** Elige desde el último que se tocó hasta este, con todos los de en medio. Con «sumar», conserva los que ya estaban. */
  enfocarHasta(clave: string, sumar = false): void {
    const todos = this.enfocados();
    if (!todos.includes(this.ancla)) this.ancla = todos.at(-1) ?? clave;
    const [a, b] = [this.ancla, clave].sort(compararClaves);
    const tramo = tramoEntre(a, b, this.biblioteca.capitulos);
    this.parte.set(null);
    this.objetivo.set(null);
    this.enfocados.set(sumar || this.editando() ? [...new Set([...todos, ...tramo])].sort(compararClaves) : tramo);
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

  /** El color de lo que se eligió, si ya tiene uno. */
  readonly color = computed<Color | null>(() => {
    if (this.parte()) return null;
    const objetivo = this.objetivo();
    const { enteros, parciales } = this.estudio.datos();
    if (objetivo) return parciales.find(({ id }) => id === objetivo)?.color ?? null;
    const colores = new Set(this.elegidos().map((clave) => enteros[clave] ?? null));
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
      this.enfocados.set(this.clavesDeParte(parte.fragmento));
      this.objetivo.set(id);
    } else if (objetivo) this.estudio.cambiarParte(objetivo, color);
    else this.estudio.resaltarEnteros(this.elegidos(), color);
  }

  quitarResaltado(): void {
    const objetivo = this.objetivo();
    if (objetivo) {
      this.estudio.cambiarParte(objetivo, null);
      this.objetivo.set(null);
    } else this.estudio.resaltarEnteros(this.elegidos(), null);
  }

  readonly marcado = computed(() => {
    const { marcadores } = this.estudio.datos();
    return marcadores.some(({ clave }) => clave === this.elegidos()[0]);
  });

  marcar(clave = this.elegidos()[0]): void {
    if (!clave || !this.conCuenta(this.t().cuentaPara.marcar)) return;
    if (!this.estudio.marcar(clave)) this.dialogo.set({ tipo: 'lleno', clave });
  }

  // -------------------------------------------------------- notas ---

  /** Los tópicos que ya incluyen todo lo elegido. */
  readonly topicosConLoElegido = computed(() =>
    this.estudio.notas().filter(({ pasajes }) => !this.faltan(pasajes).length).map(({ id }) => id),
  );

  /** Lo elegido que todavía no está entre esos pasajes. */
  faltan(pasajes: Pasaje[]): Pasaje[] {
    return this.pasajes().flatMap((pasaje) => faltanEn(pasajes, pasaje) ?? []);
  }

  /** Los tópicos que tienen algo de lo elegido, y cuántos de esos versículos. */
  readonly topicosDeLoElegido = computed(() => {
    const todos = this.elegidos().length;
    return this.estudio.notas().flatMap((nota) => {
      const tiene = todos - this.faltan(nota.pasajes).flatMap(clavesDe).length;
      if (!tiene || !nota.titulo.trim()) return [];
      const suyos = nota.pasajes.reduce((suma, { versiculos }) => suma + versiculos.length, 0);
      return [{ nota, tiene, todos, seQuita: suyos > tiene }];
    });
  });

  /** Quita lo elegido de un tópico, al que siempre le queda algún versículo. */
  desligar(nota: Nota): void {
    const pasajes = this.pasajes().reduce((todos, { versiculos, ...lugar }) => versiculos.reduce((van, n) => conVersiculo(van, lugar, n, false), todos), nota.pasajes);
    this.estudio.cambiarNota(nota.id, { pasajes });
    this.aviso.set({ texto: this.t().quitadoDelTopico(this.cita(), nota.titulo), boton: this.t().deshacer, hacer: () => this.estudio.cambiarNota(nota.id, { pasajes: nota.pasajes }) });
  }

  /** Agrega lo elegido a un tópico que ya existe. */
  ligar({ id, titulo, pasajes }: Nota): void {
    if (!this.elegidos().length || !this.conCuenta(this.t().cuentaPara.anotar)) return;
    this.estudio.cambiarNota(id, { pasajes: this.pasajes().reduce(agregarPasaje, pasajes) });
    this.aviso.set({ texto: this.t().agregadoAlTopico(this.cita(), titulo) });
  }

  /** Empieza una nota de lo elegido. Si es solo una parte del texto, la nota empieza citándola. */
  anotar(titulo = '', parte = this.parte()?.texto): void {
    if (!this.elegidos().length || !this.conCuenta(this.t().cuentaPara.anotar)) return;
    this.cerrarNota();
    const [elegidos, pasajes] = [this.elegidos(), this.pasajes()];
    this.soltar();
    this.enfocados.set(elegidos);
    this.editando.set(this.estudio.crearNota(pasajes, { titulo, texto: parte ? `> ${parte}` : '' }));
  }

  editarNota(id: string): void {
    if (this.editando() === id) return;
    this.cerrarNota();
    this.editando.set(id);
  }

  /** Pasa a un tópico que ya existe los versículos y el texto de la nota que se escribe. */
  juntarNota(topico: Nota): void {
    const nota = this.estudio.notas().find(({ id }) => id === this.editando());
    if (!nota) return;
    this.estudio.cambiarNota(topico.id, {
      texto: [topico.texto, nota.texto].filter((texto) => texto.trim()).join('\n\n'),
      pasajes: nota.pasajes.reduce(agregarPasaje, topico.pasajes),
    });
    this.estudio.borrarNota(nota.id);
    this.editando.set(topico.id);
    this.aviso.set({
      texto: this.t().notaEnTopico(topico.titulo),
      boton: this.t().deshacer,
      hacer: () => {
        this.estudio.reponerNota(topico);
        this.estudio.reponerNota(nota);
        if (this.editando() === topico.id) this.editando.set(nota.id);
      },
    });
  }

  /** Cierra la nota, que ya está guardada. Una en la que no se escribió nada no se conserva. */
  cerrarNota(): void {
    const nota = this.estudio.notas().find(({ id }) => id === this.editando());
    if (nota && vacia(nota)) this.estudio.borrarNota(nota.id);
    this.editando.set(null);
  }

  /** Elimina una nota o un tópico. Pregunta antes, salvo que no tenga nada escrito. */
  eliminarNota(nota: Nota): void {
    const eliminar = () => {
      this.estudio.borrarNota(nota.id);
      if (this.editando() === nota.id) this.editando.set(null);
    };
    if (vacia(nota)) return eliminar();
    const t = this.t();
    this.dialogo.set({
      tipo: 'confirmar',
      titulo: nota.titulo ? t.borrarTopico : t.borrarNota,
      texto: nota.titulo ? t.borrarTopicoTexto : t.borrarNotaTexto,
      si: nota.titulo ? t.borrarTopico : t.borrarNota,
      peligro: true,
      hacer: eliminar,
    });
  }

  /** Lleva la vista a unos versículos de los que están en la página y los enfoca, con uno de sus resaltados o sin él. */
  mostrar(claves: string[], resaltado = ''): void {
    this.soltar();
    this.enfocados.set(claves);
    this.objetivo.set(resaltado || null);
    this.llevarA(claves[0]);
    if (this.panelEncima()) this.panel.set(null);
  }

  /** Abre un resaltado de cualquier lugar y lo deja elegido. */
  async mostrarResaltado(claves: string[], id: string): Promise<void> {
    const pasajes = pasajesDe(claves);
    if (mismoLugar(pasajes[0], this.lugar())) return this.mostrar(claves, id);
    await this.abrirVarios(pasajes);
    this.objetivo.set(id || null);
  }

  /** Las letras elegidas son de una versión: al pasar a otra quedan elegidos sus versículos. */
  soltarParte(): void {
    if (!this.parte()) return;
    const elegidos = this.elegidos();
    this.soltar();
    this.enfocados.set(elegidos);
  }

  /** El capítulo sobre el que se abrió el menú contextual. */
  readonly deContexto = signal<Lugar>({ libro: 'jn', capitulo: 1 });

  /** El menú contextual. Es de lo elegido si se abre encima; en otra parte lo suelta y es del capítulo. */
  abrirContexto(punto: { x: number; y: number }, capitulo: string, clave?: string): void {
    if (!clave || !this.elegidos().includes(clave)) this.soltar();
    const lugar = this.capitulos().find((uno) => lugarDe(uno) === capitulo);
    if (lugar) this.deContexto.set(lugar);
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
    // Su botón no habla de ninguna marca: abre las de lo elegido o las del capítulo.
    if (panel === 'referencias') this.referido.set(undefined);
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
    const [clave] = elegidos;
    this.estudio.cambiar({ vista });
    this.comparar(this.modo() === 'comparar' && elegidos.length ? elegidos : null);
    this.soltar();
    this.llevarA(this.modo() === 'comparar' ? null : (clave ?? this.deArriba()), !!clave);
  }

  /** Deja solo esos versículos o, sin ellos, el capítulo completo. */
  comparar(comparados: string[] | null): void {
    if (!comparados && !this.comparados()) return;
    this.comparados.set(comparados);
    const lugares = comparados ? pasajesDe(comparados).map(({ libro, capitulo }) => ({ libro, capitulo })) : [this.lugar()];
    if (!lugares.some((lugar) => mismoLugar(lugar, this.lugar()))) this.lugar.set(lugares[0]);
    this.capitulos.set(lugares);
  }

  /** El enlace de una nota a un pasaje lo abre aquí mismo; con Ctrl, o a otro sitio, hace lo de cualquier enlace. */
  seguirEnlace(evento: MouseEvent): void {
    const enlace = (evento.target as Element).closest('a');
    if (!enlace || evento.ctrlKey || evento.metaKey || evento.shiftKey) return;
    const pasaje = enlace.origin === location.origin ? pasajeDeDireccion(enlace.pathname) : null;
    if (!pasaje) return;
    evento.preventDefault();
    void this.abrir(pasaje);
  }

  alternarMenu(menu: Menu): void {
    this.globo.set(null);
    // Los dos se abren en el mismo lugar.
    if (this.telefono()) this.panel.set(null);
    this.menu.update((abierto) => (abierto === menu ? null : menu));
  }

  // --------------------------------------------- copiar y compartir ---

  private textoDe(parte: Fragmento): string {
    const { version, desde, hasta } = parte;
    return this.textos(version, this.clavesDeParte(parte))
      .map((texto, i, todos) => texto.slice(i ? 0 : desde.letra, i === todos.length - 1 ? hasta.letra : undefined))
      .join(' ');
  }

  /** Las palabras de esos versículos; vacías las que todavía no llegan. */
  private textos(version: string, claves: string[]): string[] {
    return pasajesDe(claves).flatMap((pasaje) => {
      const leido = this.biblioteca.leer(version, pasaje);
      return pasaje.versiculos.map((n) => leerMarcado((typeof leido === 'object' && leido.versiculos[n - 1]) || '').texto);
    });
  }

  private readonly versionCopiada = computed(() => versionEn(this.parte()?.fragmento.version ?? this.version(), this.lugar().libro, this.idioma())!);
  /** En el que se escriben la cita y las comillas. */
  readonly idiomaDeLoCopiado = computed(() => {
    const { idioma } = this.versionCopiada();
    return idioma === 'original' ? this.idioma() : idioma;
  });

  /** Lo elegido, con el formato que prefiere cada quien. */
  paraCopiar(formato: FormatoDeCopia): string {
    return this.loElegido()(formato);
  }

  /** Lo que está elegido ahora, para escribirlo con cualquier formato aunque después se elija otra cosa. */
  loElegido(): (formato: FormatoDeCopia) => string {
    const parte = this.parte();
    const version = this.versionCopiada();
    const texto = parte?.texto ?? this.textos(version.id, this.elegidos()).join(' ');
    const idioma = this.idiomaDeLoCopiado();
    const [pasajes, lugar, enlace] = [this.elegidos().length ? this.pasajes() : null, this.lugar(), this.enlace()];
    return (formato) => {
      const partes = {
        texto,
        cita: pasajes ? citaDeVarios(pasajes, idioma, formato.libroCorto) : tituloDe(lugar, idioma, formato.libroCorto),
        version: formato.versionCorta ? version.sigla : nombreDe(version, idioma),
        enlace,
      };
      return componer(formato, partes, idioma);
    };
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

  /** El enlace de lo elegido o, sin nada elegido, el del capítulo donde se abrió el menú contextual. */
  copiarEnlace(): Promise<void> {
    const enlace = this.elegidos().length ? this.enlace() : this.enlaceA([{ ...this.deContexto(), versiculos: [] }]);
    return this.alPortapapeles(enlace, { texto: this.t().enlaceCopiado });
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
   * Lo de otros capítulos va aparte: /bible/luke/1/78-80?v=kjv&more=luke.2.1-3
   */
  readonly enlace = computed(() => this.enlaceA(this.elegidos().length ? this.pasajes() : [{ ...this.lugar(), versiculos: [] }]));

  private enlaceA([primero, ...otros]: Pasaje[]): string {
    const parte = this.parte()?.fragmento;
    const letras = parte ? `&text=${parte.desde.letra}-${parte.hasta.letra}` : '';
    const direccion = `${location.origin}${direccionDe(primero)}?v=`;
    const modo = this.modo();
    const idioma = `${otros.length ? `&more=${masPasajes(otros)}` : ''}&lang=${this.idioma()}`;
    if (modo === 'leer') return `${direccion}${parte?.version ?? this.version()}${letras}${idioma}`;
    // Al alternar, primero la que está a la vista: con ella se abre.
    const versiones = modo === 'alternar' ? [this.version(), ...this.versiones().filter((id) => id !== this.version())] : this.versiones();
    return `${direccion}${versiones.join(',')}&view=${VISTAS[modo]}${letras}${parte ? `&in=${parte.version}` : ''}${idioma}`;
  }

  /** La parte del texto que dice un enlace, o «null» si no dice ninguna. */
  parteDe(letras: string, pasajes: Pasaje[], version: string): Fragmento | null {
    const [, desde, hasta] = /^(\d+)-(\d+)$/.exec(letras) ?? [];
    const claves = pasajes.flatMap(clavesDe);
    return hasta && claves.length ? this.fragmento(version, { clave: claves[0], letra: +desde }, { clave: claves.at(-1)!, letra: +hasta }) : null;
  }

  /** Una parte del texto, de una letra a otra. */
  fragmento(version: string, desde: { clave: string; letra: number }, hasta: { clave: string; letra: number }): Fragmento {
    const [{ versiculos: [primero], ...inicio }, { versiculos: [ultimo], ...fin }] = [deClave(desde.clave), deClave(hasta.clave)];
    return {
      ...inicio,
      version,
      desde: { versiculo: primero, letra: desde.letra },
      hasta: { versiculo: ultimo, letra: hasta.letra, ...(mismoLugar(inicio, fin) ? {} : fin) },
    };
  }

  private capasHalladas(version: string, lugar: Lugar, numero: number): Capa[] {
    const halladas = this.panel() === 'buscar' ? this.halladas() : null;
    if (halladas?.version !== version || halladas.lugar !== lugarDe(lugar)) return [];
    return (halladas.partes[numero] ?? []).map((parte) => ({ ...parte, id: 'hallada' }));
  }
}

/** Con la que empiezan los números de Strong de cada testamento. */
export const letraDeStrong = ({ libro }: Lugar): 'G' | 'H' => (libroDe(libro).testamento === 'AT' ? 'H' : 'G');

/** Cómo se guardan las palabras de un versículo de un resaltado: los de otro capítulo que el primero, con su clave. */
const llaveDe = (parcial: ResaltadoParcial, { libro, capitulo }: Lugar, numero: number): string =>
  mismoLugar(parcial, { libro, capitulo }) ? `${numero}` : claveDe(libro, capitulo, numero);

/** El original sobre el que se guardó; el de otro testamento que el primero es el de la plataforma. */
const textoOriginal = ({ libro, original }: ResaltadoParcial, este: string): string =>
  libroDe(libro).testamento === libroDe(este).testamento ? original!.texto : originalDe(este);

/** Lo que cubre un resaltado parcial dentro de un versículo. */
function capaDe(parcial: ResaltadoParcial, { libro, capitulo }: Lugar, numero: number, largo: number): Capa[] {
  const { id, color, desde, hasta } = parcial;
  const clave = claveDe(libro, capitulo, numero);
  const [alInicio, alFin] = [compararClaves(clave, inicioDe(parcial)), compararClaves(clave, finDe(parcial))];
  if (alInicio < 0 || alFin > 0) return [];
  return [{ id, color, desde: alInicio ? 0 : desde.letra, hasta: alFin ? largo : hasta.letra }];
}
