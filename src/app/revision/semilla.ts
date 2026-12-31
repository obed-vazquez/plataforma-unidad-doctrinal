import type { FichaDocumento, Termino } from './datos';

/** Lo que la página recibirá del servidor. */

const LA_IGLESIA = 'Apologética/Análisis de Doctrinas/La Iglesia';

export type PorDecidir = { id: string; titulo: string; carpeta: string } & (
  | { tipo: 'nuevo' | 'falta' }
  | { tipo: 'pestanas'; pestanas: string[] }
  | { tipo: 'preguntas'; preguntas: string[] }
);

export const POR_DECIDIR: PorDecidir[] = [
  {
    id: 'cena',
    tipo: 'nuevo',
    titulo: 'Quiénes participan en la Cena del Señor',
    carpeta: 'Doctrinas/La Iglesia de Cristo/Las ordenanzas',
  },
  { id: 'misiones', tipo: 'falta', titulo: 'No hay misiones', carpeta: LA_IGLESIA },
  {
    id: 'ordenacion',
    tipo: 'pestanas',
    titulo: 'Ordenación',
    carpeta: `${LA_IGLESIA}/ordenación`,
    pestanas: ['Argumentos a favor', 'Notas de trabajo'],
  },
  {
    id: 'caida',
    tipo: 'preguntas',
    titulo: 'La Caída de la Gracia',
    carpeta: 'Apologética/Análisis de Doctrinas/Otros Evangelios - Religiones',
    preguntas: [
      '¿Qué significa caer de la gracia?',
      '¿Qué significa Gálatas 5:4, «de la gracia habéis caído»?',
      '¿Caer de la gracia es perder la salvación?',
    ],
  },
];

export type Novedad = { titulo: string } & (
  | { tipo: 'cambio' }
  | { tipo: 'movido'; de: string; a: string }
  | { tipo: 'fallo' }
);

export const NOVEDADES: Novedad[] = [
  { tipo: 'fallo', titulo: 'Modalismo / Unicitarismo / Unicitarianismo' },
  { tipo: 'cambio', titulo: 'La Naturaleza de Dios — Posiciones sobre la Trinidad' },
  { tipo: 'cambio', titulo: 'El Divorcio' },
  {
    tipo: 'movido',
    titulo: 'Proceso de Convicción',
    de: 'Evangelio y Primeros pasos',
    a: 'Compilados de Información para Estudios',
  },
];

export const NO_PUBLICADOS: FichaDocumento[] = [
  {
    titulo: 'The Canon of the Bible (1999) by Larry A. Taylor',
    ruta: 'Apologética/Análisis de Doctrinas/La Biblia/Is The Bible Inspired/The Canon of the Bible.html',
    oculto: true,
  },
  {
    titulo: 'Instrucciones para exposiciones a LLM',
    ruta: 'Procesos Unidad Doctrinal/Instrucciones para exposiciones a LLM.html',
    oculto: true,
  },
  { titulo: 'Concordancia Bíblica Strong', ruta: 'Recursos/Concordancia Bíblica Strong.html', oculto: true },
];

export const TERMINOS: Termino[] = [
  { es: 'Fundamento Último', en: 'Ultimate Foundation' },
  { es: 'regeneración bautismal', en: 'baptismal regeneration' },
  { es: 'Perseverancia de los Santos', en: 'Perseverance of the Saints' },
  { es: 'Iglesia católica romana', en: 'Roman Catholic Church' },
  { es: 'Bautistas primitivos', en: 'Primitive Baptists' },
  { es: 'sucesionista', en: 'successionist' },
  { es: 'obispo', en: 'bishop' },
  { es: 'anciano', en: 'elder' },
  { es: 'apócrifos', en: 'apocrypha' },
  { es: 'Textus Receptus', en: 'Textus Receptus' },
  { es: 'Texto Crítico', en: 'Critical Text' },
  { es: 'Biblia del Oso', en: 'Bear Bible' },
  { es: 'Biblia del Cántaro', en: 'Pitcher Bible' },
];
