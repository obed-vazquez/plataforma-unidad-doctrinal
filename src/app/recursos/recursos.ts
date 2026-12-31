import { CUSTOM_ELEMENTS_SCHEMA, ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Barra } from '../plataforma/barra';
import { Idioma } from '../plataforma/idioma';
import { IrA } from '../plataforma/ir-a';

const TEXTOS = {
  es: {
    titulo: 'Recursos',
    texto: 'Herramientas pequeñas para resolver una pregunta concreta.',
    inspiracion: {
      nombre: 'Tabla de inspiración',
      texto: 'Diez posturas sobre el origen del texto bíblico, criterio por criterio.',
    },
  },
  en: {
    titulo: 'Resources',
    texto: 'Small tools that each answer one specific question.',
    inspiracion: {
      nombre: 'Inspiration table',
      texto: 'Ten views on the origin of the biblical text, criterion by criterion.',
    },
  },
};

/** Las herramientas pequeñas, cada una para una pregunta concreta. */
@Component({
  selector: 'app-recursos',
  imports: [Barra, IrA],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-barra actual="recursos" />
    <main>
      <h1>{{ t().titulo }}</h1>
      <p>{{ t().texto }}</p>
      <ul>
        <li>
          <a irA="inspiracion">
            <ud-icono nombre="inspiracion"></ud-icono>
            <b>{{ t().inspiracion.nombre }}</b>
            <small>{{ t().inspiracion.texto }}</small>
          </a>
        </li>
      </ul>
    </main>
  `,
  styles: `
    :host { display: block; }
    main { width: min(1240px, 100%); margin-inline: auto; padding: 124px 48px 96px; }
    h1 { font-size: clamp(36px, 4cqw, 52px); letter-spacing: -.034em; }
    main > p { margin-top: 14px; font-size: 20px; color: var(--texto-2); }

    ul { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(320px, 100%), 1fr)); gap: 16px; margin-top: 40px; }
    li { display: grid; }
    li a {
      display: flex; flex-direction: column; align-items: flex-start; gap: 10px;
      padding: 26px;
      border-radius: 20px;
      background: linear-gradient(180deg, color-mix(in srgb, #2B7FB8 24%, var(--superficie)), var(--superficie) 70%);
      box-shadow: inset 0 0 0 1px var(--linea);
    }
    li a:hover { box-shadow: inset 0 0 0 1.5px var(--oro); }
    ud-icono { --tam: 52px; }
    b { margin-top: 10px; font-size: 21px; letter-spacing: -.015em; }
    small { font-size: 16px; line-height: 1.45; color: var(--texto-2); }

    @container pagina (max-width: 760px) { main { padding: 96px 20px 72px; } }
  `,
})
export class Recursos {
  protected readonly t = inject(Idioma).textos(TEXTOS);
}
