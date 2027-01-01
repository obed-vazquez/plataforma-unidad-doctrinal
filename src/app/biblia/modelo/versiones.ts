/* Las versiones que ofrece la plataforma y las que carga cada persona. */

// Las carpetas que hay en public/versiones; lo escribe scripts/prepara.mjs.
import CON_TEXTO from '../../../../dist/datos/versiones.json';
import { libroDe } from './libros';

export interface Version {
  id: string;
  sigla: string;
  nombre: string | Record<IdiomaPlataforma, string>;
  /** Idioma del texto, que no cambia con el de la interfaz. El original es griego o hebreo, según el libro. */
  idioma: IdiomaPlataforma | 'original';
  /** Tiene su pareja con números de Strong. */
  strong: boolean;
  /** Lo que la distingue, en dos o tres palabras, para la lista de versiones. */
  resumen: Record<IdiomaPlataforma, string>;
  /** El permiso completo y de dónde salió, para «Fuentes y permisos». */
  licencia: Record<IdiomaPlataforma, string>;
  creditos?: { nombre: string; direccion: string }[];
}

/** Una versión de e-Sword que cargó la persona y que solo ella puede ver. */
export interface VersionPropia {
  id: string;
  sigla: string;
  nombre: string;
  idioma: IdiomaPlataforma;
  strong: boolean;
  archivo: string;
  bytes: number;
  /** Cuándo declaró que cuenta con la licencia. */
  declarada: string;
}

export const VERSIONES: Version[] = [
  {
    id: 'rv1602p',
    sigla: 'RV1602P',
    nombre: 'Reina-Valera 1602 Purificada',
    idioma: 'es',
    strong: true,
    resumen: { es: 'Edición de 2019', en: '2019 edition' },
    licencia: { es: '© Iglesia Bautista Bíblica de la Gracia, edición de 2019', en: '© Iglesia Bautista Bíblica de la Gracia, 2019 edition' },
    creditos: [{ nombre: 'Biblioteca Hispana', direccion: 'https://bibliotecahispana.net/rv1602p-reina-valera-purificada-1602-strong-morfologias/' }],
  },
  {
    id: 'rv1909',
    sigla: 'RV1909',
    nombre: 'Reina-Valera 1909',
    idioma: 'es',
    strong: true,
    resumen: { es: 'Dominio público', en: 'Public domain' },
    licencia: { es: 'Dominio público', en: 'Public domain' },
    creditos: [{ nombre: 'eBible.org', direccion: 'https://ebible.org/details.php?id=spaRV1909' }],
  },
  {
    id: 'rvg',
    sigla: 'RVG',
    nombre: 'Reina-Valera Gómez',
    idioma: 'es',
    strong: false,
    resumen: { es: 'Con permiso', en: 'With permission' },
    licencia: { es: 'Con permiso de sus editores', en: 'With permission from its publishers' },
  },
  {
    id: 'kjv',
    sigla: 'KJV',
    nombre: 'King James Version',
    idioma: 'en',
    strong: true,
    resumen: { es: 'Dominio público', en: 'Public domain' },
    licencia: {
      es: 'Dominio público. Los números de Strong son de CrossWire, de uso libre',
      en: 'Public domain. Strong’s numbers by CrossWire, free to use',
    },
    creditos: [{ nombre: 'CrossWire Bible Society', direccion: 'https://www.crosswire.org' }],
  },
  {
    id: 'original',
    sigla: 'TR + TM',
    nombre: { es: 'Texto Recibido y Masorético', en: 'Received and Masoretic Text' },
    idioma: 'original',
    strong: true,
    resumen: { es: 'Griego y hebreo', en: 'Greek and Hebrew' },
    licencia: {
      es: 'Griego: Texto Recibido (Textus Receptus), dominio público. Hebreo: texto masorético, edición de Letteris de 1866, dominio público; su transcripción es GPL 3.0, y sus números de Strong, CC BY 4.0',
      en: 'Greek: Received Text (Textus Receptus), public domain. Hebrew: Masoretic Text, Letteris edition of 1866, public domain; its transcription is GPL 3.0 and its Strong’s numbers are CC BY 4.0',
    },
    creditos: [
      { nombre: 'Textus Receptus, Maurice A. Robinson', direccion: 'https://github.com/byztxt/greektext-textus-receptus' },
      { nombre: 'Letteris, Avraham BenEmanuel', direccion: 'https://github.com/benemanuel/letteris' },
      { nombre: 'Open Scriptures Hebrew Bible', direccion: 'https://github.com/openscriptures/morphhb' },
    ],
  },
];

/** Cómo se llama el texto original en cada testamento. */
const TEXTO_ORIGINAL: Record<'AT' | 'NT', { sigla: Record<IdiomaPlataforma, string>; nombre: Record<IdiomaPlataforma, string> }> = {
  AT: { sigla: { es: 'TM', en: 'MT' }, nombre: { es: 'Texto Masorético', en: 'Masoretic Text' } },
  NT: { sigla: { es: 'TR', en: 'TR' }, nombre: { es: 'Texto Recibido', en: 'Received Text' } },
};

/**
 * El texto original por defecto de cada testamento. Es el único lugar donde se dice: sobre él se
 * guardan los resaltados parciales y es el que se lee en la versión «original».
 */
const ORIGINAL: Record<'AT' | 'NT', string> = { AT: 'masoretico', NT: 'recibido' };

/** El texto original que le toca a un libro. */
export const originalDe = (libro: string): string => ORIGINAL[libroDe(libro).testamento];

/** Dónde está el texto de una versión: el original no es el mismo en los dos testamentos. */
export const carpetaDe = (version: string, libro: string): string => (version === 'original' ? originalDe(libro) : version);

/** En qué lengua está escrito un libro en una versión, como la entiende el navegador. */
export const lenguaDe = ({ idioma }: Version, libro: string): string =>
  idioma !== 'original' ? idioma : libroDe(libro).testamento === 'AT' ? 'hbo' : 'grc';

export const nombreDe = ({ nombre }: Pick<Version, 'nombre'>, idioma: IdiomaPlataforma): string =>
  typeof nombre === 'string' ? nombre : nombre[idioma];

/** Las que ya tienen su texto; las demás se anuncian, pero todavía no se pueden abrir. */
export const LEGIBLES = VERSIONES.filter(({ id }) =>
  (id === 'original' ? Object.values(ORIGINAL) : [id]).every((carpeta) => (CON_TEXTO as string[]).includes(carpeta)),
);

/**
 * La versión por defecto de cada idioma. Es el único lugar donde se dice: al cambiarla aquí cambia
 * en toda la plataforma, menos para quien ya eligió la suya.
 */
const PRINCIPAL: Record<IdiomaPlataforma, string> = { es: 'rv1602p', en: 'kjv' };

/** Si a la principal le falta su texto, la primera que se pueda leer. */
const abrible = (lengua: IdiomaPlataforma) =>
  (LEGIBLES.find(({ id }) => id === PRINCIPAL[lengua]) ?? LEGIBLES.find(({ idioma }) => idioma === lengua) ?? LEGIBLES[0]).id;
export const POR_DEFECTO: Record<IdiomaPlataforma, string> = { es: abrible('es'), en: abrible('en') };
export const ESPACIO_MAXIMO = 100 * 1024 * 1024;

export const versionDe = (id: string): Version | undefined => LEGIBLES.find((version) => version.id === id);

/** La versión con el nombre que le toca en ese libro: el original es el Masorético o el Texto Recibido. */
export function versionEn(id: string, libro: string, idioma: IdiomaPlataforma): Version | undefined {
  const version = versionDe(id);
  if (version?.idioma !== 'original') return version;
  const { sigla, nombre } = TEXTO_ORIGINAL[libroDe(libro).testamento];
  return { ...version, sigla: sigla[idioma], nombre };
}

/** Las siglas de siempre, para reconocer la versión por el nombre del archivo. */
const CONOCIDAS: [RegExp, string, string, IdiomaPlataforma][] = [
  [/^(rvr?|reina.?valera).?(19)?60/i, 'RVR60', 'Reina-Valera 1960', 'es'],
  [/^(rvr?|reina.?valera).?(19)?09/i, 'RV1909', 'Reina-Valera 1909', 'es'],
  [/^(rvr?|reina.?valera).?(19)?95/i, 'RVR95', 'Reina-Valera 1995', 'es'],
  [/^(rv.?)?1602.?p/i, 'RV1602P', 'Reina-Valera 1602 Purificada', 'es'],
  [/^rvg/i, 'RVG', 'Reina-Valera Gómez', 'es'],
  [/^rva.?2015/i, 'RVA2015', 'Reina Valera Actualizada 2015', 'es'],
  [/^(n?bla|lbla)/i, 'LBLA', 'La Biblia de las Américas', 'es'],
  [/^nvi/i, 'NVI', 'Nueva Versión Internacional', 'es'],
  [/^ntv/i, 'NTV', 'Nueva Traducción Viviente', 'es'],
  [/^nkjv/i, 'NKJV', 'New King James Version', 'en'],
  [/^kjv/i, 'KJV', 'King James Version', 'en'],
  [/^esv/i, 'ESV', 'English Standard Version', 'en'],
  [/^nasb/i, 'NASB', 'New American Standard Bible', 'en'],
  [/^asv/i, 'ASV', 'American Standard Version', 'en'],
];

/** Lo que se puede saber de una versión por el nombre de su archivo: «rvr60+.bblx». */
export function reconocer(archivo: string, idioma: IdiomaPlataforma): Pick<VersionPropia, 'sigla' | 'nombre' | 'idioma' | 'strong'> {
  const nombre = archivo.replace(/\.[^.]+$/, '').trim();
  const strong = /\+$|strong/i.test(nombre);
  const limpio = nombre.replace(/\+$/, '').replace(/[\s_-]*strong'?s?/i, '').trim();
  const conocida = CONOCIDAS.find(([forma]) => forma.test(limpio));
  return conocida
    ? { sigla: conocida[1], nombre: conocida[2], idioma: conocida[3], strong }
    : { sigla: limpio.slice(0, 12), nombre: limpio, idioma, strong };
}
