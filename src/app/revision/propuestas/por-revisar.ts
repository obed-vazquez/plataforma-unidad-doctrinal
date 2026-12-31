import { CUSTOM_ELEMENTS_SCHEMA, ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { IrA } from '../../plataforma/ir-a';
import { Propuestas } from '../../plataforma/propuestas';
import { DatosDeRevision, EventoSugerido } from '../datos';
import { TEXTOS } from './textos';

const A_LA_VISTA = 2;

/** Dentro de cada herramienta: dónde se revisa una propuesta y dónde se edita sin proponer. */
const HERRAMIENTAS = [
  { id: 'arbol', revisar: '?revisar=', directo: '?rec=edicion' },
  { id: 'tiempo', revisar: '#/timeline?revisar=', directo: '#/timeline?proponer=1' },
] as const;

/** Lo que todavía se puede hacer con una propuesta que ya se decidió. */
const DESPUES: Partial<Record<EstadoPropuesta, 'deshacer' | 'rehacer' | 'reabrir'>> = {
  aprobada: 'deshacer',
  deshecha: 'rehacer',
  rechazada: 'reabrir',
  retirada: 'reabrir',
};

/** Lo que espera revisión en cada herramienta y el historial de lo que se decidió. */
@Component({
  selector: 'app-por-revisar',
  imports: [IrA],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './por-revisar.html',
  styleUrl: './por-revisar.css',
})
export class PorRevisar {
  private readonly propuestas = inject(Propuestas);
  private readonly datos = inject(DatosDeRevision);

  protected readonly idioma = inject(Idioma).actual;
  protected readonly t = inject(Idioma).textos(TEXTOS);

  /** La decisión que se va a deshacer aunque algo posterior dependa de ella. */
  protected readonly porConfirmar = signal<string | null>(null);

  protected readonly herramientas = computed(() => {
    const almacen = this.propuestas.leer();
    return HERRAMIENTAS.map((herramienta) => {
      const enEspera = almacen.enEspera(herramienta.id);
      const publicadas = almacen.lista(herramienta.id).filter((p) => p.estado === 'publicada');
      return {
        ...herramienta,
        nombre: window.UnidadDoctrinal.herramientas.find((h) => h.id === herramienta.id)!.corto[this.idioma()],
        enEspera: enEspera.length,
        publicadas: publicadas.length,
        filas: [...enEspera, ...publicadas].map((propuesta) => ({
          id: propuesta.id,
          autor: propuesta.nombre || this.t().anonimo,
          fecha: this.fecha(propuesta.fecha),
          publicada: propuesta.estado === 'publicada',
          corregida: !!propuesta.original,
          cambios: propuesta.resumen.slice(0, A_LA_VISTA).map((cambio) => ({
            tipo: cambio.tipo,
            rotulo: almacen.rotuloDeTipo(cambio),
            titulo: this.enIdioma(cambio.titulo),
          })),
          otros: propuesta.resumen.length - A_LA_VISTA,
        })),
      };
    });
  });

  protected readonly eventos = this.datos.eventos;

  protected readonly historial = computed(() => {
    const almacen = this.propuestas.leer();
    const vistas = new Set<string>();
    return almacen.historial().flatMap((paso) => {
      const propuesta = almacen.una(paso.id);
      if (!propuesta) return [];
      // Solo lo último que se hizo con cada propuesta se puede deshacer.
      const ultimo = !vistas.has(paso.id);
      vistas.add(paso.id);
      return {
        clave: paso.id + paso.fecha + paso.accion,
        id: paso.id,
        herramienta: propuesta.herramienta,
        accion: paso.accion,
        fecha: this.fecha(paso.fecha, true),
        titulos: propuesta.resumen.map((cambio) => this.enIdioma(cambio.titulo)).join(' · '),
        autor: propuesta.directa
          ? this.t().sinPropuesta
          : this.t().propuestaDe(propuesta.nombre || this.t().anonimo),
        resumen: almacen.htmlDeResumen(propuesta.resumen),
        despues: ultimo ? DESPUES[propuesta.estado] : undefined,
        dependen: ultimo && propuesta.estado === 'aprobada'
          ? almacen.dependientes(paso.id).map((p) => this.t().entreComillas(this.enIdioma(p.resumen[0].titulo))).join(', ')
          : '',
      };
    });
  });

  protected hacer(paso: { id: string; despues?: string; dependen: string }, confirmado = false): void {
    if (paso.dependen && !confirmado) {
      this.porConfirmar.set(paso.id);
      return;
    }
    this.porConfirmar.set(null);
    this.propuestas.leer().decidir(paso.id, paso.despues!);
  }

  protected descartar({ nodo, evento }: EventoSugerido): void {
    this.datos.descartados.update((lista) => [...lista, `${nodo} ${evento}`]);
  }

  /** Vincula el evento a su pregunta o postura del árbol, sin pasar por una propuesta. */
  protected vincular(sugerido: EventoSugerido): void {
    const { nodo, evento, titulo, deEvento, vinculados } = sugerido;
    const id = nodo.slice(2);
    const eventos = { timeline_events: [...vinculados, evento] };
    const esPregunta = nodo.startsWith('q');
    this.propuestas.leer().guardarDirecto({
      herramienta: 'arbol',
      cambios: [esPregunta ? { op: 'setQuestion', id, ...eventos } : { op: 'setPostureMeta', postureId: id, ...eventos }],
      resumen: [{
        tipo: 'cambiado',
        que: esPregunta ? 'pregunta' : 'postura',
        titulo,
        nodo,
        campos: [{ campo: 'eventos', antes: '', despues: deEvento }],
      }],
    });
    this.descartar(sugerido);
  }

  private enIdioma(texto: TextoPropuesta): string {
    return typeof texto === 'string' ? texto : texto[this.idioma()] || texto.es;
  }

  private fecha(iso: string, conHora = false): string {
    return new Date(iso).toLocaleString(this.idioma() === 'en' ? 'en-US' : 'es-MX', {
      day: 'numeric',
      month: 'long',
      ...(conHora ? { hour: 'numeric', minute: '2-digit' } : { year: 'numeric' }),
    });
  }
}
