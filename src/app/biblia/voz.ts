import { DestroyRef, Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { Biblioteca } from './biblioteca';
import { Lectura } from './lectura';
import { Lugar, claveDe, deClave, mismoLugar } from './modelo/libros';

export const VELOCIDADES = [0.75, 1, 1.25, 1.5, 2];
/** La que toma mientras se deja el dedo puesto. */
const AL_DOBLE = 2;
/** Lo que adelantan o regresan dos toques, en segundos. */
const SALTO = 10;

type Senal = 'doble' | 'fija' | 'adelanta' | 'regresa' | 'velocidad';

/**
 * La lectura en voz alta de un capítulo que ya tiene su audio. Mientras se escucha, lo demás de la
 * página se queda quieto: un clic en un versículo solo ofrece seguir desde ahí.
 */
@Injectable()
export class Voz {
  private readonly l = inject(Lectura);
  private readonly biblioteca = inject(Biblioteca);
  private readonly audio = new Audio();

  /** El capítulo que se escucha. Recorrer el texto hasta otro no lo cambia. */
  private readonly suLugar = signal<Lugar | null>(null);
  readonly lugar = computed(() => this.suLugar() ?? this.l.lugar());
  /** En qué segundo empieza cada versículo del capítulo, si tiene audio; vacío si solo se escucha completo. Con varias versiones a la vez se lee la primera. */
  readonly desde = computed(() => this.segundosDe(this.lugar()));
  readonly activa = signal(false);
  readonly sonando = signal(false);
  readonly versiculo = signal(0);
  readonly clave = computed(() => claveDe(this.lugar().libro, this.lugar().capitulo, this.versiculo()));
  readonly velocidad = signal(1);
  /** El versículo que se tocó, y dónde: ahí se ofrece seguir la lectura. */
  readonly ofrecido = signal<{ clave: string; versiculo: number; x: number; y: number } | null>(null);

  constructor() {
    effect(() => {
      const version = this.l.version();
      this.l.saltos();
      untracked(() => {
        // Al abrir otro pasaje o cambiar de versión se calla.
        if (this.activa()) this.parar();
        void this.biblioteca.pedirAudios(version);
      });
    });

    this.audio.addEventListener('timeupdate', () => this.seguir());
    this.audio.addEventListener('play', () => this.sonando.set(true));
    this.audio.addEventListener('pause', () => this.sonando.set(false));
    this.audio.addEventListener('ended', () => this.pasarAlQueSigue());
    this.audio.addEventListener('error', () => this.parar());
    inject(DestroyRef).onDestroy(() => this.parar());
  }

  private segundosDe(lugar: Lugar): number[] | null {
    return this.biblioteca.audio(this.l.version(), lugar);
  }

  /** En qué segundo empieza un versículo. El primero, desde el principio, aunque de los demás no se sepa. */
  private segundoDe(clave: string): number | undefined {
    const { versiculos: [versiculo], ...lugar } = deClave(clave);
    const segundos = this.segundosDe(lugar);
    return segundos?.length === 0 && versiculo === 1 ? 0 : segundos?.[versiculo - 1];
  }

  /** La lectura se puede empezar en ese versículo. */
  tiene(clave: string): boolean {
    return this.segundoDe(clave) !== undefined;
  }

  /** Los únicos versículos que se leen, si se pidió leer solo lo elegido. Al saltar a otro sigue la lectura normal. */
  private solo: string[] = [];

  /** Se sabe dónde empieza y dónde termina cada uno. */
  puedeLeerSolo(claves: string[]): boolean {
    return claves.length > 0 && claves.every((clave) => !!this.segundosDe(deClave(clave))?.length);
  }

  /** Lee nada más esos versículos, aunque no estén juntos, y se calla. */
  leerSolo(claves: string[]): void {
    this.leerDesde(claves[0]);
    this.solo = [...claves];
  }

  /** Se pasó de uno de los que se pidieron: va al que sigue o se calla. */
  private pasarAlSiguienteDeLosElegidos(desde: string): void {
    const claves = this.solo;
    const siguiente = claves[claves.indexOf(desde) + 1];
    if (!siguiente) return this.parar();
    this.leerDesde(siguiente);
    this.solo = claves;
  }

  /** Empieza a leer en un versículo, o salta a él, aunque sea de otro capítulo. */
  leerDesde(clave: string): void {
    this.solo = [];
    const { versiculos: [versiculo], ...lugar } = deClave(clave);
    const segundo = this.segundoDe(clave);
    if (segundo === undefined) return;
    this.ofrecido.set(null);
    if (!this.activa()) {
      this.l.soltar();
      this.l.menu.set(null);
      this.l.panel.set(null);
      this.l.globo.set(null);
      getSelection()?.removeAllRanges();
      this.activa.set(true);
    }
    this.suLugar.set(lugar);
    const ruta = this.biblioteca.rutaDeAudio(this.l.version(), lugar);
    if (this.audio.getAttribute('src') !== ruta) this.audio.src = ruta;
    this.audio.currentTime = segundo;
    this.audio.playbackRate = this.velocidad();
    // Sin los segundos de cada versículo no se sabe cuál se escucha: no se señala ninguno.
    this.versiculo.set(this.segundosDe(lugar)!.length ? versiculo : 0);
    void this.audio.play().catch(() => this.sonando.set(false));
  }

  /** Desde lo que está elegido, o desde el principio del capítulo que se lee. */
  empezar(): void {
    const { libro, capitulo } = this.l.lugar();
    const elegido = this.l.elegidos().find((clave) => mismoLugar(deClave(clave), this.l.lugar()));
    this.leerDesde(elegido && this.tiene(elegido) ? elegido : claveDe(libro, capitulo, 1));
  }

  alternar(): void {
    this.ofrecido.set(null);
    if (this.audio.paused) void this.audio.play().catch(() => this.sonando.set(false));
    else this.audio.pause();
  }

  cambiarVelocidad(): void {
    // La que se dejó fija con el dedo regresa a la de antes.
    if (this.deAntes) return this.ponerVelocidad(this.deAntes);
    this.ponerVelocidad(VELOCIDADES[(VELOCIDADES.indexOf(this.velocidad()) + 1) % VELOCIDADES.length]);
  }

  /** La que sigue hacia arriba o hacia abajo. Al llegar a la última se queda en ella. */
  acelerarUnPaso(sentido: 1 | -1): void {
    const cual = VELOCIDADES[VELOCIDADES.indexOf(this.velocidad()) + sentido] ?? this.velocidad();
    this.ponerVelocidad(cual);
    this.senalar('velocidad', cual);
  }

  private ponerVelocidad(cual: number): void {
    this.deAntes = 0;
    this.fija = false;
    this.velocidad.set(cual);
    this.audio.playbackRate = cual;
  }

  // ------------------------------------------------ con el dedo ---

  /** La que llevaba antes de acelerarla; 0 si no está acelerada. */
  private deAntes = 0;
  private fija = false;
  /** Lo que acaba de hacer el dedo o el teclado, para decirlo un momento. */
  readonly senal = signal<{ que: Senal; cuanto: number } | null>(null);
  private quitarSenal = 0;

  private senalar(que: Senal, cuanto = 0): void {
    clearTimeout(this.quitarSenal);
    this.senal.set({ que, cuanto });
    if (que !== 'doble') this.quitarSenal = window.setTimeout(() => this.senal.set(null), 900);
  }

  /** Mientras se deja el dedo puesto. */
  acelerar(): void {
    this.ofrecido.set(null);
    const antes = this.deAntes || this.velocidad();
    this.ponerVelocidad(AL_DOBLE);
    this.deAntes = antes;
    this.senalar('doble');
  }

  /** Sigue al doble aunque se levante el dedo. */
  fijarVelocidad(): void {
    if (this.fija) return;
    this.fija = true;
    this.senalar('fija');
  }

  soltarVelocidad(): void {
    if (this.fija) return;
    this.ponerVelocidad(this.deAntes || this.velocidad());
    this.senal.set(null);
  }

  /** Adelanta o regresa unos segundos. Después del final sigue el otro capítulo. */
  saltar(sentido: 1 | -1): void {
    this.ofrecido.set(null);
    this.senalar(sentido > 0 ? 'adelanta' : 'regresa', SALTO);
    const segundo = this.audio.currentTime + sentido * SALTO;
    if (segundo >= this.audio.duration) return this.pasarAlQueSigue();
    this.audio.currentTime = Math.max(0, segundo);
    this.seguir();
  }

  /** Va al versículo que sigue o al anterior, también de un capítulo a otro. */
  pasarDeVersiculo(sentido: 1 | -1): void {
    const { libro, capitulo } = this.lugar();
    const desde = this.desde() ?? [];
    let cual = this.versiculo() + sentido;
    // Uno que la lectura no trae empieza donde el que le sigue.
    while (desde[cual - 1] !== undefined && desde[cual - 1] === desde[cual]) cual += sentido;
    if (cual >= 1 && cual <= desde.length) return this.leerDesde(claveDe(libro, capitulo, cual));
    const vecino = this.l.vecinosDe(this.lugar())[sentido > 0 ? 'siguiente' : 'anterior'];
    const suyos = vecino && this.segundosDe(vecino);
    if (suyos) this.leerDesde(claveDe(vecino.libro, vecino.capitulo, sentido > 0 ? 1 : suyos.length || 1));
  }

  parar(): void {
    this.solo = [];
    if (this.deAntes) this.ponerVelocidad(this.deAntes);
    this.senal.set(null);
    this.audio.pause();
    this.ofrecido.set(null);
    this.activa.set(false);
    this.suLugar.set(null);
  }

  /** Un clic no detiene la lectura: ofrece seguir desde ese versículo. */
  ofrecer(clave: string | undefined, x: number, y: number): void {
    this.ofrecido.set(clave && this.tiene(clave) ? { clave, versiculo: deClave(clave).versiculos[0], x, y } : null);
  }

  private seguir(): void {
    const segundo = this.audio.currentTime + 0.05;
    const cual = (this.desde() ?? []).filter((empieza) => empieza <= segundo).length;
    if (!this.activa() || !cual) return;
    const antes = this.clave();
    const { libro, capitulo } = this.lugar();
    if (this.solo.length && !this.solo.includes(claveDe(libro, capitulo, cual))) return this.pasarAlSiguienteDeLosElegidos(antes);
    this.versiculo.set(cual);
  }

  private pasarAlQueSigue(): void {
    if (this.solo.length) return this.pasarAlSiguienteDeLosElegidos(this.clave());
    const { siguiente } = this.l.vecinosDe(this.lugar());
    if (!siguiente || !this.segundosDe(siguiente)) return this.parar();
    this.leerDesde(claveDe(siguiente.libro, siguiente.capitulo, 1));
  }
}
