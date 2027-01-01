import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { Estudio, MAXIMO_DE_MARCADORES, Visita } from '../estudio';
import { Lectura } from '../lectura';
import { citaDe, deClave } from '../modelo/libros';
import { versionEn } from '../modelo/versiones';
import { TEXTOS } from '../textos';
import { Trazo } from './trazo';

/** Contrae los recientes y los marcadores a sus dos íconos de la barra, o los deja a la vista junto al texto. */
@Component({
  selector: 'app-fijar',
  imports: [Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (l.cabeRiel()) {
      @let dice = l.conRiel() ? t().contraer : t().dejarALaVista;
      <button type="button" class="ud-boton" [title]="dice" [attr.aria-label]="dice" (click)="alternar()"><app-trazo [n]="l.conRiel() ? 'guardar' : 'sacar'" /></button>
    }
  `,
})
export class Fijar {
  protected readonly l = inject(Lectura);
  private readonly estudio = inject(Estudio);
  protected readonly t = inject(Idioma).textos(TEXTOS);

  protected alternar(): void {
    this.l.menu.set(null);
    this.estudio.cambiar(({ riel }) => ({ riel: !riel }));
  }
}

/** Los últimos cinco pasajes, cada uno a un clic. */
@Component({
  selector: 'app-recientes',
  imports: [Fijar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h2>{{ t().recientes }}<app-fijar /></h2>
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
      sigla: versionEn(visita.version, visita.libro, this.idioma())?.sigla,
    })),
  );

  protected abrir(visita: Visita): void {
    this.l.abrir(visita, visita.version);
  }
}

/** Los marcadores, hasta diez, y los que llevan un mes sin abrirse. */
@Component({
  selector: 'app-marcadores',
  imports: [Fijar, Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h2>{{ t().marcadores }} @if (marcadores().length >= maximo) { <small>{{ t().lleno }}</small> }@if (!l.conRiel()) { <app-fijar /> }</h2>
    <ul>
      @for (marcador of marcadores(); track marcador.clave) {
        <li [class.en-desuso]="marcador.enDesuso">
          <button type="button" class="opcion" (click)="abrir(marcador.clave)"><b>{{ marcador.cita }}</b>@if (marcador.enDesuso) { <small>{{ t().enDesuso }}</small> }</button>
          <button type="button" class="ud-boton quitar" [title]="t().quitarMarcador" [attr.aria-label]="t().quitarMarcadorDe(marcador.cita)" (click)="estudio.quitarMarcadores([marcador.clave])"><app-trazo n="borrar" /></button>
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
  protected readonly l = inject(Lectura);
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
