import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Reportes } from '../../biblia/datos/reportes';
import { citaDe, direccionDe } from '../../biblia/modelo/libros';
import { aHtml } from '../../biblia/modelo/markdown';
import { Idioma } from '../../plataforma/idioma';
import { TEXTOS } from './textos';

/** Las notas de la Biblia que alguien reportó: quitarlas o dejarlas publicadas. */
@Component({
  selector: 'app-notas-reportadas',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './notas.html',
  styleUrl: './notas.css',
})
export class NotasReportadas {
  protected readonly reportes = inject(Reportes);
  protected readonly t = inject(Idioma).textos(TEXTOS);
  private readonly idioma = inject(Idioma).actual;

  /** Primero las que esperan, con las más reportadas arriba. */
  protected readonly notas = computed(() =>
    this.reportes
      .notas()
      .map((reportada) => ({
        ...reportada,
        html: aHtml(reportada.nota.texto[this.idioma()]),
        citas: reportada.pasajes.map((pasaje) => ({ cita: citaDe(pasaje, this.idioma()), direccion: direccionDe(pasaje) })),
      }))
      .sort((a, b) => Number(!!a.decision) - Number(!!b.decision) || b.veces - a.veces),
  );
}
