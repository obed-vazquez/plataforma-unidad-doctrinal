import { DestroyRef, Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { Biblioteca } from './biblioteca';
import { Lectura } from './lectura';
import { Lugar } from './modelo/libros';

export const VELOCIDADES = [0.75, 1, 1.25, 1.5];

/**
 * La lectura en voz alta de un capítulo que ya tiene su audio. Mientras se escucha, lo demás de la
 * página se queda quieto: un clic en un versículo solo ofrece seguir desde ahí.
 */
@Injectable()
export class Voz {
  private readonly l = inject(Lectura);
  private readonly biblioteca = inject(Biblioteca);
  private readonly audio = new Audio();

  /** En qué segundo empieza cada versículo del capítulo abierto, si tiene audio. Con varias versiones a la vez se lee la primera. */
  readonly desde = computed(() => this.biblioteca.audio(this.l.version(), this.l.lugar()));
  readonly activa = signal(false);
  readonly sonando = signal(false);
  readonly versiculo = signal(0);
  readonly velocidad = signal(1);
  /** El versículo que se tocó, y dónde: ahí se ofrece seguir la lectura. */
  readonly ofrecido = signal<{ versiculo: number; x: number; y: number } | null>(null);

  constructor() {
    effect(() => {
      const [version, lugar] = [this.l.version(), this.l.lugar()];
      untracked(() => {
        // Al cambiar de capítulo o de versión se calla, a menos que sea la lectura la que pasó al que sigue.
        if (this.activa() && this.siguiendo !== this.clave(version, lugar)) this.parar();
        void this.biblioteca.pedirAudios(version);
      });
    });
    // Al pasar al capítulo que sigue, empieza en cuanto llega su audio.
    effect(() => {
      if (this.desde() && this.siguiendo === this.clave(this.l.version(), this.l.lugar())) untracked(() => this.leerDesde(1));
    });

    this.audio.addEventListener('timeupdate', () => this.seguir());
    this.audio.addEventListener('play', () => this.sonando.set(true));
    this.audio.addEventListener('pause', () => this.sonando.set(false));
    this.audio.addEventListener('ended', () => this.pasarAlQueSigue());
    this.audio.addEventListener('error', () => this.parar());
    inject(DestroyRef).onDestroy(() => this.parar());
  }

  private siguiendo: string | null = null;
  private clave(version: string, { libro, capitulo }: Lugar): string {
    return `${version}/${libro}-${capitulo}`;
  }

  /** Empieza a leer en un versículo, o salta a él. */
  leerDesde(versiculo: number): void {
    const segundo = this.desde()?.[versiculo - 1];
    if (segundo === undefined) return;
    this.siguiendo = null;
    this.ofrecido.set(null);
    if (!this.activa()) {
      this.l.soltar();
      this.l.menu.set(null);
      this.l.panel.set(null);
      this.l.globo.set(null);
      getSelection()?.removeAllRanges();
      this.activa.set(true);
    }
    const ruta = this.biblioteca.rutaDeAudio(this.l.version(), this.l.lugar());
    if (this.audio.getAttribute('src') !== ruta) this.audio.src = ruta;
    this.audio.currentTime = segundo;
    this.audio.playbackRate = this.velocidad();
    this.versiculo.set(versiculo);
    void this.audio.play().catch(() => this.sonando.set(false));
  }

  /** Desde lo que está elegido, o desde el principio. */
  empezar(): void {
    const [elegido = 1] = this.l.elegidos();
    this.leerDesde(this.desde()?.[elegido - 1] === undefined ? 1 : elegido);
  }

  alternar(): void {
    this.ofrecido.set(null);
    if (this.audio.paused) void this.audio.play().catch(() => this.sonando.set(false));
    else this.audio.pause();
  }

  cambiarVelocidad(): void {
    const cual = VELOCIDADES[(VELOCIDADES.indexOf(this.velocidad()) + 1) % VELOCIDADES.length];
    this.velocidad.set(cual);
    this.audio.playbackRate = cual;
  }

  parar(): void {
    this.siguiendo = null;
    this.audio.pause();
    this.ofrecido.set(null);
    this.activa.set(false);
  }

  /** Un clic no detiene la lectura: ofrece seguir desde ese versículo. */
  ofrecer(versiculo: number, x: number, y: number): void {
    const puede = this.desde()?.[versiculo - 1] !== undefined;
    this.ofrecido.set(puede ? { versiculo, x, y } : null);
  }

  private seguir(): void {
    const segundo = this.audio.currentTime + 0.05;
    const cual = (this.desde() ?? []).filter((empieza) => empieza <= segundo).length;
    if (this.activa() && cual) this.versiculo.set(cual);
  }

  private pasarAlQueSigue(): void {
    const { siguiente } = this.l.vecinos();
    const version = this.l.version();
    if (!siguiente || !this.biblioteca.audio(version, siguiente)) return this.parar();
    this.siguiendo = this.clave(version, siguiente);
    this.l.abrir({ ...siguiente, versiculos: [] });
  }
}
