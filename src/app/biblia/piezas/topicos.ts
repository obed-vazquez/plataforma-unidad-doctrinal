import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal, output, signal } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { Estudio, Nota } from '../estudio';
import { llana } from '../modelo/busqueda';
import { TEXTOS } from '../textos';
import { Trazo } from './trazo';

/** Elegir un tópico: uno que ya existe, que se encuentra al escribir, o uno nuevo con lo que se escribió. */
@Component({
  selector: 'app-topicos',
  imports: [Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="topicos">
      <label class="campo con-icono">
        <app-trazo n="topico" />
        <input #campo type="text" maxlength="80" autocomplete="off" role="combobox" aria-autocomplete="list" [attr.aria-expanded]="abierto()" [value]="texto()" [placeholder]="t().ligarATopico" [attr.aria-label]="t().ligarATopico"
               (focus)="abierto.set(true)" (blur)="abierto.set(false)" (input)="texto.set(campo.value); abierto.set(true)" (keydown)="alTeclear($event)">
      </label>
      @if (abierto() && opciones().length) {
        <!-- Sin «preventDefault», tocar la lista le quitaría el foco al campo y la cerraría. -->
        <ul role="listbox" [attr.aria-label]="t().topicos" (mousedown)="$event.preventDefault()">
          @for (opcion of opciones(); track opcion.id) {
            <li role="option" [attr.aria-selected]="activo() === $index">
              <button type="button" class="opcion" tabindex="-1" [class.activa]="activo() === $index" (click)="tomar($index); campo.blur()">
                @if (opcion.topico) { <b>{{ opcion.titulo }}</b><small>{{ t().cuantosVersiculos(opcion.cuantos) }}</small> }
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
  readonly elige = output<Nota>();
  readonly crea = output<string>();

  private readonly estudio = inject(Estudio);
  protected readonly t = inject(Idioma).textos(TEXTOS);

  protected readonly texto = signal('');
  protected readonly abierto = signal(false);

  /** Primero los que tienen más versículos. Si ninguno se llama así, al principio se ofrece crearlo. */
  protected readonly opciones = computed(() => {
    const escrito = this.texto().trim();
    const palabras = llana(escrito).split(/\s+/).filter(Boolean);
    const todos = this.estudio.notas().filter(({ titulo }) => titulo.trim());
    const topicos = todos
      .filter(({ id, titulo }) => !this.menos().includes(id) && palabras.every((palabra) => llana(titulo).includes(palabra)))
      .map((topico) => ({
        id: topico.id,
        titulo: topico.titulo,
        cuantos: topico.pasajes.reduce((suma, { versiculos }) => suma + versiculos.length, 0),
        topico: topico as Nota | null,
      }))
      .sort((a, b) => b.cuantos - a.cuantos || a.titulo.localeCompare(b.titulo));
    const existe = todos.some(({ titulo }) => llana(titulo.trim()) === llana(escrito));
    return escrito && !existe ? [{ id: '', titulo: escrito, cuantos: 0, topico: null }, ...topicos] : topicos;
  });
  /** La que se elegiría con Enter: la primera que ya existe. */
  protected readonly activo = linkedSignal(() => Math.max(0, this.opciones().findIndex(({ topico }) => topico)));

  protected tomar(i: number): void {
    const opcion = this.opciones()[i];
    if (!opcion) return;
    this.texto.set('');
    this.abierto.set(false);
    if (opcion.topico) this.elige.emit(opcion.topico);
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
