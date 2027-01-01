import { Injectable, WritableSignal, signal } from '@angular/core';
// Las versiones que tienen audio; lo escribe scripts/prepara.mjs.
import CON_VOZ from '../../../dist/datos/voces.json';
import CAPITULOS from './datos/capitulos.json';
import { Lugar, Pasaje, leerCita } from './modelo/libros';
import { distinguir, sinRepetir, soloTexto } from './modelo/marcado';
import { carpetaDe } from './modelo/versiones';

interface LibroDeVersion {
  /** Los versículos de cada capítulo, con su marcado. */
  c: string[][];
  /** Los títulos que son parte del texto, por capítulo y versículo: «23:1». */
  t?: Record<string, string>;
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
}

const VERSICULOS = CAPITULOS as Record<string, number[]>;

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

  private traer<T>(ruta: string): Promise<T | null> {
    const anterior = this.pedidos.get(ruta);
    if (anterior) return anterior as Promise<T | null>;
    const pone = (estado: unknown) => this.archivo(ruta).set(estado);
    const pedido = fetch(`${ruta}.json`)
      .then((respuesta) => (respuesta.ok ? (respuesta.json() as Promise<T>) : Promise.reject(respuesta)))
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

  pedir(version: string, libro: string): Promise<LibroDeVersion | null> {
    return this.traer(`versiones/${carpetaDe(version, libro)}/${libro}`);
  }

  /** El capítulo, si ya llegó. */
  leer(version: string, { libro, capitulo }: Lugar): CapituloLeido | 'cargando' | 'falla' {
    const estado = this.archivo(`versiones/${carpetaDe(version, libro)}/${libro}`)() as LibroDeVersion | 'cargando' | 'falla';
    if (typeof estado === 'string') return estado;
    const inicio = `${capitulo}:`;
    const titulos = Object.fromEntries(
      Object.entries(estado.t ?? {}).flatMap(([clave, titulo]) => (clave.startsWith(inicio) ? [[clave.slice(inicio.length), titulo]] : [])),
    );
    return { versiculos: estado.c[capitulo - 1], titulos };
  }

  /** Las palabras de un versículo, sin su marcado. */
  async texto(version: string, { libro, capitulo }: Lugar, versiculo: number): Promise<string | null> {
    const leido = await this.pedir(version, libro);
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
    const citas = (await this.pedirReferencias(libro))?.[`${capitulo}:${versiculo}`];
    return citas ? citas.split('; ').flatMap((cita) => leerCita(cita, this.capitulos).pasaje ?? []) : [];
  }

  rutaDeAudio(version: string, { libro, capitulo }: Lugar): string {
    return `versiones/${version}/voz/${libro}-${capitulo}.mp3`;
  }

  /** Trae qué capítulos de una versión tienen audio. */
  async pedirAudios(version: string): Promise<void> {
    if ((CON_VOZ as string[]).includes(version)) await this.traer(`versiones/${version}/voz`);
  }

  /** En qué segundo del audio empieza cada versículo de un capítulo; sin audio, «null». */
  audio(version: string, { libro, capitulo }: Lugar): number[] | null {
    const estado = this.archivo(`versiones/${version}/voz`)();
    return typeof estado === 'object' ? ((estado as Record<string, number[]>)[`${libro}-${capitulo}`] ?? null) : null;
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
