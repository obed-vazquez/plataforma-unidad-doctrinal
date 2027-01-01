import {
  ChangeDetectionStrategy, Component, ElementRef, Injector, afterNextRender, computed, effect, inject, viewChild,
} from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { Biblioteca } from '../biblioteca';
import { Estudio } from '../estudio';
import { Fila, Lectura } from '../lectura';
import { Lugar, tituloDe } from '../modelo/libros';
import { Trozo } from '../modelo/marcado';
import { LEGIBLES, nombreDe } from '../modelo/versiones';
import { TEXTOS } from '../textos';
import { Voz } from '../voz';
import { centrar, espacioLibre } from './espacio';
import { estiloDe, fuentesDe, traerFuentes } from './fuentes';
import { Orilla } from './orilla';
import { leerSeleccion, seleccionar } from './seleccion';
import { Trazo } from './trazo';

/** El capítulo: en una versión, en columnas paralelas o una versión debajo de otra. */
@Component({
  selector: 'app-texto',
  imports: [Orilla, Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './texto.html',
  host: {
    '(document:selectionchange)': 'alSeleccionar()',
  },
})
export class Texto {
  protected readonly l = inject(Lectura);
  protected readonly voz = inject(Voz);
  protected readonly estudio = inject(Estudio);
  protected readonly idioma = inject(Idioma).actual;
  protected readonly t = inject(Idioma).textos(TEXTOS);
  private readonly biblioteca = inject(Biblioteca);
  private readonly injector = inject(Injector);
  private readonly rollo = viewChild.required<ElementRef<HTMLElement>>('rollo');

  protected readonly lados = ['izquierda', 'derecha'];
  protected readonly legibles = LEGIBLES;
  protected readonly nombreDe = nombreDe;
  protected readonly renglones = Array.from({ length: 9 }, (_, i) => 62 + ((i * 37) % 36));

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
  /** Con el dedo no hay tecla Ctrl: cada toque agrega o quita. */
  private conDedo = false;
  private espera = 0;
  private rodando = 0;

  constructor() {
    effect(() => traerFuentes(fuentesDe(this.estudio.ajustes())));

    // Al llegar a un pasaje, se coloca en cuanto está su texto.
    effect(() => {
      const meta = this.l.colocar();
      if (!meta || this.l.estado() === 'cargando') return;
      // De varias versiones, cada una llega por su lado: se espera a la que trae la parte elegida.
      if (meta.parte && this.biblioteca.leer(meta.parte.version, this.l.lugar()) === 'cargando') return;
      afterNextRender(
        () => {
          this.l.colocar.set(null);
          const rollo = this.rollo().nativeElement;
          const verso = meta.versiculo > 1 ? rollo.querySelector(`[data-v="${meta.versiculo}"]`) : null;
          if (verso && meta.centro) centrar(rollo, [meta.versiculo], this.l.telefono());
          else if (verso) verso.scrollIntoView({ block: 'start' });
          else rollo.scrollTo({ top: 0 });
          if (meta.parte) {
            this.seleccionarSoloEn(meta.parte.version);
            seleccionar(rollo, meta.parte);
          }
        },
        { injector: this.injector },
      );
    });

    // Lo que se enfoca nunca queda debajo de la barra de acciones ni de la nota que se abre sobre ella.
    effect(() => {
      this.l.notaPuesta();
      const ultimo = this.l.enfocados().at(-1);
      if (!ultimo) return;
      afterNextRender(
        () => {
          const rollo = this.rollo().nativeElement;
          const verso = rollo.querySelector(`[data-v="${ultimo}"]`)?.getBoundingClientRect();
          const { arriba, abajo } = espacioLibre(rollo, this.l.telefono());
          if (verso && verso.bottom > abajo && verso.top < rollo.getBoundingClientRect().bottom) {
            rollo.scrollBy({ top: Math.min(verso.bottom - abajo + 12, verso.top - arriba), behavior: 'smooth' });
          }
        },
        { injector: this.injector },
      );
    });

    // El versículo que se escucha se mantiene a la vista, sin mover el texto mientras ya se ve completo.
    effect(() => {
      if (!this.voz.activa()) return;
      const rollo = this.rollo().nativeElement;
      const verso = rollo.querySelector(`[data-v="${this.voz.versiculo()}"]`);
      const lugar = verso?.getBoundingClientRect();
      if (lugar && (lugar.top < 90 || lugar.bottom > innerHeight - 110)) verso!.scrollIntoView({ block: 'center', behavior: 'smooth' });
    });

    // Lo seleccionado sigue a la vista aunque se escriba en otro lado.
    effect(() => {
      if (!this.l.parte()) CSS.highlights?.delete('eleccion');
    });
  }

  protected readonly estilo = computed(() => {
    const ajustes = this.estudio.ajustes();
    return { ...estiloDe(ajustes), '--columnas': this.l.modo() === 'leer' ? ajustes.columnas : this.l.columnas().length };
  });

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

  protected cambiarColumna(id: string, evento: Event): void {
    this.l.cambiarVersion(id, (evento.target as HTMLSelectElement).value);
  }

  /** Al alternar, lo elegido queda al centro. Sin nada elegido, el versículo que se lee no cambia de lugar. */
  protected ponerALaVista(id: string): void {
    if (id === this.l.version()) return;
    const rollo = this.rollo().nativeElement;
    const orilla = rollo.getBoundingClientRect().top + 90;
    const versos = [...rollo.querySelectorAll<HTMLElement>('[data-v]')];
    const verso = versos.find((uno) => uno.getBoundingClientRect().bottom > orilla);
    const numero = Number(verso?.dataset['v'] ?? 1);
    const antes = verso?.getBoundingClientRect().top ?? 0;
    const arriba = rollo.scrollTop < 60;
    this.l.soltarParte();
    const elegidos = this.l.enfocados();
    this.l.alterna.set(id);
    if (this.l.estado() === 'cargando') return this.l.colocar.set({ versiculo: elegidos[0] ?? (arriba ? 0 : numero), centro: !!elegidos.length });
    afterNextRender(
      () => {
        if (elegidos.length) return centrar(rollo, elegidos, this.l.telefono());
        const ahora = rollo.querySelector(`[data-v="${numero}"]`)?.getBoundingClientRect().top;
        if (!arriba && ahora !== undefined) rollo.scrollTop += ahora - antes;
      },
      { injector: this.injector },
    );
  }

  /** Con el puntero, las herramientas de estudio junto a él. Con Mayúsculas, con el dedo o fuera del texto, el menú del navegador. */
  protected alPedirMenu(evento: MouseEvent): void {
    const tocado = evento.target as Element;
    const verso = tocado.closest<HTMLElement>('[data-v]');
    if (!verso || evento.shiftKey || this.conDedo || this.l.telefono() || this.voz.activa() || tocado.closest('a, select')) return;
    evento.preventDefault();
    this.l.abrirContexto({ x: evento.clientX, y: evento.clientY }, Number(verso.dataset['v']));
  }

  /** Donde cabe la columna del texto, sin los carriles de los lados. */
  protected hueco(): { left: number; width: number } {
    const rollo = this.rollo().nativeElement;
    const carril = parseFloat(getComputedStyle(rollo).paddingLeft);
    return { left: rollo.getBoundingClientRect().left + carril, width: rollo.clientWidth - 2 * carril };
  }

  // --------------------------------------------- elegir del texto ---

  protected alTocar(evento: PointerEvent): void {
    this.tocoConParte = !!this.l.parte();
    this.conDedo = evento.pointerType !== 'mouse';
    this.seleccionarSoloEn((evento.target as Element).closest<HTMLElement>('[data-version]')?.dataset['version']);
  }

  /** Con varias versiones a la vista se selecciona en una sola, no el renglón completo. */
  private seleccionarSoloEn(version: string | undefined): void {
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
    if (this.voz.activa()) {
      if (tocado.closest('.vecinos, .a-los-lados')) return;
      const numero = Number(tocado.closest<HTMLElement>('[data-v]')?.dataset['v'] ?? 0);
      return this.voz.ofrecer(numero, evento.clientX, evento.clientY);
    }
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
        this.l.soltar();
        this.l.enfocados.set([numero]);
        this.l.ver(boton!.dataset['abre'] as 'notas' | 'comunidad');
        return;
      case 'topicos':
      case 'analisis':
        this.l.soltar();
        this.l.enfocados.set([numero]);
        this.l.abrirPanel(boton!.dataset['abre'] as 'topicos' | 'analisis');
        return;
      case 'marcador':
        this.l.marcar(fila.clave);
        return;
      case 'referencias':
        this.l.globo.set({ clave: fila.clave, ancla: boton! });
        return;
      case 'strong':
        this.l.palabra.set({ texto: boton!.dataset['palabra']!.trim(), numeros: boton!.dataset['strong']!.split(' ') });
        this.l.abrirPanel('strong');
        return;
    }

    const sumar = evento.ctrlKey || evento.metaKey;
    if (evento.shiftKey) this.l.enfocarHasta(numero, sumar);
    else this.l.enfocar(numero, sumar || this.conDedo || this.l.telefono());
    const capa = tocado.closest<HTMLElement>('[data-capa]')?.dataset['capa'];
    if (capa && this.enfocados().has(numero)) this.l.objetivo.set(capa);
  }

  /** Recuerda el primer versículo a la vista, para encontrarlo al volver. */
  protected alRodar(): void {
    if (this.l.globo()) this.l.globo.set(null);
    if (this.voz.ofrecido()) this.voz.ofrecido.set(null);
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
