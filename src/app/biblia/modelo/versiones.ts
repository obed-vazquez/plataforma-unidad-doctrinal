/* Las versiones que ofrece la plataforma y las que carga cada persona. */

// Las carpetas que hay en public/versiones; lo escribe scripts/prepara.mjs.
import CON_TEXTO from '../../../../dist/datos/versiones.json';
import { libroDe } from './libros';

/** El Texto Recibido, el Crítico, o el Recibido con algunos versículos del Crítico. */
export type Base = 'TR' | 'TC' | 'TR+TC';

export interface Version {
  id: string;
  sigla: string;
  nombre: string | Record<IdiomaPlataforma, string>;
  /** Idioma del texto, que no cambia con el de la interfaz. El original es griego o hebreo, según el libro. */
  idioma: IdiomaPlataforma | 'original';
  /** Tiene su pareja con números de Strong. */
  strong: boolean;
  /** Algunas de sus palabras no tienen número: se advierte al activarlos. */
  strongIncompleto?: true;
  /** Las palabras sin número se ligan con el original por su significado y su lugar: así un resaltado pasa a las demás. Lo escribe scripts/liga-originales.mts, o lo calcula el servidor si el texto no se guarda. */
  ligada?: true;
  /** No se guarda su texto: cada capítulo se pide a quien tiene el permiso de entregarlo, y la busca él. */
  porCapitulo?: true;
  /** De qué texto griego se tradujo su Nuevo Testamento. Los originales no lo llevan. */
  base?: Base;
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
    base: 'TR',
    resumen: { es: 'Edición de 2019', en: '2019 edition' },
    licencia: { es: '© Iglesia Bautista Bíblica de la Gracia, edición de 2019', en: '© Iglesia Bautista Bíblica de la Gracia, 2019 edition' },
    creditos: [{ nombre: 'Biblioteca Hispana', direccion: 'https://bibliotecahispana.net/rv1602p-reina-valera-purificada-1602-strong-morfologias/' }],
  },
  {
    id: 'rv1865',
    sigla: 'RV1865',
    nombre: 'Reina-Valera 1865',
    idioma: 'es',
    strong: false,
    ligada: true,
    base: 'TR',
    resumen: { es: 'Dominio público', en: 'Public domain' },
    licencia: {
      es: 'Dominio público. Transcripción de Local Church Bible Publishers',
      en: 'Public domain. Transcription by Local Church Bible Publishers',
    },
    creditos: [
      { nombre: 'Internet Archive', direccion: 'https://archive.org/details/bub_gb_GMDUAAAAMAAJ' },
      { nombre: 'Project Gutenberg', direccion: 'https://www.gutenberg.org/ebooks/5880' },
    ],
  },
  {
    id: 'rv1909',
    sigla: 'RV1909',
    nombre: 'Reina-Valera 1909',
    idioma: 'es',
    strong: true,
    strongIncompleto: true,
    ligada: true,
    base: 'TR+TC',
    resumen: { es: '«La Antigua»', en: '“La Antigua”' },
    licencia: {
      es: 'Conocida como «la Antigua». Dominio público. La hicieron la Sociedad Bíblica Americana y la Sociedad Bíblica Británica y Extranjera, hoy miembros de las Sociedades Bíblicas Unidas, y se publicó por primera vez en 1909',
      en: 'Known as “la Antigua”. Public domain. Made by the American Bible Society and the British and Foreign Bible Society, now members of the United Bible Societies, and first published in 1909',
    },
    creditos: [{ nombre: 'eBible.org', direccion: 'https://ebible.org/details.php?id=spaRV1909' }],
  },
  {
    id: 'rvg',
    sigla: 'RVG',
    nombre: 'Reina-Valera Gómez',
    idioma: 'es',
    strong: false,
    ligada: true,
    base: 'TR',
    resumen: { es: 'Distribución gratuita', en: 'Free distribution' },
    licencia: {
      es: '© 2004, 2010, 2023 Dr. Humberto Gómez Caballero. Su titular permite distribuirla gratis, sin cambiar ninguna palabra y sin fines de lucro. Lectura en voz alta: © 2020 Ernesto Rodríguez Cruz, de GloriaDeJesucristo.com, que permite distribuirla gratis, sin modificarla y sin fines de lucro',
      en: '© 2004, 2010, 2023 Dr. Humberto Gómez Caballero. Its owner allows free distribution, without changing any word and not for profit. Audio reading: © 2020 Ernesto Rodríguez Cruz, of GloriaDeJesucristo.com, who allows free distribution, unmodified and not for profit',
    },
    creditos: [
      { nombre: 'eBible.org', direccion: 'https://ebible.org/sparvg/copyright.htm' },
      { nombre: 'Reina Valera Gómez', direccion: 'https://reinavaleragomez.com/audio/' },
    ],
  },
  {
    id: 'rvr60',
    sigla: 'RVR60',
    nombre: 'Reina-Valera 1960',
    idioma: 'es',
    strong: true,
    base: 'TR+TC',
    resumen: { es: 'Sociedades Bíblicas', en: 'Bible Societies' },
    licencia: {
      es: 'Reina-Valera 1960® © Sociedades Bíblicas en América Latina, 1960. Renovado © Sociedades Bíblicas Unidas, 1988. Utilizado con permiso',
      en: 'Reina-Valera 1960® © Sociedades Bíblicas en América Latina, 1960. Renewed © United Bible Societies, 1988. Used by permission',
    },
    creditos: [{ nombre: 'American Bible Society', direccion: 'https://bibles.com/pages/american-bible-society-rights-and-permissions' }],
  },
  {
    id: 'nvi',
    sigla: 'NVI',
    nombre: 'Nueva Versión Internacional',
    idioma: 'es',
    strong: false,
    porCapitulo: true,
    ligada: true,
    base: 'TC',
    resumen: { es: 'Edición de 2025', en: '2025 edition' },
    licencia: {
      es: 'Santa Biblia, Nueva Versión Internacional® NVI® © 1999, 2015, 2022 por Biblica, Inc. Usado con permiso. Reservados todos los derechos en todo el mundo. La entrega YouVersion',
      en: 'Santa Biblia, Nueva Versión Internacional® NVI® © 1999, 2015, 2022 by Biblica, Inc. Used by permission. All rights reserved worldwide. Provided by YouVersion',
    },
    creditos: [
      { nombre: 'Biblica', direccion: 'https://www.biblica.com' },
      { nombre: 'YouVersion', direccion: 'https://www.bible.com/versions/128' },
    ],
  },
  {
    id: 'pddpt',
    sigla: 'PDDPT',
    nombre: 'Palabra de Dios para ti',
    idioma: 'es',
    strong: false,
    ligada: true,
    base: 'TC',
    resumen: { es: 'Edición de 2020', en: '2020 edition' },
    licencia: {
      es: '© 2020 Asociación Bíblica Latinoamericana, CC BY 4.0. También se llama Biblia Latinoamericana Textual. Se tradujo del Nuevo Testamento griego de Nestle-Aland, 27.ª edición, y de la Biblia Hebraica Stuttgartensia',
      en: '© 2020 Asociación Bíblica Latinoamericana, CC BY 4.0. Also called Biblia Latinoamericana Textual. Translated from the Nestle-Aland Greek New Testament, 27th edition, and the Biblia Hebraica Stuttgartensia',
    },
    creditos: [
      { nombre: 'eBible.org', direccion: 'https://ebible.org/find/details.php?id=spapddpt' },
      { nombre: 'Creative Commons', direccion: 'https://creativecommons.org/licenses/by/4.0/deed.es' },
    ],
  },
  {
    id: 'kjv',
    sigla: 'KJV',
    nombre: 'King James Version',
    idioma: 'en',
    strong: true,
    base: 'TR',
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
export const LEGIBLES = VERSIONES.filter(({ id, porCapitulo }) =>
  porCapitulo || (id === 'original' ? Object.values(ORIGINAL) : [id]).every((carpeta) => (CON_TEXTO as string[]).includes(carpeta)),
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
  [/^(rvr?|reina.?valera).?1865/i, 'RV1865', 'Reina-Valera 1865', 'es'],
  [/^(rvr?|reina.?valera).?(19)?95/i, 'RVR95', 'Reina-Valera 1995', 'es'],
  [/^(rv.?)?1602.?p/i, 'RV1602P', 'Reina-Valera 1602 Purificada', 'es'],
  [/^rvg/i, 'RVG', 'Reina-Valera Gómez', 'es'],
  [/^rva.?2015/i, 'RVA2015', 'Reina Valera Actualizada 2015', 'es'],
  [/^(n?bla|lbla)/i, 'LBLA', 'La Biblia de las Américas', 'es'],
  [/^nvi/i, 'NVI', 'Nueva Versión Internacional', 'es'],
  [/^(tnm|nwt.?es|traducci[oó]n del nuevo mundo)/i, 'TNM', 'Traducción del Nuevo Mundo', 'es'],
  [/^(pddpt|palabra de dios para ti)/i, 'PDDPT', 'Palabra de Dios para ti', 'es'],
  [/^ntv/i,'NTV', 'Nueva Traducción Viviente', 'es'],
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
