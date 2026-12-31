import { Injectable, WritableSignal, signal } from '@angular/core';
import CAPITULOS from './datos/capitulos.json';
import { EN_ESPANOL } from './datos/strong';
import { Lugar, Pasaje, leerCita } from './modelo/libros';
import { soloTexto } from './modelo/marcado';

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
  definicion: string;
  /** El idioma en que está la definición: no todas están en español. */
  idioma: IdiomaPlataforma;
  usos: string;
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
    return this.traer(`versiones/${version}/${libro}`);
  }

  /** El capítulo, si ya llegó. */
  leer(version: string, { libro, capitulo }: Lugar): CapituloLeido | 'cargando' | 'falla' {
    const estado = this.archivo(`versiones/${version}/${libro}`)() as LibroDeVersion | 'cargando' | 'falla';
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

  /** La palabra original que lleva un número de Strong: «G3056», «H430». */
  async palabra(numero: string, idioma: IdiomaPlataforma): Promise<Palabra | null> {
    const diccionario = await this.traer<Diccionario>(numero[0] === 'H' ? 'strong/hebreo' : 'strong/griego');
    const [original, pronunciacion, definicion, usos] = diccionario?.[numero.slice(1)] ?? [];
    if (!original) return null;
    const traducida = idioma === 'es' ? EN_ESPANOL.get(numero) : undefined;
    return {
      original,
      pronunciacion: pronunciacion ?? '',
      definicion: traducida ?? definicion ?? '',
      idioma: traducida ? 'es' : 'en',
      usos: usos ?? '',
    };
  }
}
