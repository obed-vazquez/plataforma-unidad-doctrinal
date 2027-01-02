import { ChangeDetectionStrategy, Component, booleanAttribute, computed, inject, input, output, signal } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { Tema } from '../../plataforma/tema';
import { AJUSTES_INICIALES, Ajustes, COLORES, DEFINICION, Estudio, Fuente, LETRA, RENGLON_MAYOR } from '../estudio';
import { Lectura } from '../lectura';
import { TEXTOS } from '../textos';
import { FUENTES, colorDeStrong, traerFuentes } from './fuentes';
import { Muestra } from './muestra';
import { Trazo } from './trazo';

const TODAS = Object.keys(FUENTES) as Fuente[];

interface Limites {
  menor: number;
  mayor: number;
  paso: number;
  /** Cómo se lee el valor; sin esto, tal cual. */
  dice?: (valor: number) => string;
}

const conSigno = (valor: number) => (valor > 0 ? `+${valor}` : `${valor}`.replace('-', '−'));

/** Hasta dónde se puede mover cada barra. */
const MEDIDAS = {
  letra: { ...LETRA, paso: 1 },
  tituloLetra: { menor: 18, mayor: 80, paso: 1 },
  subtituloLetra: { menor: 11, mayor: 40, paso: 1 },
  strongLetra: { menor: 9, mayor: 24, paso: 1 },
  tono: { menor: -10, mayor: 10, paso: 1, dice: conSigno },
  entreLetras: { menor: -10, mayor: 15, paso: 1, dice: conSigno },
  entreRenglones: { menor: 90, mayor: RENGLON_MAYOR, paso: 5, dice: (valor: number) => (valor / 100).toFixed(2) },
  definicionLetra: { ...DEFINICION, paso: 1 },
  pagina: { menor: 60, mayor: 130, paso: 5, dice: (valor: number) => `${valor}%` },
} satisfies Record<string, Limites>;

/** De qué tipo de letra es cada grosor: llega hasta donde ese tipo lo tiene. */
const GROSORES = {
  peso: (a: Ajustes) => a.fuente,
  tituloPeso: (a: Ajustes) => a.tituloFuente ?? a.fuente,
  subtituloPeso: (a: Ajustes) => a.tituloFuente ?? a.fuente,
  strongPeso: (a: Ajustes) => a.strongFuente,
};

type Medida = keyof typeof MEDIDAS;
type Grosor = keyof typeof GROSORES;

const esGrosor = (campo: Medida | Grosor): campo is Grosor => campo in GROSORES;

/** Una medida del formato que se mueve con una barra. */
@Component({
  selector: 'app-barra-de',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let b = barra();
    <label class="deslizador">
      <span>{{ nombre() }}</span><output>{{ b.dice }}</output>
      <input #medida type="range" [min]="b.menor" [max]="b.mayor" [step]="b.paso" [value]="b.valor" [attr.aria-valuetext]="b.dice"
             (input)="alSoltar() || poner(+medida.value)" (change)="poner(+medida.value)">
    </label>
  `,
})
export class BarraDe {
  readonly campo = input.required<Medida | Grosor>();
  readonly nombre = input.required<string>();
  /** Espera a que se suelte: lo que agranda los menús movería la barra debajo del puntero. */
  readonly alSoltar = input(false, { transform: booleanAttribute });

  private readonly estudio = inject(Estudio);

  protected readonly barra = computed(() => {
    const [a, campo] = [this.estudio.ajustes(), this.campo()];
    if (esGrosor(campo)) {
      const [menor, mayor] = FUENTES[GROSORES[campo](a)].pesos;
      const valor = Math.min(mayor, Math.max(menor, a[campo]));
      return { menor, mayor, paso: 25, valor, dice: `${valor}` };
    }
    const { menor, mayor, paso, dice }: Limites = MEDIDAS[campo];
    return { menor, mayor, paso, valor: a[campo], dice: dice?.(a[campo]) ?? `${a[campo]}` };
  });

  protected poner(valor: number): void {
    this.estudio.ajustar({ [this.campo()]: valor });
  }
}

/** Los tipos de letra, con el nombre de cada uno escrito con él. */
@Component({
  selector: 'app-tipos-de-letra',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h4>{{ t().tipoDeLetra }}</h4>
    <div class="tipos" role="radiogroup" [attr.aria-label]="t().tipoDeLetra">
      @if (conLaDelTexto()) {
        <label class="la-del-texto"><input type="radio" [name]="grupo" [checked]="!elegida()" (change)="elige.emit(null)"><span>{{ t().laDelTexto }}</span></label>
      }
      @for (fuente of fuentes; track fuente.id) {
        <label [style.font-family]="fuente.familia"><input type="radio" [name]="grupo" [checked]="elegida() === fuente.id" (change)="elige.emit(fuente.id)"><span>{{ fuente.nombre }}</span></label>
      }
    </div>
  `,
})
export class TiposDeLetra {
  readonly elegida = input.required<Fuente | null>();
  readonly conLaDelTexto = input(false, { transform: booleanAttribute });
  readonly elige = output<Fuente | null>();

  protected readonly t = inject(Idioma).textos(TEXTOS);
  protected readonly fuentes = TODAS.map((id) => ({ id, ...FUENTES[id] }));
  protected readonly grupo = `tipo-${Math.random().toString(36).slice(2, 8)}`;
}

/** El formato, por secciones, cada una con su muestra. Los cambios se ven al momento. */
@Component({
  selector: 'app-ajustes-texto',
  imports: [BarraDe, Muestra, TiposDeLetra, Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let a = estudio.ajustes();
    @let abierta = seccion();
    <div class="elegir-seccion">
      <div class="pestanas" role="tablist" [attr.aria-label]="t().formatoDelTexto">
        @for (opcion of secciones; track opcion) {
          <button type="button" role="tab" [attr.aria-selected]="opcion === abierta" (click)="seccion.set(opcion)">{{ t().secciones[opcion] }}</button>
        }
      </div>
      @if (abierta !== 'interfaz') { <app-muestra class="muestra" [de]="abierta" /> }
      @else {
        <!-- Los mismos controles que usan los menús. -->
        <div class="muestra" inert>
          <div class="opcion"><app-trazo n="buscar" /><b>{{ t().buscar }}</b><small>Ctrl F</small></div>
          <div class="opcion" aria-current="true"><app-trazo n="marcador" /><b>{{ t().marcadores }}</b></div>
          <div class="botones"><span class="boton principal chico">{{ t().guardar }}</span><span class="boton borde chico">{{ t().cancelar }}</span></div>
        </div>
      }
    </div>

    @switch (abierta) {
      @case ('texto') {
        <section>
          <h3>{{ t().grupos.letra }}</h3>
          <app-tipos-de-letra [elegida]="a.fuente" (elige)="$event && estudio.ajustar({ fuente: $event })" />
          <app-barra-de campo="letra" [nombre]="t().tamano" />
          <app-barra-de campo="peso" [nombre]="t().grosor" />
          <app-barra-de campo="tono" [nombre]="t().tono" />
        </section>
        <section>
          <h3>{{ t().grupos.espacio }}</h3>
          <app-barra-de campo="entreLetras" [nombre]="t().entreLetras" />
          <app-barra-de campo="entreRenglones" [nombre]="t().entreRenglones" />
        </section>
        <section>
          <h3>{{ t().grupos.acomodo }}</h3>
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
          <label class="interruptor"><span>{{ t().ajustes.justificado }}</span><input type="checkbox" role="switch" [checked]="a.justificado" (change)="alternar('justificado')"></label>
        </section>
        <section>
          <h3>{{ t().grupos.seMuestra }}</h3>
          @for (opcion of seMuestra; track opcion) {
            <label class="interruptor"><span>{{ t().ajustes[opcion] }}@if (opcion === 'rojo') { <small>{{ t().rojoAyuda }}</small> } @else if (opcion === 'verTitulos') { <small>{{ t().titulosAyuda }}</small> }</span>
              <input type="checkbox" role="switch" [checked]="a[opcion]" (change)="alternar(opcion)"></label>
          }
        </section>
      }
      @case ('titulos') {
        <section>
          <h3>{{ t().grupos.losDos }}</h3>
          <app-tipos-de-letra conLaDelTexto [elegida]="a.tituloFuente" (elige)="estudio.ajustar({ tituloFuente: $event })" />
        </section>
        <section>
          <h3>{{ t().grupos.capitulo }}</h3>
          <app-barra-de campo="tituloLetra" [nombre]="t().tamano" />
          <app-barra-de campo="tituloPeso" [nombre]="t().grosor" />
        </section>
        <section>
          <h3>{{ t().grupos.dentro }}</h3>
          <app-barra-de campo="subtituloLetra" [nombre]="t().tamano" />
          <app-barra-de campo="subtituloPeso" [nombre]="t().grosor" />
        </section>
      }
      @case ('strong') {
        <section>
          <h3>{{ t().numerosDeStrong }}</h3>
          <app-tipos-de-letra [elegida]="a.strongFuente" (elige)="$event && estudio.ajustar({ strongFuente: $event })" />
          <div>
            <h4 id="color-de-strong">{{ t().color }}</h4>
            <div class="colores" role="group" aria-labelledby="color-de-strong">
              @for (color of colores; track color) {
                <button type="button" [style.--resaltado]="colorDeStrong(color)" [title]="color === 'gris' ? t().gris : t().colores[color]" [attr.aria-label]="color === 'gris' ? t().gris : t().colores[color]"
                        [attr.aria-pressed]="a.strongColor === color" (click)="estudio.ajustar({ strongColor: color })"></button>
              }
            </div>
          </div>
          <app-barra-de campo="strongLetra" [nombre]="t().tamano" />
          <app-barra-de campo="strongPeso" [nombre]="t().grosor" />
        </section>
        <section>
          <h3>{{ t().definiciones }}</h3>
          <app-barra-de campo="definicionLetra" [nombre]="t().tamano" />
          <p class="de-strong" [style.font-size.px]="a.definicionLetra"><b lang="el">λόγος</b> lógos: {{ t().palabraDeEjemplo }}</p>
        </section>
      }
      @case ('interfaz') {
        <section>
          <h3>{{ t().tema }}</h3>
          <div class="segmentos" role="radiogroup" [attr.aria-label]="t().tema">
            @for (opcion of temas; track opcion) {
              <label><input type="radio" name="tema" [checked]="tema() === opcion" (change)="plataforma.alternarTema()"><span>{{ t().temas[opcion] }}</span></label>
            }
          </div>
        </section>
        <section>
          <h3>{{ t().menusYPaneles }}</h3>
          <app-barra-de alSoltar campo="pagina" [nombre]="t().tamano" />
        </section>
      }
    }

    <button type="button" class="boton borde chico peligro" (click)="restablecer()">{{ t().restablecer }}</button>
  `,
})
export class AjustesTexto {
  protected readonly estudio = inject(Estudio);
  protected readonly t = inject(Idioma).textos(TEXTOS);
  private readonly l = inject(Lectura);
  protected readonly tema = inject(Tema).actual;
  protected readonly plataforma = window.UnidadDoctrinal;

  protected readonly secciones = ['texto', 'titulos', 'strong', 'interfaz'] as const;
  protected readonly seccion = signal<(typeof this.secciones)[number]>('texto');
  protected readonly seMuestra = ['verTitulos', 'rojo', 'verNotas', 'verTopicos', 'verReferencias'] as const;
  protected readonly temas = ['oscuro', 'claro'] as const;
  protected readonly colores = [...COLORES, 'gris'] as const;
  protected readonly colorDeStrong = colorDeStrong;

  constructor() {
    traerFuentes(TODAS);
  }

  protected alternar(opcion: 'justificado' | (typeof this.seMuestra)[number]): void {
    this.estudio.ajustar({ [opcion]: !this.estudio.ajustes()[opcion] });
  }

  protected restablecer(): void {
    const t = this.t();
    this.l.dialogo.set({
      tipo: 'confirmar',
      titulo: t.restablecer,
      texto: t.restablecerTexto,
      si: t.restablecer,
      peligro: true,
      hacer: () => this.estudio.ajustar(AJUSTES_INICIALES),
    });
  }
}
