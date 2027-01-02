import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { Estudio, ResaltadoParcial } from '../estudio';
import { Lectura } from '../lectura';
import { ESPACIO_MAXIMO, LEGIBLES, VERSIONES, Version, VersionPropia, nombreDe, versionDe } from '../modelo/versiones';
import { TEXTOS } from '../textos';
import { Trazo } from './trazo';

export const enMegas = (bytes: number): string => `${(bytes / 1048576).toFixed(bytes < 10485760 ? 1 : 0)} MB`;

/** El idioma y la versión que se lee, sus números de Strong, la de por defecto y las versiones propias. */
@Component({
  selector: 'app-menu-version',
  imports: [Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="pestanas" role="tablist" [attr.aria-label]="t().idiomaDelTexto">
      @for (opcion of idiomas; track opcion) {
        <button type="button" role="tab" [attr.aria-selected]="opcion === viendo()" (click)="viendo.set(opcion)">{{ t().idiomas[opcion] }}</button>
      }
    </div>

    <ul class="versiones">
      @for (version of versiones(); track version.id) {
        @let legible = legibles.includes(version);
        @let abierta = l.versiones().includes(version.id);
        <li [class.elegida]="abierta" [class.pendiente]="!legible">
          <button type="button" class="opcion" [disabled]="!legible" [attr.aria-pressed]="abierta" (click)="elegir(version)">
            <b>{{ version.sigla }}</b><span>{{ nombreDe(version, idioma()) }}</span>
            <small>@if (!legible) { {{ t().todaviaNo }} } @else { {{ version.resumen[idioma()] }}@if (version.base; as base) { · {{ t().bases[base].nombre }}} }</small>
          </button>
          @if (legible) {
            <button type="button" class="siempre" [attr.aria-pressed]="l.preferida() === version.id" (click)="estudio.cambiar({ preferida: version.id })">{{ t().porDefecto }}</button>
          }
          <div class="de-version">
            @if (legible && l.tieneStrong(version.id) && !l.enLinea()) {
              <button type="button" class="mas-strong" title="Strong" [attr.aria-pressed]="l.strongEn(version.id)" [attr.aria-label]="t().conStrong(l.strongEn(version.id))" (click)="conStrong(version)">+</button>
            }
            @if (legible) {
              <button type="button" class="ud-boton al-lado" [attr.aria-pressed]="abierta" [disabled]="abierta && !varias()"
                      [title]="abierta ? t().quitarDelParalelo(version.sigla) : t().agregarAlLado(version.sigla)"
                      [attr.aria-label]="abierta ? t().quitarDelParalelo(version.sigla) : t().agregarAlLado(version.sigla)" (click)="alternar(version)"><app-trazo [n]="abierta ? 'bien' : 'alLado'" /></button>
            }
          </div>
        </li>
      }
    </ul>

    <section class="propias">
      <h3>{{ t().tusVersiones }}</h3>
      @for (propia of propias(); track propia.id) {
        <div class="version-propia">
          <span><b>{{ propia.sigla }}{{ propia.strong ? '+' : '' }}</b> {{ propia.nombre }}<small>{{ megas(propia.bytes) }}. {{ t().soloTuLaVes }} {{ t().preparando }}</small></span>
          <button type="button" class="ud-boton" [title]="t().quitar" [attr.aria-label]="t().quitarVersion(propia.sigla)" (click)="quitar(propia)"><app-trazo n="borrar" /></button>
        </div>
      }
      @if (propias().length) {
        <p class="tenue">{{ t().espacio(megas(usado()), megas(maximo)) }}</p>
        <progress [value]="usado()" [max]="maximo"></progress>
      }
      <button type="button" class="boton borde chico" (click)="cargar()"><app-trazo n="archivo" />{{ t().cargarVersion }}</button>
    </section>
  `,
})
export class MenuVersion {
  protected readonly l = inject(Lectura);
  protected readonly estudio = inject(Estudio);
  protected readonly idioma = inject(Idioma).actual;
  protected readonly t = inject(Idioma).textos(TEXTOS);

  protected readonly idiomas = ['es', 'en', 'original'] as const;
  protected readonly legibles = LEGIBLES;
  protected readonly maximo = ESPACIO_MAXIMO;
  protected readonly megas = enMegas;

  protected readonly nombreDe = nombreDe;

  protected readonly viendo = signal(versionDe(this.l.version())!.idioma);
  protected readonly versiones = computed(() => VERSIONES.filter(({ idioma }) => idioma === this.viendo()));
  protected readonly varias = computed(() => this.l.versiones().length > 1);
  protected readonly propias = computed(() => this.estudio.datos().propias);
  protected readonly usado = computed(() => this.propias().reduce((suma, { bytes }) => suma + bytes, 0));

  /** Con una sola versión, elegir otra la sustituye; con varias, se agrega a ellas o se quita. */
  protected elegir(version: Version): void {
    if (this.varias() || this.l.menu() === 'agregar') this.alternar(version);
    else {
      this.l.leerEn(version.id);
      this.l.menu.set(null);
    }
  }

  /** La lista sigue abierta para poder agregar más; en un teléfono tapa el texto, así que se cierra. */
  protected alternar({ id }: Version): void {
    if (this.l.versiones().includes(id)) this.l.quitarVersion(id);
    else {
      this.l.agregarVersion(id);
      if (matchMedia('(max-width: 700px)').matches) this.l.menu.set(null);
    }
  }

  /** El «+» elige la versión con sus números de Strong o sin ellos. */
  protected conStrong(version: Version): void {
    this.l.alternarStrong(version.id);
    if (!this.l.versiones().includes(version.id)) this.elegir(version);
  }

  protected cargar(): void {
    this.l.menu.set(null);
    if (this.l.conCuenta(this.t().cuentaPara.cargar)) this.l.dialogo.set({ tipo: 'cargar' });
  }

  /** Los resaltados que se guardaron sobre el original se conservan: se ven en las demás versiones. */
  protected quitar({ id, sigla }: VersionPropia): void {
    const sePierde = ({ version, original }: ResaltadoParcial) => version === id && !original;
    const resaltados = this.estudio.datos().parciales.filter(sePierde).length;
    this.l.menu.set(null);
    this.l.dialogo.set({
      tipo: 'confirmar',
      titulo: this.t().quitarVersion(sigla),
      texto: resaltados ? this.t().quitarVersionConResaltados(resaltados) : this.t().quitarVersionTexto,
      si: this.t().quitar,
      peligro: true,
      hacer: () =>
        this.estudio.cambiar(({ propias, parciales }) => ({
          propias: propias.filter((propia) => propia.id !== id),
          parciales: parciales.filter((parcial) => !sePierde(parcial)),
        })),
    });
  }
}
