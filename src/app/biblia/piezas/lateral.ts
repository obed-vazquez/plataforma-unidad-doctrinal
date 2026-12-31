import { CUSTOM_ELEMENTS_SCHEMA, ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { IrA } from '../../plataforma/ir-a';
import { enlacesDe } from '../enlaces';
import { Estudio } from '../estudio';
import { Lectura } from '../lectura';
import { claveDe } from '../modelo/libros';
import { TEXTOS } from '../textos';
import { AjustesTexto } from './ajustes-texto';
import { Asistente } from './asistente';
import { Buscador } from './buscador';
import { Comunidad, MisNotas, Notas } from './notas';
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

/** Lo que hay en el capítulo mientras no se elige ningún versículo. */
@Component({
  selector: 'app-resumen',
  imports: [Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p class="tenue">{{ t().sinElegir }}</p>
    @for (grupo of grupos(); track grupo.titulo) {
      <section>
        <h3>{{ grupo.titulo }}</h3>
        @for (fila of grupo.filas; track fila.numero) {
          <button type="button" class="enlace" (click)="ver(fila.numero, grupo.pestana)">
            @if (fila.color) { <i class="muestra-de-color" [style.background]="'var(--' + fila.color + ')'"></i> }
            <span>{{ l.titulo() }}:{{ fila.numero }}<small>{{ fila.detalle }}</small></span>
            <app-trazo n="derecha" />
          </button>
        }
      </section>
    }
  `,
})
export class Resumen {
  protected readonly l = inject(Lectura);
  protected readonly t = inject(Idioma).textos(TEXTOS);

  protected readonly grupos = computed(() => {
    const t = this.t();
    const filas = this.l.filas().map((fila) => ({
      fila,
      partes: new Set(fila.celdas.flatMap(({ trozos }) => (trozos ?? []).flatMap(({ capas }) => capas.filter(({ color }) => color).map(({ id }) => id)))).size,
    }));
    const marcas = filas.flatMap(({ fila, partes }) => {
      const detalle = [
        fila.propias && t.notasTuyas(fila.propias),
        fila.topicos && t.topicosTuyos(fila.topicos),
        fila.entero && t.resaltado,
        partes && t.enParte(partes),
        fila.marcador && t.marcador,
      ].filter(Boolean);
      return detalle.length ? [{ numero: fila.numero, detalle: detalle.join(', '), color: fila.entero }] : [];
    });
    const enlazados = filas.flatMap(({ fila }) => (fila.enlaces ? [{ numero: fila.numero, detalle: t.enlaces(fila.enlaces), color: null }] : []));
    return [
      { titulo: t.marcas, pestana: 'notas' as const, filas: marcas },
      { titulo: t.enlazados, pestana: 'enlaces' as const, filas: enlazados },
    ].filter(({ filas }) => filas.length);
  });

  protected ver(numero: number, pestana: 'notas' | 'enlaces'): void {
    this.l.enfocados.set([numero]);
    this.l.colocar.set({ versiculo: numero, centro: true });
    this.l.ver(pestana);
  }
}

/** Lo que acompaña a la lectura: notas, enlaces, búsqueda, ajustes del texto o preguntas. */
@Component({
  selector: 'app-lateral',
  imports: [AjustesTexto, Asistente, Buscador, Comunidad, Enlaces, MisNotas, Notas, Resumen, Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header>
      <h2>{{ titulo() }}</h2>
      @if (l.panel() !== 'versiculo') {
        <button type="button" class="ud-boton volver" (click)="l.panel.set('versiculo'); l.encima.set(false)" [title]="t().cerrar" [attr.aria-label]="t().cerrar"><app-trazo n="cerrar" /></button>
      } @else {
        <button type="button" class="ud-boton guardar-panel" (click)="ocultar()" [title]="t().ocultarPanel" [attr.aria-label]="t().ocultarPanel"><app-trazo n="panel" /></button>
        <button type="button" class="ud-boton bajar-panel" (click)="l.encima.set(false)" [title]="t().cerrar" [attr.aria-label]="t().cerrar"><app-trazo n="cerrar" /></button>
      }
    </header>
    @switch (l.panel()) {
      @case ('buscar') { <app-buscador /> }
      @case ('texto') { <app-ajustes-texto /> }
      @case ('mis-notas') { <app-mis-notas /> }
      @case ('ia') { <app-asistente /> }
      @default {
        @if (l.elegidos().length || l.editando()) {
          <div class="pestanas" role="tablist" [attr.aria-label]="t().delVersiculo">
            @for (pestana of pestanas(); track pestana.id) {
              <button type="button" role="tab" [attr.aria-selected]="l.pestana() === pestana.id" (click)="l.pestana.set(pestana.id)">{{ pestana.nombre }}@if (pestana.cuantos) { <small>{{ pestana.cuantos }}</small> }</button>
            }
          </div>
          @switch (l.pestana()) {
            @case ('comunidad') { <app-comunidad /> }
            @case ('enlaces') { <app-enlaces /> }
            @default { <app-notas /> }
          }
        } @else {
          <app-resumen />
        }
      }
    }
  `,
})
export class Lateral {
  protected readonly l = inject(Lectura);
  protected readonly t = inject(Idioma).textos(TEXTOS);
  private readonly estudio = inject(Estudio);

  protected readonly titulo = computed(() => {
    const t = this.t();
    const titulos = { buscar: t.buscar, texto: t.textoDeLaBiblia, 'mis-notas': t.misNotas, ia: t.preguntarAIa, versiculo: this.l.cita() };
    return titulos[this.l.panel()];
  });

  protected readonly pestanas = computed(() => {
    const elegidas = this.l.filas().filter(({ numero }) => this.l.elegidos().includes(numero));
    const suma = (campo: 'propias' | 'topicos' | 'comunidad' | 'enlaces') => elegidas.reduce((total, fila) => total + fila[campo], 0);
    const t = this.t();
    return [
      { id: 'notas' as const, nombre: t.tusNotas, cuantos: suma('propias') + suma('topicos') },
      { id: 'comunidad' as const, nombre: t.comunidad, cuantos: suma('comunidad') },
      { id: 'enlaces' as const, nombre: t.enlacesCorto, cuantos: suma('enlaces') },
    ];
  });

  protected ocultar(): void {
    this.estudio.cambiar({ panel: false });
  }
}
