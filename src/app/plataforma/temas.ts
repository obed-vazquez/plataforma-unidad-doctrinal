import { Injectable, effect, signal } from '@angular/core';
// Los que no se sugieren de entrada. Quien revisa los cambia desde la página de revisión.
import BLOQUEADOS from './temas-bloqueados.json';

const CLAVE = 'unidad-doctrinal.revision.temas';
const llave = (tema: string) => tema.trim().toLowerCase();
const DE_ENTRADA = new Set(BLOQUEADOS.map(llave));

/** Cuáles temas de los documentos pueden sugerirse como tópicos al leer la Biblia. */
@Injectable({ providedIn: 'root' })
export class Temas {
  /** Lo que cambió quien revisa: «true» si no debe sugerirse. */
  private readonly cambiados = signal<Record<string, boolean>>(leerCambiados());

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(CLAVE, JSON.stringify(this.cambiados()));
      } catch {
        // Se conserva mientras la página esté abierta.
      }
    });
  }

  bloqueado(tema: string): boolean {
    return this.cambiados()[llave(tema)] ?? DE_ENTRADA.has(llave(tema));
  }

  bloquear(tema: string, si: boolean): void {
    this.cambiados.update((antes) => ({ ...antes, [llave(tema)]: si }));
  }
}

function leerCambiados(): Record<string, boolean> {
  try {
    return JSON.parse(localStorage.getItem(CLAVE) ?? '{}') ?? {};
  } catch {
    return {};
  }
}
