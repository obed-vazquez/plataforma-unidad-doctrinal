/* Las versiones que ofrece la plataforma y las que carga cada persona. */

// Las carpetas que hay en public/versiones; lo escribe scripts/prepara.mjs.
import CON_TEXTO from '../../../../dist/datos/versiones.json';

export interface Version {
  id: string;
  sigla: string;
  nombre: string;
  /** Idioma del texto, que no cambia con el de la interfaz. */
  idioma: IdiomaPlataforma;
  /** Tiene su pareja con números de Strong. */
  strong: boolean;
  licencia: Record<IdiomaPlataforma, string>;
  credito?: { nombre: string; direccion: string };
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
    strong: false,
    licencia: { es: '© Iglesia Bautista Bíblica de la Gracia', en: '© Iglesia Bautista Bíblica de la Gracia' },
    credito: { nombre: 'eBible.org', direccion: 'https://ebible.org/details.php?id=spav1602p' },
  },
  {
    id: 'rvg',
    sigla: 'RVG',
    nombre: 'Reina-Valera Gómez',
    idioma: 'es',
    strong: false,
    licencia: { es: 'Con permiso de sus editores', en: 'With permission from its publishers' },
  },
  {
    id: 'kjv',
    sigla: 'KJV',
    nombre: 'King James Version',
    idioma: 'en',
    strong: true,
    licencia: {
      es: 'Dominio público. Los números de Strong son de CrossWire, de uso libre',
      en: 'Public domain. Strong’s numbers by CrossWire, free to use',
    },
    credito: { nombre: 'CrossWire Bible Society', direccion: 'https://www.crosswire.org' },
  },
];

/** Las que ya tienen su texto; las demás se anuncian, pero todavía no se pueden abrir. */
export const LEGIBLES = VERSIONES.filter(({ id }) => (CON_TEXTO as string[]).includes(id));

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
