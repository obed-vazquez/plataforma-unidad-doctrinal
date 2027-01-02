import { DestroyRef, Directive, ElementRef, Injector, afterNextRender, effect, inject, untracked } from '@angular/core';
import { Lectura, lugarDe } from '../lectura';
import { Lugar, mismoLugar } from '../modelo/libros';
import { Freno } from './freno';

/** En pantallas: lo que debe haber antes y después de lo que se ve, y desde dónde un capítulo ya sobra. */
const HAYA = 1;
const SOBRA = 1.5;
/** Al seleccionar de un capítulo a otro no se quita ninguno, y tampoco se agregan sin fin. */
const MUCHOS = 7;
/** El que se lee cambia cuando de él solo queda esto arriba, o cuando su principio baja hasta aquí. */
const QUEDA = 0.25;
const BAJA = 0.5;
/** Lo que hay que mover el texto para que se note que alguien lo recorre. */
const MOVIDO = 24;
/** Donde cambiar lo de arriba detendría el texto, se espera a que lleve este tiempo quieto. */
const QUIETO = 160;

/**
 * Los capítulos van uno tras otro. Solo uno es el que se lee; el anterior y el siguiente ya están
 * puestos arriba y abajo de él, y al llegar a uno de ellos pasa a ser el que se lee.
 */
@Directive({ selector: '[appSeguidos]' })
export class Seguidos {
  private readonly l = inject(Lectura);
  private readonly freno = inject(Freno);
  private readonly injector = inject(Injector);
  private readonly rollo = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /** Safari detiene el impulso del dedo cuando la página mueve el texto; los demás lo continúan. */
  private readonly sigueEnMarcha = CSS.supports('overflow-anchor', 'auto');
  /** Dónde quedó el capítulo al abrirlo: mientras siga ahí, es el que se lee aunque sea muy corto. */
  private puesto: number | null = null;
  private movido = -Infinity;
  /** Lo primero que se ve, y a qué altura. */
  private fijo: { uno: Element; altura: number; arriba: number } | null = null;
  private cuadro = 0;
  /** Los que han pasado desde que se colocó el texto. */
  private cuadros = 0;
  private espera = 0;
  private cambiando = false;

  constructor() {
    const alRodar = () => {
      this.movido = performance.now();
      this.revisar();
    };
    this.rollo.addEventListener('scroll', alRodar, { passive: true });
    const alMedir = new ResizeObserver(() => {
      this.sostener();
      this.revisar();
    });
    alMedir.observe(this.rollo);
    afterNextRender(() => alMedir.observe(this.rollo.querySelector('.hoja')!));
    inject(DestroyRef).onDestroy(() => {
      this.rollo.removeEventListener('scroll', alRodar);
      alMedir.disconnect();
      cancelAnimationFrame(this.cuadro);
      clearTimeout(this.espera);
    });

    effect(() => {
      if (this.l.colocar()) return;
      this.l.saltos();
      afterNextRender(
        () => {
          this.puesto = this.alturaDelQueSeLee();
          this.cuadros = 0;
          this.fijo = null;
          this.revisar();
        },
        { injector: this.injector },
      );
    });

    // Al abrir un capítulo, o cuando llega el texto de uno de los de al lado.
    effect(() => {
      if (this.l.colocar() || !this.l.seguidos() || this.l.estado() !== 'listo') return;
      const { antes, despues } = this.faltan();
      [antes, despues].forEach((lugar) => lugar && this.l.completo(lugar));
      this.l.lugar();
      this.revisar();
    });
  }

  /** Una vez por cuadro, con lo que ya se ve en la pantalla. */
  private revisar(): void {
    this.cuadro ||= requestAnimationFrame(() => {
      this.cuadro = 0;
      this.sostener();
      // Primero se ve lo que se abrió, y después se agrega lo de los lados.
      const colocado = this.cuadros++ >= 2;
      if (colocado) {
        this.cualSeLee();
        this.completar();
      }
      this.fijar();
      if (!colocado) this.revisar();
    });
  }

  private fijar(): void {
    const marco = this.rollo.getBoundingClientRect();
    const desde = marco.top + parseFloat(getComputedStyle(this.rollo).paddingTop) - 2;
    const partes = [...this.rollo.querySelectorAll('h1, [data-v]')];
    // Recién abierto importa el versículo al que se fue; después, el primero que se ve desde su principio.
    const buscado = this.puesto !== null ? this.rollo.querySelector('.actual .enfocado') : null;
    const entero = partes.find((uno) => uno.getBoundingClientRect().top >= desde);
    const primero =
      buscado ??
      (entero && entero.getBoundingClientRect().top < marco.bottom ? entero : partes.find((uno) => uno.getBoundingClientRect().bottom > desde));
    this.fijo = primero ? { uno: primero, altura: primero.getBoundingClientRect().top, arriba: this.rollo.scrollTop } : null;
  }

  /** Si cambia el tamaño de lo de arriba, como al llegar la letra o al girar el teléfono, lo primero que se ve no se mueve. */
  private sostener(): void {
    const { fijo } = this;
    // Quien ya movió el texto en este cambio, como al pellizcarlo, sabe a dónde lo lleva.
    if (!fijo?.uno.isConnected || this.cambiando || this.freno.frenando || Math.abs(fijo.arriba - this.rollo.scrollTop) > 1) return;
    const movido = fijo.uno.getBoundingClientRect().top - fijo.altura;
    if (Math.abs(movido) > 1) this.rollo.scrollTop += movido;
    fijo.arriba = this.rollo.scrollTop;
  }

  private faltan(): { antes: Lugar | null; despues: Lugar | null } {
    const puestos = this.l.capitulos();
    return { antes: this.l.vecinosDe(puestos[0]).anterior, despues: this.l.vecinosDe(puestos.at(-1)!).siguiente };
  }

  private seccion(lugar: Lugar): HTMLElement | null {
    return this.rollo.querySelector(`[data-capitulo="${lugarDe(lugar)}"]`);
  }

  private alturaDelQueSeLee(): number | null {
    return this.seccion(untracked(this.l.lugar))?.getBoundingClientRect().top ?? null;
  }

  private cualSeLee(): void {
    if (this.l.colocar() || !this.l.seguidos()) return;
    const ahora = this.alturaDelQueSeLee();
    if (ahora === null || (this.puesto !== null && Math.abs(ahora - this.puesto) < MOVIDO)) return;
    this.puesto = null;
    const marco = this.rollo.getBoundingClientRect();
    const lugares = this.l.capitulos();
    const cajas = lugares.map((lugar) => this.seccion(lugar)?.getBoundingClientRect());
    let i = lugares.findIndex((lugar) => mismoLugar(lugar, this.l.lugar()));
    const empezo = i;
    while (cajas[i + 1] && cajas[i]!.bottom < marco.top + marco.height * QUEDA) i++;
    if (i === empezo) while (cajas[i - 1] && cajas[i]!.top > marco.top + marco.height * BAJA) i--;
    if (i !== empezo) this.l.pasarA(lugares[i]);
  }

  /** Agrega el capítulo que haga falta y quita los que ya quedaron lejos. */
  private completar(): void {
    if (this.cambiando || this.l.colocar() || !this.l.seguidos() || this.l.estado() !== 'listo') return;
    const puestos = this.l.capitulos();
    const [primera, ultima] = [this.seccion(puestos[0]), this.seccion(puestos.at(-1)!)];
    if (!primera || !ultima) return;
    const marco = this.rollo.getBoundingClientRect();
    const actual = puestos.findIndex((lugar) => mismoLugar(lugar, this.l.lugar()));
    const { antes, despues } = this.faltan();
    const seleccionando = !!this.l.parte() || !getSelection()?.isCollapsed;
    const caben = puestos.length < MUCHOS;

    // Mientras el freno lo lleva solo se agrega abajo: si el que sigue es corto, sin otro después su título no llega hasta arriba.
    const { frenando } = this.freno;
    const quedan = seleccionando || frenando
      ? puestos
      : puestos.filter((lugar, i) => {
          if (Math.abs(i - actual) <= 1) return true;
          const { top, bottom } = this.seccion(lugar)!.getBoundingClientRect();
          return Math.max(marco.top - bottom, top - marco.bottom) < marco.height * SOBRA;
        });
    // Si ya se quitó uno de un lado, de ese lado no falta ninguno.
    const faltaAntes = !frenando && caben && quedan[0] === puestos[0] && (!actual || marco.top - primera.getBoundingClientRect().top < marco.height * HAYA);
    const faltaDespues =
      caben && quedan.at(-1) === puestos.at(-1) && (actual === puestos.length - 1 || ultima.getBoundingClientRect().bottom - marco.bottom < marco.height * HAYA);

    const abajo = faltaDespues && despues && this.l.completo(despues) ? [despues] : [];
    let nuevos = [...quedan, ...abajo];
    const arriba = faltaAntes && antes && this.l.completo(antes) ? [antes] : [];
    const cambiaArriba = arriba.length > 0 || quedan[0] !== puestos[0];
    if (cambiaArriba && !this.sigueEnMarcha && performance.now() - this.movido < QUIETO) {
      clearTimeout(this.espera);
      this.espera = window.setTimeout(() => this.revisar(), QUIETO);
      if (!abajo.length) return;
      nuevos = [...puestos, ...abajo];
    } else nuevos = [...arriba, ...nuevos];
    if (nuevos.length === puestos.length && nuevos.every((lugar, i) => lugar === puestos[i])) return;
    this.poner(nuevos, nuevos[0] !== puestos[0]);
  }

  /** Lo que se está viendo no se mueve, aunque cambie lo que tiene arriba. */
  private poner(lugares: Lugar[], cambiaArriba: boolean): void {
    this.cambiando = true;
    const marco = this.rollo.getBoundingClientRect();
    const fijo = lugares
      .map((lugar) => this.seccion(lugar))
      .find((seccion) => seccion && seccion.getBoundingClientRect().bottom > marco.top);
    const antes = fijo?.getBoundingClientRect().top ?? 0;
    this.l.capitulos.set(lugares);
    afterNextRender(
      () => {
        if (fijo && cambiaArriba) this.rollo.scrollTop += fijo.getBoundingClientRect().top - antes;
        this.cambiando = false;
        this.fijar();
      },
      { injector: this.injector },
    );
  }
}
