import { CUSTOM_ELEMENTS_SCHEMA, ChangeDetectionStrategy, Component, computed, inject, linkedSignal } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { IrA } from '../../plataforma/ir-a';
import { Lectura, Panel } from '../lectura';
import { citaDeVarios, compararClaves, pasajesDe } from '../modelo/libros';
import { TEXTOS } from '../textos';
import { AjustesTexto } from './ajustes-texto';
import { Buscador } from './buscador';
import { Ambito, Comunidad, Notas } from './notas';
import { Pellizco } from './pellizco';
import { Referencias } from './referencias';
import { Resaltados } from './resaltados';
import { IdiomaStrong, Strong } from './strong';
import { Trazo } from './trazo';

/** Con qué se enlaza un versículo en las demás herramientas de la plataforma. */
@Component({
  selector: 'app-enlaces',
  imports: [IrA],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let todo = l.enlacesDeLoElegido();
    @if (todo.documentos.length) {
      <section>
        <h3>{{ t().enDocumentos }}</h3>
        @for (enlace of todo.documentos; track enlace.dentro) {
          <div class="lo-cita">
            <a class="enlace" irA="docs" [dentro]="enlace.citas[0].dentro"><ud-icono nombre="docs"></ud-icono><span>{{ enlace.titulo }}<small>{{ t().citas(enlace.citas.length) }}</small></span></a>
            @let abierto = abiertos().has(enlace.dentro);
            <ul>
              @for (cita of abierto ? enlace.citas : enlace.citas.slice(0, primeras); track $index) {
                <li><a irA="docs" [dentro]="cita.dentro">@if (cita.seccion && cita.seccion !== enlace.titulo) { <small>{{ cita.seccion }}</small> }{{ cita.texto[0] }}<mark>{{ cita.texto[1] }}</mark>{{ cita.texto[2] }}</a></li>
              }
            </ul>
            @if (!abierto && enlace.citas.length > primeras) {
              <button type="button" class="enlace-chico" (click)="abrir(enlace.dentro)">{{ t().verLasDemas(enlace.citas.length - primeras) }}</button>
            }
          </div>
        }
      </section>
    }
    @if (todo.eventos.length) {
      <section>
        <h3>{{ t().enTiempo }}</h3>
        @for (enlace of todo.eventos; track enlace.dentro) {
          <div class="lo-cita">
            <a class="enlace" irA="tiempo" [dentro]="enlace.dentro"><ud-icono nombre="tiempo"></ud-icono><span>{{ enlace.titulo }}<small>{{ enlace.anio }}</small></span></a>
            <ul>
              @for (cita of enlace.citas; track $index) {
                <li><a irA="tiempo" [dentro]="cita.dentro">{{ cita.texto[0] }}<mark>{{ cita.texto[1] }}</mark>{{ cita.texto[2] }}</a></li>
              }
            </ul>
          </div>
        }
      </section>
    }
    @if (todo.posturas.length) {
      <section>
        <h3>{{ t().enArbol }}</h3>
        @for (enlace of todo.posturas; track enlace.dentro) {
          <a class="enlace" irA="arbol" [dentro]="enlace.dentro"><ud-icono nombre="arbol"></ud-icono><span>{{ enlace.titulo }}</span></a>
        }
      </section>
    }
    @if (!hay()) { <p class="tenue">{{ t().sinEnlaces }}</p> }
    <section>
      <h3>{{ t().elLibro }}</h3>
      <a class="enlace" irA="libros"><ud-icono nombre="libros"></ud-icono><span>{{ t().librosDeLaBiblia }}<small>{{ t().autorFechaYTema }}</small></span></a>
    </section>
  `,
})
export class Enlaces {
  protected readonly l = inject(Lectura);
  protected readonly t = inject(Idioma).textos(TEXTOS);
  /** Cuántas citas de cada documento se ven sin pedir las demás. */
  protected readonly primeras = 2;

  protected readonly hay = computed(() => {
    const { eventos, documentos } = this.l.enlacesDeLoElegido();
    return eventos.length + documentos.length > 0;
  });
  /** Los documentos de los que se pidió ver todo; al elegir otra cosa se olvidan. */
  protected readonly abiertos = linkedSignal({ source: () => this.l.elegidos().join(), computation: () => new Set<string>() });

  protected abrir(documento: string): void {
    this.abiertos.update((antes) => new Set([...antes, documento]));
  }
}

/** Los versículos del capítulo que aparecen en las demás herramientas de la plataforma. */
@Component({
  selector: 'app-enlazados',
  imports: [Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (fila of filas(); track fila.clave) {
      <button type="button" class="enlace" (click)="ver(fila.clave)">
        <span>{{ l.titulo() }}:{{ fila.numero }}<small>{{ t().enlaces(fila.enlaces) }}</small></span>
        <app-trazo n="derecha" />
      </button>
    } @empty {
      <p class="tenue">{{ t().sinEnlazados }}</p>
    }
  `,
})
export class Enlazados {
  protected readonly l = inject(Lectura);
  protected readonly t = inject(Idioma).textos(TEXTOS);
  protected readonly filas = computed(() => this.l.filas().filter(({ enlaces }) => enlaces));

  protected ver(clave: string): void {
    this.l.mostrar([clave]);
    this.l.abrirPanel('analisis');
  }
}

/** Lo que acompaña a la lectura: notas, búsqueda o ajustes del texto. */
@Component({
  selector: 'app-lateral',
  imports: [AjustesTexto, Ambito, Buscador, Comunidad, Enlaces, Enlazados, IdiomaStrong, Notas, Pellizco, Referencias, Resaltados, Strong, Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header>
      <h2>{{ titulo() }}</h2>
      @if (l.telefono() && l.panel() === 'strong') { <app-idioma-strong /> }
      <button type="button" class="ud-boton" (click)="l.panel.set(null)" [title]="t().cerrar" [attr.aria-label]="t().cerrar"><app-trazo n="cerrar" /></button>
    </header>
    @switch (l.panel()) {
      @case ('resaltados') { <app-resaltados /> }
      @case ('buscar') { <app-buscador /> }
      @case ('texto') { <app-ajustes-texto /> }
      @case ('strong') { <app-strong appPellizco="definicionLetra" /> }
      @case ('referencias') { <app-referencias /> }
      @case ('topicos') { <app-notas de="topicos" /> }
      @case ('analisis') {
        <app-ambito />
        @if (l.elegidos().length && !l.todoElCapitulo()) { <app-enlaces /> } @else { <app-enlazados /> }
      }
      @case ('notas') {
        <div class="pestanas" role="tablist" [attr.aria-label]="t().notas">
          @for (pestana of pestanas(); track pestana.id) {
            <button type="button" role="tab" [attr.aria-selected]="l.pestana() === pestana.id" (click)="l.pestana.set(pestana.id)">{{ pestana.nombre }}@if (pestana.cuantos) { <small>{{ pestana.cuantos }}</small> }</button>
          }
        </div>
        @if (l.pestana() === 'comunidad') { <app-comunidad /> } @else { <app-notas de="notas" /> }
      }
    }
  `,
})
export class Lateral {
  protected readonly l = inject(Lectura);
  protected readonly t = inject(Idioma).textos(TEXTOS);

  private readonly idioma = inject(Idioma).actual;

  protected readonly titulo = computed(() => {
    const t = this.t();
    const palabra = this.l.palabra();
    const referido = this.l.referido();
    const titulos: Record<Panel, string> = {
      resaltados: t.resaltados,
      notas: t.notas,
      topicos: t.topicos,
      analisis: t.analisis,
      buscar: t.buscar,
      texto: t.formatoDelTexto,
      referencias: t.referenciasDe(
        referido || this.l.elegidos().length ? citaDeVarios(pasajesDe([...this.l.conSusReferencias()].sort(compararClaves)), this.idioma()) : this.l.cita(),
      ),
      strong: palabra?.texto ? t.entreComillas(palabra.texto) : `Strong ${palabra?.numeros[0]}`,
    };
    return titulos[this.l.panel()!];
  });

  protected readonly pestanas = computed(() => {
    const t = this.t();
    return [
      { id: 'notas' as const, nombre: t.tusNotas, cuantos: this.l.notasEnFoco().filter(({ titulo }) => !titulo).length },
      { id: 'comunidad' as const, nombre: t.comunidad, cuantos: this.l.ajenas().length },
    ];
  });
}
