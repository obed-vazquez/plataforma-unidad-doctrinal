import {
  ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, computed, inject, input, signal, untracked,
  viewChild,
} from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { Estudio } from '../estudio';
import { Lectura } from '../lectura';
import { Pasaje, citaDe, faltanEn } from '../modelo/libros';
import { aHtml, aMarkdown, direccionWeb } from '../modelo/markdown';
import { TEXTOS } from '../textos';
import { Topicos } from './topicos';
import { Trazo } from './trazo';

/** Con cuánto escrito se puede sugerir un tópico. */
const PARA_SUGERIR = 40;

const TOPICOS: Record<string, Record<IdiomaPlataforma, string>> = {
  'jn.1': { es: 'La deidad de Cristo', en: 'The deity of Christ' },
  'jn.3': { es: 'El nuevo nacimiento', en: 'The new birth' },
  'ef.2': { es: 'La salvación por gracia', en: 'Salvation by grace' },
  'sal.23': { es: 'Dios como pastor', en: 'God as shepherd' },
  '2ti.3': { es: 'La inspiración de la Escritura', en: 'The inspiration of Scripture' },
};

/**
 * Escribir una nota viéndola con su formato. Se guarda sola. Puede tener versículos de varios
 * capítulos y libros, y un tópico que la reúne con otras.
 */
@Component({
  selector: 'app-editor',
  imports: [Topicos, Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (nota(); as nota) {
      <section class="editor" (keydown)="alTeclear($event)">
        @if (nota.publica) {
          <p class="quien-la-lee">{{ t().sonPublicas }} <button type="button" class="enlace-chico" (click)="l.dialogo.set({ tipo: 'aviso', titulo: t().comoSeComparten, texto: t().comoSeCompartenTexto })">{{ t().prefeririaQueNo }}</button></p>
        } @else {
          <p class="quien-la-lee">{{ t().soloTuLaLees }}</p>
        }

        @if (nota.titulo) {
          <label class="campo">
            <span>{{ t().topico }}</span>
            <input type="text" maxlength="80" [value]="nota.titulo" (input)="titular($event)">
          </label>
        } @else {
          <app-topicos (elige)="l.juntarNota($event)" (crea)="estudio.cambiarNota(nota.id, { titulo: $event })" />
        }
        @if (sugerencia(); as titulo) {
          <p class="sugerencia"><app-trazo n="ia" /><span>{{ t().topicoSugerido }} <b>{{ titulo }}</b></span>
            <button type="button" class="enlace-chico" (click)="estudio.cambiarNota(nota.id, { titulo })">{{ t().usarlo }}</button>
            <button type="button" class="enlace-chico" (click)="descartada.set(true)">{{ t().no }}</button></p>
        }

        <div class="ligados" role="group" [attr.aria-label]="t().versiculosLigados">
          @for (pasaje of nota.pasajes; track $index) {
            <span class="ficha">{{ cita(pasaje) }}
              @if (nota.pasajes.length > 1) {
                <button type="button" [attr.aria-label]="t().desligar(cita(pasaje))" (click)="desligar($index)"><app-trazo n="cerrar" /></button>
              }
            </span>
          }
          @if (porLigar(); as pasaje) {
            <button type="button" class="ficha" [title]="t().agregarANota(cita(pasaje))" (click)="ligar(pasaje)"><app-trazo n="mas" />{{ cita(pasaje) }}</button>
          } @else {
            <span class="tenue">{{ t().comoLigar }}</span>
          }
        </div>

        <div class="escribir">
          @if (codigo()) {
            <textarea #fuente spellcheck="false" [attr.aria-label]="t().textoDeLaNota" [value]="nota.texto" (input)="estudio.cambiarNota(nota.id, { texto: fuente.value })"></textarea>
          } @else {
            <div class="formato" role="toolbar" [attr.aria-label]="t().formato" (mousedown)="$event.preventDefault()">
              <button type="button" class="ud-boton" [title]="t().negritas" [attr.aria-label]="t().negritas" (click)="aplicar('bold')"><b>B</b></button>
              <button type="button" class="ud-boton" [title]="t().cursivas" [attr.aria-label]="t().cursivas" (click)="aplicar('italic')"><i>I</i></button>
              <button type="button" class="ud-boton" [title]="t().subtitulo" [attr.aria-label]="t().subtitulo" (click)="bloque('h3')"><b>T</b></button>
              <button type="button" class="ud-boton" [title]="t().lista" [attr.aria-label]="t().lista" (click)="aplicar('insertUnorderedList')"><app-trazo n="lista" /></button>
              <button type="button" class="ud-boton" [title]="t().listaNumerada" [attr.aria-label]="t().listaNumerada" (click)="aplicar('insertOrderedList')"><app-trazo n="numeros" /></button>
              <button type="button" class="ud-boton" [title]="t().citar" [attr.aria-label]="t().citar" (click)="bloque('blockquote')"><app-trazo n="cita" /></button>
              <button type="button" class="ud-boton" [title]="t().enlazar" [attr.aria-label]="t().enlazar" [attr.aria-expanded]="!!enlazando()" (click)="pedirEnlace()"><app-trazo n="enlace" /></button>
            </div>
            @if (enlazando(); as pedido) {
              <div class="pedir-enlace">
                @if (pedido.elegido) {
                  <input #direccion type="url" placeholder="https://" [attr.aria-label]="t().direccion" (keydown.enter)="$event.preventDefault(); enlazar(direccion.value)">
                  <button type="button" class="boton borde chico" (click)="enlazar(direccion.value)">{{ t().enlazar }}</button>
                } @else { <p class="tenue">{{ t().eligePalabras }}</p> }
              </div>
            }
            <div #hoja class="hoja-de-nota con-formato" contenteditable="true" role="textbox" aria-multiline="true" [attr.aria-label]="t().textoDeLaNota" [attr.data-vacia]="nota.texto ? null : t().escribeAqui"
                 (input)="guardar()" (paste)="alPegar($event)"></div>
          }
          <button type="button" class="ver-codigo" title="Markdown" aria-label="Markdown" [attr.aria-pressed]="codigo()" (click)="alternarCodigo()"><app-trazo n="codigo" /></button>
        </div>

        <footer>
          <span class="tenue" role="status">{{ t().guardada }}</span>
          <button type="button" class="boton chico" (click)="l.cancelarNota()">{{ t().cancelar }}</button>
          <button type="button" class="boton principal chico" (click)="l.cerrarNota()">{{ t().listo }}</button>
        </footer>
      </section>
    }
  `,
})
export class Editor {
  readonly id = input.required<string>();

  protected readonly l = inject(Lectura);
  protected readonly estudio = inject(Estudio);
  protected readonly t = inject(Idioma).textos(TEXTOS);
  private readonly idioma = inject(Idioma).actual;
  private readonly elemento: HTMLElement = inject(ElementRef).nativeElement;
  private readonly hoja = viewChild<ElementRef<HTMLElement>>('hoja');

  protected readonly nota = computed(() => this.estudio.notas().find(({ id }) => id === this.id()));
  protected readonly codigo = signal(false);
  protected readonly descartada = signal(false);
  protected readonly enlazando = signal<{ rango: Range | null; elegido: boolean } | null>(null);

  /** Los versículos enfocados que todavía no están en la nota. */
  protected readonly porLigar = computed<Pasaje | null>(() => faltanEn(this.nota()?.pasajes ?? [], this.l.pasaje()));

  /** Con una inteligencia artificial conectada, a qué tópico se parece lo que se escribe. */
  protected readonly sugerencia = computed(() => {
    const nota = this.nota();
    if (!this.estudio.datos().ia || !nota || nota.titulo || this.descartada() || nota.texto.length < PARA_SUGERIR) return null;
    const { libro, capitulo } = nota.pasajes[0];
    return TOPICOS[`${libro}.${capitulo}`]?.[this.idioma()] ?? null;
  });

  constructor() {
    afterRenderEffect(() => {
      this.id();
      untracked(() => {
        this.ponerTexto();
        this.escribirAlFinal();
      });
    });
  }

  protected cita(pasaje: Pasaje): string {
    return citaDe(pasaje, this.idioma());
  }

  private ponerTexto(): void {
    const hoja = this.hoja()?.nativeElement;
    // «aHtml» solo produce las etiquetas del formato; lo demás queda como texto.
    if (!hoja) return;
    hoja.innerHTML = aHtml(this.nota()?.texto ?? '');
    // Después de una cita se sigue en un renglón aparte.
    if (!hoja.lastElementChild || hoja.lastElementChild.nodeName === 'BLOCKQUOTE') {
      hoja.append(Object.assign(document.createElement('p'), { innerHTML: '<br>' }));
    }
  }

  private escribirAlFinal(): void {
    const hoja = this.hoja()?.nativeElement;
    if (!hoja) return;
    hoja.focus({ preventScroll: true });
    const seleccion = getSelection();
    seleccion?.selectAllChildren(hoja.lastElementChild!);
    seleccion?.collapseToEnd();
  }

  protected titular(evento: Event): void {
    const titulo = (evento.target as HTMLInputElement).value;
    this.estudio.cambiarNota(this.id(), { titulo });
    // Sin tópico se vuelve a ofrecer la lista, y se sigue escribiendo ahí.
    if (!titulo) setTimeout(() => this.elemento.querySelector<HTMLElement>('.topicos input')?.focus());
  }

  protected guardar(): void {
    this.estudio.cambiarNota(this.id(), { texto: aMarkdown(this.hoja()!.nativeElement) });
  }

  protected ligar(pasaje: Pasaje): void {
    this.estudio.cambiarNota(this.id(), { pasajes: [...this.nota()!.pasajes, pasaje] });
  }

  protected desligar(i: number): void {
    this.estudio.cambiarNota(this.id(), { pasajes: this.nota()!.pasajes.filter((_, n) => n !== i) });
  }

  // ----------------------------------------------------- formato ---

  protected aplicar(orden: string): void {
    this.hoja()!.nativeElement.focus();
    document.execCommand('styleWithCSS', false, 'false');
    document.execCommand(orden);
    this.guardar();
  }

  protected bloque(etiqueta: 'h3' | 'blockquote'): void {
    const puesto = document.queryCommandValue('formatBlock').toLowerCase() === etiqueta;
    this.hoja()!.nativeElement.focus();
    document.execCommand('formatBlock', false, puesto ? 'p' : etiqueta);
    this.guardar();
  }

  private elegido(): Range | null {
    const seleccion = getSelection();
    const rango = seleccion?.rangeCount ? seleccion.getRangeAt(0) : null;
    return rango && !rango.collapsed && this.hoja()!.nativeElement.contains(rango.commonAncestorContainer) ? rango.cloneRange() : null;
  }

  protected pedirEnlace(): void {
    const rango = this.elegido();
    this.enlazando.update((abierto) => (abierto ? null : { rango, elegido: !!rango }));
  }

  protected enlazar(direccion: string): void {
    const web = direccionWeb(/^https?:/i.test(direccion.trim()) ? direccion : `https://${direccion.trim()}`);
    const rango = this.enlazando()?.rango;
    if (!web || !rango) return;
    this.enlazarRango(rango, web);
    this.enlazando.set(null);
  }

  private enlazarRango(rango: Range, web: string): void {
    this.hoja()!.nativeElement.focus();
    const seleccion = getSelection()!;
    seleccion.removeAllRanges();
    seleccion.addRange(rango);
    document.execCommand('createLink', false, web);
    this.guardar();
  }

  /** Una dirección pegada sobre unas palabras las convierte en enlace; lo demás se pega sin formato. */
  protected alPegar(evento: ClipboardEvent): void {
    evento.preventDefault();
    const pegado = evento.clipboardData?.getData('text/plain') ?? '';
    const web = direccionWeb(pegado);
    const rango = this.elegido();
    if (web && rango) this.enlazarRango(rango, web);
    else document.execCommand('insertText', false, pegado);
  }

  protected alternarCodigo(): void {
    this.enlazando.set(null);
    this.codigo.update((viendo) => !viendo);
    if (!this.codigo()) setTimeout(() => this.ponerTexto());
  }

  protected alTeclear(evento: KeyboardEvent): void {
    if (evento.key !== 'Escape') return;
    evento.stopPropagation();
    if (this.enlazando()) this.enlazando.set(null);
    else this.l.cancelarNota();
  }
}
