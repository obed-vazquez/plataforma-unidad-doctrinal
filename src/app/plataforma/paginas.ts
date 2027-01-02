/** Lo que se dice de una página en los buscadores y al compartir su enlace. */
export interface Pagina {
  /** Sin dirección, la página no se ofrece a los buscadores. */
  direccion?: string;
  /** De «imagenes/compartir», sin el idioma. */
  imagen: string;
  es: { titulo: string; descripcion: string };
  en: { titulo: string; descripcion: string };
}

export const SITIO = 'https://unidad.whiteweb.mx';

/** Las páginas de esta aplicación. Las rutas ponen en «title» una de estas claves. */
export const PAGINAS: Record<string, Pagina> = {
  inicio: {
    direccion: '/',
    imagen: 'inicio',
    es: {
      titulo: 'Unidad Doctrinal',
      descripcion:
        'Documentos, árbol de posturas, línea del tiempo, Biblia y otros recursos para estudiar la verdad revelada por Dios.',
    },
    en: {
      titulo: 'Unidad Doctrinal',
      descripcion:
        'Documents, a tree of postures, a timeline, the Bible and other resources to study the truth revealed by God.',
    },
  },
  biblia: {
    direccion: '/bible',
    imagen: 'biblia',
    es: {
      titulo: 'Truth and Bible | Unidad Doctrinal',
      descripcion:
        'Lee, busca, compara, resalta y anota la Biblia, con los estudios, la historia y las posturas que se conectan con cada versículo.',
    },
    en: {
      titulo: 'Truth and Bible | Unidad Doctrinal',
      descripcion:
        'Read, search, compare, highlight and take notes on the Bible, with the studies, history and postures connected to each verse.',
    },
  },
  recursos: {
    direccion: '/resources',
    imagen: 'inicio',
    es: {
      titulo: 'Recursos | Unidad Doctrinal',
      descripcion: 'Tablas y diagramas para comparar lo que se ha creído sobre la Biblia y su doctrina.',
    },
    en: {
      titulo: 'Resources | Unidad Doctrinal',
      descripcion: 'Tables and diagrams to compare what has been believed about the Bible and its doctrine.',
    },
  },
  revision: {
    imagen: 'inicio',
    es: { titulo: 'Revisión | Unidad Doctrinal', descripcion: '' },
    en: { titulo: 'Review | Unidad Doctrinal', descripcion: '' },
  },
  'no-encontrada': {
    imagen: 'inicio',
    es: { titulo: 'Esta página no existe | Unidad Doctrinal', descripcion: '' },
    en: { titulo: 'This page does not exist | Unidad Doctrinal', descripcion: '' },
  },
};

/** Los datos de una página, con el nombre que llevan en el <head>. */
export function datosDe(pagina: Pagina, idioma: 'es' | 'en'): Record<string, string> {
  const { titulo, descripcion } = pagina[idioma];
  return {
    description: descripcion,
    robots: pagina.direccion ? 'index, follow' : 'noindex',
    'og:title': titulo,
    'og:description': descripcion,
    'og:image': `${SITIO}/imagenes/compartir/${pagina.imagen}-${idioma}.jpg`,
  };
}
