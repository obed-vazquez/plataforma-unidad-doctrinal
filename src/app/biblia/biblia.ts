import { Location } from '@angular/common';
import {
  ChangeDetectionStrategy, Component, DestroyRef, ElementRef, ViewEncapsulation, afterRenderEffect, computed, effect,
  inject, untracked, viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { Barra } from '../plataforma/barra';
import { Idioma } from '../plataforma/idioma';
import { Biblioteca } from './biblioteca';
import { Estudio } from './estudio';
import { Lectura, Menu } from './lectura';
import { Pasaje, buscarLibro, citaDe, direccionDe, leerVersiculos, tituloDe } from './modelo/libros';
import { versionDe } from './modelo/versiones';
import { Acciones } from './piezas/acciones';
import { Busqueda } from './piezas/buscador';
import { colocarJunto } from './piezas/colocar';
import { Dialogos } from './piezas/dialogos';
import { Globo } from './piezas/globo';
import { Lateral } from './piezas/lateral';
import { Marcadores, Recientes } from './piezas/listas';
import { MenuVersion } from './piezas/menu-version';
import { NotaAbierta } from './piezas/nota-abierta';
import { Opciones } from './piezas/opciones';
import { Selector } from './piezas/selector';
import { Texto } from './piezas/texto';
import { Trazo } from './piezas/trazo';
import { TEXTOS } from './textos';

const SEGUNDOS_DE_AVISO = 6;

/**
 * La Biblia: el texto al centro, lo que se tiene a la mano a la izquierda y lo que lo acompaña
 * a la derecha. Cada pasaje tiene su dirección: /bible/john/3/16-18
 */
@Component({
  selector: 'app-biblia',
  imports: [
    Acciones, Barra, Dialogos, Globo, Lateral, Marcadores, MenuVersion, NotaAbierta, Opciones, Recientes, Selector, Texto,
    Trazo,
  ],
  providers: [Lectura, Busqueda],
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Las piezas de la página comparten estos estilos; todos están dentro de «app-biblia».
  encapsulation: ViewEncapsulation.None,
  templateUrl: './biblia.html',
  styleUrls: ['./estilos/pagina.css', './estilos/texto.css', './estilos/menus.css', './estilos/panel.css', './estilos/dialogos.css'],
  host: {
    '[style.--pagina]': 'estudio.ajustes().pagina / 100',
    '[class.con-riel]': 'l.conRiel()',
    '[class.panel-encima]': 'l.panelEncima()',
    '(window:resize)': 'l.pantalla.set(pantalla())',
    '(document:keydown)': 'alTeclear($event)',
    '(document:pointerdown)': 'alTocarFuera($event)',
  },
})
export class Biblia {
  protected readonly l = inject(Lectura);
  protected readonly estudio = inject(Estudio);
  protected readonly t = inject(Idioma).textos(TEXTOS);
  private readonly idioma = inject(Idioma).actual;
  private readonly biblioteca = inject(Biblioteca);
  private readonly router = inject(Router);
  private readonly direccion = inject(Location);
  private readonly pagina = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly menu = viewChild<ElementRef<HTMLElement>>('menu');

  protected readonly version = computed(() => versionDe(this.l.version())!);
  /** «KJV» o «RV1602P, KJV»; de tres en adelante, cuántas son. */
  protected readonly siglas = computed(() => {
    const siglas = this.l.versiones().map((id) => versionDe(id)!.sigla);
    return siglas.length > 2 ? this.t().cuantasVersiones(siglas.length) : siglas.join(', ');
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
      .subscribe(() => this.leerDireccion());

    effect(() => {
      const { libro } = this.l.lugar();
      const versiones = this.l.columnas();
      untracked(() => {
        versiones.forEach(({ id }) => void this.biblioteca.pedir(id, libro));
        void this.biblioteca.pedirReferencias(libro);
      });
    });

    const titulo = inject(Title);
    effect(() => titulo.setTitle(`${this.l.titulo()} (${this.version().sigla}) | Unidad Doctrinal`));

    effect((alLimpiar) => {
      if (!this.l.aviso()) return;
      const espera = setTimeout(() => this.l.aviso.set(null), SEGUNDOS_DE_AVISO * 1000);
      alLimpiar(() => clearTimeout(espera));
    });

    afterRenderEffect(() => {
      const abierto = this.l.menu();
      const caja = this.menu()?.nativeElement;
      const boton = [...this.pagina.querySelectorAll(`[data-menu="${abierto}"]`)].find((uno) => uno.getClientRects().length);
      if (caja && boton) colocarJunto(caja, boton, this.estudio.ajustes().pagina);
    });

    const ancha = matchMedia('(min-width: 900px)');
    const medir = () => this.l.ancha.set(ancha.matches);
    medir();
    ancha.addEventListener('change', medir);
    inject(DestroyRef).onDestroy(() => ancha.removeEventListener('change', medir));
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
    const pedida = queryParams['v'] ? this.l.reconocerVersion(String(queryParams['v'])) : null;
    if (pedida) this.l.leerEn(pedida.id);

    const [primero] = pasaje.versiculos;
    const sigue = this.retomar && !primero && lectura.libro === pasaje.libro && lectura.capitulo === numero;
    this.l.soltar();
    this.l.comparados.set(null);
    this.l.lugar.set({ libro: pasaje.libro, capitulo: numero });
    this.l.enfocados.set(pasaje.versiculos);
    this.l.colocar.set({ versiculo: primero ?? (sigue ? arriba : 0), centro: !!primero });
    if (!sigue) this.estudio.cambiar({ arriba: primero ?? 0 });
    this.estudio.visitar({ ...pasaje, version: this.l.version() });

    const regreso = this.l.regreso();
    if (regreso?.libro === pasaje.libro && regreso.capitulo === numero) this.l.regreso.set(null);

    // La versión de un enlace compartido se lee una vez; después se puede cambiar.
    if (pedida || this.router.url !== direccionDe(pasaje)) this.direccion.replaceState(direccionDe(pasaje));
    if (pedida?.falta) this.l.aviso.set({ texto: this.t().seCompartioEn(pedida.falta, this.version().sigla) });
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

  protected alternarMenu(menu: Menu): void {
    this.l.alternarMenu(menu);
  }

  protected alTeclear(evento: KeyboardEvent): void {
    if (this.l.dialogo()) return;
    if ((evento.ctrlKey || evento.metaKey) && !evento.shiftKey && !evento.altKey && evento.key.toLowerCase() === 'f') {
      evento.preventDefault();
      this.buscar();
    } else if (evento.key === 'Escape') this.cerrarLoDeEncima();
  }

  protected readonly pantalla = () => innerWidth;

  /** Cierra una cosa a la vez, de la más reciente a la lectura. */
  private cerrarLoDeEncima(): void {
    if (this.l.menu()) {
      const boton = this.pagina.querySelector<HTMLElement>('[data-menu][aria-expanded="true"]');
      this.l.menu.set(null);
      boton?.focus();
    } else if (this.l.globo()) this.l.globo.set(null);
    else if (this.l.panel() !== 'versiculo') {
      this.l.panel.set('versiculo');
      this.l.encima.set(false);
    } else if (this.l.encima() && this.l.panelEncima()) this.l.encima.set(false);
    else this.l.soltar();
  }

  protected alTocarFuera({ target }: Event): void {
    const tocado = target as Element;
    if (this.l.menu() && !tocado.closest('.menu, [data-menu]')) this.l.menu.set(null);
    if (this.l.globo() && !tocado.closest('.globo, [data-abre]')) this.l.globo.set(null);
  }
}
