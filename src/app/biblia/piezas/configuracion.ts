import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { COMUNIDAD, PASAJES_DE } from '../datos/comunidad';
import { Estudio } from '../estudio';
import { citaDe } from '../modelo/libros';
import { sinFormato } from '../modelo/markdown';
import { Base, VERSIONES, Version, nombreDe } from '../modelo/versiones';
import { TEXTOS } from '../textos';

/** Quién lee las notas nuevas, y las notas ajenas que se bloquearon al reportarlas. */
@Component({
  selector: 'app-configuracion',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section>
      <h3 id="notas-nuevas">{{ t().notasNuevas }}</h3>
      <div class="segmentos" role="radiogroup" aria-labelledby="notas-nuevas">
        @for (modo of modos; track modo) {
          <label><input type="radio" name="notas-nuevas" [checked]="estudio.datos().notasNuevas === modo" (change)="estudio.cambiar({ notasNuevas: modo })"><span>{{ t().notasNuevasSon[modo] }}</span></label>
        }
      </div>
      <p>{{ t().notasNuevasAyuda[estudio.datos().notasNuevas] }}</p>
    </section>

    <section>
      <h3>{{ t().bloqueadas }}</h3>
      <p>{{ bloqueadas().length ? t().bloqueadasAyuda : t().sinBloqueadas }}</p>
      <ul class="bloqueadas">
        @for (nota of bloqueadas(); track nota.id) {
          <li>
            <span><b>{{ nota.autor || t().anonimo }}</b> <small>{{ nota.cita }}</small><span>{{ nota.dice }}</span></span>
            <button type="button" class="boton borde chico" (click)="estudio.desbloquear(nota.id)">{{ t().desbloquear }}</button>
          </li>
        }
      </ul>
    </section>
  `,
})
export class Configuracion {
  protected readonly estudio = inject(Estudio);
  protected readonly t = inject(Idioma).textos(TEXTOS);
  private readonly idioma = inject(Idioma).actual;

  protected readonly modos = ['publicas', 'privadas'] as const;

  protected readonly bloqueadas = computed(() => {
    const [idioma, { reportadas }] = [this.idioma(), this.estudio.datos()];
    return COMUNIDAD.filter(({ id }) => reportadas.includes(id)).map(({ id, autor, texto }) => ({
      id,
      autor,
      cita: PASAJES_DE.get(id)!.map((pasaje) => citaDe(pasaje, idioma)).join('; '),
      dice: sinFormato(texto[idioma]),
    }));
  });
}

/** Lo que acompaña al texto y tampoco es de la plataforma. */
const DE_APOYO: { que: Record<IdiomaPlataforma, string>; licencia: Version['licencia']; base?: Base; creditos: NonNullable<Version['creditos']> }[] = [
  {
    que: { es: 'Referencias entre versículos', en: 'Cross-references' },
    licencia: { es: 'CC BY', en: 'CC BY' },
    creditos: [{ nombre: 'OpenBible.info', direccion: 'https://www.openbible.info/labs/cross-references/' }],
  },
  {
    que: { es: 'Diccionario de Strong en inglés', en: 'Strong’s dictionary in English' },
    licencia: { es: 'CC BY-SA', en: 'CC BY-SA' },
    creditos: [{ nombre: 'Open Scriptures', direccion: 'https://github.com/openscriptures/strongs' }],
  },
  {
    que: { es: 'Diccionario de Strong en español', en: 'Strong’s dictionary in Spanish' },
    licencia: { es: 'Quien lo publica no indica la licencia', en: 'Its publisher does not state the license' },
    creditos: [{ nombre: 'Biblioteca MySword', direccion: 'https://myswordbiblioteca.com/diccionario/diccionario-strong-en-espanol/' }],
  },
  {
    que: { es: 'Diccionario Strong Plus', en: 'Strong Plus dictionary' },
    licencia: { es: 'Solo para uso personal', en: 'Personal use only' },
    creditos: [{ nombre: 'Biblioteca Hispana', direccion: 'https://bibliotecahispana.net/strong-plus-diccionario-strong-plus-ampliada-en-el-tema-filologico/' }],
  },
];

/** De dónde sale cada texto de la Biblia, y con qué permiso se publica. */
@Component({
  selector: 'app-fuentes',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (grupo of grupos(); track grupo.titulo) {
      <section>
        <h3>{{ grupo.titulo }}</h3>
        <ul class="creditos">
          @for (fuente of grupo.fuentes; track $index) {
            <li>
              <b>{{ fuente.que[idioma()] }}</b>
              <span>{{ fuente.licencia[idioma()] }}.</span>
              @if (fuente.base; as base) { <span>{{ t().bases[base].seTradujo }}.</span> }
              @for (credito of fuente.creditos; track credito.direccion) { <a [href]="credito.direccion" target="_blank" rel="noopener">{{ credito.nombre }}</a> }
            </li>
          }
        </ul>
      </section>
    }
  `,
})
export class Fuentes {
  protected readonly t = inject(Idioma).textos(TEXTOS);
  protected readonly idioma = inject(Idioma).actual;

  protected readonly grupos = computed((): { titulo: string; fuentes: typeof DE_APOYO }[] => [
    ...(['es', 'en', 'original'] as const).map((lengua) => ({
      titulo: this.t().idiomas[lengua],
      fuentes: VERSIONES.filter(({ idioma }) => idioma === lengua).map((version) => ({
        que: { es: nombreDe(version, 'es'), en: nombreDe(version, 'en') },
        licencia: version.licencia,
        base: version.base,
        creditos: version.creditos ?? [],
      })),
    })),
    { titulo: this.t().deApoyo, fuentes: DE_APOYO },
  ]);
}
