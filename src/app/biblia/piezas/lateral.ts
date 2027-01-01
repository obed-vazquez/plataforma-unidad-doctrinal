import { CUSTOM_ELEMENTS_SCHEMA, ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { IrA } from '../../plataforma/ir-a';
import { enlacesDe } from '../enlaces';
import { Lectura, Panel } from '../lectura';
import { claveDe } from '../modelo/libros';
import { TEXTOS } from '../textos';
import { AjustesTexto } from './ajustes-texto';
import { Asistente } from './asistente';
import { Buscador } from './buscador';
import { Ambito, Comunidad, Notas } from './notas';
import { Resaltados } from './resaltados';
import { Strong } from './strong';
import { Trazo } from './trazo';

/** Con qué se enlaza un versículo en las demás herramientas de la plataforma. */
@Component({
  selector: 'app-enlaces',
  imports: [IrA],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (versiculo of enlaces(); track versiculo.clave) {
      @if (versiculo.eventos.length) {
        <section>
          <h3>{{ t().enTiempo }}</h3>
          @for (enlace of versiculo.eventos; track enlace.dentro) {
            <a class="enlace" irA="tiempo" [dentro]="enlace.dentro"><ud-icono nombre="tiempo"></ud-icono><span>{{ enlace.titulo }}<small>{{ enlace.anio }}</small></span></a>
          }
        </section>
      }
      @if (versiculo.posturas.length) {
        <section>
          <h3>{{ t().enArbol }}</h3>
          @for (enlace of versiculo.posturas; track enlace.dentro) {
            <a class="enlace" irA="arbol" [dentro]="enlace.dentro"><ud-icono nombre="arbol"></ud-icono><span>{{ enlace.titulo }}</span></a>
          }
        </section>
      }
      @if (versiculo.documentos.length) {
        <section>
          <h3>{{ t().enDocumentos }}</h3>
          @for (enlace of versiculo.documentos; track enlace.dentro) {
            <a class="enlace" irA="docs" [dentro]="enlace.dentro"><ud-icono nombre="docs"></ud-icono><span>{{ enlace.titulo }}<small>{{ t().citas(enlace.veces) }}</small></span></a>
          }
        </section>
      }
    }
    @if (!hay()) { <p class="tenue">{{ t().sinEnlaces }}</p> }
    <section>
      <h3>{{ t().elLibro }}</h3>
      <a class="enlace" irA="libros"><ud-icono nombre="libros"></ud-icono><span>{{ t().librosDeLaBiblia }}<small>{{ t().autorFechaYTema }}</small></span></a>
    </section>
  `,
})
export class Enlaces {
  private readonly l = inject(Lectura);
  private readonly idioma = inject(Idioma).actual;
  protected readonly t = inject(Idioma).textos(TEXTOS);

  protected readonly enlaces = computed(() => {
    const { libro, capitulo, versiculos } = this.l.pasaje();
    return versiculos.map((n) => {
      const clave = claveDe(libro, capitulo, n);
      return { clave, ...enlacesDe(clave, this.idioma()) };
    });
  });
  protected readonly hay = computed(() =>
    this.enlaces().some(({ eventos, posturas, documentos }) => eventos.length + posturas.length + documentos.length),
  );
}

/** Los versículos del capítulo que aparecen en las demás herramientas de la plataforma. */
@Component({
  selector: 'app-enlazados',
  imports: [Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (fila of filas(); track fila.numero) {
      <button type="button" class="enlace" (click)="ver(fila.numero)">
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

  protected ver(numero: number): void {
    this.l.mostrar(numero);
    this.l.abrirPanel('analisis');
  }
}

/** Lo que acompaña a la lectura: notas, búsqueda, ajustes del texto o preguntas. */
@Component({
  selector: 'app-lateral',
  imports: [AjustesTexto, Ambito, Asistente, Buscador, Comunidad, Enlaces, Enlazados, Notas, Resaltados, Strong, Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header>
      <h2>{{ titulo() }}</h2>
      <button type="button" class="ud-boton" (click)="l.panel.set(null)" [title]="t().cerrar" [attr.aria-label]="t().cerrar"><app-trazo n="cerrar" /></button>
    </header>
    @switch (l.panel()) {
      @case ('resaltados') { <app-resaltados /> }
      @case ('buscar') { <app-buscador /> }
      @case ('texto') { <app-ajustes-texto /> }
      @case ('ia') { <app-asistente /> }
      @case ('strong') { <app-strong /> }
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

  protected readonly titulo = computed(() => {
    const t = this.t();
    const palabra = this.l.palabra();
    const titulos: Record<Panel, string> = {
      resaltados: t.resaltados,
      notas: t.notas,
      topicos: t.topicos,
      analisis: t.analisis,
      buscar: t.buscar,
      texto: t.formatoDelTexto,
      ia: t.preguntarAIa,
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
