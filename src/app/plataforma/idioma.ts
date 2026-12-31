import { Injectable, Signal, computed, effect, signal } from '@angular/core';

/** El idioma de toda la plataforma, que guarda compartido/plataforma.js. */
@Injectable({ providedIn: 'root' })
export class Idioma {
  private readonly idioma = signal(window.UnidadDoctrinal.idioma());

  readonly actual = this.idioma.asReadonly();

  constructor() {
    window.UnidadDoctrinal.alCambiarIdioma((idioma) => this.idioma.set(idioma));
    effect(() => {
      document.documentElement.lang = this.actual();
    });
  }

  /** Los textos de una página en el idioma que se está viendo. */
  textos<T>(porIdioma: Record<IdiomaPlataforma, T>): Signal<T> {
    return computed(() => porIdioma[this.actual()]);
  }
}
