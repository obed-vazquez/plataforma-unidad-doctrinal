import { DOCUMENT, Injectable, effect, inject, signal } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { Idioma } from './idioma';
import { PAGINAS, SITIO, datosDe } from './paginas';

const ALTERNAS = { es: '?lang=es', en: '?lang=en', 'x-default': '' };

/** El título de cada página y lo que de ella leen los buscadores. */
@Injectable()
export class Titulo extends TitleStrategy {
  private readonly pagina = signal('inicio');

  constructor() {
    super();
    const titulo = inject(Title);
    const datos = inject(Meta);
    const documento = inject(DOCUMENT);
    const idioma = inject(Idioma).actual;
    effect(() => {
      const pagina = PAGINAS[this.pagina()];
      titulo.setTitle(pagina[idioma()].titulo);
      for (const [nombre, content] of Object.entries(datosDe(pagina, idioma()))) {
        datos.updateTag(nombre.startsWith('og:') ? { property: nombre, content } : { name: nombre, content });
      }
      for (const [idiomaDelEnlace, consulta] of Object.entries(ALTERNAS)) {
        documento
          .querySelector(`link[hreflang="${idiomaDelEnlace}"]`)
          ?.setAttribute('href', `${SITIO}${pagina.direccion ?? '/'}${consulta}`);
      }
    });
  }

  override updateTitle(estado: RouterStateSnapshot): void {
    this.pagina.set(this.buildTitle(estado) ?? 'inicio');
  }
}
