import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal, output, signal } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { Temas } from '../../plataforma/temas';
import { Biblioteca } from '../biblioteca';
import { comoTema } from '../enlaces';
import { Estudio, Nota } from '../estudio';
import { Lectura } from '../lectura';
import { llana } from '../modelo/busqueda';
import { TEXTOS } from '../textos';
import { Trazo } from './trazo';

/** Cuántos temas de los documentos se ofrecen a la vez. */
const SUGERIDOS = 6;

export interface Elegible {
  id: string;
  titulo: string;
  cuantos: number;
}

/** Elegir un tópico: uno que ya existe, que se encuentra al escribir, o uno nuevo con lo que se escribió. */
@Component({
  selector: 'app-topicos',
  imports: [Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="topicos">
      <label class="campo con-icono">
        <app-trazo [n]="icono()" />
        <input #campo type="text" maxlength="80" autocomplete="off" role="combobox" aria-autocomplete="list" [attr.aria-expanded]="abierto()" [value]="texto()" [placeholder]="pide() || t().ligarATopico" [attr.aria-label]="pide() || t().ligarATopico"
               (focus)="abierto.set(true); biblioteca.pedirDocumentos()" (blur)="abierto.set(false)" (input)="texto.set(campo.value); abierto.set(true)" (keydown)="alTeclear($event)">
      </label>
      @if (abierto() && opciones().length) {
        <!-- Sin «preventDefault», tocar la lista le quitaría el foco al campo y la cerraría. -->
        <ul role="listbox" [attr.aria-label]="t().topicos" (mousedown)="$event.preventDefault()">
          @for (opcion of opciones(); track opcion.id) {
            <li role="option" [attr.aria-selected]="activo() === $index">
              <button type="button" class="opcion" tabindex="-1" [class.activa]="activo() === $index" (click)="tomar($index); campo.blur()">
                @if (opcion.yaExiste) { <b>{{ opcion.titulo }}</b><small>{{ entre() ? opcion.cuantos : t().cuantosVersiculos(opcion.cuantos) }}</small> }
                @else if (opcion.documento) { <app-trazo n="mas" /><b>{{ opcion.titulo }}<small>{{ t().temaDe(opcion.documento) }}</small></b> }
                @else { <app-trazo n="mas" /><b>{{ t().crearTopico(opcion.titulo) }}</b> }
              </button>
            </li>
          }
        </ul>
      }
    </div>
  `,
})
export class Topicos {
  /** Los que no se ofrecen, porque ya tienen lo que se va a agregar. */
  readonly menos = input<string[]>([]);
  /** Solo se busca entre estos, sin crear uno ni sugerir otros: tópicos o documentos, con los resaltados que tiene cada uno. */
  readonly entre = input<Elegible[] | null>(null);
  /** Lo que dice el campo cuando solo se busca. */
  readonly pide = input('');
  readonly icono = input<'topico' | 'analisis'>('topico');
  readonly filtra = output<string>();
  readonly elige = output<Nota>();
  readonly crea = output<string>();

  private readonly estudio = inject(Estudio);
  private readonly temas = inject(Temas);
  protected readonly biblioteca = inject(Biblioteca);
  private readonly l = inject(Lectura);
  protected readonly t = inject(Idioma).textos(TEXTOS);

  protected readonly texto = signal('');
  protected readonly abierto = signal(false);

  /** Primero los que tienen más versículos. Si ninguno se llama así, al principio se ofrece crearlo. */
  protected readonly opciones = computed(() => {
    const escrito = this.texto().trim();
    const palabras = llana(escrito).split(/\s+/).filter(Boolean);
    const entre = this.entre();
    const todos: (Elegible & { topico?: Nota })[] =
      entre ??
      this.estudio
        .notas()
        .filter(({ titulo }) => titulo.trim())
        .map((topico) => ({ id: topico.id, titulo: topico.titulo, cuantos: topico.pasajes.reduce((suma, { versiculos }) => suma + versiculos.length, 0), topico }));
    const topicos = todos
      .filter(({ id, titulo }) => !this.menos().includes(id) && palabras.every((palabra) => llana(titulo).includes(palabra)))
      .map(({ topico = null, ...uno }) => ({ ...uno, topico, documento: '', yaExiste: true }))
      .sort((a, b) => b.cuantos - a.cuantos || a.titulo.localeCompare(b.titulo));
    if (entre) return topicos;
    const yaHay = new Set([...todos.map(({ titulo }) => llana(titulo.trim())), llana(escrito)]);
    const existe = todos.some(({ titulo }) => llana(titulo.trim()) === llana(escrito));
    const nuevo = escrito && !existe ? [{ id: '', titulo: escrito, cuantos: 0, topico: null, documento: '', yaExiste: false }] : [];
    return [...nuevo, ...topicos, ...this.sugeridos(palabras, yaHay)];
  });

  /** Primero los temas de los documentos que citan lo elegido; al escribir, también los de todos los documentos. */
  private sugeridos(palabras: string[], yaHay: Set<string>) {
    const temas = [...this.l.temasDeLoElegido(), ...(palabras.length ? this.deTodos() : [])];
    return temas
      .filter(({ titulo }) => {
        const suyo = llana(titulo);
        if (yaHay.has(suyo) || this.temas.bloqueado(titulo) || !palabras.every((palabra) => suyo.includes(palabra))) return false;
        yaHay.add(suyo);
        return true;
      })
      .slice(0, SUGERIDOS)
      .map(({ titulo, documento }) => ({ id: `tema:${titulo}`, titulo, cuantos: 0, topico: null, documento, yaExiste: false }));
  }

  private readonly deTodos = computed(() =>
    this.biblioteca.documentos().flatMap(({ titulo }) => {
      const tema = comoTema(titulo);
      return tema ? [{ titulo: tema, documento: titulo }] : [];
    }),
  );
  /** La que se elegiría con Enter: la primera que ya existe. */
  protected readonly activo = linkedSignal(() => Math.max(0, this.opciones().findIndex(({ yaExiste }) => yaExiste)));

  protected tomar(i: number): void {
    const opcion = this.opciones()[i];
    if (!opcion) return;
    this.texto.set('');
    this.abierto.set(false);
    if (this.entre()) this.filtra.emit(opcion.id);
    else if (opcion.topico) this.elige.emit(opcion.topico);
    else this.crea.emit(opcion.titulo);
  }

  protected alTeclear(evento: KeyboardEvent): void {
    const cuantas = this.opciones().length;
    if (evento.key === 'ArrowDown' || evento.key === 'ArrowUp') {
      evento.preventDefault();
      this.abierto.set(true);
      if (cuantas) this.activo.update((i) => (i + (evento.key === 'ArrowDown' ? 1 : cuantas - 1)) % cuantas);
    } else if (evento.key === 'Enter') {
      evento.preventDefault();
      this.tomar(this.activo());
    } else if (evento.key === 'Escape' && this.abierto()) {
      evento.stopPropagation();
      this.abierto.set(false);
    }
  }
}
