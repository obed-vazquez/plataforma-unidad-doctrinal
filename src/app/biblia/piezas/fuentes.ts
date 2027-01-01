import { Ajustes, Fuente } from '../estudio';

interface TipoDeLetra {
  nombre: string;
  familia: string;
  /** Del más delgado al más grueso que tiene. */
  pesos: [number, number];
  /** Desde qué grosor hacia abajo adelgaza con el dibujo que ese tipo tiene para letras grandes, que es más fino. */
  fino?: number;
  /** Cómo se pide; los que no lo traen ya los usa el resto de la plataforma. */
  pide?: string;
}

const deGoogle = (nombre: string, respaldo: string, pesos: [number, number], corto = nombre): TipoDeLetra => ({
  nombre: corto,
  familia: `"${nombre}", ${respaldo}`,
  pesos,
  pide: `${nombre.replaceAll(' ', '+')}:ital,wght@0,${pesos.join('..')};1,${pesos.join('..')}`,
});

/** Los tipos de letra que se pueden elegir. */
export const FUENTES: Record<Fuente, TipoDeLetra> = {
  literata: { nombre: 'Literata', familia: 'Literata, Georgia, serif', pesos: [100, 900], fino: 200 },
  figtree: { nombre: 'Figtree', familia: 'Figtree, "Segoe UI", sans-serif', pesos: [300, 900] },
  // Ya viene en Windows y en los equipos de Apple; donde falta, Gelasio mide lo mismo que ella.
  georgia: { ...deGoogle('Gelasio', 'serif', [400, 700]), nombre: 'Georgia', familia: 'Georgia, Gelasio, serif' },
  crimson: deGoogle('Crimson Pro', 'Georgia, serif', [200, 900]),
  bitter: deGoogle('Bitter', 'Georgia, serif', [100, 900]),
  lora: deGoogle('Lora', 'Georgia, serif', [400, 700]),
  merriweather: deGoogle('Merriweather', 'Georgia, serif', [300, 900]),
  garamond: deGoogle('EB Garamond', 'Garamond, serif', [400, 800]),
  source: deGoogle('Source Serif 4', 'Georgia, serif', [200, 900], 'Source Serif'),
  noto: deGoogle('Noto Sans', '"Segoe UI", sans-serif', [100, 900]),
  atkinson: deGoogle('Atkinson Hyperlegible Next', 'Verdana, sans-serif', [200, 800], 'Atkinson'),
};

const traidas = new Set<Fuente>();

/** Trae los tipos de letra cuando hacen falta, para que abrir la Biblia no espere por los que no se usan. */
export function traerFuentes(fuentes: Fuente[]): void {
  const faltan = [...new Set(fuentes)].filter((id) => FUENTES[id]?.pide && !traidas.has(id));
  if (!faltan.length) return;
  for (const id of faltan) traidas.add(id);
  const familias = faltan.map((id) => `family=${FUENTES[id].pide}`).join('&');
  document.head.append(
    Object.assign(document.createElement('link'), { rel: 'stylesheet', href: `https://fonts.googleapis.com/css2?${familias}&display=swap` }),
  );
}

export const fuentesDe = ({ fuente, tituloFuente, strongFuente }: Ajustes): Fuente[] => [fuente, tituloFuente ?? fuente, strongFuente];

/** El tamaño para el que está hecho el dibujo más fino. */
const TRAZO_FINO = 72;

/** Tipo, tamaño y grosor de una parte del texto, como variables con ese nombre. */
function letraDe(nombre: string, fuente: Fuente, letra: number, peso: number): Record<string, string | number> {
  const { familia, fino = 0 } = FUENTES[fuente] ?? FUENTES.literata;
  const cuanto = Math.max(0, fino - peso) / 100;
  return {
    [`--${nombre}fuente`]: familia,
    [`--${nombre}letra`]: `${letra}px`,
    [`--${nombre}peso`]: Math.max(fino, peso),
    [`--${nombre}trazo`]: cuanto ? `"opsz" ${Math.round(letra + Math.max(0, TRAZO_FINO - letra) * cuanto)}` : 'normal',
  };
}

/** Parte del color de los resaltados, más cerca del texto para que se lea bien en los dos temas. */
export const colorDeStrong = (color: Ajustes['strongColor']): string =>
  color === 'gris' ? 'var(--texto-3)' : `color-mix(in srgb, var(--${color}-filo), var(--texto) 25%)`;

/** Los ajustes como los entiende el estilo del texto; los usan el capítulo y la muestra del menú Formato. */
export function estiloDe(a: Ajustes): Record<string, string | number> {
  const deTitulos = a.tituloFuente ?? a.fuente;
  return {
    ...letraDe('', a.fuente, a.letra, a.peso),
    ...letraDe('titulo-', deTitulos, a.tituloLetra, a.tituloPeso),
    ...letraDe('subtitulo-', deTitulos, a.subtituloLetra, a.subtituloPeso),
    ...letraDe('strong-', a.strongFuente, a.strongLetra, a.strongPeso),
    '--strong-color': colorDeStrong(a.strongColor),
    // Hacia el fondo llega menos lejos, para que lo más tenue todavía se lea.
    '--tinta': `color-mix(in srgb, var(--texto), ${a.tono < 0 ? 'var(--fondo)' : 'var(--texto-extremo)'} ${a.tono < 0 ? -a.tono * 5.5 : a.tono * 10}%)`,
    '--entre-letras': `${a.entreLetras / 100}em`,
    '--renglon': a.entreRenglones / 100,
    // De ahí para abajo, el color de lo resaltado alcanza el renglón de arriba.
    '--letras-encima': a.entreRenglones < 160 ? 'relative' : 'static',
  };
}
