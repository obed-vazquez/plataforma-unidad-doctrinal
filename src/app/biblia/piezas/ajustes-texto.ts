import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { AJUSTES_INICIALES, Ajustes, Estudio } from '../estudio';
import { Lectura } from '../lectura';
import { versionDe } from '../modelo/versiones';
import { TEXTOS } from '../textos';
import { FUENTES, traerFuentes } from './fuentes';

const ANCHO = { menor: 560, mayor: 1600, paso: 20 };

/** Cómo se ve el texto de la Biblia y lo que se muestra junto a él. Los cambios se ven al momento. */
@Component({
  selector: 'app-ajustes-texto',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let a = estudio.ajustes();
    <div class="tipos" role="radiogroup" [attr.aria-label]="t().tipoDeLetra">
      @for (fuente of fuentes; track fuente.id) {
        <label [style.font-family]="fuente.familia"><input type="radio" name="fuente" [checked]="a.fuente === fuente.id" (change)="estudio.ajustar({ fuente: fuente.id })"><span><b>Aa</b>{{ fuente.nombre }}</span></label>
      }
    </div>

    <label class="deslizador"><span>{{ t().tamano }}</span>
      <input #letra type="range" min="11" max="60" [value]="a.letra" (input)="estudio.ajustar({ letra: +letra.value })"><output>{{ a.letra }}</output></label>

    <!-- Hasta la derecha el texto ocupa toda la pantalla. -->
    <label class="deslizador solo-ancho"><span>{{ t().anchoDelTexto }}</span>
      <input #ancho type="range" [min]="limites.menor" [max]="limites.mayor" [step]="limites.paso" [value]="a.ancho ?? limites.mayor" (input)="medir(+ancho.value)"><output>{{ a.ancho ?? t().todoElAncho }}</output></label>

    <div class="renglon">
      <span id="peso">{{ t().grosor }}</span>
      <div class="segmentos" role="radiogroup" aria-labelledby="peso">
        @for (peso of pesos; track peso) {
          <label><input type="radio" name="peso" [checked]="a.peso === peso" (change)="estudio.ajustar({ peso })"><span [style.font-weight]="peso">{{ t().grosores[peso] }}</span></label>
        }
      </div>
    </div>

    <div class="renglon">
      <span id="flujo">{{ t().versiculos }}</span>
      <div class="segmentos" role="radiogroup" aria-labelledby="flujo">
        <label><input type="radio" name="flujo" [checked]="!a.corrido" (change)="estudio.ajustar({ corrido: false })"><span>{{ t().unoPorRenglon }}</span></label>
        <label><input type="radio" name="flujo" [checked]="a.corrido" (change)="estudio.ajustar({ corrido: true })"><span>{{ t().enParrafos }}</span></label>
      </div>
    </div>

    <div class="renglon solo-ancho">
      <span id="columnas">{{ t().columnas }}</span>
      <div class="segmentos" role="radiogroup" aria-labelledby="columnas">
        @for (n of [1, 2, 3]; track n) {
          <label><input type="radio" name="columnas" [checked]="a.columnas === n" (change)="estudio.ajustar({ columnas: n })"><span>{{ n }}</span></label>
        }
      </div>
    </div>

    @for (opcion of interruptores; track opcion) {
      <label class="interruptor"><span>{{ t().ajustes[opcion] }}</span>
        <input type="checkbox" role="switch" [checked]="a[opcion]" (change)="alternar(opcion)"></label>
    }

    <!-- Solo si alguna de las versiones que se leen los tiene. -->
    @if (conStrong()) {
      <h3>{{ t().numerosDeStrong }}</h3>
      <label class="deslizador"><span>{{ t().tamano }}</span>
        <input #numero type="range" min="9" max="24" [value]="a.strongLetra" (input)="estudio.ajustar({ strongLetra: +numero.value })"><output>{{ a.strongLetra }}</output></label>
      <div class="renglon">
        <span id="letra-strong">{{ t().tipoDeLetra }}</span>
        <div class="segmentos" role="radiogroup" aria-labelledby="letra-strong">
          <label><input type="radio" name="strong" [checked]="a.strongFuente === 'figtree'" (change)="estudio.ajustar({ strongFuente: 'figtree' })"><span>Figtree</span></label>
          <label><input type="radio" name="strong" [checked]="a.strongFuente === 'literata'" (change)="estudio.ajustar({ strongFuente: 'literata' })"><span>Literata</span></label>
        </div>
      </div>
      <label class="interruptor"><span>{{ t().strongNegritas }}</span>
        <input type="checkbox" role="switch" [checked]="a.strongPeso === 600" (change)="estudio.ajustar({ strongPeso: a.strongPeso === 600 ? 400 : 600 })"></label>
    }

    <button type="button" class="boton borde chico peligro" (click)="restablecer()">{{ t().restablecer }}</button>
  `,
})
export class AjustesTexto {
  protected readonly estudio = inject(Estudio);
  protected readonly t = inject(Idioma).textos(TEXTOS);
  private readonly l = inject(Lectura);

  protected readonly fuentes = (Object.keys(FUENTES) as Ajustes['fuente'][]).map((id) => ({ id, ...FUENTES[id] }));
  protected readonly pesos = [400, 500, 700] as const;
  protected readonly interruptores = ['justificado', 'rojo', 'verNotas', 'verTopicos', 'verReferencias'] as const;
  protected readonly limites = ANCHO;

  protected readonly conStrong = computed(() => this.l.versiones().some((id) => versionDe(id)?.strong));

  constructor() {
    // Para que cada tipo de letra se vea en su propia muestra.
    traerFuentes(Object.keys(FUENTES) as Ajustes['fuente'][]);
  }

  protected alternar(opcion: (typeof this.interruptores)[number]): void {
    this.estudio.ajustar({ [opcion]: !this.estudio.ajustes()[opcion] });
  }

  protected medir(ancho: number): void {
    this.estudio.ajustar({ ancho: ancho >= ANCHO.mayor ? null : ancho });
    // Si el panel ya no cabe a un lado, sigue abierto encima mientras se elige.
    this.l.encima.set(true);
  }

  protected restablecer(): void {
    const t = this.t();
    this.l.dialogo.set({
      tipo: 'confirmar',
      titulo: t.restablecer,
      texto: t.restablecerTexto,
      si: t.restablecer,
      peligro: true,
      // El tamaño de los menús no es parte del formato.
      hacer: () => this.estudio.ajustar({ ...AJUSTES_INICIALES, pagina: this.estudio.ajustes().pagina }),
    });
  }
}
