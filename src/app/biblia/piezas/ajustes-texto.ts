import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { AJUSTES_INICIALES, Ajustes, Estudio } from '../estudio';
import { Lectura } from '../lectura';
import { versionDe } from '../modelo/versiones';
import { TEXTOS } from '../textos';
import { FUENTES } from './texto';

/** Cómo se ve el texto de la Biblia y el de Strong. Los cambios se ven al momento. */
@Component({
  selector: 'app-ajustes-texto',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let a = estudio.ajustes();
    <div class="tipos" role="radiogroup" [attr.aria-label]="t().tipoDeLetra">
      @for (fuente of fuentes; track fuente.id) {
        <label [style.font-family]="fuente.familia"><input type="radio" name="fuente" [checked]="a.fuente === fuente.id" (change)="estudio.ajustar({ fuente: fuente.id })"><span><b>Aa</b>{{ t().fuentes[fuente.id] }}</span></label>
      }
    </div>

    <label class="deslizador"><span>{{ t().tamano }}</span>
      <input #letra type="range" min="15" max="34" [value]="a.letra" (input)="estudio.ajustar({ letra: +letra.value })"><output>{{ a.letra }}</output></label>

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

    <h3>Strong</h3>
    @if (conStrong()) {
      <label class="interruptor"><span>{{ t().numerosDeStrong }}</span>
        <input type="checkbox" role="switch" [checked]="a.strong" (change)="estudio.ajustar({ strong: !a.strong })"></label>
      <label class="deslizador"><span>{{ t().tamano }}</span>
        <input #numero type="range" min="9" max="18" [value]="a.strongLetra" (input)="estudio.ajustar({ strongLetra: +numero.value })"><output>{{ a.strongLetra }}</output></label>
      <div class="renglon">
        <span id="letra-strong">{{ t().tipoDeLetra }}</span>
        <div class="segmentos" role="radiogroup" aria-labelledby="letra-strong">
          <label><input type="radio" name="strong" [checked]="a.strongFuente === 'figtree'" (change)="estudio.ajustar({ strongFuente: 'figtree' })"><span>{{ t().fuentes.figtree }}</span></label>
          <label><input type="radio" name="strong" [checked]="a.strongFuente === 'literata'" (change)="estudio.ajustar({ strongFuente: 'literata' })"><span>{{ t().fuentes.literata }}</span></label>
        </div>
      </div>
      <label class="interruptor"><span>{{ t().strongNegritas }}</span>
        <input type="checkbox" role="switch" [checked]="a.strongPeso === 600" (change)="estudio.ajustar({ strongPeso: a.strongPeso === 600 ? 400 : 600 })"></label>
    } @else {
      <p class="tenue">{{ t().sinStrong(sigla()) }}</p>
    }

    <button type="button" class="boton borde chico" (click)="restablecer()">{{ t().restablecer }}</button>
  `,
})
export class AjustesTexto {
  protected readonly estudio = inject(Estudio);
  protected readonly t = inject(Idioma).textos(TEXTOS);
  private readonly l = inject(Lectura);

  protected readonly fuentes = (Object.keys(FUENTES) as Ajustes['fuente'][]).map((id) => ({ id, familia: FUENTES[id] }));
  protected readonly pesos = [400, 500, 600] as const;
  protected readonly interruptores = ['cursiva', 'justificado', 'rojo'] as const;

  protected readonly conStrong = computed(() => !!versionDe(this.l.version())?.strong);
  protected readonly sigla = computed(() => versionDe(this.l.version())!.sigla);

  protected alternar(opcion: (typeof this.interruptores)[number]): void {
    this.estudio.ajustar({ [opcion]: !this.estudio.ajustes()[opcion] });
  }

  protected restablecer(): void {
    const { pagina, verNotas, verReferencias, strong } = this.estudio.ajustes();
    this.estudio.ajustar({ ...AJUSTES_INICIALES, pagina, verNotas, verReferencias, strong });
  }
}
