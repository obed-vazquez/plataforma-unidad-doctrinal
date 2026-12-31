import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { Estudio } from '../estudio';
import { Lectura } from '../lectura';
import { claveDe } from '../modelo/libros';
import { versionDe } from '../modelo/versiones';
import { TEXTOS } from '../textos';
import { Trazo } from './trazo';

/** Los que ya admite AndBible. */
const PROVEEDORES = ['Google Gemini', 'OpenAI (ChatGPT)', 'Anthropic (Claude)', 'xAI (Grok)', 'Mistral', 'DeepSeek', 'OpenRouter'];

interface Turno {
  pregunta: string;
  /** Vacía si no hubo respuesta. */
  respuesta?: string;
}

const PRIMER_TURNO: Record<IdiomaPlataforma, Turno> = {
  es: {
    pregunta: '¿Por qué Juan llama así a Cristo en Juan 1:1?',
    respuesta: 'La palabra griega es lógos, que significa palabra o mensaje. Así como una palabra da a conocer lo que alguien piensa, Cristo da a conocer al Padre (Juan 1:18). El versículo 14 aclara de quién habla: el que se hizo carne y habitó entre nosotros.',
  },
  en: {
    pregunta: 'Why does John call Christ “the Word” in John 1:1?',
    respuesta: 'The Greek word is lógos, which means word or message. Just as a word makes known what someone thinks, Christ makes the Father known (John 1:18). Verse 14 makes clear who it is about: the one who became flesh and dwelt among us.',
  },
};

/**
 * Conectar una cuenta propia de inteligencia artificial y preguntarle por el pasaje.
 * Sin servidor, la clave no se guarda ni se envía, y ninguna pregunta nueva tiene respuesta.
 */
@Component({
  selector: 'app-asistente',
  imports: [Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (estudio.datos().ia; as proveedor) {
      <div class="contexto">
        <span class="tenue">{{ t().seEnvia(proveedor) }}</span>
        <div class="fichas">
          <span class="ficha">{{ l.cita() }}</span>
          <span class="ficha">{{ sigla() }}</span>
          @if (notas()) { <span class="ficha">{{ t().notasTuyas(notas()) }}</span> }
        </div>
      </div>
      <div class="platica" aria-live="polite">
        @for (turno of platica(); track $index) {
          <p class="pregunta">{{ turno.pregunta }}</p>
          @if (turno.respuesta) { <div class="respuesta"><app-trazo n="ia" /><p>{{ turno.respuesta }}</p></div> }
          @else { <p class="problema">{{ t().sinRespuesta(proveedor) }}</p> }
        }
      </div>
      <form class="preguntar" (submit)="$event.preventDefault(); preguntar(campo.value); campo.value = ''">
        <input #campo type="text" autocomplete="off" [placeholder]="t().preguntaAlgo" [attr.aria-label]="t().preguntaAlgo">
        <button type="submit" class="ud-boton" [title]="t().preguntar" [attr.aria-label]="t().preguntar"><app-trazo n="subir" /></button>
      </form>
      <button type="button" class="enlace-chico" (click)="estudio.cambiar({ ia: null })">{{ t().desconectar(proveedor) }}</button>
    } @else {
      <p>{{ t().iaParaQue }}</p>
      <label class="campo"><span>{{ t().proveedor }}</span>
        <select #lista (change)="elegido.set(lista.value)">
          @for (proveedor of proveedores; track proveedor) { <option [selected]="proveedor === elegido()">{{ proveedor }}</option> }
        </select>
      </label>
      <label class="campo"><span>{{ t().clave }}</span>
        <input #clave type="password" autocomplete="off" (input)="hayClave.set(!!clave.value.trim())">
        <small>{{ t().claveNoEsSuscripcion }}</small>
      </label>
      <label class="aceptar"><input type="checkbox" [checked]="acepta()" (change)="acepta.set(!acepta())"><span>{{ t().aceptoEnviar(elegido()) }}</span></label>
      <button type="button" class="boton principal chico" [disabled]="!acepta() || !hayClave()" (click)="estudio.cambiar({ ia: elegido() })">{{ t().conectar }}</button>
    }
  `,
})
export class Asistente {
  protected readonly l = inject(Lectura);
  protected readonly estudio = inject(Estudio);
  protected readonly t = inject(Idioma).textos(TEXTOS);
  private readonly idioma = inject(Idioma).actual;

  protected readonly proveedores = PROVEEDORES;
  protected readonly elegido = signal(PROVEEDORES[0]);
  protected readonly acepta = signal(false);
  protected readonly hayClave = signal(false);
  private readonly nuevas = signal<Turno[]>([]);
  protected readonly platica = computed(() => [PRIMER_TURNO[this.idioma()], ...this.nuevas()]);

  protected readonly sigla = computed(() => versionDe(this.l.version())!.sigla);
  /** Las notas del pasaje que están a la vista. */
  protected readonly notas = computed(() => {
    const { libro, capitulo, versiculos } = this.l.pasaje();
    const claves = versiculos.map((n) => claveDe(libro, capitulo, n));
    return this.l
      .filas()
      .filter(({ clave }) => !claves.length || claves.includes(clave))
      .reduce((suma, { propias, topicos }) => suma + propias + topicos, 0);
  });

  protected preguntar(texto: string): void {
    const pregunta = texto.trim();
    if (pregunta) this.nuevas.update((turnos) => [...turnos, { pregunta }]);
  }
}
