import { ChangeDetectionStrategy, Component, ElementRef, computed, effect, inject, input, linkedSignal, resource } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { Biblioteca } from '../biblioteca';
import { Lectura } from '../lectura';
import { Pasaje, citaDe, deClave } from '../modelo/libros';
import { TEXTOS } from '../textos';
import { Trazo } from './trazo';

/** Hasta cuántas se abren solas: las que puede tener un versículo. Si son más, se abren una por una o todas juntas. */
const SE_ABREN = 8;

interface Referencia {
  pasaje: Pasaje;
  cita: string;
  texto: string;
}

/** Las referencias de un versículo con su texto, en la versión que se lee. Cada cita lleva a su pasaje. */
@Component({
  selector: 'app-referencias-de',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul>
      @for (referencia of referencias.value(); track referencia.cita) {
        <li>
          <button type="button" class="ir" [title]="t().irA(referencia.cita)" (click)="l.seguir(referencia.pasaje, l.version(), clave())">{{ referencia.cita }}</button>
          <p>{{ referencia.texto || t().sinVersiculo(sigla()) }}</p>
        </li>
      }
    </ul>
  `,
})
export class ReferenciasDe {
  readonly clave = input.required<string>();

  protected readonly l = inject(Lectura);
  protected readonly t = inject(Idioma).textos(TEXTOS);
  private readonly idioma = inject(Idioma).actual;
  private readonly biblioteca = inject(Biblioteca);

  protected readonly sigla = computed(() => this.l.leidas()[0]?.sigla ?? '');

  protected readonly referencias = resource({
    params: () => ({ clave: this.clave(), version: this.l.version(), idioma: this.idioma() }),
    loader: async ({ params: { clave, version, idioma } }): Promise<Referencia[]> => {
      const pasajes = await this.biblioteca.referencias(deClave(clave));
      return Promise.all(
        pasajes.map(async (pasaje) => {
          const textos = await Promise.all(pasaje.versiculos.map((n) => this.biblioteca.texto(version, pasaje, n)));
          return { pasaje, cita: citaDe(pasaje, idioma), texto: textos.filter(Boolean).join(' ') };
        }),
      );
    },
  });
}

/**
 * Las referencias de lo elegido, del versículo de la marca que se pulsó o de todo el capítulo. Las de cada
 * versículo van en su recuadro: cerrado tiene solo las citas, y abierto, también los textos.
 */
@Component({
  selector: 'app-referencias',
  imports: [ReferenciasDe, Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (versiculos().length) {
      <div class="abrir-todos">
        <button type="button" [disabled]="abiertos().size === versiculos().length" (click)="abrirTodos()"><app-trazo n="abajo" />{{ t().expandirTodos }}</button>
        <button type="button" [disabled]="!abiertos().size" (click)="cerrarTodos()"><app-trazo n="arriba" />{{ t().colapsarTodos }}</button>
      </div>
      @for (versiculo of versiculos(); track versiculo.clave) {
        @let abierto = abiertos().has(versiculo.clave);
        <section class="de-un-versiculo">
          <h3>
            <button type="button" [attr.aria-expanded]="abierto" [title]="abierto ? t().ocultarTextos : t().verTextos" (click)="alternar(versiculo.clave)">
              <span>{{ versiculo.cita }}</span><small>{{ t().cuantasReferencias(versiculo.citas.length) }}</small><app-trazo [n]="abierto ? 'arriba' : 'abajo'" />
            </button>
          </h3>
          @if (abierto) {
            <!-- Los textos de un capítulo son de muchos libros: se piden conforme se llega a ellos. -->
            @defer (on viewport) {
              <app-referencias-de [clave]="versiculo.clave" />
            } @placeholder { <div class="por-llegar"></div> }
          } @else {
            <div class="solo-citas">
              @for (una of versiculo.citas; track una.cita) {
                <button type="button" [title]="t().irA(una.cita)" (click)="l.seguir(una.pasaje, l.version(), versiculo.clave)">{{ una.cita }}</button>
              }
            </div>
          }
        </section>
      }
    } @else {
      <p class="tenue">{{ t().sinReferencias }}</p>
    }
  `,
})
export class Referencias {
  protected readonly l = inject(Lectura);
  protected readonly t = inject(Idioma).textos(TEXTOS);
  private readonly idioma = inject(Idioma).actual;
  private readonly biblioteca = inject(Biblioteca);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly versiculos = computed(() =>
    this.l.conSusReferencias().flatMap((clave) => {
      const pasaje = deClave(clave);
      const citas = this.biblioteca.citadosEn(pasaje).map((citado) => ({ pasaje: citado, cita: citaDe(citado, this.idioma(), true) }));
      return citas.length ? [{ clave, cita: citaDe(pasaje, this.idioma()), citas }] : [];
    }),
  );

  /** Al llegar se abren las de la marca que se pulsó, o todas si son pocas. */
  protected readonly abiertos = linkedSignal<string, ReadonlySet<string>>({
    source: () => `${this.l.referido()}|${this.versiculos().map(({ clave }) => clave)}`,
    computation: () => {
      const versiculos = this.versiculos();
      const pocas = versiculos.reduce((suma, { citas }) => suma + citas.length, 0) <= SE_ABREN;
      return new Set(versiculos.map(({ clave }) => clave).filter((clave) => pocas || clave === this.l.referido()));
    },
  });

  constructor() {
    // Las de otros versículos se leen desde la primera.
    effect(() => {
      this.l.conSusReferencias().join();
      this.elemento.closest('aside')?.scrollTo({ top: 0 });
    });
  }

  protected alternar(clave: string): void {
    this.abiertos.update((antes) => new Set(antes.has(clave) ? [...antes].filter((otra) => otra !== clave) : [...antes, clave]));
  }

  protected abrirTodos(): void {
    this.abiertos.set(new Set(this.versiculos().map(({ clave }) => clave)));
  }

  protected cerrarTodos(): void {
    this.abiertos.set(new Set());
  }
}
