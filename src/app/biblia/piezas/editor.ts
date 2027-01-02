import {
  ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, computed, effect, inject, input, signal, untracked,
  viewChild,
} from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { Estudio } from '../estudio';
import { Lectura } from '../lectura';
import { FormatoDeCopia } from '../modelo/copiar';
import { Pasaje, citaDe, citaDeVarios } from '../modelo/libros';
import { aHtml, aMarkdown, aRenglones, direccionWeb } from '../modelo/markdown';
import { TEXTOS } from '../textos';
import { Topicos } from './topicos';
import { Trazo } from './trazo';

/**
 * Escribir una nota viéndola con su formato. Se guarda sola. Puede tener versículos de varios
 * capítulos y libros, y un tópico que la reúne con otras.
 */
@Component({
  selector: 'app-editor',
  imports: [Topicos, Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:selectionchange)': 'recordarCursor()' },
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

        <div class="ligados" role="group" [attr.aria-label]="t().versiculosLigados">
          @for (pasaje of nota.pasajes; track $index) {
            <span class="ficha">{{ cita(pasaje) }}
              @if (nota.pasajes.length > 1) {
                <button type="button" [attr.aria-label]="t().desligar(cita(pasaje))" (click)="desligar($index)"><app-trazo n="cerrar" /></button>
              }
            </span>
          }
          @for (pasaje of porLigar(); track cita(pasaje)) {
            <button type="button" class="ficha" [title]="t().agregarANota(cita(pasaje))" (click)="ligar(pasaje)"><app-trazo n="mas" />{{ cita(pasaje) }}</button>
          } @empty {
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
              <button type="button" class="ud-boton" [title]="t().ponerCita(citaDeLoElegido())" [attr.aria-label]="t().ponerCita(citaDeLoElegido())" [disabled]="!citaDeLoElegido()" (click)="ponerCita()"><app-trazo n="versiculo" /></button>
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
                 (input)="guardar()" (paste)="alPegar($event)"></div>          }
          <button type="button" class="ver-codigo" title="Markdown" aria-label="Markdown" [attr.aria-pressed]="codigo()" (click)="alternarCodigo()"><app-trazo n="codigo" /></button>
        </div>
        @if (citaPuesta() && !codigo()) {
          <p class="cita-puesta" role="status"><span>{{ t().conTuFormato }}</span>
            <button type="button" class="enlace-chico" (click)="l.dialogo.set({ tipo: 'copia' })">{{ t().cambiarFormato }}</button>
            <button type="button" class="enlace-chico" (click)="quitarCita()">{{ t().quitarLaCita }}</button>
          </p>
        }

        <footer>
          <span class="tenue" role="status">{{ t().guardada }}</span>
          <button type="button" class="boton chico eliminar" (click)="l.eliminarNota(nota)"><app-trazo n="borrar" />{{ nota.titulo ? t().borrarTopico : t().borrarNota }}</button>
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
  protected readonly enlazando = signal<{ rango: Range | null; elegido: boolean } | null>(null);

  /** Los versículos enfocados que todavía no están en la nota. */
  protected readonly porLigar = computed<Pasaje[]>(() => this.l.faltan(this.nota()?.pasajes ?? []));

  constructor() {
    afterRenderEffect(() => {
      this.id();
      untracked(() => {
        this.ponerTexto();
        this.escribirAlFinal();
      });
    });
    // Al cambiar el formato por defecto cambia la que se acaba de poner.
    const formato = computed(() => this.estudio.datos().copia);
    effect(() => {
      formato();
      untracked(() => this.escribirCita());
    });
  }

  protected cita(pasaje: Pasaje): string {
    return citaDe(pasaje, this.idioma());
  }

  private ponerTexto(): void {
    const hoja = this.hoja()?.nativeElement;
    // «aHtml» solo produce las etiquetas del formato; lo demás queda como texto.
    if (!hoja) return;
    this.citaPuesta.set(null);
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
    const hoja = this.hoja()!.nativeElement;
    // Si la cita se borró, ya no hay a qué cambiarle el formato.
    if (this.citaPuesta() && !hoja.contains(this.citaPuesta()!.donde)) this.citaPuesta.set(null);
    this.estudio.cambiarNota(this.id(), { texto: aMarkdown(hoja) });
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

  /** Dónde se estaba escribiendo: al elegir versículos en el texto, la nota deja de tener el cursor. */
  private cursor: Range | null = null;

  protected recordarCursor(): void {
    const seleccion = getSelection();
    const rango = seleccion?.rangeCount ? seleccion.getRangeAt(0) : null;
    if (rango && this.hoja()?.nativeElement.contains(rango.commonAncestorContainer)) this.cursor = rango.cloneRange();
  }

  protected readonly citaDeLoElegido = computed(() => citaDeVarios(this.l.pasajes(), this.idioma()));

  /** La última que se puso: dónde está, y cómo se escribe con cada formato. */
  protected readonly citaPuesta = signal<{ donde: HTMLElement; escribir: (formato: FormatoDeCopia) => string } | null>(null);

  /** Pone lo seleccionado como si se hubiera copiado y pegado aquí: con el formato de copia de la persona, donde estaba escribiendo. */
  protected ponerCita(): void {
    const hoja = this.hoja()!.nativeElement;
    if (!this.l.pasajes().length) return;
    const escribir = this.l.loElegido();
    const donde = document.createElement('span');
    const sigue = document.createTextNode('\u00a0');
    const cursor = this.cursor && hoja.contains(this.cursor.commonAncestorContainer) ? this.cursor : document.createRange();
    if (!hoja.contains(cursor.commonAncestorContainer)) cursor.selectNodeContents(hoja.lastElementChild ?? hoja);
    cursor.collapse(false);
    // Un renglón vacío solo tiene un salto, que quedaría antes de la cita.
    const renglon = cursor.startContainer as Element;
    if (renglon.nodeType === 1 && renglon !== hoja && !renglon.textContent) renglon.replaceChildren();
    const pegada = renglon.nodeType === 3 && /\S$/.test(renglon.textContent!.slice(0, cursor.startOffset));
    cursor.insertNode(sigue);
    cursor.insertNode(donde);
    if (pegada) cursor.insertNode(document.createTextNode(' '));
    this.citaPuesta.set({ donde, escribir });
    this.escribirCita();
    hoja.focus({ preventScroll: true });
    getSelection()!.collapse(sigue, 1);
  }

  /** La escribe con el formato por defecto. En la nota el enlace siempre va en la cita, no como una dirección suelta. */
  private escribirCita(): void {
    const puesta = this.citaPuesta();
    if (!puesta || !this.hoja()?.nativeElement.contains(puesta.donde)) return;
    const formato = { ...this.estudio.datos().copia, markdown: true };
    // «aRenglones» solo produce las etiquetas del formato; lo demás queda como texto.
    puesta.donde.innerHTML = aRenglones(puesta.escribir(formato));
    this.guardar();
  }

  protected quitarCita(): void {
    this.citaPuesta()?.donde.remove();
    this.citaPuesta.set(null);
    this.guardar();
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
    else this.l.cerrarNota();
  }
}
