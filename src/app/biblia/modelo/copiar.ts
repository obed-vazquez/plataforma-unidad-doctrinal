/* El formato con que se copian los versículos, que cada quien elige. */

export type ParteDeCopia = 'texto' | 'cita' | 'version';

export interface FormatoDeCopia {
  orden: ParteDeCopia[];
  texto: boolean;
  cita: boolean;
  version: boolean;
  /** Los nombres completos o abreviados. */
  libroCorto: boolean;
  versionCorta: boolean;
}

export const FORMATO_INICIAL: FormatoDeCopia = {
  orden: ['cita', 'version', 'texto'],
  texto: true,
  cita: true,
  version: true,
  libroCorto: false,
  versionCorta: true,
};

/** Las comillas de cada idioma. */
export const COMILLAS = { es: ['«', '»'], en: ['“', '”'] } as const;

/** Juan 3:16 (RV1602P) — «Porque de tal manera…» */
export function componer(formato: FormatoDeCopia, partes: Record<ParteDeCopia, string>, idioma: keyof typeof COMILLAS = 'es'): string {
  const [abre, cierra] = COMILLAS[idioma];
  const van = formato.orden.filter((parte) => formato[parte] && partes[parte]);
  const piezas: string[] = [];
  van.forEach((parte, i) => {
    if (parte === 'version' && van[i - 1] === 'cita') piezas.push(`${piezas.pop()} (${partes.version})`);
    else piezas.push(parte === 'texto' && van.length > 1 ? abre + partes.texto + cierra : partes[parte]);
  });
  return piezas.join(' — ');
}
