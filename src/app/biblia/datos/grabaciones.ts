/* Las lecturas que grabó una persona y que publica el titular de la versión. Se escuchan tal como las
   publica, desde su sitio: un archivo por capítulo. */

import type { Lugar } from '../modelo/libros';

const RVG = 'https://reinavaleragomez.com/audio';

const NUEVO_TESTAMENTO: Record<string, string> = {
  mt: '40_Mateo', mc: '41_Marcos', lc: '42_Lucas', jn: '43_Juan', hch: '44_Hechos', rom: '45_Romanos',
  '1co': '46_1Corintios', '2co': '47_2Corintios', gal: '48_Galatas', ef: '49_Efesios', fil: '50_Filipenses',
  col: '51_Colosenses', '1ts': '52_1Tesalonicenses', '2ts': '53_2Tesalonicenses', '1ti': '54_1Timoteo',
  '2ti': '55_2Timoteo', tit: '56_Tito', flm: '57_Filemon', heb: '58_Hebreos', stg: '59_Santiago',
  '1pe': '60_1Pedro', '2pe': '61_2Pedro', '1jn': '62_1Juan', '2jn': '63_2Juan', '3jn': '64_3Juan',
  jud: '65_Judas', ap: '66_Apocalipsis',
};
/** Los salmos cuyo archivo termina con un guion bajo. */
const CON_GUION = new Set([72, 73, 80, 112, 113]);
const PROVERBIOS_GRABADOS = 28;

function deLaRvg({ libro, capitulo }: Lugar): string | null {
  if (libro === 'gen') return `${RVG}/01_Genesis/Genesis_${capitulo}.mp3`;
  if (libro === 'sal') return `${RVG}/19_Salmos/salmos_${capitulo}${CON_GUION.has(capitulo) ? '_' : ''}.mp3`;
  if (libro === 'pro') return capitulo <= PROVERBIOS_GRABADOS ? `${RVG}/20_Proverbios/Proverbios_${capitulo}.mp3` : null;
  const nombre = NUEVO_TESTAMENTO[libro];
  return nombre ? `${RVG}/${nombre}_${String(capitulo).padStart(2, '0')}.mp3` : null;
}

/** Dónde está la lectura grabada de un capítulo; `null` si no la hay. */
export const grabacionDe = (version: string, lugar: Lugar): string | null => (version === 'rvg' ? deLaRvg(lugar) : null);
