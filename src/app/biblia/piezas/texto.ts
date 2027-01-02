import {
  ChangeDetectionStrategy, Component, ElementRef, Injector, afterNextRender, computed, effect, inject, untracked, viewChild,
} from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { Biblioteca } from '../biblioteca';
import { Estudio } from '../estudio';
import { Celda, Fila, Hoja, Lectura, letraDeStrong, lugarDe } from '../lectura';
import { Lugar, deClave } from '../modelo/libros';
import { Tramo, Trozo } from '../modelo/marcado';
import { LEGIBLES, Version, nombreDe } from '../modelo/versiones';
import { TEXTOS } from '../textos';
import { Voz } from '../voz';
import { Deslices } from './deslices';
import { DobleToque } from './doble-toque';
import { centrar, espacioLibre } from './espacio';
import { estiloDe, fuentesDe, traerFuentes } from './fuentes';
import { Freno, inicioDeCapitulo } from './freno';
import { Orilla } from './orilla';
import { Pellizco } from './pellizco';
import { Seguidos } from './seguidos';
import { leerSeleccion, seleccionar } from './seleccion';
import { Trazo } from './trazo';

/** El capítulo que se lee, con el anterior y el siguiente: en una versión, en columnas paralelas o una versión debajo de otra. */
@Component({
  selector: 'app-texto',
  imports: [Deslices, DobleToque, Freno, Orilla, Pellizco, Seguidos, Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './texto.html',
  host: {
    '(document:selectionchange)': 'alSeleccionar()',
    '(document:copy)': 'alCopiar($event)',
    '(document:keydown)': 'alTeclear($event)',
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
  private readonly freno = viewChild.required(Freno);

  protected readonly lados = ['izquierda', 'derecha'];
  protected readonly legibles = LEGIBLES;
  protected readonly nombreDe = nombreDe;
  protected readonly renglones = Array.from({ length: 9 }, (_, i) => 62 + ((i * 37) % 36));

  protected readonly enfocados = computed(() => new Set(this.l.enfocados()));

  protected readonly hojas = computed(() => this.l.capitulos().map((lugar) => this.l.hojaDe(lugar)));
  /** El capítulo que se lee, entre los que están en la página. */
  protected readonly actual = computed(() => lugarDe(this.l.lugar()));

  /** Al comparar unos cuantos versículos, solo se ven esos. */
  protected visibles({ filas }: Hoja): Fila[] {
    const comparados = this.l.modo() === 'comparar' ? this.l.comparados() : null;
    return comparados ? filas.filter(({ clave }) => comparados.includes(clave)) : filas;
  }

  /** Las versiones a la vista cuyo texto entrega alguien más. */
  protected ajenas({ columnas }: Hoja): Version[] {
    return columnas.filter(({ porCapitulo }) => porCapitulo);
  }

  /** Las notas del traductor que trae una versión para los versículos a la vista. */
  protected notasDe(version: Version, hoja: Hoja): { numero: number; notas: string[] }[] {
    const leido = this.biblioteca.leer(version.id, hoja.lugar);
    if (typeof leido !== 'object') return [];
    return this.visibles(hoja).flatMap(({ numero }) => (leido.notas[numero] ? [{ numero, notas: leido.notas[numero].split('\n') }] : []));
  }

  /** Los títulos que van antes de un versículo, cada uno en la columna de su versión; «null» si no hay. */
  protected encabezadosDe({ celdas }: Fila) {
    const { verTitulos } = this.estudio.ajustes();
    const encabezados = celdas
      .map(({ version, lengua, titulo, seccion }, i) => ({ version, lengua, titulo, seccion: verTitulos ? seccion : '', columna: i + 2 }))
      .filter(({ titulo, seccion }) => titulo || seccion);
    return encabezados.length ? encabezados : null;
  }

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
      const { parte } = meta;
      if (parte && this.l.capitulos().some((lugar) => this.biblioteca.leer(parte.version, lugar) === 'cargando')) return;
      const seLee = this.actual();
      afterNextRender(
        () => {
          this.l.colocar.set(null);
          const rollo = this.rollo().nativeElement;
          // Del primer versículo también se ve el título de su capítulo.
          const verso = meta.clave && !(meta.clave.endsWith('.1') && !meta.centro) ? rollo.querySelector(`[data-v="${meta.clave}"]`) : null;
          const capitulo = rollo.querySelector(`[data-capitulo="${seLee}"]`);
          if (verso && meta.centro) centrar(rollo, [meta.clave!], this.l.telefono());
          // Con su título, si lleva uno.
          else if (verso) (verso.previousElementSibling?.matches('.encabezado') ? verso.previousElementSibling : verso).scrollIntoView({ block: 'start' });
          else rollo.scrollTo({ top: capitulo ? inicioDeCapitulo(rollo, capitulo) : 0 });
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
      const clave = this.voz.clave();
      if (!this.voz.versiculo()) return;
      const verso = this.rollo().nativeElement.querySelector(`[data-v="${clave}"]`);
      // Quien recorrió el texto muy lejos regresa a lo que se escucha.
      if (!verso) return untracked(() => this.l.llevarA(clave));
      const lugar = verso.getBoundingClientRect();
      if (lugar.top < this.orilla() ||lugar.bottom > innerHeight - 110) verso.scrollIntoView({ block: 'center', behavior: 'smooth' });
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

  /** El resaltado que queda arriba no tiene una relación directa y conocida con estas palabras. */
  protected esDebil(trozo: Trozo): boolean {
    return !!trozo.capas.filter(({ color }) => color).at(-1)?.debil;
  }

  protected esHallada(trozo: Trozo): boolean {
    return trozo.capas.some(({ id }) => id === 'hallada');
  }

  /** Lleva el número de la definición que está abierta en el panel. */
  protected esDelMismoStrong(trozo: Trozo): boolean {
    return trozo.capas.some(({ id }) => id === 'mismo-strong');
  }

  protected numerosDe({ strong }: Tramo, lugar: Lugar): string[] {
    return strong.map((numero) => letraDeStrong(lugar) + numero);
  }

  // ----------------------------------------------- Strong en línea ---

  /** La palabra da su definición sin que se vea su número. */
  protected tocable(celda: Celda, trozo: Trozo): boolean {
    return celda.enLinea && !this.voz.activa() && !!trozo.tramo.strong.length;
  }

  private porSenalar = 0;

  /** Espera un momento, para que no se abra una definición por cada palabra que cruza el puntero. */
  protected alSenalar(evento: PointerEvent | FocusEvent): void {
    // Con el teclado, solo al llegar a la marca; con el dedo no se señala.
    const senala = evento instanceof PointerEvent ? evento.pointerType === 'mouse' : (evento.target as Element).matches(':focus-visible');
    if (senala && !this.voz.activa()) {
      const ancla = (evento.target as Element).closest<HTMLElement>('[data-abre="referencias"]');
      const clave = ancla?.closest<HTMLElement>('[data-v]')?.dataset['v'];
      this.l.pasarPorReferencias(ancla && clave ? { ancla, clave } : null);
    }
    if (!this.l.enLinea()) return;
    const palabra = (evento.target as Element).closest<HTMLElement>('.t[data-strong]');
    clearTimeout(this.porSenalar);
    if (!palabra) return this.l.senalada.set(null);
    const conPuntero = evento instanceof PointerEvent;
    // Con el dedo no se señala: el toque abre el panel. Al hacer clic también se enfoca, y ya se está señalando.
    if (conPuntero ? evento.pointerType !== 'mouse' : !palabra.matches(':focus-visible')) return;
    // Lo que se traduce con varias palabras puede ocupar dos renglones: va junto al que se señala.
    const partes = [...palabra.getClientRects()];
    const lugar = (conPuntero && partes.find(({ top, bottom }) => evento.clientY >= top && evento.clientY <= bottom)) || partes[0];
    const numeros = palabra.dataset['strong']!.split(' ');
    this.porSenalar = window.setTimeout(() => this.l.senalada.set({ numeros, ancla: { getBoundingClientRect: () => lugar } }), 120);
  }

  protected alSalir(): void {
    this.dejarDeSenalar();
    this.l.pasarPorReferencias(null);
  }

  protected dejarDeSenalar(): void {
    clearTimeout(this.porSenalar);
    this.l.senalada.set(null);
  }

  /** Con el teclado, Entrar hace lo mismo que el clic. */
  protected alEntrar(evento: Event): void {
    const palabra = evento.target as HTMLElement;
    if (palabra.matches('.t[data-strong]')) palabra.click();
  }

  /** Al alternar, lleva a la versión que está a ese lado en la tira: 1 a la derecha y -1 a la izquierda. */
  private pasarDeVersion(sentido: 1 | -1): void {
    const versiones = this.l.leidas().map((version) => version.id);
    const id = versiones[versiones.indexOf(this.l.version()) + sentido];
    if (id) this.ponerALaVista(id);
  }

  /** Al escuchar cambia de versículo. Al alternar, el texto se va con el dedo y llega el del otro lado. Al leer, a la derecha regresa en el historial. */
  protected alDeslizar(sentido: 1 | -1): void {
    if (this.voz.activa()) this.voz.pasarDeVersiculo(sentido);
    else if (this.l.modo() === 'alternar') this.pasarDeVersion(sentido > 0 ? -1 : 1);
    else if (this.l.telefono()) void this.l.moverseEnElHistorial(sentido > 0 ? -1 : 1);
  }

  /** Las flechas de arriba y abajo van de capítulo en capítulo. Al alternar, las de los lados cambian de versión. */
  protected alTeclear(evento: KeyboardEvent): void {
    const aLosLados = evento.key === 'ArrowRight' ? 1 : evento.key === 'ArrowLeft' ? -1 : 0;
    if (aLosLados) {
      if (this.l.modo() !== 'alternar' || this.voz.activa() || evento.defaultPrevented || evento.ctrlKey || evento.altKey || evento.metaKey || evento.shiftKey) return;
      if (this.l.dialogo() || this.l.menu()) return;
      const enfocado = evento.target as Element;
      // En el control de la vista, que se queda enfocado al elegir «Alternas», también cambian de versión.
      if (!enfocado.matches('.vistas input[type="radio"]') && enfocado.closest('input, select, textarea, [contenteditable], [role="separator"], aside, .riel, [role="dialog"]')) return;
      evento.preventDefault();
      if (!evento.repeat) this.pasarDeVersion(aLosLados);
      return;
    }
    const sentido = evento.key === 'ArrowDown' ? 1 : evento.key === 'ArrowUp' ? -1 : 0;
    if (!sentido || evento.defaultPrevented || evento.ctrlKey || evento.altKey || evento.metaKey || evento.shiftKey) return;
    if (this.l.dialogo() || this.l.menu() || this.l.colocar() || this.l.estado() !== 'listo') return;
    // Lo que se escribe, los controles que usan esas teclas y los paneles se quedan con ellas.
    const { body } = document;
    const donde = evento.target === body ? getSelection()?.anchorNode?.parentElement : (evento.target as Element);
    if (donde?.closest('input, select, textarea, [contenteditable], [role="separator"], aside, .riel, [role="dialog"]')) return;
    evento.preventDefault();
    if (evento.repeat || this.freno().llevar(sentido)) return;
    const lugar = this.l.vecinos()[sentido > 0 ? 'siguiente' : 'anterior'];
    if (lugar) void this.l.abrir({ ...lugar, versiculos: [] });
  }

  protected reintentar(): void {
    for (const lugar of this.l.capitulos()) for (const { id } of this.l.columnas()) void this.biblioteca.pedir(id, lugar);
  }

  // ------------------------------------------- versiones a la vez ---

  protected cambiarColumna(id: string, evento: Event): void {
    this.l.cambiarVersion(id, (evento.target as HTMLSelectElement).value);
  }

  /** Desde qué altura se lee: debajo de la barra y de los nombres de las versiones. */
  private orilla(): number {
    const rollo = this.rollo().nativeElement;
    return rollo.getBoundingClientRect().top + parseFloat(getComputedStyle(rollo).paddingTop) - 10;
  }

  /** Al alternar, lo elegido queda al centro. Sin nada elegido, el versículo que se lee no cambia de lugar. */
  protected ponerALaVista(id: string): void {
    if (id === this.l.version()) return;
    const rollo = this.rollo().nativeElement;
    const orilla = this.orilla();
    const versos = [...rollo.querySelectorAll<HTMLElement>('[data-v]')];
    const verso = versos.find((uno) => uno.getBoundingClientRect().bottom > orilla);
    const clave = verso?.dataset['v'] ?? null;
    const antes = verso?.getBoundingClientRect().top ?? 0;
    const arriba = rollo.scrollTop < 60;
    this.l.soltarParte();
    const elegidos = this.l.enfocados();
    this.l.alterna.set(id);
    if (this.l.estado() === 'cargando') return this.l.llevarA(elegidos[0] ?? (arriba ? null : clave), !!elegidos.length);
    afterNextRender(
      () => {
        if (elegidos.length) return centrar(rollo, elegidos, this.l.telefono());
        const ahora = rollo.querySelector(`[data-v="${clave}"]`)?.getBoundingClientRect().top;
        if (!arriba && ahora !== undefined) rollo.scrollTop += ahora - antes;
      },
      { injector: this.injector },
    );
  }

  /** Con el puntero, lo que se puede hacer con lo elegido o con el capítulo, junto a él. Con Mayúsculas, con el dedo o fuera del texto, el menú del navegador. */
  protected alPedirMenu(evento: MouseEvent): void {
    const tocado = evento.target as Element;
    const capitulo = tocado.closest<HTMLElement>('[data-capitulo]')?.dataset['capitulo'];
    if (!capitulo || evento.shiftKey || this.l.enLinea() || this.conDedo || this.l.telefono() || this.voz.activa() || tocado.closest('a, select')) return;
    evento.preventDefault();
    this.l.abrirContexto({ x: evento.clientX, y: evento.clientY }, capitulo, tocado.closest<HTMLElement>('[data-v]')?.dataset['v']);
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
    if (this.l.enLinea()) return;
    this.espera = window.setTimeout(() => {
      const leida = leerSeleccion(this.rollo().nativeElement);
      if (!leida) return;
      const { version, desde, hasta, texto, rangos } = leida;
      this.l.enfocados.set([]);
      this.l.objetivo.set(null);
      this.l.globo.set(null);
      this.l.parte.set({ fragmento: this.l.fragmento(version, desde, hasta), texto });
      if (typeof Highlight !== 'undefined') CSS.highlights?.set('eleccion', new Highlight(...rangos));
    }, 90);
  }

  /** Al copiar con el teclado o con el menú del navegador van solo las palabras: ni títulos ni números. */
  protected alCopiar(evento: ClipboardEvent): void {
    if ((evento.target as Element).closest?.('input, textarea, [contenteditable]')) return;
    const leida = leerSeleccion(this.rollo().nativeElement);
    if (!leida) return;
    evento.preventDefault();
    evento.clipboardData?.setData('text/plain', leida.texto);
  }

  protected alPulsar(evento: MouseEvent): void {
    const tocado = evento.target as HTMLElement;
    if (this.voz.activa()) {
      if (tocado.closest('.a-los-lados')) return;
      return this.voz.ofrecer(tocado.closest<HTMLElement>('[data-v]')?.dataset['v'], evento.clientX, evento.clientY);
    }
    const seleccionando = !!leerSeleccion(this.rollo().nativeElement);
    const soltando = this.tocoConParte && !seleccionando;
    this.tocoConParte = false;
    if (seleccionando) return;

    const verso = tocado.closest<HTMLElement>('[data-v]');
    const boton = tocado.closest<HTMLElement>('[data-abre]');
    if (soltando && !boton) return this.l.soltar();
    // Los botones y las opciones de la página no sueltan lo elegido: «Comparar» lo usa.
    if (tocado.closest('button:not(.numero), a, select, label') && !boton) return;
    if (!verso || (this.l.enLinea() && !boton)) return this.l.soltar();
    const clave = verso.dataset['v']!;

    switch (boton?.dataset['abre']) {
      case 'notas':
      case 'comunidad':
        this.l.soltar();
        this.l.enfocados.set([clave]);
        this.l.ver(boton!.dataset['abre'] as 'notas' | 'comunidad');
        return;
      case 'topicos':
      case 'analisis':
        this.l.soltar();
        this.l.enfocados.set([clave]);
        this.l.abrirPanel(boton!.dataset['abre'] as 'topicos' | 'analisis');
        return;
      case 'marcador':
        this.l.marcar(clave);
        return;
      case 'referencias':
        this.l.alternarReferencias(clave);
        return;
      case 'strong':
        this.dejarDeSenalar();
        this.l.palabra.set({ texto: boton!.dataset['palabra']!.trim(), numeros: boton!.dataset['strong']!.split(' '), calculado: boton!.dataset['calculado'] });
        this.l.abrirPanel('strong');
        return;
    }

    const sumar = evento.ctrlKey || evento.metaKey;
    if (evento.shiftKey) this.l.enfocarHasta(clave, sumar);
    else this.l.enfocar(clave, sumar || this.conDedo || this.l.telefono());
    const capa = tocado.closest<HTMLElement>('[data-capa]')?.dataset['capa'];
    if (capa && this.enfocados().has(clave)) this.l.objetivo.set(capa);
  }

  /** Recuerda el primer versículo a la vista del capítulo que se lee, para encontrarlo al volver. */
  protected alRodar(): void {
    this.l.cerrarGlobo();
    this.dejarDeSenalar();
    if (this.voz.ofrecido()) this.voz.ofrecido.set(null);
    clearTimeout(this.rodando);
    this.rodando = window.setTimeout(() => {
      const rollo = this.rollo().nativeElement;
      const capitulo = rollo.querySelector(`[data-capitulo="${this.actual()}"]`);
      if (!capitulo) return;
      const orilla = this.orilla();
      const versos = [...capitulo.querySelectorAll<HTMLElement>('[data-v]')];
      const alPrincipio = rollo.scrollTop - inicioDeCapitulo(rollo, capitulo) < 60;
      const primero = alPrincipio ? undefined : versos.find((verso) => verso.getBoundingClientRect().bottom > orilla);
      this.estudio.cambiar({ arriba: primero ? deClave(primero.dataset['v']!).versiculos[0] : 0 });
    }, 250);
  }

  protected etiqueta(fila: Fila): string {
    return this.t().versiculo(fila.numero);
  }
}
