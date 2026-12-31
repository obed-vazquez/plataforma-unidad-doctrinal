import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { IrA } from '../../plataforma/ir-a';
import { Atencion, DatosDeRevision, FichaDocumento, momento, ultimaMadrugada } from '../datos';
import { NOVEDADES, Novedad, POR_DECIDIR } from '../semilla';
import { TEXTOS } from './textos';

const OPCIONES = ['publicado', 'fuera', 'no'] as const;
type Opcion = (typeof OPCIONES)[number];

interface Fila {
  ruta: string;
  nombre: string;
  nivel: number;
  /** La opción de la carpeta que la contiene; en el primer nivel no hay. */
  heredada: Opcion | null;
  propia: Opcion | null;
  enlace?: string | null;
  carpeta?: { abierta: boolean; cuantos: number };
}

const MOTIVOS: Atencion[] = ['preguntas', 'enlaces', 'repetido', 'vacio', 'titulo'];
const A_LA_VISTA = 5;
const CON_PREGUNTAS_PROPUESTAS = POR_DECIDIR.filter(({ tipo }) => tipo === 'preguntas').map(({ titulo }) => titulo);

const carpetaDe = (ruta: string) => ruta.split('/').slice(0, -1).join('/');
const plano = (texto: string) => texto.normalize('NFD').replace(/\p{Mn}/gu, '').toLowerCase();

/** Lo que trajo la última actualización, lo que espera una decisión y qué se publica. */
@Component({
  selector: 'app-documentos',
  imports: [IrA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './documentos.html',
  styleUrl: './documentos.css',
})
export class Documentos {
  private readonly datos = inject(DatosDeRevision);
  private readonly idioma = inject(Idioma).actual;

  protected readonly t = inject(Idioma).textos(TEXTOS);

  // ------------------------------------------------- última actualización ---

  private readonly actualizados = signal(ultimaMadrugada());
  protected readonly cuando = computed(() => momento(this.actualizados(), this.idioma()));
  protected readonly novedades = signal<Novedad[]>(NOVEDADES);
  protected readonly actualizando = signal(false);

  protected actualizar(): void {
    this.actualizando.set(true);
    setTimeout(() => {
      this.actualizando.set(false);
      this.actualizados.set(new Date());
      this.novedades.set([]);
    }, 1600);
  }

  // --------------------------------------------------- esperan decisión ---

  protected readonly porDecidir = computed(() =>
    POR_DECIDIR.map((documento) => ({ ...documento, respuesta: this.datos.decisiones()[documento.id] })),
  );
  /** Las preguntas propuestas, mientras se corrigen. */
  protected readonly preguntas = signal(
    Object.fromEntries(POR_DECIDIR.flatMap((d) => (d.tipo === 'preguntas' ? [[d.id, d.preguntas]] : []))),
  );

  protected decidir(id: string, respuesta: string): void {
    this.datos.decisiones.update((decisiones) => ({ ...decisiones, [id]: respuesta }));
  }

  protected volverADecidir(id: string): void {
    this.datos.decisiones.update(({ [id]: _, ...otras }) => otras);
  }

  protected escribirPregunta(id: string, i: number, texto: string): void {
    this.preguntas.update((todas) => ({ ...todas, [id]: todas[id].map((p, j) => (j === i ? texto : p)) }));
  }

  protected quitarPregunta(id: string, i: number): void {
    this.preguntas.update((todas) => ({ ...todas, [id]: todas[id].filter((_, j) => j !== i) }));
  }

  // -------------------------------------------------- necesitan atención ---

  protected readonly completos = signal<Atencion[]>([]);
  protected readonly pedidas = signal<string[]>([]);

  protected readonly atencion = computed(() =>
    MOTIVOS.map((motivo) => {
      const todos = this.datos
        .documentos()
        .filter((documento) => documento.atencion?.includes(motivo) && this.opcionDe(documento) !== 'no')
        .filter(({ titulo }) => motivo !== 'preguntas' || !CON_PREGUNTAS_PROPUESTAS.includes(titulo))
        .sort((a, b) => a.titulo.localeCompare(b.titulo, 'es'));
      const completo = this.completos().includes(motivo) || todos.length === A_LA_VISTA + 1;
      const documentos = completo ? todos : todos.slice(0, A_LA_VISTA);
      return {
        motivo,
        cuantos: todos.length,
        otros: todos.length - documentos.length,
        documentos: documentos.map((documento) => this.conEnlace(documento)),
      };
    }).filter(({ cuantos }) => cuantos),
  );

  protected verTodos(motivo: Atencion): void {
    this.completos.update((motivos) => [...motivos, motivo]);
  }

  protected pedirPreguntas(ruta: string): void {
    this.pedidas.update((rutas) => [...rutas, ruta]);
  }

  // ------------------------------------------------------ qué se publica ---

  protected readonly opciones = OPCIONES;
  protected readonly filtro = signal('');
  protected readonly soloOpcion = signal<Opcion | null>(null);
  private readonly abiertas = signal<string[]>([]);

  protected readonly cuantos = computed(() => {
    const documentos = this.datos.documentos();
    const de = (opcion: Opcion) => documentos.filter((d) => this.opcionDe(d) === opcion).length;
    return { todos: documentos.length, publicado: de('publicado'), fuera: de('fuera'), no: de('no') };
  });

  /** Las carpetas abiertas y sus documentos, en el orden en que se ven. */
  protected readonly filas = computed(() => {
    const palabras = plano(this.filtro()).split(/\s+/).filter(Boolean);
    const solo = this.soloOpcion();
    const documentos = this.datos.documentos().filter((documento) => {
      const texto = plano(`${documento.titulo} ${documento.ruta}`);
      return palabras.every((palabra) => texto.includes(palabra)) && (!solo || this.opcionDe(documento) === solo);
    });
    return this.filasDe('', 0, documentos, !!solo || palabras.length > 0);
  });

  private filasDe(carpeta: string, nivel: number, documentos: FichaDocumento[], todas: boolean): Fila[] {
    const prefijo = carpeta && `${carpeta}/`;
    const dentro = documentos.filter(({ ruta }) => ruta.startsWith(prefijo));
    const subcarpetas = new Set(
      dentro.map(({ ruta }) => ruta.slice(prefijo.length).split('/')).flatMap(([paso, ...resto]) => (resto.length ? [paso] : [])),
    );
    const heredada = nivel ? this.opcionDeCarpeta(carpeta) : null;
    return [
      ...[...subcarpetas].sort((a, b) => a.localeCompare(b, 'es')).flatMap((nombre) => {
        const ruta = prefijo + nombre;
        const abierta = todas || this.abiertas().includes(ruta);
        const cuantos = dentro.filter((documento) => documento.ruta.startsWith(`${ruta}/`)).length;
        return [
          { ruta, nombre, nivel, heredada, propia: this.propiaDe(ruta), carpeta: { abierta, cuantos } },
          ...(abierta ? this.filasDe(ruta, nivel + 1, dentro, todas) : []),
        ];
      }),
      ...dentro
        .filter(({ ruta }) => carpetaDe(ruta) === carpeta)
        .sort((a, b) => a.titulo.localeCompare(b.titulo, 'es', { numeric: true }))
        .map((documento) => ({
          ruta: documento.ruta,
          nombre: documento.titulo,
          nivel,
          heredada,
          propia: this.propiaDe(documento.ruta, documento),
          enlace: this.conEnlace(documento).enlace,
        })),
    ];
  }

  protected alternar(ruta: string): void {
    this.abiertas.update((rutas) => (rutas.includes(ruta) ? rutas.filter((r) => r !== ruta) : [...rutas, ruta]));
  }

  /** Sin opción, vale la de la carpeta que lo contiene. */
  protected elegir(ruta: string, opcion: string): void {
    this.datos.opciones.update((opciones) => ({ ...opciones, [ruta]: opcion || null }));
  }

  private propiaDe(ruta: string, documento?: FichaDocumento): Opcion | null {
    const opciones = this.datos.opciones();
    if (ruta in opciones) return opciones[ruta] as Opcion | null;
    return documento?.oculto ? 'no' : documento?.fuera ? 'fuera' : null;
  }

  private opcionDeCarpeta(ruta: string): Opcion {
    return this.propiaDe(ruta) ?? (ruta ? this.opcionDeCarpeta(carpetaDe(ruta)) : 'publicado');
  }

  private opcionDe(documento: FichaDocumento): Opcion {
    return this.propiaDe(documento.ruta, documento) ?? this.opcionDeCarpeta(carpetaDe(documento.ruta));
  }

  private conEnlace(documento: FichaDocumento) {
    return {
      ...documento,
      carpeta: carpetaDe(documento.ruta).replaceAll('/', ' › '),
      enlace: documento.oculto ? null : documento.ruta.split('/').map(encodeURIComponent).join('/'),
    };
  }
}
