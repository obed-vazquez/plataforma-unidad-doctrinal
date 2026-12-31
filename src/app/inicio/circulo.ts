import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, input, signal } from '@angular/core';
import { Idioma } from '../plataforma/idioma';

/** Lo que arma scripts/prepara.mjs a partir de los datos del árbol. */
export interface DatosDelCirculo {
  ramas: { color: string; trazo: string; finales: string }[];
  tradiciones: Tradicion[];
}

export interface Tradicion {
  id: string;
  corto: Record<IdiomaPlataforma, string>;
  frase: Record<IdiomaPlataforma, string>;
  trazo: string;
  finales: string;
  pasos: { d: string; x: number; y: number; nivel: number; final: boolean }[];
}

const TEXTOS = {
  es: {
    imagen: 'El árbol completo de posturas en círculo, con el camino de una tradición iluminado',
    // El nombre de la tradición va en medio.
    camino: ['Así se ve el camino de ', ' dentro del árbol de posturas'],
    detener: 'Detener el cambio de tradición',
    seguir: 'Ver las demás tradiciones',
  },
  en: {
    imagen: 'The full tree of postures as a circle, with the path of one tradition lit up',
    camino: ['This is the path of ', ' within the tree of postures'],
    detener: 'Stop switching traditions',
    seguir: 'See the other traditions',
  },
};

const SEGUNDOS_POR_TRADICION = 7;
const MS_POR_NIVEL = 110;

/** El árbol completo en círculo, que va encendiendo el camino de cada tradición. */
@Component({
  selector: 'app-circulo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './circulo.html',
  styleUrl: './circulo.css',
})
export class Circulo {
  readonly datos = input<DatosDelCirculo>();

  protected readonly idioma = inject(Idioma).actual;
  protected readonly t = inject(Idioma).textos(TEXTOS);

  private readonly turno = signal(0);
  protected readonly enMarcha = signal(!matchMedia('(prefers-reduced-motion: reduce)').matches);

  protected readonly tradicion = computed(() => {
    const tradiciones = this.datos()?.tradiciones;
    return tradiciones?.[this.turno() % tradiciones.length];
  });

  constructor() {
    const reloj = setInterval(() => {
      if (this.enMarcha() && this.datos() && !document.hidden) this.siguiente();
    }, SEGUNDOS_POR_TRADICION * 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(reloj));
  }

  protected alternar(): void {
    this.enMarcha.update((enMarcha) => !enMarcha);
    if (this.enMarcha()) this.siguiente();
  }

  /** El camino se dibuja desde el centro, un nivel tras otro. */
  protected retraso(nivel: number, extra = 0): string {
    return `${nivel * MS_POR_NIVEL + extra}ms`;
  }

  private siguiente(): void {
    this.turno.update((turno) => turno + 1);
  }
}
