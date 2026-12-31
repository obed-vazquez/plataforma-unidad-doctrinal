import { ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, computed, inject, linkedSignal, signal, viewChild } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { CLAVES_DE, COMUNIDAD } from '../datos/comunidad';
import { Estudio, Nota } from '../estudio';
import { Lectura } from '../lectura';
import { Pasaje, citaDe, claveDe } from '../modelo/libros';
import { llana } from '../modelo/busqueda';
import { aHtml, sinFormato } from '../modelo/markdown';
import { TEXTOS } from '../textos';
import { Editor } from './editor';
import { Trazo } from './trazo';

const toca = (nota: Nota, claves: string[]) =>
  nota.pasajes.some(({ libro, capitulo, versiculos }) => versiculos.some((n) => claves.includes(claveDe(libro, capitulo, n))));

/** Las notas propias de lo que se enfocó. */
@Component({
  selector: 'app-notas',
  imports: [Editor, Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (l.editando(); as id) {
      @if (existe(id)) { <app-editor [id]="id" /> }
    }

    @for (nota of notas(); track nota.id) {
      @if (nota.id !== l.editando()) {
        <article class="nota" [class.de-topico]="nota.titulo">
          <header>
            <app-trazo [n]="nota.titulo ? 'topico' : 'nota'" />
            <h3>{{ nota.titulo || nota.cita }}</h3>
            @if (!nota.publica) { <span class="privada" [title]="t().privada"><app-trazo n="candado" /></span> }
            <button type="button" class="ud-boton" [title]="t().editar" [attr.aria-label]="t().editar" (click)="l.editando.set(nota.id)"><app-trazo n="editar" /></button>
            <button type="button" class="ud-boton" [title]="t().mas" [attr.aria-label]="t().mas" [attr.aria-expanded]="abierta() === nota.id" (click)="abierta.set(abierta() === nota.id ? null : nota.id)"><app-trazo n="puntos" /></button>
          </header>
          @if (abierta() === nota.id) {
            <div class="submenu">
              @if (!nota.titulo) { <button type="button" class="opcion" (click)="l.editando.set(nota.id); abierta.set(null)"><app-trazo n="topico" />{{ t().hacerTopico }}</button> }
              @if (nota.publica) { <button type="button" class="opcion" (click)="hacerPrivada(nota)"><app-trazo n="candado" />{{ t().hacerPrivada }}</button> }
              @else { <button type="button" class="opcion" (click)="publicar(nota)"><app-trazo n="mundo" />{{ t().hacerPublica }}</button> }
              <button type="button" class="opcion" (click)="borrar(nota)"><app-trazo n="borrar" />{{ t().borrarNota }}</button>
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
      @if (!l.editando()) { <p class="tenue">{{ t().sinNotas(l.cita()) }}</p> }
    }

    @if (!l.editando()) {
      <div class="botones">
        <button type="button" class="boton borde chico" (click)="l.anotar()"><app-trazo n="mas" />{{ t().nuevaNota }}</button>
        @if (topicos().length) {
          <label class="escoger">
            <app-trazo n="topico" />
            <select [attr.aria-label]="t().ligarATopico" (change)="ligar($event)">
              <option value="">{{ t().ligarATopico }}</option>
              @for (topico of topicos(); track topico.id) { <option [value]="topico.id">{{ topico.titulo }}</option> }
            </select>
          </label>
        }
      </div>
    }
  `,
})
export class Notas {
  protected readonly l = inject(Lectura);
  protected readonly estudio = inject(Estudio);
  protected readonly t = inject(Idioma).textos(TEXTOS);
  private readonly idioma = inject(Idioma).actual;

  protected readonly abierta = signal<string | null>(null);

  private readonly claves = computed(() => {
    const { libro, capitulo, versiculos } = this.l.pasaje();
    return versiculos.map((n) => claveDe(libro, capitulo, n));
  });

  protected readonly notas = computed(() =>
    this.estudio
      .notas()
      .filter((nota) => toca(nota, this.claves()))
      .map((nota) => ({
        ...nota,
        html: aHtml(nota.texto),
        cita: citaDe(nota.pasajes[0], this.idioma()),
        ligados: nota.pasajes.map((pasaje) => ({ pasaje, cita: citaDe(pasaje, this.idioma()) })),
      })),
  );

  /** Los tópicos que todavía no incluyen lo que se enfocó. */
  protected readonly topicos = computed(() => this.estudio.notas().filter((nota) => nota.titulo && !toca(nota, this.claves())));

  protected existe(id: string): boolean {
    return this.estudio.notas().some((nota) => nota.id === id);
  }

  protected ligar(evento: Event): void {
    const nota = this.estudio.notas().find(({ id }) => id === (evento.target as HTMLSelectElement).value);
    if (nota) this.estudio.cambiarNota(nota.id, { pasajes: [...nota.pasajes, this.l.pasaje()] });
  }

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

  protected borrar({ id }: Nota): void {
    this.abierta.set(null);
    this.l.dialogo.set({
      tipo: 'confirmar',
      titulo: this.t().borrarNota,
      texto: this.t().borrarNotaTexto,
      si: this.t().borrar,
      peligro: true,
      hacer: () => this.estudio.borrarNota(id),
    });
  }
}

const POR_TANDA = 3;
const DIAS_DE_NUEVA = 14;

/** Las notas públicas de otras personas, primero las que más han servido. */
@Component({
  selector: 'app-comunidad',
  imports: [Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (nota of cargadas(); track nota.id) {
      <article class="nota ajena">
        <header>
          <h3>{{ nota.autor || t().anonimo }}</h3>
          <small>{{ nota.nueva ? t().nueva : t().haceDias(nota.dias) }}</small>
          <button type="button" class="ud-boton" [title]="t().reportar" [attr.aria-label]="t().reportar" (click)="reportar(nota.id)"><app-trazo n="bandera" /></button>
        </header>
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
    } @empty {
      <p class="tenue">{{ t().sinComunidad }}</p>
    }
    @if (cargadas().length < notas().length) {
      <div #fin class="esperando"><i></i><i></i></div>
    } @else if (invitar()) {
      <p class="invitacion">{{ t().invitacionAVotar }}</p>
    }
  `,
})
export class Comunidad {
  private readonly l = inject(Lectura);
  private readonly estudio = inject(Estudio);
  protected readonly t = inject(Idioma).textos(TEXTOS);
  private readonly idioma = inject(Idioma).actual;
  private readonly fin = viewChild<ElementRef<HTMLElement>>('fin');

  private readonly enOriginal = signal<string[]>([]);
  private readonly cuantas = linkedSignal({ source: this.l.cita, computation: () => POR_TANDA });

  protected readonly notas = computed(() => {
    const { libro, capitulo, versiculos } = this.l.pasaje();
    const claves = versiculos.map((n) => claveDe(libro, capitulo, n));
    const { votos, reportadas } = this.estudio.datos();
    const [idioma, enOriginal] = [this.idioma(), this.enOriginal()];
    const todas = COMUNIDAD.filter(({ id }) => !reportadas.includes(id) && CLAVES_DE.get(id)!.some((clave) => claves.includes(clave)))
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
        };
      })
      // Con los votos de los demás: votar no mueve la nota que se está leyendo.
      .sort((a, b) => b.votos - b.voto - (a.votos - a.voto) || a.dias - b.dias);
    // Una nota nueva sube al tercer lugar, para que alguien la lea.
    const nueva = todas.findIndex((nota, i) => i > 2 && nota.nueva);
    if (nueva > 0) todas.splice(2, 0, ...todas.splice(nueva, 1));
    return todas;
  });
  protected readonly cargadas = computed(() => this.notas().slice(0, this.cuantas()));

  /** Ya leyó varias y no ha votado por ninguna. */
  protected readonly invitar = computed(() => this.notas().length >= POR_TANDA && this.notas().every(({ voto }) => !voto));

  constructor() {
    // Las que siguen se cargan al llegar al final.
    afterRenderEffect((alLimpiar) => {
      const fin = this.fin()?.nativeElement;
      if (!fin) return;
      this.cargadas();
      const vigia = new IntersectionObserver(([{ isIntersecting }]) => {
        if (isIntersecting) this.cuantas.update((n) => n + POR_TANDA);
      });
      vigia.observe(fin);
      alLimpiar(() => vigia.disconnect());
    });
  }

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
        this.estudio.cambiar(({ reportadas }) => ({ reportadas: [...reportadas, id] }));
        this.l.aviso.set({ texto: this.t().reportada });
      },
    });
  }
}

/** Todas las notas propias, para buscarlas y abrirlas. */
@Component({
  selector: 'app-mis-notas',
  imports: [Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <label class="campo con-icono">
      <app-trazo n="buscar" />
      <input #campo type="search" [placeholder]="t().buscarEnNotas" [attr.aria-label]="t().buscarEnNotas" (input)="busqueda.set(campo.value)">
    </label>
    <ul class="resultados">
      @for (nota of notas(); track nota.id) {
        <li>
          <button type="button" (click)="abrir(nota)">
            <b><app-trazo [n]="nota.titulo ? 'topico' : 'nota'" />{{ nota.titulo || nota.citas }}</b>
            <span>{{ nota.resumen }}</span>
            <small>@if (nota.titulo) {{{ nota.citas }}. }{{ nota.fecha }}@if (!nota.publica) {. {{ t().privada }}}</small>
          </button>
        </li>
      } @empty {
        <li class="tenue">{{ busqueda() ? t().ningunaNota : t().sinNotasPropias }}</li>
      }
    </ul>
  `,
})
export class MisNotas {
  private readonly l = inject(Lectura);
  private readonly estudio = inject(Estudio);
  protected readonly t = inject(Idioma).textos(TEXTOS);
  private readonly idioma = inject(Idioma).actual;

  protected readonly busqueda = signal('');
  protected readonly notas = computed(() => {
    const palabras = llana(this.busqueda()).split(/\s+/).filter(Boolean);
    const fechas = new Intl.DateTimeFormat(this.idioma(), { day: 'numeric', month: 'long', year: 'numeric' });
    return this.estudio
      .notas()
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

  protected abrir(nota: Nota): void {
    this.l.panel.set('versiculo');
    this.l.pestana.set('notas');
    this.l.abrir(nota.pasajes[0]);
    this.l.encima.set(true);
  }
}
