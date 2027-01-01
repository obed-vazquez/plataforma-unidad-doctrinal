import { ChangeDetectionStrategy, Component, computed, inject, input, linkedSignal, output, signal } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { NotaAjena, PASAJES_DE } from '../datos/comunidad';
import { Estudio, Nota } from '../estudio';
import { Lectura } from '../lectura';
import { Pasaje, citaDe } from '../modelo/libros';
import { llana } from '../modelo/busqueda';
import { aHtml, sinFormato } from '../modelo/markdown';
import { TEXTOS } from '../textos';
import { AlLlegar } from './al-llegar';
import { Topicos } from './topicos';
import { Trazo } from './trazo';

type Clase = 'notas' | 'topicos';
const esDe = (clase: Clase) => ({ titulo }: Nota) => !!titulo === (clase === 'topicos');

const POR_LISTA = 12;

/** Todas las notas propias, o todos los tópicos, para buscarlos y abrirlos. Se cargan conforme se baja. */
@Component({
  selector: 'app-mis-notas',
  imports: [AlLlegar, Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let topicos = de() === 'topicos';
    <label class="campo con-icono">
      <app-trazo n="buscar" />
      <input #campo type="search" [placeholder]="topicos ? t().buscarEnTopicos : t().buscarEnNotas" [attr.aria-label]="topicos ? t().buscarEnTopicos : t().buscarEnNotas" (input)="busqueda.set(campo.value)">
    </label>
    <ul class="resultados">
      @for (nota of cargadas(); track nota.id) {
        <li>
          <button type="button" (click)="abrir(nota)">
            <b><app-trazo [n]="nota.titulo ? 'topico' : 'nota'" />{{ nota.titulo || nota.citas }}</b>
            <span>{{ nota.resumen }}</span>
            <small>@if (nota.titulo) {{{ nota.citas }}. }{{ nota.fecha }}@if (!nota.publica) {. {{ t().privada }}}</small>
          </button>
        </li>
      } @empty {
        <li class="tenue">{{ topicos ? t().ningunTopico : t().ningunaNota }}</li>
      }
    </ul>
    @if (cargadas().length < notas().length) {
      <div class="esperando" [appAlLlegar]="cargadas().length" (llega)="cuantas.set(cuantas() + POR_LISTA)"><i></i><i></i></div>
    }
  `,
})
export class MisNotas {
  readonly de = input.required<Clase>();
  /** Se abrió una: lo que sigue es leerla en su pasaje. */
  readonly abierta = output<void>();

  private readonly l = inject(Lectura);
  private readonly estudio = inject(Estudio);
  protected readonly t = inject(Idioma).textos(TEXTOS);
  private readonly idioma = inject(Idioma).actual;

  protected readonly POR_LISTA = POR_LISTA;
  protected readonly busqueda = signal('');
  protected readonly cuantas = linkedSignal({ source: this.busqueda, computation: () => POR_LISTA });
  protected readonly cargadas = computed(() => this.notas().slice(0, this.cuantas()));
  protected readonly notas = computed(() => {
    const palabras = llana(this.busqueda()).split(/\s+/).filter(Boolean);
    const fechas = new Intl.DateTimeFormat(this.idioma(), { day: 'numeric', month: 'long', year: 'numeric' });
    return this.estudio
      .notas()
      .filter(esDe(this.de()))
      .map((nota) => ({
        ...nota,
        resumen: sinFormato(nota.texto),
        citas: nota.pasajes.map((pasaje: Pasaje) => citaDe(pasaje, this.idioma())).join('; '),
        fecha: fechas.format(new Date(nota.cambiada)),
      }))
      .filter((nota) => {
        const todo = llana(`${nota.titulo} ${nota.resumen} ${nota.citas}`);
        return palabras.every((palabra) => todo.includes(palabra));
      })
      .sort((a, b) => b.cambiada.localeCompare(a.cambiada));
  });

  protected async abrir(nota: Nota): Promise<void> {
    await this.l.abrir(nota.pasajes[0]);
    this.l.abrirPanel(this.de());
    this.abierta.emit();
  }
}

/** Las notas propias, o los tópicos, de lo elegido o, sin elegir nada, de todo el capítulo. */
@Component({
  selector: 'app-notas',
  imports: [MisNotas, Topicos, Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let topicos = de() === 'topicos';
    @if (hay()) {
      <div class="segmentos" role="radiogroup" [attr.aria-label]="topicos ? t().topicos : t().tusNotas">
        <label><input type="radio" name="que-notas" [checked]="!todas()" (change)="todas.set(false)"><span>{{ l.cita() }}</span></label>
        <label><input type="radio" name="que-notas" [checked]="todas()" (change)="todas.set(true)"><span>{{ topicos ? t().todos : t().todas }}</span></label>
      </div>
    }
    @if (todas()) {
      <app-mis-notas [de]="de()" (abierta)="todas.set(false)" />
    } @else {
      @for (nota of notas(); track nota.id) {
        @if (nota.id !== l.editando()) {
          <article class="nota" [class.de-topico]="nota.titulo">
            <header>
              <app-trazo [n]="nota.titulo ? 'topico' : 'nota'" />
              <h3>{{ nota.titulo || nota.cita }}</h3>
              @if (!nota.publica) { <span class="privada" [title]="t().privada"><app-trazo n="candado" /></span> }
              <button type="button" class="ud-boton" [title]="t().editar" [attr.aria-label]="t().editar" (click)="l.editarNota(nota.id)"><app-trazo n="editar" /></button>
              <button type="button" class="ud-boton" [title]="t().mas" [attr.aria-label]="t().mas" [attr.aria-expanded]="abierta() === nota.id" (click)="abierta.set(abierta() === nota.id ? null : nota.id)"><app-trazo n="puntos" /></button>
            </header>
            @if (abierta() === nota.id) {
              <div class="submenu">
                @if (!nota.titulo) { <button type="button" class="opcion" (click)="l.editarNota(nota.id); abierta.set(null)"><app-trazo n="topico" />{{ t().hacerTopico }}</button> }
                @if (nota.publica) { <button type="button" class="opcion" (click)="hacerPrivada(nota)"><app-trazo n="candado" />{{ t().hacerPrivada }}</button> }
                @else { <button type="button" class="opcion" (click)="publicar(nota)"><app-trazo n="mundo" />{{ t().hacerPublica }}</button> }
                <button type="button" class="opcion" (click)="borrar(nota)"><app-trazo n="borrar" />{{ topicos ? t().borrarTopico : t().borrarNota }}</button>
              </div>
            }
            <div class="con-formato" [innerHTML]="nota.html"></div>
            @if (nota.titulo) {
              <div class="fichas">
                @for (pasaje of nota.ligados; track pasaje.cita) {
                  <button type="button" class="ficha" (click)="l.abrir(pasaje.pasaje)">{{ pasaje.cita }}</button>
                }
              </div>
            }
          </article>
        }
      } @empty {
        <p class="tenue">{{ topicos ? t().sinTopicos(l.cita()) : t().sinNotas(l.cita()) }}</p>
      }

      @if (!l.elegidos().length) {
        <p class="tenue">{{ topicos ? t().eligeParaTopico : t().eligeParaAnotar }}</p>
      } @else if (topicos) {
        <app-topicos [menos]="l.topicosConLoElegido()" (elige)="l.ligar($event)" (crea)="l.anotar($event)" />
      } @else {
        <div class="botones">
          <button type="button" class="boton borde chico" (click)="l.anotar()"><app-trazo n="mas" />{{ t().nuevaNota }}</button>
        </div>
      }
    }
  `,
})
export class Notas {
  readonly de = input.required<Clase>();

  protected readonly l = inject(Lectura);
  protected readonly estudio = inject(Estudio);
  protected readonly t = inject(Idioma).textos(TEXTOS);
  private readonly idioma = inject(Idioma).actual;

  protected readonly abierta = signal<string | null>(null);
  /** Al elegir otra cosa se vuelve a las de ese lugar. */
  protected readonly todas = linkedSignal({ source: this.l.cita, computation: () => false });

  protected readonly hay = computed(() => this.estudio.notas().some(esDe(this.de())));
  protected readonly notas = computed(() =>
    this.l.notasEnFoco().filter(esDe(this.de())).map((nota) => ({
      ...nota,
      html: aHtml(nota.texto),
      cita: citaDe(nota.pasajes[0], this.idioma()),
      ligados: nota.pasajes.map((pasaje) => ({ pasaje, cita: citaDe(pasaje, this.idioma()) })),
    })),
  );

  /** Dos pasos: encontrar la opción y confirmar, porque lo público ayuda a los demás. */
  protected hacerPrivada({ id }: Nota): void {
    this.abierta.set(null);
    this.l.dialogo.set({
      tipo: 'confirmar',
      titulo: this.t().hacerPrivada,
      texto: this.t().hacerPrivadaTexto,
      si: this.t().hacerPrivadaSi,
      hacer: () => this.estudio.cambiarNota(id, { publica: false }),
    });
  }

  protected publicar({ id }: Nota): void {
    this.abierta.set(null);
    this.estudio.cambiarNota(id, { publica: true });
  }

  protected borrar({ id, titulo }: Nota): void {
    this.abierta.set(null);
    this.l.dialogo.set({
      tipo: 'confirmar',
      titulo: titulo ? this.t().borrarTopico : this.t().borrarNota,
      texto: titulo ? this.t().borrarTopicoTexto : this.t().borrarNotaTexto,
      si: this.t().borrar,
      peligro: true,
      hacer: () => this.estudio.borrarNota(id),
    });
  }
}

const POR_TANDA = 3;
const DIAS_DE_NUEVA = 14;

/** Con algo elegido, si se ve lo de ahí o lo de todo el capítulo. */
@Component({
  selector: 'app-ambito',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (l.elegidos().length) {
      <div class="segmentos" role="radiogroup" [attr.aria-label]="t().pasaje">
        <label><input type="radio" name="ambito" [checked]="!l.todoElCapitulo()" (change)="l.todoElCapitulo.set(false)"><span>{{ l.cita() }}</span></label>
        <label><input type="radio" name="ambito" [checked]="l.todoElCapitulo()" (change)="l.todoElCapitulo.set(true)"><span>{{ l.titulo() }}</span></label>
      </div>
    }
  `,
})
export class Ambito {
  protected readonly l = inject(Lectura);
  protected readonly t = inject(Idioma).textos(TEXTOS);
}

/** Las notas públicas de otras personas, primero las que más han servido. */
@Component({
  selector: 'app-comunidad',
  imports: [AlLlegar, Ambito, Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-ambito />
    @if (!propias().length) { <p class="tenue">{{ t().sinComunidad(l.todoElCapitulo() ? l.titulo() : l.cita()) }}</p> }
    @for (nota of cargadas(); track nota.id) {
      <!-- Después de las de aquí, las de lo más cercano a lo más lejano. -->
      @if (nota.lejos !== null && nota.lejos !== cargadas()[$index - 1]?.lejos) { <h3>{{ t().deMasLejos[nota.lejos] }}</h3> }
      <article class="nota ajena">
        <header>
          <h3>{{ nota.autor || t().anonimo }}</h3>
          <small>{{ nota.nueva ? t().nueva : t().haceDias(nota.dias) }}</small>
          <button type="button" class="ud-boton" [title]="t().reportar" [attr.aria-label]="t().reportar" (click)="reportar(nota.id)"><app-trazo n="bandera" /></button>
        </header>
        <!-- A qué versículos se refiere: con varios elegidos, cada nota puede ser de uno distinto. -->
        <div class="fichas de-que" role="group" [attr.aria-label]="t().versiculosLigados">
          @for (ligado of nota.ligados; track ligado.cita) {
            <button type="button" class="ficha" (click)="l.abrir(ligado.pasaje)">{{ ligado.cita }}</button>
          }
        </div>
        @if (nota.titulo) { <h4>{{ nota.titulo }}</h4> }
        <div class="con-formato" [lang]="nota.lengua" [innerHTML]="nota.html"></div>
        @if (nota.traducible) {
          <p class="traducida">{{ nota.original ? t().original : t().traducidaDel[nota.idioma] }}
            <button type="button" class="enlace-chico" (click)="alternar(nota.id)">{{ nota.original ? t().verTraduccion : t().verOriginalDeNota }}</button></p>
        }
        <div class="votos" role="group" [attr.aria-label]="t().tuVoto">
          <button type="button" class="ud-boton" [title]="t().meSirvio" [attr.aria-label]="t().meSirvio" [attr.aria-pressed]="nota.voto === 1" (click)="votar(nota.id, 1)"><app-trazo n="subir" /></button>
          <b>{{ nota.votos }}</b>
          <button type="button" class="ud-boton" [title]="t().noMeSirvio" [attr.aria-label]="t().noMeSirvio" [attr.aria-pressed]="nota.voto === -1" (click)="votar(nota.id, -1)"><app-trazo n="bajar" /></button>
        </div>
      </article>
    }
    @if (cargadas().length < notas().length) {
      <div class="esperando" [appAlLlegar]="cargadas().length" (llega)="cuantas.set(cuantas() + POR_TANDA)"><i></i><i></i></div>
    } @else if (invitar()) {
      <p class="invitacion">{{ t().invitacionAVotar }}</p>
    }
    @if (estudio.datos().reportadas.length; as cuantas) {
      <button type="button" class="enlace-chico" (click)="l.dialogo.set({ tipo: 'configuracion' })">{{ t().verBloqueadas(cuantas) }}</button>
    }
  `,
})
export class Comunidad {
  protected readonly l = inject(Lectura);
  protected readonly estudio = inject(Estudio);
  protected readonly t = inject(Idioma).textos(TEXTOS);
  private readonly idioma = inject(Idioma).actual;

  protected readonly POR_TANDA = POR_TANDA;
  private readonly enOriginal = signal<string[]>([]);
  protected readonly cuantas = linkedSignal({ source: () => [this.l.cita(), this.l.todoElCapitulo()].join(), computation: () => POR_TANDA });

  /** Las de lo que se lee. */
  protected readonly propias = computed(() => this.preparar(this.l.ajenas().map((nota) => ({ ...nota, lejos: null }))));
  protected readonly notas = computed(() => {
    const otras = this.l.ajenasDeOtros();
    return [...this.propias(), ...[0, 1, 2].flatMap((lejos) => this.preparar(otras.filter((nota) => nota.lejos === lejos)))];
  });

  private preparar(notas: (NotaAjena & { lejos: number | null })[]) {
    const { votos } = this.estudio.datos();
    const [idioma, enOriginal] = [this.idioma(), this.enOriginal()];
    const todas = notas
      .map((nota) => {
        const voto = votos[nota.id] ?? 0;
        const original = enOriginal.includes(nota.id);
        const lengua = original ? nota.idioma : idioma;
        return {
          ...nota,
          voto,
          votos: nota.votos + voto,
          nueva: nota.dias <= DIAS_DE_NUEVA,
          traducible: nota.idioma !== idioma,
          original,
          lengua,
          titulo: nota.titulo?.[lengua],
          html: aHtml(nota.texto[lengua]),
          ligados: PASAJES_DE.get(nota.id)!.map((pasaje) => ({ pasaje, cita: citaDe(pasaje, idioma) })),
        };
      })
      // Con los votos de los demás: votar no mueve la nota que se está leyendo.
      .sort((a, b) => b.votos - b.voto - (a.votos - a.voto) || a.dias - b.dias);
    // Una nota nueva sube al tercer lugar, para que alguien la lea.
    const nueva = todas.findIndex((nota, i) => i > 2 && nota.nueva);
    if (nueva > 0) todas.splice(2, 0, ...todas.splice(nueva, 1));
    return todas;
  }
  protected readonly cargadas = computed(() => this.notas().slice(0, this.cuantas()));

  /** Ya leyó varias y no ha votado por ninguna. */
  protected readonly invitar = computed(() => this.propias().length >= POR_TANDA && this.propias().every(({ voto }) => !voto));

  protected alternar(id: string): void {
    this.enOriginal.update((ids) => (ids.includes(id) ? ids.filter((otro) => otro !== id) : [...ids, id]));
  }

  protected votar(id: string, voto: 1 | -1): void {
    if (this.l.conCuenta(this.t().cuentaPara.votar)) this.estudio.votar(id, voto);
  }

  protected reportar(id: string): void {
    this.l.dialogo.set({
      tipo: 'confirmar',
      titulo: this.t().reportar,
      texto: this.t().reportarTexto,
      si: this.t().reportarSi,
      hacer: () => {
        this.estudio.reportar(id);
        this.l.aviso.set({ texto: this.t().reportada, boton: this.t().deshacer, hacer: () => this.estudio.desbloquear(id) });
      },
    });
  }
}
