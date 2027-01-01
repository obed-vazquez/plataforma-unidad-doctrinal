import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { Estudio } from '../estudio';
import { COMUNIDAD, NotaAjena, PASAJES_DE } from './comunidad';
import { Pasaje } from '../modelo/libros';

export type Decision = 'quitada' | 'publicada';

export interface NotaReportada {
  nota: NotaAjena;
  pasajes: Pasaje[];
  /** Cuántas personas la han reportado. */
  veces: number;
  /** Lo que decidió quien revisa; «null» si todavía espera. */
  decision: Decision | null;
}

const CLAVE = 'unidad-doctrinal.reportes';

/** Las que ya reportaron otras personas, y cuántas fueron. */
const DE_OTROS: Record<string, number> = { c16: 3 };

type Decididas = Record<string, { decision: Decision; veces: number } | undefined>;

function guardadas(): Decididas {
  try {
    return JSON.parse(localStorage.getItem(CLAVE) ?? '{}');
  } catch {
    return {};
  }
}

/** Las notas de la comunidad que alguien reportó y lo que se decidió con ellas. */
@Injectable({ providedIn: 'root' })
export class Reportes {
  private readonly estudio = inject(Estudio);
  private readonly decididas = signal(guardadas());

  readonly notas = computed<NotaReportada[]>(() => {
    const { reportadas } = this.estudio.datos();
    return COMUNIDAD.flatMap((nota) => {
      const veces = (DE_OTROS[nota.id] ?? 0) + Number(reportadas.includes(nota.id));
      const decidida = this.decididas()[nota.id];
      if (!veces && !decidida) return [];
      // Una que se dejó publicada vuelve a esperar si alguien más la reporta.
      const vigente = decidida && (decidida.decision === 'quitada' || veces <= decidida.veces);
      return [{ nota, pasajes: PASAJES_DE.get(nota.id)!, veces, decision: vigente ? decidida.decision : null }];
    });
  });

  readonly porRevisar = computed(() => this.notas().filter(({ decision }) => !decision).length);

  /** Las que ya nadie ve. */
  readonly quitadas = computed(() => this.notas().filter(({ decision }) => decision === 'quitada').map(({ nota }) => nota.id));

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(CLAVE, JSON.stringify(this.decididas()));
      } catch {
        // Se conserva mientras la página esté abierta.
      }
    });
  }

  /** Con «null» vuelve a esperar una decisión. */
  decidir({ nota, veces }: NotaReportada, decision: Decision | null): void {
    this.decididas.update((decididas) => ({ ...decididas, [nota.id]: decision ? { decision, veces } : undefined }));
  }
}
