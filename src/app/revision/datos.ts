import { HttpClient } from '@angular/common/http';
import { Injectable, WritableSignal, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NO_PUBLICADOS, POR_DECIDIR, TERMINOS } from './semilla';

export type Atencion = 'titulo' | 'vacio' | 'preguntas' | 'repetido' | 'enlaces';

export interface FichaDocumento {
  titulo: string;
  ruta: string;
  preguntas?: string[];
  /** Se publica fuera de los buscadores. */
  fuera?: boolean;
  /** No se publica. */
  oculto?: boolean;
  atencion?: Atencion[];
}

export type EstadoTraduccion = 'pendiente' | 'automatica' | 'ia' | 'persona';

export interface TextoTraducido {
  herramienta: IdHerramienta;
  estado: EstadoTraduccion;
  es: string;
  en?: string;
  /** De un documento, que se cuenta completo. */
  ruta?: string;
}

export interface EventoSugerido {
  nodo: string;
  evento: string;
  titulo: Record<IdiomaPlataforma, string>;
  deEvento: Record<IdiomaPlataforma, string>;
  vinculados: string[];
}

export interface Termino {
  es: string;
  en: string;
  cambiado?: boolean;
}

/** Una señal que el navegador recuerda. */
function recordada<T>(nombre: string, inicial: T): WritableSignal<T> {
  const clave = `unidad-doctrinal.revision.${nombre}`;
  let valor = inicial;
  try {
    valor = JSON.parse(localStorage.getItem(clave) ?? 'null') ?? inicial;
  } catch {
    // Sin almacenamiento, o con algo que no se entiende: se empieza de nuevo.
  }
  const senal = signal(valor);
  effect(() => {
    try {
      localStorage.setItem(clave, JSON.stringify(senal()));
    } catch {
      // Se conserva mientras la página esté abierta.
    }
  });
  return senal;
}

/** Las 3:00 de la última madrugada, cuando se actualizan los documentos y se hace el respaldo. */
export function ultimaMadrugada(): Date {
  const fecha = new Date();
  if (fecha.getHours() < 3) fecha.setDate(fecha.getDate() - 1);
  fecha.setHours(3, 0, 0, 0);
  return fecha;
}

/** «hoy, 3:00 a.m.» */
export function momento(fecha: Date, idioma: IdiomaPlataforma): string {
  const lengua = idioma === 'en' ? 'en-US' : 'es-MX';
  const dias = new Date().toDateString() === fecha.toDateString() ? 0 : -1;
  const dia = new Intl.RelativeTimeFormat(lengua, { numeric: 'auto' }).format(dias, 'day');
  return `${dia}, ${fecha.toLocaleTimeString(lengua, { hour: 'numeric', minute: '2-digit' })}`;
}

/** Lo que se decide en la página de revisión sobre los documentos y las traducciones. */
@Injectable({ providedIn: 'root' })
export class DatosDeRevision {
  private readonly http = inject(HttpClient);

  private readonly preparado = toSignal(
    this.http.get<{ textos: TextoTraducido[]; eventos: EventoSugerido[] }>('/datos/revision.json'),
    { initialValue: { textos: [], eventos: [] } },
  );
  private readonly publicados = toSignal(this.http.get<FichaDocumento[]>('/datos/documentos.json'), {
    initialValue: [],
  });

  readonly documentos = computed(() => [...this.publicados(), ...NO_PUBLICADOS]);
  readonly textos = computed(() => this.preparado().textos);

  /** Lo que se eligió para un documento o una carpeta, por su ruta. */
  readonly opciones = recordada<Record<string, string | null>>('opciones', {});
  /** Lo que se respondió a cada documento que esperaba una decisión. */
  readonly decisiones = recordada<Record<string, string>>('decisiones', {});
  readonly porDecidir = computed(() => POR_DECIDIR.filter(({ id }) => !this.decisiones()[id]).length);

  /** Las traducciones que escribió o dio por buenas quien revisa. */
  readonly corregidas = recordada<Record<string, string>>('traducciones', {});
  readonly terminos = recordada<Termino[]>('terminos', TERMINOS);

  readonly descartados = recordada<string[]>('eventos-descartados', []);
  readonly eventos = computed(() => {
    const descartados = this.descartados();
    return this.preparado().eventos.filter(({ nodo, evento }) => !descartados.includes(`${nodo} ${evento}`));
  });
}
