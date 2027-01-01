import { ChangeDetectionStrategy, Component, ElementRef, computed, effect, inject, resource } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { Biblioteca } from '../biblioteca';
import { Estudio } from '../estudio';
import { Lectura } from '../lectura';
import { TEXTOS } from '../textos';
import { colorDeStrong } from './fuentes';
import { Trazo } from './trazo';

/** La palabra original que se tocó, con lo que dice de ella el diccionario de Strong. */
@Component({
  selector: 'app-strong',
  imports: [Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[style.--strong-color]': 'colorDelNumero()', '(click)': 'alTocar($event)', '(auxclick)': 'alTocar($event)' },
  template: `
    <div class="elegir-seccion">
      @if (l.palabra()?.anterior; as anterior) {
        <button type="button" class="boton chico" (click)="l.palabra.set(anterior)"><app-trazo n="volver" />{{ t().volverA(anterior.texto ? t().entreComillas(anterior.texto) : anterior.numeros[0]) }}</button>
      }
      <div class="segmentos" role="radiogroup" [attr.aria-label]="t().idiomaDeDefiniciones">
        @for (cual of idiomas; track cual) {
          <label [title]="t().idiomas[cual]"><input type="radio" name="idioma-strong" [checked]="cual === idiomaStrong()" (change)="elegirIdioma(cual)"><span>{{ cual.toUpperCase() }}</span></label>
        }
      </div>
    </div>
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
  private readonly idioma = inject(Idioma).actual;
  protected readonly estudio = inject(Estudio);
  protected readonly t = inject(Idioma).textos(TEXTOS);

  /** El mismo color que tienen los números en el texto. */
  protected readonly colorDelNumero = computed(() => colorDeStrong(this.estudio.ajustes().strongColor));

  protected readonly idiomas: IdiomaPlataforma[] = ['es', 'en'];
  /** El de las definiciones: el de la página, mientras no se elija otro. */
  protected readonly idiomaStrong = computed(() => this.estudio.datos().idiomaStrong ?? this.idioma());

  /** Elegir el de la página es volver a seguirla. */
  protected elegirIdioma(cual: IdiomaPlataforma): void {
    this.estudio.cambiar({ idiomaStrong: cual === this.idioma() ? null : cual });
  }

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
