/* El formato con que se copian los versículos, que cada quien elige. */

export type ParteDeCopia = 'texto' | 'cita' | 'version' | 'enlace';

/** Las que rodean el texto cuando va con otras partes. */
export const COMILLAS = { angulares: ['«', '»'], dobles: ['“', '”'], ninguna: ['', ''] } as const;
export type Comillas = keyof typeof COMILLAS;

export interface FormatoDeCopia {
  orden: ParteDeCopia[];
  texto: boolean;
  cita: boolean;
  version: boolean;
  /** La dirección de lo que se copió. */
  enlace: boolean;
  /** Los nombres completos o abreviados. */
  libroCorto: boolean;
  versionCorta: boolean;
  /** Sin elegirlas, son las que se usan en el idioma de la versión. */
  comillas: Comillas | null;
  markdown: boolean;
}

export const FORMATO_INICIAL: FormatoDeCopia = {
  orden: ['cita', 'version', 'texto', 'enlace'],
  texto: true,
  cita: true,
  version: true,
  enlace: true,
  libroCorto: false,
  versionCorta: true,
  comillas: null,
  markdown: false,
};

/** Un orden que se guardó sin alguna de las partes la lleva al final. */
export const conTodasLasPartes = (formato: FormatoDeCopia): FormatoDeCopia => ({
  ...formato,
  orden: [...new Set([...formato.orden, ...FORMATO_INICIAL.orden])],
});

export const comillasDe = (comillas: Comillas | null, idioma: 'es' | 'en'): Comillas => comillas ?? (idioma === 'en' ? 'dobles' : 'angulares');

/** En Markdown el enlace no tiene un lugar propio: lo lleva la cita o, sin ella, la versión. */
export const enlaceEnLaCita = ({ markdown, cita, version }: FormatoDeCopia): boolean => markdown && (cita || version);

/**
 * Cada parte va en el lugar que se eligió, y el enlace en su propio renglón:
 *
 * Juan 3:16 (RV1602P) — «Porque de tal manera…»
 * https://…
 *
 * En Markdown el enlace va en la cita, con la versión si está junto a ella:
 *
 * [Juan 3:16 (RV1602P)](https://…) — «Porque de tal manera…»
 */
export function componer(formato: FormatoDeCopia, partes: Record<ParteDeCopia, string>, idioma: 'es' | 'en' = 'es'): string {
  const [abre, cierra] = COMILLAS[comillasDe(formato.comillas, idioma)];
  const enLaCita = formato.enlace && enlaceEnLaCita(formato);
  const van = formato.orden.filter((parte) => formato[parte] && partes[parte] && !(parte === 'enlace' && enLaCita));
  // Solo, el enlace no dice de qué es.
  if (!van.some((parte) => parte !== 'enlace')) return '';

  const conTexto = van.filter((parte) => parte !== 'enlace').length > 1;
  const conEnlace = van.includes('cita') ? 'cita' : 'version';
  /** Cada renglón, con lo que lleva. */
  const renglones: string[][] = [[]];
  van.forEach((parte, i) => {
    if (parte === 'enlace') return void renglones.push([formato.markdown ? `<${partes.enlace}>` : partes.enlace], []);
    // Junto a la cita, la versión va entre paréntesis y ya se escribió con ella.
    if (parte === 'version' && van[i - 1] === 'cita') return;
    const conVersion = parte === 'cita' && van[i + 1] === 'version' ? ` (${partes.version})` : '';
    const dice = parte === 'texto' && conTexto ? abre + partes.texto + cierra : partes[parte] + conVersion;
    renglones.at(-1)!.push(enLaCita && parte === conEnlace ? `[${dice}](${partes.enlace})` : dice);
  });
  // En Markdown, un solo salto no separa renglones.
  return renglones.filter((renglon) => renglon.length).map((renglon) => renglon.join(' — ')).join(formato.markdown ? '\n\n' : '\n');
}
