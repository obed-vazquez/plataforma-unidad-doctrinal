import {
  ChangeDetectionStrategy, Component, DestroyRef, ElementRef, ViewEncapsulation, afterRenderEffect, computed, effect,
  inject, signal, untracked, viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { Barra } from '../plataforma/barra';
import { Idioma } from '../plataforma/idioma';
import { Atras } from './atras';
import { Biblioteca } from './biblioteca';
import { Estudio } from './estudio';
import { DE_ESTUDIO, Lectura, Menu, PANEL, RIEL, VISTAS, Vista, lugarDe } from './lectura';
import { Pasaje, buscarLibro, citaDe, claveDe, clavesDe, direccionDe, leerMasPasajes, leerVersiculos, pasajesDe, tituloDe } from './modelo/libros';
import { nombreDe } from './modelo/versiones';
import { Acciones } from './piezas/acciones';
import { AlPaso } from './piezas/al-paso';
import { Asa } from './piezas/asa';
import { Busqueda } from './piezas/buscador';
import { colocarJunto } from './piezas/colocar';
import { Dialogos } from './piezas/dialogos';
import { Globo } from './piezas/globo';
import { Lateral } from './piezas/lateral';
import { Lector } from './piezas/lector';
import { Marcadores, Recientes } from './piezas/listas';
import { MenuVersion } from './piezas/menu-version';
import { NotaAbierta } from './piezas/nota-abierta';
import { MenuContextual, MenuDeEstudio, Opciones } from './piezas/opciones';
import { Orilla } from './piezas/orilla';
import { Selector } from './piezas/selector';
import { Texto } from './piezas/texto';
import { Trazo } from './piezas/trazo';
import { TEXTOS } from './textos';
import { Voz } from './voz';

const SEGUNDOS_DE_AVISO = 6;
const LARGO_EN_TELEFONO = 7;
/** La barra del navegador, al esconderse, tapa menos que esto. En pixeles. */
const MENOS_QUE_UN_TECLADO = 100;

/**
 * La Biblia: el texto al centro, lo que se tiene a la mano a la izquierda y lo que lo acompaña
 * a la derecha. Cada pasaje tiene su dirección: /bible/john/3/16-18
 */
@Component({
  selector: 'app-biblia',
  imports: [
    Acciones, AlPaso, Asa, Barra, Dialogos, Globo, Lateral, Lector, Marcadores, MenuContextual, MenuDeEstudio, MenuVersion, NotaAbierta, Opciones, Orilla, Recientes, Selector,
    Texto, Trazo,
  ],
  providers: [Atras, Lectura, Busqueda, Voz],
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Las piezas de la página comparten estos estilos; todos están dentro de «app-biblia».
  encapsulation: ViewEncapsulation.None,
  templateUrl: './biblia.html',
  styleUrls: ['./estilos/pagina.css', './estilos/texto.css', './estilos/menus.css', './estilos/panel.css', './estilos/dialogos.css', './estilos/voz.css', './estilos/en-linea.css'],
  host: {
    '[style.--pagina]': 'estudio.ajustes().pagina / 100',
    '[style.--ancho-panel.px]': 'l.anchoPanel()',
    '[style.--alto-panel.px]': 'l.altos()[l.panel()!]',
    '[style.--alto-menu.px]': 'l.altos()[l.menu()!]',
    '[style.--alto-nota.px]': 'l.altos().nota',
    '[style.--teclado.px]': 'teclado()',
    '[class.panel-encima]': 'l.panelEncima()',
    '(window:resize)': 'l.pantalla.set(pantalla())',
    '(document:keydown)': 'alTeclear($event)',
    '(document:pointerdown)': 'alTocarFuera($event)',
    '(document:ud-lista)': 'alAbrirHerramientas($event)',
    '(window:pageshow)': '$event.persisted && herramientas.set(false)',
  },
})
export class Biblia {
  protected readonly l = inject(Lectura);
  protected readonly voz = inject(Voz);
  protected readonly estudio = inject(Estudio);
  protected readonly t = inject(Idioma).textos(TEXTOS);
  private readonly idioma = inject(Idioma).actual;
  private readonly biblioteca = inject(Biblioteca);
  private readonly router = inject(Router);
  private readonly atras = inject(Atras);
  private readonly pagina = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly menu = viewChild<ElementRef<HTMLElement>>('menu');

  protected readonly nombresDeMenu = {
    pasaje: 'pasaje', version: 'versiones', agregar: 'versiones', opciones: 'opciones', estudio: 'estudio', contexto: 'estudio', historial: 'recientes', marcadores: 'marcadores',
  } as const satisfies Record<Menu, string>;
  protected readonly version = computed(() => this.l.leidas()[0]);
  protected readonly nombre = computed(() => nombreDe(this.version(), this.idioma()));
  /** «KJV» o «RV1602P, KJV»; de tres en adelante, cuántas son. */
  protected readonly siglas = computed(() => {
    const siglas = this.l.leidas().map(({ sigla }) => sigla);
    return siglas.length > 2 ? this.t().cuantasVersiones(siglas.length) : siglas.join(', ');
  });
  /** El pasaje, como cabe en la barra: en el teléfono, un nombre largo va abreviado para que siempre se vea el capítulo. */
  protected readonly pasaje = computed(() => {
    const titulo = this.l.titulo();
    return this.l.telefono() && titulo.length > LARGO_EN_TELEFONO ? tituloDe(this.l.lugar(), this.idioma(), true) : titulo;
  });
  protected readonly vecinos = computed(() => {
    const { anterior, siguiente } = this.l.vecinos();
    const conTitulo = (lugar: typeof anterior) => lugar && { ...lugar, versiculos: [], titulo: tituloDe(lugar, this.idioma()) };
    return { anterior: conTitulo(anterior), siguiente: conTitulo(siguiente) };
  });
  protected readonly regreso = computed(() => {
    const regreso = this.l.regreso();
    return regreso && { ...regreso, cita: citaDe(regreso, this.idioma()) };
  });

  /** Al llegar, la lectura sigue en el renglón en que se quedó. */
  private retomar = true;

  constructor() {
    this.router.events
      .pipe(filter((evento) => evento instanceof NavigationEnd), takeUntilDestroyed())
      .subscribe(() => {
        this.leerDireccion();
        this.atras.limpiar();
      });

    effect(() => {
      const abiertas = this.encima();
      untracked(() => this.atras.hay(abiertas));
    });

    // Los capítulos que están en la página y los que siguen a cada lado.
    const lugares = computed(
      () => {
        const capitulos = this.l.capitulos();
        const aLosLados = [this.l.vecinosDe(capitulos[0]).anterior, this.l.vecinosDe(capitulos.at(-1)!).siguiente];
        return [this.l.lugar(), ...capitulos, ...aLosLados].filter((lugar) => !!lugar);
      },
      { equal: (a, b) => a.map(lugarDe).join() === b.map(lugarDe).join() },
    );
    effect(() => {
      // Al alternar se traen todas, para que el cambio sea inmediato.
      const versiones = this.l.modo() === 'alternar' ? this.l.leidas() : this.l.columnas();
      const suyos = lugares();
      untracked(() => {
        for (const lugar of suyos) versiones.forEach(({ id }) => void this.biblioteca.pedir(id, lugar));
        for (const libro of new Set(suyos.map(({ libro }) => libro))) {
          void this.biblioteca.pedirReferencias(libro);
          void this.biblioteca.pedirCitas(libro);
        }
      });
    });

    const titulo = inject(Title);
    effect(() => titulo.setTitle(`${tituloDe(this.l.lugar(), this.idioma(), true)} | Truth and Bible | Unidad Doctrinal`));

    effect((alLimpiar) => {
      if (!this.l.aviso()) return;
      const espera = setTimeout(() => this.l.aviso.set(null), SEGUNDOS_DE_AVISO * 1000);
      alLimpiar(() => clearTimeout(espera));
    });

    afterRenderEffect(() => {
      const abierto = this.l.menu();
      const caja = this.menu()?.nativeElement;
      const boton = [...this.pagina.querySelectorAll(`[data-menu="${abierto}"]`)].find((uno) => uno.getClientRects().length);
      if (caja && abierto === 'contexto') {
        const { x, y } = this.l.punto();
        const junto = new DOMRect(x + caja.getBoundingClientRect().width / 2, y - 6, 0, 0);
        colocarJunto(caja, { getBoundingClientRect: () => junto }, this.estudio.ajustes().pagina);
      } else if (caja && boton) colocarJunto(caja, boton, this.estudio.ajustes().pagina);
    });

    const ancha = matchMedia('(min-width: 900px)');
    const medir = () => this.l.ancha.set(ancha.matches);
    medir();
    ancha.addEventListener('change', medir);
    inject(DestroyRef).onDestroy(() => ancha.removeEventListener('change', medir));
    this.seguirTeclado();
  }

  /** La lista de herramientas de la plataforma está abierta. */
  protected readonly herramientas = signal(false);

  protected alAbrirHerramientas(evento: Event): void {
    this.herramientas.set((evento as CustomEvent<{ abierta: boolean }>).detail.abierta);
  }

  /** Lo que está encima del texto y cómo se cierra, de lo de abajo a lo de encima. En una ventana ancha nada lo tapa. */
  private readonly encima = computed(() => {
    const { l, voz } = this;
    if (!l.telefono() && !l.panelEncima()) return [];
    const cosas: [boolean, () => void][] = [
      [voz.activa(), () => voz.parar()],
      [!!l.panel(), () => l.panel.set(null)],
      [!!l.editando(), () => l.cerrarNota()],
      [!!l.menu(), () => l.menu.set(null)],
      [this.herramientas(), () => this.pagina.querySelector<HTMLElement & { abrir(si: boolean): void }>('ud-menu')?.abrir(false)],
      [!!l.dialogo(), () => this.pagina.querySelector('dialog')?.dispatchEvent(new Event('cancel', { cancelable: true }))],
    ];
    return cosas.filter(([abierta]) => abierta).map(([, cerrar]) => cerrar);
  });

  /** Lo que tapa el teclado del teléfono, desde abajo. Se abre sobre la página sin hacerla más chica. */
  protected readonly teclado = signal(0);

  private seguirTeclado(): void {
    const vista = window.visualViewport;
    if (!vista) return;
    const medir = () => {
      // Al acercar la página con los dedos también se ve menos de ella.
      const tapado = vista.scale > 1.01 ? 0 : Math.round(innerHeight - vista.offsetTop - vista.height);
      this.teclado.set(tapado > MENOS_QUE_UN_TECLADO ? tapado : 0);
    };
    vista.addEventListener('resize', medir);
    vista.addEventListener('scroll', medir);
    inject(DestroyRef).onDestroy(() => {
      vista.removeEventListener('resize', medir);
      vista.removeEventListener('scroll', medir);
    });
  }

  /** Abre lo que dice la dirección; sin pasaje, sigue donde se quedó la última vez. */
  private leerDireccion(): void {
    const { root, queryParams } = this.router.parseUrl(this.router.url);
    const [, ruta = '', capitulo = '1', versiculos = ''] = root.children['primary']?.segments.map(({ path }) => path) ?? [];
    const { arriba, lectura } = this.estudio.datos();
    const libro = buscarLibro(ruta);
    if (!libro) {
      this.retomar = true;
      if (ruta) this.avisarQueSeAbrio(this.t().noHayLibro(ruta), { ...lectura, versiculos: [] });
      void this.router.navigateByUrl(direccionDe({ ...lectura, versiculos: [] }), { replaceUrl: true });
      return;
    }

    const hay = this.biblioteca.capitulos(libro.id);
    const pedido = Math.max(1, parseInt(capitulo, 10) || 1);
    const numero = Math.min(pedido, hay.length);
    const pedidos = pedido === numero ? leerVersiculos(versiculos) : [];
    const pasaje: Pasaje = {
      libro: libro.id,
      capitulo: numero,
      versiculos: pedidos.filter((n) => n <= hay[numero - 1]),
    };
    const pide = (clave: string) => String(queryParams[clave] ?? '');
    const pedidas = pide('v') ? this.l.reconocerVersiones(pide('v')) : null;
    // Un enlace que se copió con varias versiones a la vez las abre igual.
    if (pedidas && pide('v').includes(',')) {
      const vista = (Object.keys(VISTAS) as Vista[]).find((una) => VISTAS[una] === pide('view')) ?? 'paralelo';
      this.l.leerJuntas(pedidas.ids, vista);
      this.l.alterna.set(pedidas.ids[0]);
    } else if (pedidas) this.l.leerEn(pedidas.ids[0]);

    const [primero] = pasaje.versiculos;
    const sigue = this.retomar && !primero && lectura.libro === pasaje.libro && lectura.capitulo === numero;
    // En otra versión esas letras son otras palabras: ahí se señala el versículo completo.
    const dondeEsta = (pide('in') || pide('v')).replace('+', '').toLowerCase();
    const pasajes = [pasaje, ...(primero ? leerMasPasajes(pide('more'), this.biblioteca.capitulos) : [])];
    const parte = pedidas?.ids.includes(dondeEsta) ? this.l.parteDe(pide('text'), pasajes, dondeEsta) : null;
    this.l.soltar();
    this.l.ponerLugar(pasaje);
    // Para seleccionar de un capítulo a otro, los dos tienen que estar en la página.
    if (parte) this.l.capitulos.set(pasajesDe(this.l.clavesDeParte(parte)).map((uno) => ({ libro: uno.libro, capitulo: uno.capitulo })));
    this.l.enfocados.set(pasajes.flatMap(clavesDe));
    const arribaDeTodo = sigue && arriba > 1 ? arriba : null;
    const versiculo = primero ?? arribaDeTodo;
    this.l.colocar.set({ clave: versiculo ? claveDe(pasaje.libro, numero, versiculo) : null, centro: !!primero, parte });
    if (!sigue) this.estudio.cambiar({ arriba: primero ?? 0 });
    this.estudio.visitar({ ...pasaje, version: this.l.version() });

    const regreso = this.l.regreso();
    if (regreso?.libro === pasaje.libro && regreso.capitulo === numero) this.l.regreso.set(null);

    // Las versiones de un enlace compartido se leen una vez; después se pueden cambiar.
    if (pedidas || this.router.url !== direccionDe(pasaje)) this.atras.poner(direccionDe(pasaje));
    if (pedidas?.faltan.length) {
      const abiertas = pide('v').includes(',') ? this.l.leidas().map(({ sigla }) => sigla).join(', ') : this.version().sigla;
      this.l.aviso.set({ texto: this.t().seCompartioEn(pide('v').toUpperCase().split(',').join(', ').slice(0, 60), abiertas) });
    }
    if (pedido !== numero) this.avisarQueSeAbrio(this.t().hastaCapitulo(libro.nombre[this.idioma()], hay.length), pasaje);
    else if (pedidos.length !== pasaje.versiculos.length) {
      this.avisarQueSeAbrio(this.t().hastaVersiculo(tituloDe(pasaje, this.idioma()), hay[numero - 1]), pasaje);
    }

    if (this.retomar && !primero && this.estudio.tocaPreguntar()) this.l.dialogo.set({ tipo: 'limpiar' });
    this.retomar = false;
  }

  /** La cita de un enlace no existe: se dice por qué y qué se abrió en su lugar. */
  private avisarQueSeAbrio(porque: string, pasaje: Pasaje): void {
    this.l.aviso.set({ texto: `${porque} ${this.t().seAbrio(citaDe(pasaje, this.idioma()))}` });
  }

  protected buscar(): void {
    this.l.abrirPanel('buscar');
    this.pagina.querySelector<HTMLInputElement>('app-buscador input')?.select();
  }

  /** Abre la selección de pasaje, que recibe lo que se escriba: «Jn 3:16». */
  private buscarVersiculo(): void {
    if (this.l.menu() === 'pasaje') this.pagina.querySelector<HTMLInputElement>('app-selector input')?.select();
    else this.alternarMenu('pasaje');
  }

  protected alternarBusqueda(): void {
    if (this.l.panel() === 'buscar') this.l.panel.set(null);
    else this.buscar();
  }

  protected alternarMenu(menu: Menu): void {
    this.l.alternarMenu(menu);
  }

  protected alTeclear(evento: KeyboardEvent): void {
    if (this.l.dialogo()) return;
    if (this.voz.activa()) return this.teclearAlEscuchar(evento);
    if ((evento.ctrlKey || evento.metaKey) && !evento.shiftKey && !evento.altKey && evento.key.toLowerCase() === 'f') {
      evento.preventDefault();
      this.buscar();
    } else if ((evento.ctrlKey || evento.metaKey) && evento.shiftKey && !evento.altKey && evento.key.toLowerCase() === 'f') {
      evento.preventDefault();
      this.buscarVersiculo();
    } else if (evento.key === 'Escape') this.cerrarLoDeEncima();
  }

  /**
   * Espacio pausa y continúa, ← y → mueven la lectura, y Shift con > o < cambia su velocidad. Escape quita
   * primero lo que se ofreció y después la lectura.
   */
  private teclearAlEscuchar(evento: KeyboardEvent): void {
    const { key, code, shiftKey, ctrlKey, metaKey, altKey } = evento;
    const enOtraCosa = !!this.l.menu() || !!(evento.target as Element).closest('input, select, textarea, [role="separator"]');
    const aLosLados = key === 'ArrowRight' ? 1 : key === 'ArrowLeft' ? -1 : 0;
    // En un teclado en español los dos signos están en la misma tecla; en uno en inglés, en la coma y el punto.
    const conSigno = key === '>' || (shiftKey && code === 'Period') ? 1 : key === '<' || (shiftKey && code === 'Comma') ? -1 : 0;
    if (!enOtraCosa && !altKey && !shiftKey && aLosLados) {
      evento.preventDefault();
      if (ctrlKey || metaKey) this.voz.pasarDeVersiculo(aLosLados);
      else this.voz.saltar(aLosLados);
    } else if (!enOtraCosa && !altKey && !ctrlKey && !metaKey && conSigno) {
      evento.preventDefault();
      this.voz.acelerarUnPaso(conSigno);
    } else if (key === ' ' && !(evento.target as Element).closest('button, input, select, a')) {
      evento.preventDefault();
      this.voz.alternar();
    } else if (key === 'Escape') {
      if (this.l.menu()) this.l.menu.set(null);
      else if (this.voz.ofrecido()) this.voz.ofrecido.set(null);
      else this.voz.parar();
    }
  }

  /** Con Strong en línea, las siglas de lo que se lee si nada de eso tiene números. */
  protected readonly sinStrong = computed(() => {
    const versiones = this.l.columnas();
    return versiones.some(({ id }) => this.l.tieneStrong(id)) ? null : versiones.map(({ sigla }) => sigla);
  });

  protected readonly pantalla = () => innerWidth;
  protected readonly deEstudio = DE_ESTUDIO;
  protected readonly anchoInicial = PANEL;
  protected readonly rielInicial = RIEL;

  /** Cierra una cosa a la vez, de la más reciente a la lectura. */
  private cerrarLoDeEncima(): void {
    if (this.l.menu()) {
      const boton = this.pagina.querySelector<HTMLElement>('[data-menu][aria-expanded="true"]');
      this.l.menu.set(null);
      boton?.focus();
    } else if (this.l.globo()) this.l.cerrarGlobo();
    else if (this.l.panel()) this.l.panel.set(null);
    else this.l.soltar();
  }

  protected alTocarFuera({ target }: Event): void {
    const tocado = target as Element;
    if (this.l.menu() && !tocado.closest('.menu, [data-menu]')) this.l.menu.set(null);
    if (!tocado.closest('.globo')) this.l.cerrarGlobo();
  }
}
