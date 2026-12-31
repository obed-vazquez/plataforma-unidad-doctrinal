import { Injectable, effect, signal } from '@angular/core';

/** El tema es el de toda la plataforma: lo guarda y lo comparte compartido/plataforma.js. */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly dark = signal<boolean>(window.UnidadDoctrinal.tema() === 'oscuro');

  constructor() {
    effect(() => {
      const dark = this.dark();
      document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0E1421' : '#F6F8FC');
    });
    window.UnidadDoctrinal.alCambiarTema((tema) => this.dark.set(tema === 'oscuro'));
  }
}
