import { Injectable, signal } from '@angular/core';

/** Las propuestas al árbol y a la línea del tiempo, que guarda compartido/propuestas.js. */
@Injectable({ providedIn: 'root' })
export class Propuestas {
  private readonly almacen = window.UnidadDoctrinal.propuestas;
  private readonly cambios = signal(0);

  constructor() {
    this.almacen.alCambiar(() => this.cambios.update((n) => n + 1));
  }

  /** Lo guardado. Un «computed» que lo pide aquí se actualiza cuando cambia. */
  leer(): PropuestasPlataforma {
    this.cambios();
    return this.almacen;
  }
}
