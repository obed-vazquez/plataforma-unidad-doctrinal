import { ChangeDetectionStrategy, Component, ElementRef, computed, effect, inject, resource } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { Biblioteca } from '../biblioteca';
import { Estudio } from '../estudio';
import { Lectura } from '../lectura';
import { TEXTOS } from '../textos';
import { colorDeStrong } from './fuentes';
import { Trazo } from './trazo';

/** En qué idioma se leen las definiciones. En el teléfono va en el encabezado del panel, para no ocupar otro renglón. */
@Component({
  selector: 'app-idioma-strong',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="segmentos" role="radiogroup" [attr.aria-label]="t().idiomaDeDefiniciones">
      @for (cual of idiomas; track cual) {
        <label [title]="t().idiomas[cual]"><input type="radio" name="idioma-strong" [checked]="cual === elegido()" (change)="elegir(cual)"><span>{{ cual.toUpperCase() }}</span></label>
      }
    </div>
  `,
})
export class IdiomaStrong {
  private readonly estudio = inject(Estudio);
  private readonly idioma = inject(Idioma).actual;
  protected readonly t = inject(Idioma).textos(TEXTOS);
  protected readonly idiomas: IdiomaPlataforma[] = ['es', 'en'];
  protected readonly elegido = inject(Lectura).idiomaStrong;

  /** Elegir el de la página es volver a seguirla. */
  protected elegir(cual: IdiomaPlataforma): void {
    this.estudio.cambiar({ idiomaStrong: cual === this.idioma() ? null : cual });
  }
}

/** La palabra original que se tocó, con lo que dice de ella el diccionario de Strong. */
@Component({
  selector: 'app-strong',
  imports: [IdiomaStrong, Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[style.--strong-color]': 'colorDelNumero()',
    '[style.font-size.px]': 'estudio.ajustes().definicionLetra',
    '(click)': 'alTocar($event)',
    '(auxclick)': 'alTocar($event)',
  },
  template: `
    @let anterior = l.palabra()?.anterior;
    @if (anterior || !l.telefono()) {
      <div class="elegir-seccion">
        @if (anterior) {
          <button type="button" class="boton chico" (click)="l.palabra.set(anterior)"><app-trazo n="volver" />{{ t().volverA(anterior.texto ? t().entreComillas(anterior.texto) : anterior.numeros[0]) }}</button>
        }
        @if (!l.telefono()) { <app-idioma-strong /> }
      </div>
    }
    @if (l.palabra()?.calculado; as sigla) { <p class="tenue">{{ t().numerosCalculados(sigla) }}</p> }
    @for (palabra of palabras.value(); track palabra.numero) {
      <section>
        @if (palabra.dice; as dice) {
          <p class="original" [lang]="palabra.numero[0] === 'H' ? 'he' : 'el'">{{ dice.original }}</p>
          <p class="pronunciacion">{{ dice.pronunciacion }} <small class="numero-strong">{{ palabra.numero }}</small></p>
          <div class="definicion breve" [lang]="dice.idioma" [innerHTML]="dice.definicion"></div>
          @if (dice.idioma !== idiomaStrong()) { <p class="tenue">{{ t().definicionEnIngles }}</p> }
          @if (dice.usos) { <p class="tenue">{{ t().usos[dice.idiomaDeUsos] }} <span [lang]="dice.idiomaDeUsos">{{ dice.usos }}</span></p> }
          @if (dice.detalle) {
            <details class="detalle">
              <summary>{{ t().masDetalle }}</summary>
              <div class="definicion" lang="es" [innerHTML]="dice.detalle"></div>
            </details>
          }
        } @else {
          <p class="pronunciacion">Strong {{ palabra.numero }}</p>
          <p class="tenue">{{ t().sinDefinicion }}</p>
        }
      </section>
    }
  `,
})
export class Strong {
  protected readonly l = inject(Lectura);
  private readonly biblioteca = inject(Biblioteca);
  protected readonly estudio = inject(Estudio);
  protected readonly t = inject(Idioma).textos(TEXTOS);

  /** El mismo color que tienen los números en el texto. */
  protected readonly colorDelNumero = computed(() => colorDeStrong(this.estudio.ajustes().strongColor));

  protected readonly idiomaStrong = this.l.idiomaStrong;

  /** El número de otra palabra, dentro de una definición, abre la suya aquí mismo. */
  protected alTocar(evento: MouseEvent): void {
    const enlace = (evento.target as Element).closest('a.numero-strong');
    if (!enlace) return;
    evento.preventDefault();
    const numero = enlace.getAttribute('href')!.slice(1);
    const anterior = this.l.palabra();
    if (!anterior || (anterior.numeros.length === 1 && anterior.numeros[0] === numero)) return;
    this.l.palabra.set({ texto: '', numeros: [numero], anterior });
  }

  constructor() {
    // Otra palabra se lee desde el principio, aunque se haya bajado en la anterior.
    const panel = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    effect(() => {
      if (this.l.palabra()) panel.closest('aside')?.scrollTo({ top: 0 });
    });
  }

  protected readonly palabras = resource({
    params: () => ({ numeros: this.l.palabra()?.numeros ?? [], idioma: this.idiomaStrong() }),
    loader: ({ params: { numeros, idioma } }) =>
      Promise.all(numeros.map(async (numero) => ({ numero, dice: await this.biblioteca.palabra(numero, idioma) }))),
  });
}
