import { Injectable, signal } from '@angular/core';

/** El tema de toda la plataforma, que guarda compartido/plataforma.js. */
@Injectable({ providedIn: 'root' })
export class Tema {
  private readonly tema = signal(window.UnidadDoctrinal.tema());

  readonly actual = this.tema.asReadonly();

  constructor() {
    window.UnidadDoctrinal.alCambiarTema((tema) => this.tema.set(tema));
  }
}
