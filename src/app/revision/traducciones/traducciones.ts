import { CUSTOM_ELEMENTS_SCHEMA, ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { IrA } from '../../plataforma/ir-a';
import { Propuestas } from '../../plataforma/propuestas';
import { DatosDeRevision, EstadoTraduccion, Termino, TextoTraducido } from '../datos';
import { TEXTOS } from './textos';

const ESTADOS: EstadoTraduccion[] = ['pendiente', 'automatica', 'ia', 'persona'];
const HERRAMIENTAS: IdHerramienta[] = ['arbol', 'tiempo', 'docs', 'libros', 'inspiracion'];
const NOMBRE_DE_LA_TABLA = { es: 'Inspiración', en: 'Inspiration' };
const DE_UNA_VEZ = 20;

const plano = (texto: string) => texto.normalize('NFD').replace(/\p{Mn}/gu, '').toLowerCase();

/** El estado de la traducción de cada texto y la lista de términos. */
@Component({
  selector: 'app-traducciones',
  imports: [IrA],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './traducciones.html',
  styleUrl: './traducciones.css',
})
export class Traducciones {
  private readonly datos = inject(DatosDeRevision);
  private readonly propuestas = inject(Propuestas);
  private readonly idioma = inject(Idioma).actual;

  protected readonly t = inject(Idioma).textos(TEXTOS);
  protected readonly estados = ESTADOS;

  /** Las propuestas que esperan traen una traducción automática. */
  private readonly automaticos = computed(() => {
    const textos = new Map<string, TextoTraducido>();
    for (const { herramienta, resumen } of this.propuestas.leer().enEspera()) {
      for (const texto of resumen.flatMap(({ titulo, campos }) => [titulo, ...campos.map((c) => c.despues)])) {
        if (typeof texto === 'string' || !texto?.es || texto.es === texto.en) continue;
        textos.set(texto.es, { herramienta, estado: 'automatica', es: texto.es, en: texto.en });
      }
    }
    return [...textos.values()];
  });

  private readonly textos = computed(() => {
    const corregidas = this.datos.corregidas();
    return [...this.automaticos(), ...this.datos.textos()].map((texto) => {
      const clave = `${texto.herramienta} ${texto.es}`;
      return clave in corregidas
        ? { ...texto, clave, en: corregidas[clave], estado: 'persona' as const }
        : { ...texto, clave };
    });
  });

  // -------------------------------------------- cuántos hay y cuáles son ---

  protected readonly herramientas = computed(() =>
    HERRAMIENTAS.map((id) => {
      const propios = this.textos().filter((texto) => texto.herramienta === id);
      const herramienta = window.UnidadDoctrinal.herramientas.find((h) => h.id === id);
      return {
        id,
        nombre: (herramienta?.corto ?? NOMBRE_DE_LA_TABLA)[this.idioma()],
        cuantos: ESTADOS.map((estado) => ({ estado, n: propios.filter((texto) => texto.estado === estado).length })),
      };
    }),
  );

  protected readonly elegido = signal<{ herramienta: IdHerramienta; estado: EstadoTraduccion }>({
    herramienta: 'arbol',
    estado: 'automatica',
  });
  protected readonly nombreElegido = computed(
    () => this.herramientas().find(({ id }) => id === this.elegido().herramienta)!.nombre,
  );
  protected readonly filtro = signal('');
  protected readonly hasta = signal(DE_UNA_VEZ);
  protected readonly corrigiendo = signal<string | null>(null);

  protected readonly encontrados = computed(() => {
    const { herramienta, estado } = this.elegido();
    const palabras = plano(this.filtro()).split(/\s+/).filter(Boolean);
    return this.textos().filter((texto) => {
      if (texto.herramienta !== herramienta || texto.estado !== estado) return false;
      if (!palabras.length) return true;
      const todo = plano(`${texto.es} ${texto.en ?? ''}`);
      return palabras.every((palabra) => todo.includes(palabra));
    });
  });
  protected readonly lista = computed(() =>
    this.encontrados().slice(0, this.hasta()).map((texto) => ({
      ...texto,
      enlace: texto.ruta?.split('/').map(encodeURIComponent).join('/'),
    })),
  );

  protected elegir(herramienta: IdHerramienta, estado: EstadoTraduccion): void {
    this.elegido.set({ herramienta, estado });
    this.corrigiendo.set(null);
    this.hasta.set(DE_UNA_VEZ);
  }

  protected buscar(texto: string): void {
    this.filtro.set(texto);
    this.hasta.set(DE_UNA_VEZ);
  }

  protected verMas(): void {
    this.hasta.update((n) => n + DE_UNA_VEZ);
  }

  protected guardar(clave: string, traduccion: string): void {
    if (!traduccion.trim()) return;
    this.datos.corregidas.update((corregidas) => ({ ...corregidas, [clave]: traduccion.trim() }));
    this.corrigiendo.set(null);
  }

  // ------------------------------------------------------------ términos ---

  private readonly planos = computed(() => this.datos.textos().map(({ es }) => ` ${plano(es)}`));
  protected readonly terminos = computed(() =>
    this.datos.terminos().map((termino) => {
      const buscado = plano(termino.es.trim());
      const n = buscado ? this.planos().filter((texto) => texto.includes(buscado)).length : 0;
      return { ...termino, uso: n && termino.cambiado ? this.t().deNuevo(n) : n ? this.t().enTextos(n) : '' };
    }),
  );

  protected cambiarTermino(i: number, cambio: Partial<Termino>): void {
    this.datos.terminos.update((lista) =>
      lista.map((termino, j) => (j === i ? { ...termino, ...cambio, cambiado: true } : termino)),
    );
  }

  protected quitarTermino(i: number): void {
    this.datos.terminos.update((lista) => lista.filter((_, j) => j !== i));
  }

  protected agregarTermino(tabla: HTMLElement): void {
    this.datos.terminos.update((lista) => [...lista, { es: '', en: '' }]);
    setTimeout(() => tabla.querySelector<HTMLInputElement>('li:last-child input')?.focus());
  }
}
