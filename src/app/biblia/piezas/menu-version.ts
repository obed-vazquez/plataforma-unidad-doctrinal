import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { Biblioteca } from '../biblioteca';
import { Estudio } from '../estudio';
import { Lectura } from '../lectura';
import { ESPACIO_MAXIMO, LEGIBLES, VERSIONES, Version, VersionPropia, versionDe } from '../modelo/versiones';
import { TEXTOS } from '../textos';
import { Trazo } from './trazo';

export const enMegas = (bytes: number): string => `${(bytes / 1048576).toFixed(bytes < 10485760 ? 1 : 0)} MB`;

/** El idioma y la versión que se lee, su licencia, los números de Strong y las versiones propias. */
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
        <li [class.elegida]="version.id === l.version()" [class.pendiente]="!legible">
          <button type="button" class="opcion" [disabled]="!legible" [attr.aria-pressed]="version.id === l.version()" (click)="leer(version)">
            <b>{{ version.sigla }}</b>
            <span>{{ version.nombre }}
              <small>{{ version.licencia[idioma()] }}.@if (!legible) { {{ t().todaviaNo }}}</small>
            </span>
          </button>
          @if (version.credito; as credito) {
            <a [href]="credito.direccion" target="_blank" rel="noopener">{{ credito.nombre }}</a>
          }
          @if (legible) {
            <button type="button" class="siempre" [attr.aria-pressed]="porIdioma()[version.idioma] === version.id" (click)="preferir(version)">
              <app-trazo n="bien" />{{ porIdioma()[version.idioma] === version.id ? t().esLaDeSiempre : t().leerSiempre }}
            </button>
          }
        </li>
      }
    </ul>

    @if (conStrong()) {
      <label class="interruptor">
        <span>{{ t().numerosDeStrong }}<small>{{ t().numerosDeStrongAyuda }}</small></span>
        <input type="checkbox" role="switch" [checked]="estudio.ajustes().strong" (change)="estudio.ajustar({ strong: !estudio.ajustes().strong })">
      </label>
    }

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
  private readonly biblioteca = inject(Biblioteca);

  protected readonly idiomas: IdiomaPlataforma[] = ['es', 'en'];
  protected readonly legibles = LEGIBLES;
  protected readonly maximo = ESPACIO_MAXIMO;
  protected readonly megas = enMegas;

  protected readonly viendo = signal<IdiomaPlataforma>(versionDe(this.l.version())!.idioma);
  protected readonly versiones = computed(() => VERSIONES.filter(({ idioma }) => idioma === this.viendo()));
  protected readonly porIdioma = computed(() => this.estudio.datos().porIdioma);
  protected readonly propias = computed(() => this.estudio.datos().propias);
  protected readonly usado = computed(() => this.propias().reduce((suma, { bytes }) => suma + bytes, 0));
  /** Sin una pareja con números de Strong no se ofrece nada. */
  protected readonly conStrong = computed(() => !!versionDe(this.l.version())?.strong);

  /** El mismo pasaje en otra versión, sin moverse de lugar. */
  protected leer(version: Version): void {
    const arriba = this.estudio.datos().arriba;
    this.l.version.set(version.id);
    this.estudio.cambiar(({ lectura }) => ({ lectura: { ...lectura, version: version.id } }));
    this.l.colocar.set({ versiculo: this.l.enfocados()[0] ?? arriba, centro: !!this.l.enfocados().length });
    this.l.menu.set(null);
    void this.biblioteca.pedir(version.id, this.l.lugar().libro);
  }

  protected preferir(version: Version): void {
    this.estudio.cambiar(({ porIdioma }) => ({ porIdioma: { ...porIdioma, [version.idioma]: version.id } }));
  }

  protected cargar(): void {
    this.l.menu.set(null);
    if (this.l.conCuenta(this.t().cuentaPara.cargar)) this.l.dialogo.set({ tipo: 'cargar' });
  }

  protected quitar({ id, sigla }: VersionPropia): void {
    const resaltados = this.estudio.datos().parciales.filter(({ version }) => version === id).length;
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
          parciales: parciales.filter(({ version }) => version !== id),
        })),
    });
  }
}
