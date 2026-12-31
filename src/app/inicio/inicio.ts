import { HttpClient } from '@angular/common/http';
import { CUSTOM_ELEMENTS_SCHEMA, ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Barra } from '../plataforma/barra';
import { Idioma } from '../plataforma/idioma';
import { IrA } from '../plataforma/ir-a';
import { Tema } from '../plataforma/tema';
import { Circulo, DatosDelCirculo } from './circulo';
import { TEXTOS } from './textos';

const PROPONER_MEJORA =
  'https://docs.google.com/document/d/11AA-q7WJT9KE5S4CMfm4IpKPPTbegSrFdW3qx-4Z5E4/edit';

/** La página de inicio: qué es Unidad Doctrinal y el paso a cada herramienta. */
@Component({
  selector: 'app-inicio',
  imports: [Barra, Circulo, IrA],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './inicio.html',
  styleUrl: './inicio.css',
})
export class Inicio {
  private readonly tema = inject(Tema);

  protected readonly idioma = inject(Idioma).actual;
  protected readonly t = inject(Idioma).textos(TEXTOS);
  protected readonly herramientas = window.UnidadDoctrinal.herramientas;
  protected readonly proponerMejora = PROPONER_MEJORA;
  protected readonly circulo = toSignal(inject(HttpClient).get<DatosDelCirculo>('datos/circulo.json'));

  /** La pantalla de una herramienta, en el idioma y el tema que se están usando. */
  protected imagen(herramienta: string): string {
    return `imagenes/${herramienta}-${this.idioma()}-${this.tema.actual()}.webp`;
  }

  protected bajarA(seccion: HTMLElement): void {
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    seccion.scrollIntoView({ block: 'start', behavior: quieto ? 'auto' : 'smooth' });
  }
}
