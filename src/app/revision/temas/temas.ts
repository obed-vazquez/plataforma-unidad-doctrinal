import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Idioma } from '../../plataforma/idioma';
import { Temas } from '../../plataforma/temas';
import { TEXTOS } from './textos';

interface Tema {
  titulo: string;
  documentos: string[];
}

const FILTROS = ['todos', 'si', 'no'] as const;
type Filtro = (typeof FILTROS)[number];

const plano = (texto: string) => texto.normalize('NFD').replace(/\p{Mn}/gu, '').toLowerCase();

/** Cuáles temas de los documentos se sugieren como tópicos al leer la Biblia. */
@Component({
  selector: 'app-temas-sugeridos',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './temas.html',
  styleUrl: './temas.css',
})
export class TemasSugeridos {
  protected readonly temas = inject(Temas);
  protected readonly t = inject(Idioma).textos(TEXTOS);
  protected readonly filtros = FILTROS;

  private readonly todos = toSignal(inject(HttpClient).get<Tema[]>('/datos/temas.json'), { initialValue: [] });
  protected readonly escrito = signal('');
  protected readonly filtro = signal<Filtro>('todos');

  protected readonly cuantos = computed((): Record<Filtro, number> => {
    const bloqueados = this.todos().filter(({ titulo }) => this.temas.bloqueado(titulo)).length;
    return { todos: this.todos().length, si: this.todos().length - bloqueados, no: bloqueados };
  });

  protected readonly lista = computed(() => {
    const palabras = plano(this.escrito()).split(/\s+/).filter(Boolean);
    return this.todos()
      .map((tema) => ({ ...tema, sugerido: !this.temas.bloqueado(tema.titulo) }))
      .filter(({ titulo, documentos, sugerido }) => {
        if (this.filtro() !== 'todos' && sugerido !== (this.filtro() === 'si')) return false;
        const todo = plano([titulo, ...documentos].join(' '));
        return palabras.every((palabra) => todo.includes(palabra));
      });
  });
}
