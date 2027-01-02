/* Buscar palabras en los versículos, sin distinguir acentos ni mayúsculas. */

export interface Palabra {
  desde: number;
  hasta: number;
  llana: string;
}

export interface Hallazgo {
  /** Uno, o dos seguidos si las palabras se reparten entre ambos. */
  versiculos: number[];
  /** Qué palabras coinciden en cada uno. */
  partes: { desde: number; hasta: number }[][];
}

const MARCAS = /(?<!n)\u0303|[\u0300-\u0302\u0304-\u036f]/g;

/** Quita los acentos y conserva la «ñ», que en español es otra letra. */
export const llana = (texto: string): string =>
  texto.toLowerCase().normalize('NFD').replace(MARCAS, '').normalize('NFC');

export function palabrasDe(texto: string): Palabra[] {
  return [...texto.matchAll(/[\p{L}\p{N}]+(?:['’][\p{L}]+)*/gu)].map((p) => ({
    desde: p.index,
    hasta: p.index + p[0].length,
    llana: llana(p[0]).replaceAll('’', "'"),
  }));
}

/** Igual que «llana», pero conserva las mayúsculas. Cada letra queda en el mismo lugar. */
export const sinAcentos = (texto: string): string =>
  texto.normalize('NFD').replace(MARCAS, '').normalize('NFC').replaceAll('’', "'");

export interface Modo {
  /** Las palabras completas, juntas y en ese orden, dentro de un versículo. */
  exacta: boolean;
  /** Distingue mayúsculas de minúsculas. Solo cuenta con la frase exacta. */
  mayusculas: boolean;
}

/** Lo que se busca, ya preparado: cada expresión tiene que estar para que haya un hallazgo. */
export type Consulta = RegExp[];

/** Para buscar lo escrito tal cual, y no como expresión regular. */
export const literal = (texto: string): string => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Separa por los espacios que no están dentro de un paréntesis o de unos corchetes. */
function separar(busqueda: string): string[] {
  const partes = [''];
  let dentro = 0;
  for (let i = 0; i < busqueda.length; i++) {
    const letra = busqueda[i];
    if (letra === '\\') {
      partes[partes.length - 1] += letra + (busqueda[++i] ?? '');
      continue;
    }
    if (letra === '(' || letra === '[') dentro++;
    else if (letra === ')' || letra === ']') dentro = Math.max(0, dentro - 1);
    if (/\s/.test(letra) && !dentro) partes.push('');
    else partes[partes.length - 1] += letra;
  }
  return [...new Set(partes.filter(Boolean))];
}

/**
 * Sin la frase exacta, cada palabra es una expresión regular y todas tienen que estar, en cualquier
 * orden. Lo que no es una expresión válida, como un paréntesis a medio escribir, se busca tal cual.
 */
export function consultar(busqueda: string, { exacta, mayusculas }: Modo): Consulta {
  const texto = sinAcentos(busqueda.trim());
  if (exacta) {
    const palabras = palabrasDe(texto).map(({ desde, hasta }) => literal(texto.slice(desde, hasta)));
    if (!palabras.length) return [];
    return [new RegExp(`(?<![\\p{L}\\p{N}])${palabras.join('[^\\p{L}\\p{N}]+')}(?![\\p{L}\\p{N}])`, mayusculas ? 'gu' : 'giu')];
  }
  const partes = separar(texto);
  // Una sola letra está en casi todos los versículos.
  if (!partes.some((parte) => parte.length > 1)) return [];
  return partes.map((parte) => {
    try {
      return new RegExp(parte, 'giu');
    } catch {
      return new RegExp(literal(parte), 'giu');
    }
  });
}

function partesDe(texto: string, expresion: RegExp): { desde: number; hasta: number }[] {
  const partes = [];
  for (const { index, 0: hallado } of texto.matchAll(expresion)) {
    if (hallado) partes.push({ desde: index, hasta: index + hallado.length });
  }
  return partes;
}

/** Junta las que se enciman, para señalarlas una sola vez. */
function unir(partes: { desde: number; hasta: number }[]): { desde: number; hasta: number }[] {
  const juntas: { desde: number; hasta: number }[] = [];
  for (const parte of [...partes].sort((a, b) => a.desde - b.desde)) {
    const ultima = juntas.at(-1);
    if (ultima && parte.desde < ultima.hasta) ultima.hasta = Math.max(ultima.hasta, parte.hasta);
    else juntas.push({ ...parte });
  }
  return juntas;
}

/** Dónde está cada palabra de lo que se buscó, aunque no estén todas: para lo que encontró otro buscador. */
export function palabrasEn(llano: string, busqueda: string): { desde: number; hasta: number }[] {
  const palabras = palabrasDe(sinAcentos(busqueda)).filter(({ desde, hasta }) => hasta - desde > 2);
  return unir(palabras.flatMap((palabra) => partesDe(llano, new RegExp(`(?<![\\p{L}\\p{N}])${literal(palabra.llana)}`, 'giu'))));
}

/**
 * Busca en los versículos de un capítulo, que se reciben ya sin acentos. Varias palabras pueden
 * estar en un versículo o repartidas en dos seguidos.
 */
export function buscarEn(llanos: string[], consulta: Consulta): Hallazgo[] {
  if (!consulta.length) return [];
  const encontradas = llanos.map((texto) => consulta.map((expresion) => partesDe(texto, expresion)));
  const completo = (...indices: number[]) => consulta.every((_, k) => indices.some((i) => encontradas[i][k].length));
  const partes = (i: number) => unir(encontradas[i].flat());

  const hallazgos: Hallazgo[] = [];
  llanos.forEach((_, i) => {
    if (completo(i)) hallazgos.push({ versiculos: [i + 1], partes: [partes(i)] });
    else if (consulta.length > 1 && i + 1 < llanos.length && !completo(i + 1) && completo(i, i + 1)) {
      hallazgos.push({ versiculos: [i + 1, i + 2], partes: [partes(i), partes(i + 1)] });
    }
  });
  return hallazgos;
}
