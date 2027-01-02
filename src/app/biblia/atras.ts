import { Location } from '@angular/common';
import { DestroyRef, Injectable, inject } from '@angular/core';

/** El botón de regresar cierra primero lo que está encima del texto (compartido/atras.js). */
@Injectable()
export class Atras {
  private readonly direccion = inject(Location);
  private readonly atras = window.UnidadDoctrinal.atras;

  constructor() {
    inject(DestroyRef).onDestroy(this.atras.usar());
  }

  /** Cambia la dirección sin agregar un paso al historial. */
  poner(direccion: string): void {
    this.atras.poner(this.direccion.prepareExternalUrl(direccion));
  }

  /** Cómo se cierra cada cosa abierta, de la de abajo a la de encima. */
  hay(abiertas: (() => void)[]): void {
    this.atras.hay(abiertas);
  }

  /** Abre otro pasaje sin dejar en medio los pasos de lo que estaba abierto. */
  alAbrir(abrir: () => Promise<unknown>): Promise<void> {
    return this.atras.alAbrir(abrir);
  }

  /** Al volver de otra página se puede llegar al paso de algo que ya no está abierto. */
  limpiar(): void {
    this.atras.limpiar();
  }
}
