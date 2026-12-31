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

/**
 * Exactas: las palabras juntas y en ese orden, dentro de un versículo.
 * Inexactas: todas, en cualquier orden, en un versículo o repartidas en dos seguidos.
 */
export function buscarEn(versiculos: string[], busqueda: string, exactas: boolean): Hallazgo[] {
  const buscadas = palabrasDe(busqueda).map((p) => p.llana);
  if (!buscadas.length) return [];
  // Descarta de prisa lo que no tiene ninguna de las palabras.
  const llanos = versiculos.map((texto) => llana(texto).replaceAll('’', "'"));
  const candidato = (i: number) => (exactas ? buscadas.every((b) => llanos[i].includes(b)) : buscadas.some((b) => llanos[i].includes(b)));

  if (exactas) {
    return versiculos.flatMap((texto, i) => {
      if (!candidato(i)) return [];
      const palabras = palabrasDe(texto);
      const partes = palabras.flatMap((palabra, p) =>
        buscadas.every((b, k) => palabras[p + k]?.llana === b)
          ? [{ desde: palabra.desde, hasta: palabras[p + buscadas.length - 1].hasta }]
          : [],
      );
      return partes.length ? [{ versiculos: [i + 1], partes: [partes] }] : [];
    });
  }

  const unicas = [...new Set(buscadas)];
  const encontradas = versiculos.map((texto, i) =>
    candidato(i) ? palabrasDe(texto).filter((palabra) => unicas.includes(palabra.llana)) : [],
  );
  const completo = (...indices: number[]) => {
    const hay = new Set(indices.flatMap((i) => encontradas[i].map((p) => p.llana)));
    return hay.size === unicas.length;
  };
  const partes = (i: number) => encontradas[i].map(({ desde, hasta }) => ({ desde, hasta }));

  const hallazgos: Hallazgo[] = [];
  versiculos.forEach((_, i) => {
    if (completo(i)) hallazgos.push({ versiculos: [i + 1], partes: [partes(i)] });
    else if (i + 1 < versiculos.length && !completo(i + 1) && completo(i, i + 1)) {
      hallazgos.push({ versiculos: [i + 1, i + 2], partes: [partes(i), partes(i + 1)] });
    }
  });
  return hallazgos;
}
