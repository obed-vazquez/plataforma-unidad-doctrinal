import { Injectable, computed, effect, signal } from '@angular/core';
import { SEMILLA } from './datos/semilla';
import type { Menu, Panel } from './lectura';
import { FORMATO_INICIAL, FormatoDeCopia, conTodasLasPartes } from './modelo/copiar';
import { Lugar, Pasaje, claveDe } from './modelo/libros';
import { EnElOriginal } from './modelo/originales';
import { POR_DEFECTO, VersionPropia, versionDe } from './modelo/versiones';

export const COLORES = ['amarillo', 'verde', 'azul', 'rosa', 'naranja', 'morado'] as const;
/** Todos los colores para resaltar: los de siempre y los que se agregan si hacen falta, en el orden en que se ofrecen. */
export const PALETA = [...COLORES, 'rojo', 'turquesa', 'lima', 'fucsia', 'celeste', 'cafe'] as const;
export type Color = (typeof PALETA)[number];
/** Cuántos se agregan cada vez. */
const MAS_COLORES = 3;

/** Una parte del texto, desde una letra de un versículo hasta otra del mismo o de uno que sigue. */
export interface Fragmento extends Lugar {
  version: string;
  desde: { versiculo: number; letra: number };
  /** Lleva su lugar solo si termina en otro capítulo. */
  hasta: { versiculo: number; letra: number } & Partial<Lugar>;
}

export const inicioDe = ({ libro, capitulo, desde }: Fragmento): string => claveDe(libro, capitulo, desde.versiculo);
export const finDe = ({ libro, capitulo, hasta }: Fragmento): string => claveDe(hasta.libro ?? libro, hasta.capitulo ?? capitulo, hasta.versiculo);

export interface ResaltadoParcial extends Fragmento {
  id: string;
  color: Color;
  /**
   * Las palabras del texto original que quedaron resaltadas, por versículo: con su número, o con su
   * clave los de otro capítulo que el primero. Por ellas se ve en las demás versiones; si no se
   * conocen, se ve solo donde se hizo.
   */
  original?: { texto: string; palabras: Record<string, EnElOriginal> };
}

export interface Nota {
  id: string;
  /** Con título es una nota de tópico; sin él, de versículo. */
  titulo: string;
  /** Markdown. */
  texto: string;
  pasajes: Pasaje[];
  publica: boolean;
  creada: string;
  cambiada: string;
}

export interface Marcador {
  clave: string;
  creado: string;
  /** La última vez que se abrió. */
  abierto: string;
}

export interface Visita extends Pasaje {
  version: string;
}

export type Fuente = 'literata' | 'figtree' | 'lora' | 'merriweather' | 'garamond' | 'source' | 'noto' | 'atkinson' | 'georgia' | 'crimson' | 'bitter';

export interface Ajustes {
  fuente: Fuente;
  letra: number;
  peso: number;
  /** De −10, más cerca del color del fondo, a 10, blanco o negro según el tema. */
  tono: number;
  /** Lo que se separan las letras, en centésimos de su tamaño. */
  entreLetras: number;
  /** Lo alto de cada renglón, en centésimos del tamaño de la letra. */
  entreRenglones: number;
  /** Lo ancho de la columna del texto, en pixeles; «null» es todo lo que haya. */
  ancho: number | null;
  justificado: boolean;
  corrido: boolean;
  columnas: number;
  rojo: boolean;
  /** Los títulos de sección. Los encabezados de los salmos son parte del texto y siempre se ven. */
  verTitulos: boolean;
  verNotas: boolean;
  verTopicos: boolean;
  verReferencias: boolean;
  /** Sin ella, los títulos llevan la del texto. */
  tituloFuente: Fuente | null;
  /** El nombre del capítulo. */
  tituloLetra: number;
  tituloPeso: number;
  /** Los títulos dentro del texto: los de sección y los encabezados de los salmos. */
  subtituloLetra: number;
  subtituloPeso: number;
  strongFuente: Fuente;
  strongLetra: number;
  strongPeso: number;
  strongColor: Color | 'gris';
  /** La de las definiciones de Strong, en su panel. */
  definicionLetra: number;
  /** El tamaño de los controles, en porcentaje. */
  pagina: number;
}

export interface Datos {
  cuenta: { nombre: string; correo: string } | null;
  enteros: Partial<Record<string, Color>>;
  parciales: ResaltadoParcial[];
  notas: Nota[];
  marcadores: Marcador[];
  historial: Visita[];
  votos: Partial<Record<string, 1 | -1>>;
  /** Las notas ajenas que reportó: no las ve, y las puede desbloquear. */
  reportadas: string[];
  notasNuevas: 'publicas' | 'privadas';
  /** El último día que se preguntó por los marcadores en desuso. */
  preguntado: string;
  lectura: Visita;
  /** El primer versículo que estaba a la vista en esa lectura. */
  arriba: number;
  /** La que eligió la persona por defecto; sin ella, la que tiene la plataforma en cada idioma. */
  preferida: string | null;
  /** Las que se leen a la vez, con cualquiera de las tres vistas. La primera es la principal. */
  versiones: string[];
  vista: 'paralelo' | 'comparar' | 'alternar';
  /** Cuántos colores se ofrecen además de los de siempre. */
  masColores: number;
  /** Cuántas veces se ha resaltado con cada color: el menú del clic derecho ofrece los dos más usados. */
  usoDeColores: Partial<Record<Color, number>>;
  /** Las que se leen con sus números de Strong. */
  conStrong: string[];
  /** En lugar de mostrar los números, cada palabra da su definición. Mientras tanto no se eligen versículos. */
  strongEnLinea: boolean;
  /** Las versiones sin números propios pueden leerse con los que calculó la plataforma, que no son oficiales. */
  strongCalculado: boolean;
  /** El idioma de las definiciones de Strong; «null» es el de la página. */
  idiomaStrong: IdiomaPlataforma | null;
  propias: VersionPropia[];
  copia: FormatoDeCopia;
  ajustes: Ajustes;
  /** Los recientes y los marcadores están a la vista junto al texto; sin esto, cada uno es un ícono. */
  riel: boolean;
  /** Lo ancho del panel de la derecha, en pixeles. */
  anchoPanel: number;
  /** Lo ancho de los recientes y los marcadores. */
  anchoRiel: number;
  altos: Altos;
  /** Lo que mide la ventana de la nota, en pixeles, si la persona la estiró. */
  ventana: { ancho: number; alto: number } | null;
}

/** Lo alto, en el teléfono, de cada cosa que se abre abajo. Sin el suyo, mide lo que necesite. */
export type Altos = Partial<Record<Panel | Menu | 'nota', number | null>>;

/** Lo más chica y lo más grande que puede ser la letra del texto. */
export const LETRA = { menor: 11, mayor: 60 };
export const DEFINICION = { menor: 10, mayor: 32 };

const EN_TELEFONO = matchMedia('(max-width: 700px)').matches;

/** Lo más que se separan los renglones. */
export const RENGLON_MAYOR = 200;

export const AJUSTES_INICIALES: Ajustes = {
  fuente: 'literata',
  letra: 20,
  peso: 400,
  tono: 0,
  entreLetras: 0,
  entreRenglones: 165,
  ancho: null,
  justificado: false,
  corrido: false,
  columnas: 1,
  rojo: true,
  verTitulos: true,
  verNotas: true,
  verTopicos: true,
  verReferencias: true,
  tituloFuente: null,
  tituloLetra: 38,
  tituloPeso: 700,
  subtituloLetra: 17,
  subtituloPeso: 400,
  strongFuente: 'figtree',
  strongLetra: 12,
  strongPeso: 700,
  strongColor: 'azul',
  definicionLetra: EN_TELEFONO ? 14 : 17,
  pagina: EN_TELEFONO ? 90 : 100,
};

/** Lo que solo existe con una cuenta, todavía vacío. */
const DE_LA_CUENTA = { enteros: {}, parciales: [], notas: [], marcadores: [], votos: {}, reportadas: [], propias: [] };

export const CUENTA_INICIAL = { nombre: '', correo: 'persona@ejemplo.com' };
export const MAXIMO_DE_MARCADORES = 10;
const VISITAS = 5;
const DIAS_EN_DESUSO = 30;
const LLAVE = 'unidad-doctrinal.biblia/v2';

const ahora = () => new Date().toISOString();
const hoy = () => ahora().slice(0, 10);
const nuevoId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

function iniciales(): Datos {
  const primera = POR_DEFECTO[window.UnidadDoctrinal.idioma()];
  return {
    cuenta: CUENTA_INICIAL,
    votos: {},
    reportadas: [],
    notasNuevas: 'publicas',
    preguntado: hoy(),
    lectura: { libro: 'jn', capitulo: 1, versiculos: [], version: primera },
    arriba: 0,
    preferida: null,
    versiones: [primera],
    vista: 'paralelo',
    masColores: 0,
    usoDeColores: {},
    conStrong: [],
    strongEnLinea: false,
    strongCalculado: false,
    idiomaStrong: null,
    propias: [],
    copia: FORMATO_INICIAL,
    ajustes: AJUSTES_INICIALES,
    riel: true,
    anchoPanel: 360,
    anchoRiel: 240,
    altos: {},
    ventana: null,
    ...SEMILLA(),
  };
}

function guardados(): Datos {
  const base = iniciales();
  try {
    const leidos = JSON.parse(localStorage.getItem(LLAVE) ?? 'null') as Partial<Datos> | null;
    if (!leidos) return base;
    // Una versión que ya no se ofrece deja su lugar a la que se abre por defecto.
    const versiones = (leidos.versiones ?? []).filter(versionDe);
    const ajustes = { ...base.ajustes, ...leidos.ajustes };
    return {
      ...base,
      ...leidos,
      versiones: versiones.length ? versiones : base.versiones,
      notasNuevas: (leidos.notasNuevas ?? 'publicas') === 'publicas' ? 'publicas' : 'privadas',
      altos: { ...base.altos, ...leidos.altos },
      copia: conTodasLasPartes({ ...base.copia, ...leidos.copia }),
      ajustes: { ...ajustes, entreRenglones: Math.min(ajustes.entreRenglones, RENGLON_MAYOR) },
    };
  } catch {
    return base;
  }
}

/** Lo que cada persona marca, escribe y ajusta en la Biblia. Se conserva en este navegador. */
@Injectable({ providedIn: 'root' })
export class Estudio {
  private readonly todo = signal(guardados());

  /** Fuera de la cuenta no se ve lo que es de ella; al volver a entrar, ahí sigue. */
  readonly datos = computed<Datos>(() => (this.todo().cuenta ? this.todo() : { ...this.todo(), ...DE_LA_CUENTA }));
  readonly ajustes = computed(() => this.todo().ajustes);
  readonly notas = computed(() => this.datos().notas);
  readonly marcadores = computed(() => {
    const limite = new Date(Date.now() - DIAS_EN_DESUSO * 864e5).toISOString();
    return this.datos().marcadores.map((marcador) => ({ ...marcador, enDesuso: marcador.abierto < limite }));
  });

  constructor() {
    effect(() => {
      const datos = JSON.stringify(this.todo());
      try {
        localStorage.setItem(LLAVE, datos);
      } catch {
        // Sin espacio o en modo privado: se conserva mientras la página siga abierta.
      }
    });
  }

  cambiar(cambio: Partial<Datos> | ((datos: Datos) => Partial<Datos>)): void {
    this.todo.update((datos) => ({ ...datos, ...(typeof cambio === 'function' ? cambio(datos) : cambio) }));
  }

  ajustar(ajustes: Partial<Ajustes>): void {
    this.cambiar((datos) => ({ ajustes: { ...datos.ajustes, ...ajustes } }));
  }

  /** Quita lo que guardó la persona y conserva cómo le gusta leer. */
  borrarCuenta(): void {
    const { ajustes, lectura, preferida, versiones, vista, masColores, conStrong, strongEnLinea, strongCalculado, idiomaStrong, copia, riel, anchoPanel, anchoRiel, altos, ventana } = this.todo();
    this.todo.set({
      ...iniciales(),
      ...DE_LA_CUENTA,
      cuenta: null,
      ajustes,
      lectura,
      preferida,
      versiones,
      vista,
      masColores,
      conStrong,
      strongEnLinea,
      strongCalculado,
      idiomaStrong,
      copia,
      riel,
      anchoPanel,
      anchoRiel,
      altos,
      ventana,
    });
  }

  // ---------------------------------------------------- resaltados ---

  /** Los que se ofrecen: los de siempre, los que se agregaron y los que ya se usan en algún resaltado. */
  readonly colores = computed<Color[]>(() => {
    const { enteros, parciales, masColores } = this.datos();
    const usados = new Set<Color | undefined>([...Object.values(enteros), ...parciales.map(({ color }) => color)]);
    return PALETA.filter((color, i) => i < COLORES.length + masColores || usados.has(color));
  });
  readonly hayMasColores = computed(() => this.colores().length < PALETA.length);

  /** Los dos con que más se resalta; mientras no haya, los primeros que se ofrecen. */
  readonly masUsados = computed<Color[]>(() => {
    const { usoDeColores } = this.datos();
    return [...PALETA].sort((a, b) => (usoDeColores[b] ?? 0) - (usoDeColores[a] ?? 0)).slice(0, 2);
  });

  private contarColor(color: Color): void {
    this.cambiar(({ usoDeColores }) => ({ usoDeColores: { ...usoDeColores, [color]: (usoDeColores[color] ?? 0) + 1 } }));
  }

  /** Agrega otros o, cuando ya están todos, vuelve a los de siempre. */
  cambiarColores(): void {
    const masColores = this.hayMasColores() ? this.datos().masColores + MAS_COLORES : 0;
    this.cambiar({ masColores: Math.min(masColores, PALETA.length - COLORES.length) });
  }

  resaltarEnteros(claves: string[], color: Color | null): void {
    if (color) this.contarColor(color);
    this.cambiar(({ enteros }) => {
      const nuevos = { ...enteros };
      for (const clave of claves) {
        if (color) nuevos[clave] = color;
        else delete nuevos[clave];
      }
      return { enteros: nuevos };
    });
  }

  resaltarParte(fragmento: Fragmento, color: Color): string {
    const id = nuevoId();
    this.contarColor(color);
    this.cambiar(({ parciales }) => ({ parciales: [...parciales, { ...fragmento, id, color }] }));
    return id;
  }

  ligarAlOriginal(ligados: Map<string, ResaltadoParcial['original']>): void {
    this.cambiar(({ parciales }) => ({
      parciales: parciales.map((parcial) => (ligados.has(parcial.id) ? { ...parcial, original: ligados.get(parcial.id) } : parcial)),
    }));
  }

  cambiarParte(id: string, color: Color | null): void {
    if (color) this.contarColor(color);
    this.cambiar(({ parciales }) => ({
      parciales: color
        ? parciales.map((parcial) => (parcial.id === id ? { ...parcial, color } : parcial))
        : parciales.filter((parcial) => parcial.id !== id),
    }));
  }

  // --------------------------------------------------------- notas ---

  crearNota(pasajes: Pasaje[], { titulo = '', texto = '' } = {}): string {
    const id = nuevoId();
    const nota: Nota = {
      id,
      titulo,
      texto,
      pasajes,
      publica: this.todo().notasNuevas !== 'privadas',
      creada: ahora(),
      cambiada: ahora(),
    };
    this.cambiar(({ notas }) => ({ notas: [nota, ...notas] }));
    return id;
  }

  cambiarNota(id: string, cambio: Partial<Nota>): void {
    this.cambiar(({ notas }) => ({
      notas: notas.map((nota) => (nota.id === id ? { ...nota, ...cambio, cambiada: ahora() } : nota)),
    }));
  }

  /** Deja una nota como estaba, aunque se haya borrado. */
  reponerNota(nota: Nota): void {
    this.cambiar(({ notas }) => ({
      notas: notas.some(({ id }) => id === nota.id) ? notas.map((otra) => (otra.id === nota.id ? nota : otra)) : [nota, ...notas],
    }));
  }

  borrarNota(id: string): void {
    this.cambiar(({ notas }) => ({ notas: notas.filter((nota) => nota.id !== id) }));
  }

  reportar(id: string): void {
    this.cambiar(({ reportadas }) => ({ reportadas: [...reportadas, id] }));
  }

  /** La vuelve a ver, y retira su reporte. */
  desbloquear(id: string): void {
    this.cambiar(({ reportadas }) => ({ reportadas: reportadas.filter((otra) => otra !== id) }));
  }

  votar(id: string, voto: 1 | -1): void {
    this.cambiar(({ votos }) => {
      const { [id]: anterior, ...demas } = votos;
      return { votos: anterior === voto ? demas : { ...demas, [id]: voto } };
    });
  }

  // ----------------------------------------------------- marcadores ---

  /** Devuelve «false» si la lista ya está llena. */
  marcar(clave: string): boolean {
    const { marcadores } = this.todo();
    if (marcadores.some((marcador) => marcador.clave === clave)) {
      this.quitarMarcadores([clave]);
      return true;
    }
    if (marcadores.length >= MAXIMO_DE_MARCADORES) return false;
    this.cambiar({ marcadores: [...marcadores, { clave, creado: ahora(), abierto: ahora() }] });
    return true;
  }

  quitarMarcadores(claves: string[]): void {
    this.cambiar(({ marcadores }) => ({ marcadores: marcadores.filter(({ clave }) => !claves.includes(clave)) }));
  }

  // ------------------------------------------------------- lectura ---

  /**
   * Pasar al capítulo que sigue o al anterior no agrega nada al historial: es la misma lectura.
   * Con «deCorrido» se llegó recorriendo el texto, que también pasa de un libro a otro.
   */
  visitar(visita: Visita, deCorrido = false): void {
    this.cambiar(({ historial, lectura, marcadores }) => {
      const vecino = deCorrido || (lectura.libro === visita.libro && Math.abs(lectura.capitulo - visita.capitulo) <= 1);
      const [ultima, ...anteriores] = historial;
      const sigue = ultima && vecino && ultima.libro === lectura.libro && ultima.capitulo === lectura.capitulo;
      const otras = (sigue ? anteriores : historial).filter(
        ({ libro, capitulo }) => libro !== visita.libro || capitulo !== visita.capitulo,
      );
      const abiertos = visita.versiculos.map((n) => `${visita.libro}.${visita.capitulo}.${n}`);
      return {
        lectura: visita,
        historial: [visita, ...otras].slice(0, VISITAS),
        marcadores: marcadores.map((m) => (abiertos.includes(m.clave) ? { ...m, abierto: ahora() } : m)),
      };
    });
  }

  /** A lo más una vez al día. */
  tocaPreguntar(): boolean {
    return this.todo().preguntado < hoy() && this.marcadores().some(({ enDesuso }) => enDesuso);
  }

  yaSePregunto(): void {
    this.cambiar({ preguntado: hoy() });
  }
}
