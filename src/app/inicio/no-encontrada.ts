import { CUSTOM_ELEMENTS_SCHEMA, ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Barra } from '../plataforma/barra';
import { Idioma } from '../plataforma/idioma';

const TEXTOS = {
  es: {
    titulo: 'Esta página no existe',
    texto: 'Puede que la dirección haya cambiado o que le falte una letra.',
    volver: 'Ir a la página de inicio',
  },
  en: {
    titulo: 'This page does not exist',
    texto: 'The address may have changed, or it may be missing a letter.',
    volver: 'Go to the home page',
  },
};

/** Una dirección que no existe lo dice y ofrece volver al inicio. */
@Component({
  selector: 'app-no-encontrada',
  imports: [Barra, RouterLink],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-barra actual="inicio" />
    <main>
      <h1>{{ t().titulo }}</h1>
      <p>{{ t().texto }}</p>
      <a class="boton principal" routerLink="/">{{ t().volver }}</a>
    </main>
  `,
  styles: `
    :host { display: block; }
    main { width: min(1240px, 100%); margin-inline: auto; padding: 124px 48px 96px; }
    h1 { font-size: clamp(36px, 4cqw, 52px); letter-spacing: -.034em; }
    p { margin: 14px 0 32px; font-size: 20px; color: var(--texto-2); }

    @container pagina (max-width: 760px) { main { padding: 96px 20px 72px; } }
  `,
})
export class NoEncontrada {
  protected readonly t = inject(Idioma).textos(TEXTOS);
}
