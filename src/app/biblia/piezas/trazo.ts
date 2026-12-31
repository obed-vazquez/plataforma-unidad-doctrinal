import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

const CUADRO = 'M5.5 4h13A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-13A1.5 1.5 0 0 1 5.5 4z';

const TRAZOS = {
  buscar: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  paralelo: `${CUADRO}M12 4v16`,
  alLado: 'M4.5 5h6v14h-6zM17.5 8.5v7M14 12h7',
  panel: `${CUADRO}M15 4v16`,
  comparar: 'M4 5h16M4 9h10M4 15h16M4 19h10',
  opciones: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM9 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  historial: 'M4 12a8 8 0 1 0 2.6-5.9L4 8.5M4 4v4.5h4.5M12 8v4.3l2.8 1.7',
  marcador: 'M7 4h10a1 1 0 0 1 1 1v15l-6-4.2L6 20V5a1 1 0 0 1 1-1z',
  nota: 'M5 4h14v11l-5 5H5zM14 20v-5h5M8.5 8.5h7M8.5 12h4',
  topico: 'M4 4h7.5l8.5 8.5-7.5 7.5L4 11.5zM8 8h.01',
  comunidad: 'M4 5h16v11h-8l-4.5 4v-4H4z',
  copiar: 'M9 8h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zM16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3',
  compartir: 'M12 15V4M8 7.5l4-4 4 4M5 12v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7',
  cerrar: 'M6 6l12 12M18 6L6 18',
  abajo: 'M7 10l5 5 5-5',
  arriba: 'M7 14l5-5 5 5',
  google: 'M20 12h-8M20 12a8 8 0 1 1-2.6-5.9',
  izquierda: 'M14.5 6l-6 6 6 6',
  derecha: 'M9.5 6l6 6-6 6',
  mas: 'M12 5v14M5 12h14',
  puntos: 'M5 12h1M11.5 12h1M18 12h1M5 11.5h1v1H5zM11.5 11.5h1v1h-1zM18 11.5h1v1h-1z',
  borrar: 'M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13M10.5 11v5.5M13.5 11v5.5',
  editar: 'M4 20l1-4.5L16.5 4 20 7.5 8.5 19z',
  enlace: 'M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  candado: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  mundo: 'M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM3.5 12h17M12 3.5c2.5 2.5 3.5 5.3 3.5 8.5s-1 6-3.5 8.5c-2.5-2.5-3.5-5.3-3.5-8.5s1-6 3.5-8.5z',
  bien: 'M5 12.5l4.5 4.5L19 7.5',
  persona: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20c.8-3.5 3.8-5.5 7.5-5.5s6.7 2 7.5 5.5',
  ia: 'M11 4l1.8 5.2L18 11l-5.2 1.8L11 18l-1.8-5.2L4 11l5.2-1.8zM19 16v4M17 18h4',
  subir: 'M12 19V6M6.5 11L12 5.5l5.5 5.5',
  bajar: 'M12 5v13M6.5 13l5.5 5.5 5.5-5.5',
  archivo: 'M12 16V5M8 8.5l4-4 4 4M5 15v4a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-4',
  bandera: 'M6 21V4h11l-2 4 2 4H6',
  texto: 'M3.5 18L8 6l4.5 12M5 14.5h6M20 18v-6.5M20 15a2.7 2.7 0 1 1-5.4 0 2.7 2.7 0 0 1 5.4 0z',
  mover: 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01',
  volver: 'M9 6L4.5 10.5 9 15M5 10.5h9.5a4.5 4.5 0 0 1 0 9H12',
  lista: 'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01',
  numeros: 'M10 6h10M10 12h10M10 18h10M4 5l1.5-1v4M4 15.5c.5-1.5 2.5-1 2 .5L4 18.5h2.5',
  cita: 'M5 5v14M9 7h10M9 12h10M9 17h6',
  codigo: 'M8.5 7L4 12l4.5 5M15.5 7l4.5 5-4.5 5',
} as const;

export type NombreDeTrazo = keyof typeof TRAZOS;

/** Los íconos de línea de la Biblia: <app-trazo n="buscar" />. */
@Component({
  selector: 'app-trazo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<svg viewBox="0 0 24 24" aria-hidden="true"><path [attr.d]="trazo()" /></svg>`,
})
export class Trazo {
  readonly n = input.required<NombreDeTrazo>();
  protected readonly trazo = computed(() => TRAZOS[this.n()]);
}
