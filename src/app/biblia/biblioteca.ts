import { Injectable, WritableSignal, signal } from '@angular/core';
// Las versiones que tienen audio; lo escribe scripts/prepara.mjs.
import CON_VOZ from '../../../dist/datos/voces.json';
import CAPITULOS from './datos/capitulos.json';
import { grabacionDe } from './datos/grabaciones';
import type { CitasDeLibro } from './enlaces';
import { LIBROS, Lugar, Pasaje, leerCita } from './modelo/libros';
import { distinguir, sinRepetir, soloTexto } from './modelo/marcado';
import { carpetaDe, versionDe } from './modelo/versiones';
import { EN_YOUVERSION, leerYouVersion } from './modelo/youversion';

interface LibroDeVersion {
  /** Los versículos de cada capítulo, con su marcado. */
  c: string[][];
  /** Los encabezados que son parte del texto, como los de los salmos, por capítulo y versículo: «23:1». */
  t?: Record<string, string>;
  /** Los títulos de sección, que pusieron quienes editaron la versión. */
  s?: Record<string, string>;
  /** Las notas del traductor, una por renglón. */
  n?: Record<string, string>;
}

/** Lo que responde el buscador de otro servicio. */
interface Hallados {
  pasajes: Pasaje[];
  /** Con qué se piden los que siguen; nada si ya no hay. */
  sigue: string | null;
  /** Qué buscó en lugar de lo escrito, si creyó que tenía un error. */
  enLugarDe: string | null;
  /** El texto de cada pasaje, si ya vino con la respuesta. */
  textos: string[] | null;
  /** Por qué se buscó solo en lo que el servidor tiene en la memoria, y no en toda la Biblia. */
  parcial: SinBuscar | null;
}

/** Por qué no se pudo buscar: no hay conexión, o hay que esperar porque se llegó al límite de la persona o al de quien entrega el texto. */
export interface SinBuscar {
  porque: 'conexion' | 'persona' | 'entrega';
  /** Cuántas búsquedas permite el límite de la persona. */
  limite: number;
  /** Cuándo se puede buscar otra vez. */
  hasta: Date;
}

/** De todo un libro, lo que le toca a un capítulo, por versículo. */
function delCapitulo(titulos: Record<string, string> = {}, capitulo: number): Record<string, string> {
  const inicio = `${capitulo}:`;
  return Object.fromEntries(Object.entries(titulos).flatMap(([clave, titulo]) => (clave.startsWith(inicio) ? [[clave.slice(inicio.length), titulo]] : [])));
}

/** Las referencias de un libro, por capítulo y versículo: «3:16» → «rom 5:8; 1jn 4:9-10». */
type Referencias = Record<string, string>;

/** Por su número: la palabra original, cómo se pronuncia, qué significa y cómo la traduce la King James. */
type Diccionario = Record<string, [string, string, string, string]>;

export interface Palabra {
  original: string;
  pronunciacion: string;
  /** Tal como la da el diccionario; en español lleva párrafos, cursivas y negritas en HTML. */
  definicion: string;
  /** Lo que agrega el Strong Plus, que solo está en español: gramática, palabras afines y las formas en que aparece. */
  detalle: string;
  /** El idioma en que está la definición: no todas están en español. */
  idioma: IdiomaPlataforma;
  /** Cómo la traduce una versión, y en qué idioma: la 1602 Purificada en español y la King James en inglés. */
  usos: string;
  idiomaDeUsos: IdiomaPlataforma;
}

export interface CapituloLeido {
  versiculos: string[];
  titulos: Record<string, string>;
  secciones: Record<string, string>;
  notas: Record<string, string>;
}

const VERSICULOS = CAPITULOS as Record<string, number[]>;

/** En segundos. */
const UN_DIA = 86_400;
const comoYouVersion = ({ libro, capitulo }: Lugar): string => `${EN_YOUVERSION[LIBROS.findIndex(({ id }) => id === libro)]}.${capitulo}`;

/** Dónde está el texto de un capítulo: «versiones/kjv/jn» o «nvi/JHN.3». */
const rutaDe = (version: string, lugar: Lugar): string =>
  versionDe(version)?.porCapitulo ? `${version}/${comoYouVersion(lugar)}` : `versiones/${carpetaDe(version, lugar.libro)}/${lugar.libro}`;

/** Dónde está su liga con el original: «versiones/rvg/liga/jn» o «nvi/liga/JHN.3». */
const rutaDeLiga = (version: string, lugar: Lugar): string =>
  versionDe(version)?.porCapitulo ? `${version}/liga/${comoYouVersion(lugar)}` : `versiones/${version}/liga/${lugar.libro}`;

/** Los textos de las versiones, las referencias y el diccionario, que se piden conforme se leen. */
@Injectable({ providedIn: 'root' })
export class Biblioteca {
  /** Cada archivo avisa por su cuenta: buscar en toda la Biblia no vuelve a pintar el capítulo abierto. */
  private readonly archivos = new Map<string, WritableSignal<unknown>>();
  private readonly pedidos = new Map<string, Promise<unknown>>();

  /** Cuántos versículos tiene cada capítulo de un libro. */
  readonly capitulos = (libro: string): number[] => VERSICULOS[libro];

  private archivo(ruta: string): WritableSignal<unknown> {
    let archivo = this.archivos.get(ruta);
    if (!archivo) this.archivos.set(ruta, (archivo = signal<unknown>('cargando')));
    return archivo;
  }

  private traer<T>(ruta: string, leer = (respuesta: Response): Promise<T> => respuesta.json(), direccion = `${ruta}.json`): Promise<T | null> {
    const anterior = this.pedidos.get(ruta);
    if (anterior) return anterior as Promise<T | null>;
    const pone = (estado: unknown) => this.archivo(ruta).set(estado);
    const pedido = fetch(direccion)
      .then((respuesta) => (respuesta.ok ? leer(respuesta) : Promise.reject(respuesta)))
      .then((leido) => {
        pone(leido);
        return leido;
      })
      .catch(() => {
        // Sin conexión: se vuelve a intentar la próxima vez que se pida.
        pone('falla');
        this.pedidos.delete(ruta);
        return null;
      });
    this.pedidos.set(ruta, pedido);
    // Al volver a intentarlo después de una falla.
    queueMicrotask(() => pone('cargando'));
    return pedido;
  }

  /** El libro completo, que incluye ese capítulo; de una versión que se pide por capítulos, solo ese. */
  pedir(version: string, { libro, capitulo }: Lugar): Promise<LibroDeVersion | null> {
    const ruta = rutaDe(version, { libro, capitulo });
    if (!versionDe(version)?.porCapitulo) return this.traer(ruta);
    return this.traer(ruta, async (respuesta) => {
      this.caducar(ruta, respuesta);
      const { versiculos, titulos, secciones, notas } = leerYouVersion(((await respuesta.json()) as { content: string }).content);
      const porVersiculo = (suyos: Record<string, string>) => Object.fromEntries(Object.entries(suyos).map(([n, titulo]) => [`${capitulo}:${n}`, titulo]));
      const c: string[][] = [];
      c[capitulo - 1] = versiculos;
      return { c, t: porVersiculo(titulos), s: porVersiculo(secciones), n: porVersiculo(notas) };
    }, ruta);
  }

  /** Después de lo que permite quien lo entrega, se vuelve a pedir. Solo lo recuerda la página: el navegador no lo guarda en el disco. */
  private caducar(ruta: string, respuesta: Response): void {
    const segundos = Number(respuesta.headers.get('x-vence') ?? 0);
    setTimeout(() => this.pedidos.delete(ruta), Math.min(segundos, UN_DIA) * 1000);
  }

  /**
   * Busca en una versión de la que no se tiene el texto, con el buscador de quien la entrega. Responde
   * solo en qué versículos está, del más parecido al menos, y con qué se piden los que siguen. Al llegar
   * a un límite, el servidor busca él mismo en lo que tiene en la memoria, y entonces sí trae los textos.
   */
  async buscarEnAjena(version: string, texto: string, sigue = '', frase = false): Promise<Hallados | SinBuscar> {
    const respuesta = await fetch(`${version}/buscar?${new URLSearchParams({ texto, sigue, frase: frase ? '1' : '' })}`).catch(() => null);
    const limite = Number(respuesta?.headers.get('x-limite') ?? 0);
    const porque = (cual: SinBuscar['porque']): SinBuscar => ({
      porque: cual,
      limite,
      hasta: new Date(Date.now() + Number(respuesta?.headers.get('retry-after') ?? 0) * 1000),
    });
    if (!respuesta?.ok) return porque('conexion');
    const { verses, next_page_token, search_instead_for, parcial } = (await respuesta.json()) as {
      verses: { reference: string; texto?: string }[];
      next_page_token: string | null;
      search_instead_for: string | null;
      parcial?: true;
    };
    const hallados = verses.flatMap(({ reference, texto = '' }) => {
      const [, suyo, capitulo, versiculo] = /^(\w{3})\.(\d+)\.(\d+)$/.exec(reference) ?? [];
      const libro = LIBROS[EN_YOUVERSION.indexOf(suyo)];
      return libro ? [{ pasaje: { libro: libro.id, capitulo: +capitulo, versiculos: [+versiculo] }, texto }] : [];
    });
    // Lo que estaba en la memoria viene como se fue pidiendo; aquí queda en el orden de la Biblia.
    const lugar = ({ pasaje: { libro, capitulo, versiculos } }: (typeof hallados)[number]) => LIBROS.findIndex(({ id }) => id === libro) * 1e6 + capitulo * 1e3 + versiculos[0];
    if (parcial) hallados.sort((a, b) => lugar(a) - lugar(b));
    return {
      pasajes: hallados.map(({ pasaje }) => pasaje),
      sigue: next_page_token,
      enLugarDe: search_instead_for || null,
      textos: parcial ? hallados.map(({ texto }) => texto) : null,
      parcial: parcial ? porque(limite ? 'persona' : 'entrega') : null,
    };
  }

  /** Un solo versículo de una versión que se pide por capítulos, sin sus marcas. */
  async versiculoAjeno(version: string, { libro, capitulo, versiculos: [n] }: Pasaje): Promise<string | null> {
    const ruta = `${rutaDe(version, { libro, capitulo })}.${n}`;
    return this.traer(ruta, async (respuesta) => {
      this.caducar(ruta, respuesta);
      return soloTexto(leerYouVersion(((await respuesta.json()) as { content: string }).content).versiculos[n - 1] ?? '');
    }, ruta);
  }

  /** El capítulo, si ya llegó. */
  leer(version: string, { libro, capitulo }: Lugar): CapituloLeido | 'cargando' | 'falla' {
    const estado = this.archivo(rutaDe(version, { libro, capitulo }))() as LibroDeVersion | 'cargando' | 'falla';
    if (typeof estado === 'string') return estado;
    return { versiculos: estado.c[capitulo - 1], titulos: delCapitulo(estado.t, capitulo), secciones: delCapitulo(estado.s, capitulo), notas: delCapitulo(estado.n, capitulo) };
  }

  /** La del libro completo; la de una versión que se pide por capítulos la calcula el servidor con el capítulo que ya se abrió. */
  async pedirLiga(version: string, lugar: Lugar): Promise<string[][] | null> {
    const ruta = rutaDeLiga(version, lugar);
    if (!versionDe(version)?.porCapitulo) return this.traer(ruta);
    if (!(await this.pedir(version, lugar))) return null;
    return this.traer(ruta, async (respuesta) => {
      const ligas: string[][] = [];
      ligas[lugar.capitulo - 1] = (await respuesta.json()) as string[];
      return ligas;
    }, ruta);
  }

  /** Con qué palabras del original se liga cada una de un versículo; «null» mientras no llega. */
  liga(version: string, lugar: Lugar, versiculo: number): string | null {
    const estado = this.archivo(rutaDeLiga(version, lugar))();
    return typeof estado === 'object' ? ((estado as string[][])[lugar.capitulo - 1]?.[versiculo - 1] ?? '') : null;
  }

  /** Las palabras de un versículo, sin su marcado. */
  async texto(version: string, { libro, capitulo }: Lugar, versiculo: number): Promise<string | null> {
    const leido = await this.pedir(version, { libro, capitulo });
    const marcado = leido?.c[capitulo - 1]?.[versiculo - 1];
    return marcado ? soloTexto(marcado) : null;
  }

  pedirReferencias(libro: string): Promise<Referencias | null> {
    return this.traer(`referencias/${libro}`);
  }

  /** «true» si ese versículo tiene referencias y ya llegaron. */
  conReferencias({ libro, capitulo }: Lugar, versiculo: number): boolean {
    const estado = this.archivo(`referencias/${libro}`)();
    return !!estado && typeof estado === 'object' && `${capitulo}:${versiculo}` in estado;
  }

  /** Los pasajes que hablan de lo mismo, primero los que más se relacionan. */
  async referencias({ libro, capitulo, versiculos: [versiculo] }: Pasaje): Promise<Pasaje[]> {
    return this.leerCitas((await this.pedirReferencias(libro))?.[`${capitulo}:${versiculo}`]);
  }

  /** Los mismos, si ya llegaron. */
  citadosEn({ libro, capitulo, versiculos: [versiculo] }: Pasaje): Pasaje[] {
    const estado = this.archivo(`referencias/${libro}`)();
    return typeof estado === 'object' ? this.leerCitas((estado as Referencias | null)?.[`${capitulo}:${versiculo}`]) : [];
  }

  private leerCitas(citas = ''): Pasaje[] {
    return citas ? citas.split('; ').flatMap((cita) => leerCita(cita, this.capitulos).pasaje ?? []) : [];
  }

  pedirCitas(libro: string): Promise<CitasDeLibro | null> {
    return this.traer(`datos/citas/${libro}`);
  }

  /** Dónde se cita cada versículo de un libro en las demás herramientas, si ya llegó. */
  citas(libro: string): CitasDeLibro | null {
    const estado = this.archivo(`datos/citas/${libro}`)();
    return estado && typeof estado === 'object' ? (estado as CitasDeLibro) : null;
  }

  pedirDocumentos(): void {
    void this.traer('datos/documentos');
  }

  /** Los documentos de Unidad Doctrinal, si ya llegaron. */
  documentos(): { titulo: string }[] {
    const estado = this.archivo('datos/documentos')();
    return Array.isArray(estado) ? estado : [];
  }

  rutaDeAudio(version: string, lugar: Lugar): string {
    return grabacionDe(version, lugar) ?? `versiones/${version}/voz/${lugar.libro}-${lugar.capitulo}.mp3`;
  }

  /** Trae qué capítulos de una versión tienen audio. */
  async pedirAudios(version: string): Promise<void> {
    if ((CON_VOZ as string[]).includes(version)) await this.traer(`versiones/${version}/voz`);
  }

  /**
   * En qué segundo del audio empieza cada versículo de un capítulo; sin audio, «null». Una lectura
   * grabada de la que no se conocen los segundos da una lista vacía: se escucha el capítulo completo.
   */
  audio(version: string, lugar: Lugar): number[] | null {
    const estado = this.archivo(`versiones/${version}/voz`)();
    const segundos = typeof estado === 'object' ? (estado as Record<string, number[]>)[`${lugar.libro}-${lugar.capitulo}`] : undefined;
    return segundos ?? (grabacionDe(version, lugar) ? [] : null);
  }

  /** La palabra original que lleva un número de Strong: «G3056», «H430». */
  async palabra(numero: string, idioma: IdiomaPlataforma): Promise<Palabra | null> {
    const lengua = numero[0] === 'H' ? 'hebreo' : 'griego';
    const cual = numero.slice(1);
    const enEspanol = (archivo: string) => (idioma === 'es' ? this.traer<Record<string, string>>(archivo) : null);
    const [diccionario, definiciones, detalles, traducciones] = await Promise.all([
      this.traer<Diccionario>(`strong/${lengua}`),
      enEspanol(`strong/es/${lengua}`),
      // El Strong Plus pesa mucho: viene en archivos de cien en cien números.
      enEspanol(`strong/plus/${lengua}-${Math.floor(Number(cual) / 100)}`),
      enEspanol(`versiones/rv1602p/strong-${lengua}`),
    ]);
    const [original, pronunciacion, definicion, usos] = diccionario?.[cual] ?? [];
    if (!original) return null;
    const [traducida, seTraduce] = [definiciones?.[cual], traducciones?.[cual]];
    return {
      original,
      pronunciacion: pronunciacion ?? '',
      definicion: distinguir(traducida ?? definicion ?? '', traducida && lengua === 'hebreo' ? 'H' : null),
      detalle: distinguir(sinRepetir(detalles?.[cual] ?? '', traducida ?? ''), null),
      idioma: traducida ? 'es' : 'en',
      usos: seTraduce ?? usos ?? '',
      idiomaDeUsos: seTraduce ? 'es' : 'en',
    };
  }
}
