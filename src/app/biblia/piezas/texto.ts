import {
  ChangeDetectionStrategy, Component, ElementRef, Injector, afterNextRender, computed, effect, inject, viewChild,
} from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { Biblioteca } from '../biblioteca';
import { Estudio } from '../estudio';
import { Fila, Lectura } from '../lectura';
import { Lugar, tituloDe } from '../modelo/libros';
import { Trozo } from '../modelo/marcado';
import { LEGIBLES } from '../modelo/versiones';
import { TEXTOS } from '../textos';
import { leerSeleccion } from './seleccion';
import { Trazo } from './trazo';

/** Los estilos de letra que se pueden elegir, con lo que ya está cargado o tiene el dispositivo. */
export const FUENTES = {
  literata: 'Literata, Georgia, serif',
  figtree: 'Figtree, "Segoe UI", sans-serif',
  georgia: 'Georgia, "Times New Roman", serif',
  sistema: 'system-ui, sans-serif',
};

/** El capítulo: en una versión, en columnas paralelas o una versión debajo de otra. */
@Component({
  selector: 'app-texto',
  imports: [Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './texto.html',
  host: {
    '(document:selectionchange)': 'alSeleccionar()',
  },
})
export class Texto {
  protected readonly l = inject(Lectura);
  protected readonly estudio = inject(Estudio);
  protected readonly idioma = inject(Idioma).actual;
  protected readonly t = inject(Idioma).textos(TEXTOS);
  private readonly biblioteca = inject(Biblioteca);
  private readonly injector = inject(Injector);
  private readonly rollo = viewChild.required<ElementRef<HTMLElement>>('rollo');

  protected readonly legibles = LEGIBLES;
  protected readonly renglones = Array.from({ length: 9 }, (_, i) => 62 + ((i * 37) % 36));
  protected readonly fuentes = FUENTES;

  protected readonly enfocados = computed(() => new Set(this.l.enfocados()));

  /** Al comparar unos cuantos versículos, solo se ven esos. */
  protected readonly visibles = computed(() => {
    const comparados = this.l.modo() === 'comparar' ? this.l.comparados() : null;
    return comparados ? this.l.filas().filter(({ numero }) => comparados.includes(numero)) : this.l.filas();
  });

  /** Dónde numera distinto alguna de las versiones que se leen juntas. */
  protected readonly distintos = computed(() => {
    const cuentas = this.l.columnas().flatMap(({ id, sigla }) => {
      const leido = this.biblioteca.leer(id, this.l.lugar());
      return typeof leido === 'object' ? [{ sigla, cuantos: leido.versiculos.length }] : [];
    });
    return new Set(cuentas.map(({ cuantos }) => cuantos)).size > 1 ? cuentas : null;
  });

  private tocoConParte = false;
  private espera = 0;
  private rodando = 0;

  constructor() {
    // Al llegar a un pasaje, se coloca en cuanto está su texto.
    effect(() => {
      const meta = this.l.colocar();
      if (!meta || this.l.estado() === 'cargando') return;
      afterNextRender(
        () => {
          this.l.colocar.set(null);
          const rollo = this.rollo().nativeElement;
          const verso = meta.versiculo > 1 ? rollo.querySelector(`[data-v="${meta.versiculo}"]`) : null;
          if (verso) verso.scrollIntoView({ block: meta.centro ? 'center' : 'start' });
          else rollo.scrollTo({ top: 0 });
        },
        { injector: this.injector },
      );
    });

    // Lo que se enfoca nunca queda debajo de la barra de acciones.
    effect(() => {
      const ultimo = this.l.enfocados().at(-1);
      if (!ultimo) return;
      afterNextRender(
        () => {
          const rollo = this.rollo().nativeElement;
          const verso = rollo.querySelector(`[data-v="${ultimo}"]`)?.getBoundingClientRect();
          const barra = document.querySelector('.acciones')?.getBoundingClientRect();
          if (verso && barra && verso.bottom > barra.top - 12 && verso.top < barra.bottom) {
            rollo.scrollBy({ top: Math.min(verso.bottom - barra.top + 24, verso.top - 110), behavior: 'smooth' });
          }
        },
        { injector: this.injector },
      );
    });

    // Lo seleccionado sigue a la vista aunque se escriba en otro lado.
    effect(() => {
      if (!this.l.parte()) CSS.highlights?.delete('eleccion');
    });
  }

  protected estilo(): Record<string, string | number> {
    const a = this.estudio.ajustes();
    return {
      '--fuente': FUENTES[a.fuente],
      '--letra': `${a.letra}px`,
      '--peso': a.peso,
      '--inclinacion': a.cursiva ? 'italic' : 'normal',
      '--strong-letra': `${a.strongLetra}px`,
      '--strong-peso': a.strongPeso,
      '--strong-fuente': FUENTES[a.strongFuente],
      '--columnas': this.l.modo() === 'leer' ? a.columnas : this.l.columnas().length,
    };
  }

  /** El color de arriba, y como filo el de abajo cuando dos resaltados se enciman. */
  protected pintura(trozo: Trozo): Record<string, string> | null {
    const colores = trozo.capas.flatMap(({ color }) => color ?? []);
    if (!colores.length) return null;
    const [abajo, arriba] = [colores.at(-2), colores.at(-1)!];
    return { '--capa': `var(--${arriba})`, '--filo': `var(--${abajo ?? arriba}-filo)`, '--grueso': abajo ? '.3em' : '.09em' };
  }

  protected capaDe(trozo: Trozo): string | null {
    return trozo.capas.filter(({ color }) => color).at(-1)?.id ?? null;
  }

  protected esHallada(trozo: Trozo): boolean {
    return trozo.capas.some(({ id }) => id === 'hallada');
  }

  protected numerosDe(trozo: Trozo): string[] {
    const letra = this.l.testamento() === 'AT' ? 'H' : 'G';
    return trozo.strong.map((numero) => letra + numero);
  }

  protected irA(lugar: Lugar | null, version?: string): void {
    if (lugar) this.l.abrir({ ...lugar, versiculos: [] }, version);
  }

  protected reintentar(): void {
    const { libro } = this.l.lugar();
    for (const { id } of this.l.columnas()) void this.biblioteca.pedir(id, libro);
  }

  // ------------------------------------------- versiones a la vez ---

  protected cambiarColumna(i: number, evento: Event): void {
    const id = (evento.target as HTMLSelectElement).value;
    this.estudio.cambiar(({ paralelo }) => ({ paralelo: paralelo.map((anterior, n) => (n === i ? id : anterior === id ? paralelo[i] : anterior)) }));
  }

  protected alternarVersion(id: string): void {
    this.estudio.cambiar(({ comparar }) => {
      const quedan = comparar.includes(id) ? comparar.filter((otra) => otra !== id) : [...comparar, id];
      return { comparar: quedan.length ? quedan : comparar };
    });
  }

  // --------------------------------------------- elegir del texto ---

  protected alTocar(evento: PointerEvent): void {
    this.tocoConParte = !!this.l.parte();
    // Con varias versiones a la vista se selecciona en una sola, no el renglón completo.
    const { version } = (evento.target as Element).closest<HTMLElement>('[data-version]')?.dataset ?? {};
    for (const celda of this.rollo().nativeElement.querySelectorAll<HTMLElement>('.celda')) {
      celda.classList.toggle('quieta', !!version && celda.dataset['version'] !== version);
    }
  }

  /** Con Mayúsculas se enfoca hasta ahí, en lugar de seleccionar letras. */
  protected alApretar(evento: MouseEvent): void {
    if (evento.shiftKey) evento.preventDefault();
  }

  protected alSeleccionar(): void {
    clearTimeout(this.espera);
    this.espera = window.setTimeout(() => {
      const leida = leerSeleccion(this.rollo().nativeElement);
      if (!leida) return;
      const { version, desde, hasta, texto, rango } = leida;
      this.l.enfocados.set([]);
      this.l.objetivo.set(null);
      this.l.globo.set(null);
      this.l.parte.set({ fragmento: { ...this.l.lugar(), version, desde, hasta }, texto });
      if (typeof Highlight !== 'undefined') CSS.highlights?.set('eleccion', new Highlight(rango));
    }, 90);
  }

  protected alPulsar(evento: MouseEvent): void {
    const tocado = evento.target as HTMLElement;
    const seleccionando = !!leerSeleccion(this.rollo().nativeElement);
    const soltando = this.tocoConParte && !seleccionando;
    this.tocoConParte = false;
    if (seleccionando) return;

    const verso = tocado.closest<HTMLElement>('[data-v]');
    const boton = tocado.closest<HTMLElement>('[data-abre]');
    if (soltando && !boton) return this.l.soltar();
    if (tocado.closest('button:not(.numero), a, select') && !boton) return;
    if (!verso) return this.l.soltar();
    const numero = Number(verso.dataset['v']);
    const fila = this.l.filas()[numero - 1];

    switch (boton?.dataset['abre']) {
      case 'notas':
      case 'comunidad':
      case 'enlaces':
        this.l.soltar();
        this.l.enfocados.set([numero]);
        this.l.ver(boton!.dataset['abre'] as 'notas' | 'comunidad' | 'enlaces');
        return;
      case 'marcador':
        this.l.marcar(fila.clave);
        return;
      case 'referencias':
        this.l.globo.set({ tipo: 'referencias', clave: fila.clave, ancla: boton! });
        return;
      case 'strong':
        this.l.globo.set({
          tipo: 'strong',
          numeros: boton!.dataset['strong']!.split(' '),
          palabra: boton!.dataset['palabra']!,
          ancla: boton!,
        });
        return;
    }

    if (evento.shiftKey) this.l.enfocarHasta(numero);
    else this.l.enfocar(numero);
    const capa = tocado.closest<HTMLElement>('[data-capa]')?.dataset['capa'];
    if (capa && this.enfocados().has(numero)) this.l.objetivo.set(capa);
  }

  /** Recuerda el primer versículo a la vista, para encontrarlo al volver. */
  protected alRodar(): void {
    if (this.l.globo()) this.l.globo.set(null);
    clearTimeout(this.rodando);
    this.rodando = window.setTimeout(() => {
      const rollo = this.rollo().nativeElement;
      const orilla = rollo.getBoundingClientRect().top + 90;
      const versos = [...rollo.querySelectorAll<HTMLElement>('[data-v]')];
      const primero = rollo.scrollTop < 60 ? undefined : versos.find((verso) => verso.getBoundingClientRect().bottom > orilla);
      this.estudio.cambiar({ arriba: Number(primero?.dataset['v'] ?? 0) });
    }, 250);
  }

  protected etiqueta(fila: Fila): string {
    return this.t().versiculo(fila.numero);
  }

  protected nombre(lugar: Lugar): string {
    return tituloDe(lugar, this.idioma());
  }
}
