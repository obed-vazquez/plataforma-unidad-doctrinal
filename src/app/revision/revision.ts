import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Reportes } from '../biblia/datos/reportes';
import { Barra } from '../plataforma/barra';
import { Idioma } from '../plataforma/idioma';
import { Propuestas } from '../plataforma/propuestas';
import { DatosDeRevision, momento, ultimaMadrugada } from './datos';
import { TEXTOS } from './textos';

/** Donde entra quien revisa: propuestas, documentos, traducciones, notas reportadas y tópicos, cada uno en su dirección. */
@Component({
  selector: 'app-revision',
  imports: [Barra, RouterLink, RouterLinkActive, RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './revision.html',
  styleUrl: './revision.css',
})
export class Revision {
  private readonly propuestas = inject(Propuestas);
  private readonly datos = inject(DatosDeRevision);
  private readonly reportes = inject(Reportes);
  private readonly idioma = inject(Idioma).actual;

  protected readonly t = inject(Idioma).textos(TEXTOS);
  protected readonly revisando = computed(() => this.propuestas.leer().revisando());
  protected readonly respaldo = computed(() => momento(ultimaMadrugada(), this.idioma()));

  /** El número es lo que espera una decisión. */
  protected readonly secciones = computed(() => [
    { ruta: '/review', nombre: this.t().propuestas, cuantas: this.propuestas.leer().enEspera().length },
    { ruta: '/review/documents', nombre: this.t().documentos, cuantas: this.datos.porDecidir() },
    { ruta: '/review/translations', nombre: this.t().traducciones, cuantas: 0 },
    { ruta: '/review/notes', nombre: this.t().notas, cuantas: this.reportes.porRevisar() },
    { ruta: '/review/topics', nombre: this.t().topicos, cuantas: 0 },
  ]);

  protected ponRevision(si: boolean): void {
    this.propuestas.leer().ponRevision(si);
  }
}
