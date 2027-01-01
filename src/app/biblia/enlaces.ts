/* Enlaces de muestra entre los versículos y las demás herramientas. Son reales,
   pero están escritos aquí a mano para Juan 1, Efesios 2 y 2 Timoteo 3. */

type EnCadaIdioma = Record<IdiomaPlataforma, string>;

interface Documento {
  titulo: EnCadaIdioma;
  archivo: string;
}

interface Evento {
  id: string;
  titulo: EnCadaIdioma;
  anio: string;
}

interface Postura {
  id: string;
  nombre: EnCadaIdioma;
  /** Las respuestas que llevan a ella en el árbol. */
  camino: string;
  eventos: string[];
}

const DOCUMENTOS: Record<string, Documento> = {
  salvacion: {
    titulo: { es: 'La salvación', en: 'Salvation' },
    archivo: 'Evangelio y Primeros pasos/1) La Salvación.html',
  },
  seguridad: {
    titulo: { es: 'Seguridad eterna', en: 'Eternal security' },
    archivo: 'Evangelio y Primeros pasos/2_) Seguridad Eterna.html',
  },
  versiculos: {
    titulo: { es: 'El Evangelio: versículos selectos', en: 'The Gospel: selected verses' },
    archivo: 'Evangelio y Primeros pasos/El Evangelio - Versículos selectos.html',
  },
  biblia: {
    titulo: { es: 'Doctrina de la Biblia', en: 'Doctrine of the Bible' },
    archivo: 'Doctrinas/Salvación y Principios/Doctrina de la Bíblia.html',
  },
  evangelio: {
    titulo: { es: 'Doctrina del Evangelio', en: 'Doctrine of the Gospel' },
    archivo: 'Doctrinas/Salvación y Principios/Doctrina del Evangelio.html',
  },
  nuevoNacimiento: {
    titulo: { es: 'Doctrina del nuevo nacimiento', en: 'Doctrine of the new birth' },
    archivo: 'Doctrinas/Salvación y Principios/Doctrina del Nuevo Nacimiento.html',
  },
  iglesia: {
    titulo: { es: 'La Iglesia de Cristo', en: 'The Church of Christ' },
    archivo: 'Doctrinas/La Iglesia de Cristo/La Iglesia de Cristo.html',
  },
  naturalezaDeDios: {
    titulo: {
      es: 'La naturaleza de Dios: posiciones sobre la Trinidad',
      en: 'The nature of God: positions on the Trinity',
    },
    archivo:
      'Apologética/Análisis de Doctrinas/Compilados de Idiologías/La Naturaleza de Dios — Posiciones sobre la Trinidad.html',
  },
  arrianismo: {
    titulo: { es: 'El arrianismo', en: 'Arianism' },
    archivo: 'Apologética/Análisis de Doctrinas/God Related/El Arrianismo de TJ.html',
  },
  monergismo: {
    titulo: { es: 'Monergismo', en: 'Monergism' },
    archivo: 'Apologética/Análisis de Doctrinas/Otros Evangelios - Religiones/Calvinismo/Monergismo.html',
  },
  redencion: {
    titulo: { es: 'Estudio de la redención', en: 'A study of redemption' },
    archivo: 'Compilados de Información para Estudios/Estudio de la Redención.html',
  },
  conviccion: {
    titulo: { es: 'Proceso de convicción', en: 'The process of conviction' },
    archivo: 'Compilados de Información para Estudios/Proceso de Convicción.html',
  },
};

/** Cuántas veces cita cada documento a cada versículo. */
const CITAS: Record<string, Record<string, number>> = {
  'jn.1.1': { naturalezaDeDios: 5, arrianismo: 4 },
  'jn.1.3': { naturalezaDeDios: 1, arrianismo: 1 },
  'jn.1.6': { arrianismo: 1 },
  'jn.1.9': { monergismo: 3 },
  'jn.1.11': { redencion: 1 },
  'jn.1.12': { nuevoNacimiento: 4, arrianismo: 1, monergismo: 1 },
  'jn.1.14': { naturalezaDeDios: 1, arrianismo: 1 },
  'jn.1.18': { arrianismo: 2 },
  'jn.1.29': { iglesia: 1 },
  'jn.1.49': { arrianismo: 1 },
  'ef.2.1': { nuevoNacimiento: 1, monergismo: 3 },
  'ef.2.5': { evangelio: 1 },
  'ef.2.8': { salvacion: 1, seguridad: 1, versiculos: 1, monergismo: 2 },
  'ef.2.9': { monergismo: 2 },
  'ef.2.12': { evangelio: 2 },
  '2ti.3.16': { biblia: 3, conviccion: 1 },
};

const EVENTOS: Record<string, Evento[]> = {
  'jn.1.1': [{ id: 'nicea', titulo: { es: 'Concilio de Nicea', en: 'Council of Nicaea' }, anio: '325' }],
};

const POSTURAS: Postura[] = [
  {
    id: 'P7',
    nombre: { es: 'Arrianismo', en: 'Arianism' },
    camino: 'Q1:B,Q2:A,Q3:B,Q4:A,Q5:A',
    eventos: ['nicea'],
  },
  {
    id: 'P121',
    nombre: { es: 'Consustancialismo', en: 'Consubstantialism' },
    camino: 'Q1:B,Q2:B,Q11:B,Q16:B,Q17:B,Q61:B',
    eventos: ['nicea'],
  },
];

export interface Enlace {
  titulo: string;
  /** La dirección dentro de la herramienta. */
  dentro: string;
}

export interface EnlacesDeVersiculo {
  eventos: (Enlace & { anio: string })[];
  posturas: Enlace[];
  documentos: (Enlace & { veces: number })[];
}

export function enlacesDe(versiculo: string, idioma: IdiomaPlataforma): EnlacesDeVersiculo {
  const eventos = EVENTOS[versiculo] ?? [];
  const discutidas = POSTURAS.filter((postura) => eventos.some((evento) => postura.eventos.includes(evento.id)));
  return {
    eventos: eventos.map(({ id, titulo, anio }) => ({
      titulo: titulo[idioma],
      anio,
      dentro: `#/timeline?event=${id}`,
    })),
    posturas: discutidas.map(({ id, nombre, camino }) => ({
      titulo: nombre[idioma],
      dentro: `?rec=completo&path=${camino}&hl=T:${id}`,
    })),
    documentos: Object.entries(CITAS[versiculo] ?? {}).map(([id, veces]) => ({
      titulo: DOCUMENTOS[id].titulo[idioma],
      veces,
      dentro: encodeURI(DOCUMENTOS[id].archivo),
    })),
  };
}

/** En cuántos análisis está; uno que lo cita varias veces cuenta una. */
export function cuantosEnlaces(versiculo: string): number {
  const { eventos, posturas, documentos } = enlacesDe(versiculo, 'es');
  return eventos.length + posturas.length + documentos.length;
}
