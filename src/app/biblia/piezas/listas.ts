import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { Estudio, MAXIMO_DE_MARCADORES, Visita } from '../estudio';
import { Lectura } from '../lectura';
import { citaDe, deClave } from '../modelo/libros';
import { versionDe } from '../modelo/versiones';
import { TEXTOS } from '../textos';
import { Trazo } from './trazo';

/** Los últimos cinco pasajes, cada uno a un clic. */
@Component({
  selector: 'app-recientes',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h2>{{ t().recientes }}</h2>
    <ul>
      @for (visita of visitas(); track visita.cita) {
        <li>
          <button type="button" class="opcion" [attr.aria-current]="$first ? 'true' : null" (click)="abrir(visita)"><b>{{ visita.cita }}</b><small>{{ visita.sigla }}</small></button>
        </li>
      }
    </ul>
  `,
})
export class Recientes {
  private readonly l = inject(Lectura);
  private readonly estudio = inject(Estudio);
  private readonly idioma = inject(Idioma).actual;
  protected readonly t = inject(Idioma).textos(TEXTOS);

  protected readonly visitas = computed(() =>
    this.estudio.datos().historial.map((visita) => ({
      ...visita,
      cita: citaDe(visita, this.idioma()),
      sigla: versionDe(visita.version)?.sigla,
    })),
  );

  protected abrir(visita: Visita): void {
    this.l.abrir(visita, visita.version);
  }
}

/** Los marcadores, hasta diez, y los que llevan un mes sin abrirse. */
@Component({
  selector: 'app-marcadores',
  imports: [Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h2>{{ t().marcadores }} @if (marcadores().length >= maximo) { <small>{{ t().lleno }}</small> }</h2>
    <ul>
      @for (marcador of marcadores(); track marcador.clave) {
        <li [class.en-desuso]="marcador.enDesuso">
          <button type="button" class="opcion" (click)="abrir(marcador.clave)"><b>{{ marcador.cita }}</b>@if (marcador.enDesuso) { <small>{{ t().enDesuso }}</small> }</button>
          <button type="button" class="ud-boton quitar" [title]="t().quitarMarcador" [attr.aria-label]="t().quitarMarcadorDe(marcador.cita)" (click)="estudio.quitarMarcadores([marcador.clave])"><app-trazo n="cerrar" /></button>
        </li>
      } @empty {
        <li class="tenue">{{ t().sinMarcadores }}</li>
      }
    </ul>
    @if (hayEnDesuso()) {
      <button type="button" class="limpiar" (click)="limpiar()">{{ t().limpiar }}</button>
    }
  `,
})
export class Marcadores {
  private readonly l = inject(Lectura);
  protected readonly estudio = inject(Estudio);
  private readonly idioma = inject(Idioma).actual;
  protected readonly t = inject(Idioma).textos(TEXTOS);
  protected readonly maximo = MAXIMO_DE_MARCADORES;

  protected readonly marcadores = computed(() =>
    this.estudio.marcadores().map((marcador) => ({ ...marcador, cita: citaDe(deClave(marcador.clave), this.idioma()) })),
  );
  protected readonly hayEnDesuso = computed(() => this.marcadores().some(({ enDesuso }) => enDesuso));

  protected abrir(clave: string): void {
    this.l.abrir(deClave(clave));
  }

  protected limpiar(): void {
    this.l.menu.set(null);
    this.l.dialogo.set({ tipo: 'limpiar' });
  }
}
