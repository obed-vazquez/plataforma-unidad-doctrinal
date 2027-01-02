import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

const CUADRO = 'M5.5 4h13A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-13A1.5 1.5 0 0 1 5.5 4z';

const TRAZOS = {
  buscar: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  paralelo: `${CUADRO}M12 4v16`,
  alLado: 'M4.5 5h6v14h-6zM17.5 8.5v7M14 12h7',
  panel: `${CUADRO}M15 4v16`,
  guardar: `${CUADRO}M9 4v16M16 9.5L13.5 12l2.5 2.5`,
  sacar: `${CUADRO}M9 4v16M13.5 9.5L16 12l-2.5 2.5`,
  marcatextos: 'M14.5 4.5l5 5-8 8H7.5l-1-1v-4zM10.5 8.5l5 5M7 17l-2.5 2.5M13 20h7',
  ajuste: 'M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4zM12 3.5v2.6M12 17.9v2.6M3.5 12h2.6M17.9 12h2.6M6 6l1.8 1.8M16.2 16.2L18 18M6 18l1.8-1.8M16.2 7.8L18 6',
  libro: 'M12 6.5c-2-1.5-4.5-2-8-2V18c3.5 0 6 .5 8 2 2-1.5 4.5-2 8-2V4.5c-3.5 0-6 .5-8 2zM12 6.5V20',
  comparar: 'M4 5h16M4 9h10M4 15h16M4 19h10',
  engrane:
    'M10.5 5.6L10.7 3.1L13.3 3.1L13.5 5.6L15.4 6.4L17.3 4.8L19.2 6.7L17.6 8.6L18.4 10.5L20.9 10.7L20.9 13.3L18.4 13.5L17.6 15.4L19.2 17.3L17.3 19.2L15.4 17.6L13.5 18.4L13.3 20.9L10.7 20.9L10.5 18.4L8.6 17.6L6.7 19.2L4.8 17.3L6.4 15.4L5.6 13.5L3.1 13.3L3.1 10.7L5.6 10.5L6.4 8.6L4.8 6.7L6.7 4.8L8.6 6.4zM12 14.8a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6z',
  cuaderno: 'M7 4h11a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H7zM4.5 8H7M4.5 12H7M4.5 16H7M10.5 9h5M10.5 12.5h5',
  historial: 'M4 12a8 8 0 1 0 2.6-5.9L4 8.5M4 4v4.5h4.5M12 8v4.3l2.8 1.7',
  marcador: 'M7 4h10a1 1 0 0 1 1 1v15l-6-4.2L6 20V5a1 1 0 0 1 1-1z',
  nota: 'M5 4h14v11l-5 5H5zM14 20v-5h5M8.5 8.5h7M8.5 12h4',
  topico: 'M4 4h7.5l8.5 8.5-7.5 7.5L4 11.5zM8 8h.01',
  analisis: 'M18 11V7.5L14 3.5H6.5a1 1 0 0 0-1 1v15a1 1 0 0 0 1 1H10M14 3.5v4h4M8.5 11h4M8.5 14.5h2M16 19a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4zM18.3 18.1l2.7 2.7',
  referencias: 'M5.5 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18.5 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18.5 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM7.5 12H11M16.5 6H14l-3 6 3 6h2.5',
  comunidad:'M4 5h16v11h-8l-4.5 4v-4H4z',
  copiar: 'M9 8h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zM16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3',
  compartir: 'M12 15V4M8 7.5l4-4 4 4M5 12v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7',
  cerrar: 'M6 6l12 12M18 6L6 18',
  abajo: 'M7 10l5 5 5-5',
  arriba: 'M7 14l5-5 5 5',
  google: 'M20 12h-8M20 12a8 8 0 1 1-2.6-5.9',
  izquierda: 'M14.5 6l-6 6 6 6',
  derecha: 'M9.5 6l6 6-6 6',
  mas: 'M12 5v14M5 12h14',
  menos: 'M5 12h14',
  alternar: 'M5 8.5h13M14.5 5l3.5 3.5-3.5 3.5M19 15.5H6M9.5 12L6 15.5 9.5 19',
  instalar: 'M12 4v10.5M8 11l4 4 4-4M5 19.5h14',
  puntos: 'M5 12h1M11.5 12h1M18 12h1M5 11.5h1v1H5zM11.5 11.5h1v1h-1zM18 11.5h1v1h-1z',
  borrar: 'M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13M10.5 11v5.5M13.5 11v5.5',
  editar: 'M4 20l1-4.5L16.5 4 20 7.5 8.5 19z',
  versiculo: 'M5 19.5V5.5A2.5 2.5 0 0 1 7.5 3H19v18H6.5a1.5 1.5 0 0 1 0-3H19M12 6.5v8M9.5 9h5',
  enlace: 'M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  candado: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  mundo: 'M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM3.5 12h17M12 3.5c2.5 2.5 3.5 5.3 3.5 8.5s-1 6-3.5 8.5c-2.5-2.5-3.5-5.3-3.5-8.5s1-6 3.5-8.5z',
  bien: 'M5 12.5l4.5 4.5L19 7.5',
  persona: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20c.8-3.5 3.8-5.5 7.5-5.5s6.7 2 7.5 5.5',
  subir: 'M12 19V6M6.5 11L12 5.5l5.5 5.5',
  bajar: 'M12 5v13M6.5 13l5.5 5.5 5.5-5.5',
  archivo: 'M12 16V5M8 8.5l4-4 4 4M5 15v4a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-4',
  bandera: 'M6 21V4h11l-2 4 2 4H6',
  senalar: 'M4 6h16M4 11h6M4 16h4M12.5 11l8 3.2-3.5 1.3-1.3 3.5z',
  texto: 'M3.5 18L8 6l4.5 12M5 14.5h6M20 18v-6.5M20 15a2.7 2.7 0 1 1-5.4 0 2.7 2.7 0 0 1 5.4 0z',
  mover: 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01',
  volver: 'M9 6L4.5 10.5 9 15M5 10.5h9.5a4.5 4.5 0 0 1 0 9H12',
  lista: 'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01',
  numeros: 'M10 6h10M10 12h10M10 18h10M4 5l1.5-1v4M4 15.5c.5-1.5 2.5-1 2 .5L4 18.5h2.5',
  cita: 'M5 5v14M9 7h10M9 12h10M9 17h6',
  codigo: 'M8.5 7L4 12l4.5 5M15.5 7l4.5 5-4.5 5',
  voz: 'M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11',
  tocar: 'M8 5.5v13l10.5-6.5z',
  pausa: 'M9 6v12M15 6v12',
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
