/* Qué palabras del texto original traduce cada parte de una versión, según los números de Strong o, donde no
   los hay, según la liga de cada palabra con el original. Con eso, lo que se resalta en una versión se guarda
   sobre el original y se ve en las demás. */

import type { Verso } from './marcado';

export interface Parte {
  desde: number;
  hasta: number;
}

/** Las palabras seguidas que comparten sus números de Strong. */
interface Grupo extends Parte {
  numeros: string[];
}

/** Por cada grupo de la versión, el lugar que ocupan en el original las palabras que traduce. */
interface Alineacion {
  grupos: Grupo[];
  palabras: number[][];
  /** Los grupos que no tienen una relación directa y conocida con esas palabras. */
  debiles: Set<number>;
}

/** Lo que cubre un resaltado en el original, en un versículo. */
export interface EnElOriginal {
  /** El lugar que ocupan sus palabras. */
  palabras: number[];
  /** De ellas, las que solo se relacionan por su lugar o por un parecido menor. */
  debiles?: number[];
  /** Lo que no se resaltó, aunque en la versión traduce lo mismo que lo resaltado: «flor» al resaltar «harina» en «flor de harina». */
  fuera?: string[];
  /** Con `fuera`, las palabras que sí se resaltaron. */
  dentro?: string[];
}

/** Algunas versiones numeran aparte las formas de una palabra; aquí está el número de la palabra. */
const FORMAS: Record<string, string> = {};
for (const [palabra, formas] of Object.entries({
  1473: '1691 1698 1700 2248 2249 2254 2257 3165 3427 3450', // yo, nosotros
  4771: '4571 4671 4675 5209 5210 5213 5216', // tú, vosotros
  1510: '1488 1498 1511 1526 2070 2071 2075 2076 2077 2252 2258 2468 5600 5607', // ser
  3778: '5023 5024 5025 5026 5123 5124 5125 5126 5127 5128 5129 5130', // este
  3004: '2036', // decir
  2046: '4483',
  3708: '1492 2400 3700', // ver
  846: '1438',
  40: '39',
  159: '158',
  199: '197',
  483: '471',
  568: '567',
  687: '686',
  975: '974 976',
  1437: '302',
  1484: '1483',
  2112: '2117',
  2414: '2419',
  2500: '2499',
  3018: '3017',
  3062: '3063',
  3173: '3187',
  3398: '3397',
  3403: '3415',
  3440: '3441',
  3479: '3480',
  3956: '537 1275',
  4053: '4054',
  4057: '4056',
  4074: '1565', // en la RV1909, «Pedro» lleva el número de «aquel»
  4183: '4118 4119',
  4210: '4209',
  4240: '4236',
  4302: '4277 4280',
  4412: '4413',
  5101: '1302 2444',
  5184: '5183',
  5225: '5224',
  5553: '5557',
  5613: '5616',
})) {
  for (const forma of formas.split(' ')) FORMAS[`G${forma}`] = `G${palabra}`;
}
for (const [palabra, formas] of Object.entries({
  376: '582',
  1115: '1097',
  2114: '2213',
  2396: '3169',
  3068: '3069',
  3190: '2869',
  4194: '4191',
  4318: '4320',
  4713: '4714',
  5127: '5251',
  7122: '7125',
})) {
  for (const forma of formas.split(' ')) FORMAS[`H${forma}`] = `H${palabra}`;
}

/** Artículos, conjunciones y marcas que se repiten tanto que solas no dicen de qué palabra se trata. */
export const LIGERAS = new Set(['G3588', 'G2532', 'G1161', 'H853', 'H854', 'H0']);

/** El número de la palabra de la que es forma ese número. */
export const numeroDePalabra = (numero: string): string => FORMAS[numero] ?? numero;

/** Hasta cuántas letras tiene una palabra que sola no dice qué traduce, como «de» o «los». */
export const CORTA = 3;
const ARTICULOS = new Set(['el', 'la', 'los', 'las', 'lo']);

/** Los versículos que ya tienen su liga, y con qué original. */
const ligados = new WeakMap<Verso, Verso>();

interface PalabraSuelta extends Parte {
  /** Sin acentos ni mayúsculas. */
  llana: string;
  numeros: string[];
}

/** Las palabras de un versículo, una por una. */
export function llanasDe({ texto, tramos }: Verso): PalabraSuelta[] {
  return [...texto.matchAll(/[\p{L}\p{N}]+/gu)].map(({ 0: palabra, index }) => ({
    desde: index,
    hasta: index + palabra.length,
    llana: palabra.toLowerCase().normalize('NFD').replace(/\p{M}/gu, ''),
    numeros: tramos.find(({ desde, hasta }) => index >= desde && index < hasta)?.strong ?? [],
  }));
}

/** Los versículos que ya tienen sus números calculados, y con qué original. */
const calculados = new WeakMap<Verso, { original: Verso; verso: Verso }>();

/**
 * El mismo versículo, con el número de Strong de la palabra del original que traduce cada una. Solo lo
 * llevan las que tienen una liga segura. Las que ya tenían el suyo lo conservan.
 */
export function conNumerosCalculados(version: Verso, original: Verso, liga: string): Verso {
  const hecho = calculados.get(version);
  if (hecho?.original === original) return hecho.verso;
  const ligas = liga.split(' ');
  const delOriginal = gruposDe(original);
  const partes: (Parte & { lugar: number; segura: boolean })[] = [];
  let seguida = false;
  llanasDe(version).forEach(({ desde, hasta, llana, numeros }, i) => {
    const suya = ligas[i] ?? '-';
    const segura = /^\d+$/.test(suya);
    // «de la tierra» lleva un solo número, al final; una palabra larga sin liga segura se queda sin él.
    if (numeros.length || suya === '-' || (!segura && llana.length > CORTA)) {
      seguida = false;
      return;
    }
    const lugar = parseInt(suya);
    const anterior = partes.at(-1);
    if (seguida && anterior!.lugar === lugar) {
      anterior!.hasta = hasta;
      anterior!.segura ||= segura;
    } else partes.push({ desde, hasta, lugar, segura });
    seguida = true;
  });
  const conNumero = partes.filter(({ segura, lugar }) => segura && delOriginal[lugar]).map(({ desde, hasta, lugar }) => ({ desde, hasta, strong: [...delOriginal[lugar].numeros] }));
  const cortes = conNumero.flatMap(({ desde, hasta }) => [desde, hasta]);
  const tramos = version.tramos.flatMap((tramo) => {
    const puntos = [tramo.desde, ...cortes.filter((corte) => corte > tramo.desde && corte < tramo.hasta), tramo.hasta];
    return puntos.slice(1).map((hasta, i) => {
      const desde = puntos[i];
      const suyo = conNumero.find((parte) => parte.desde <= desde && parte.hasta >= hasta);
      return { ...tramo, desde, hasta, texto: version.texto.slice(desde, hasta), strong: suyo?.strong ?? tramo.strong };
    });
  });
  const verso = { ...version, tramos };
  calculados.set(version, { original, verso });
  return verso;
}

/** Las palabras que llevan alguno de esos números, o uno que es forma de la misma palabra. */
export function conEsosNumeros({ tramos }: Verso, letra: 'G' | 'H', buscados: Set<string>): Parte[] {
  return tramos.filter(({ strong }) => strong.some((numero) => buscados.has(numeroDePalabra(letra + numero)))).map(({ desde, hasta }) => ({ desde, hasta }));
}

/** De los números de lo que se tocó, los que dicen algo: sin el artículo ni lo que solo une, salvo que sea lo único. */
export function numerosPorSenalar(numeros: string[]): Set<string> {
  const todos = numeros.map(numeroDePalabra);
  const propios = todos.filter((numero) => !LIGERAS.has(numero));
  return new Set(propios.length ? propios : todos);
}

interface Ligado extends Grupo {
  palabras: number[];
  debil: boolean;
}

/**
 * Pone la liga con el original de las palabras que no tienen número de Strong: por cada palabra de la
 * versión, el lugar que ocupa en el original la que traduce. «-» es ninguna y «5~» una liga débil.
 * La escribe scripts/liga-originales.mts. Las que sí tienen número se ligan por él.
 */
export function ponerLiga(version: Verso, original: Verso, letra: 'G' | 'H', liga: string): void {
  if (ligados.get(version) === original) return;
  ligados.set(version, original);
  const ligas = liga.split(' ');
  const sueltas: Ligado[] = [];
  let seguida = false;
  let articulo: number | null = null;
  llanasDe(version).forEach(({ desde: suyo, hasta, llana, numeros }, i) => {
    const suya = ligas[i] ?? '-';
    const corta = llana.length <= CORTA;
    // «el Verbo» es una sola parte, aunque el artículo no tenga liga.
    const desde = articulo ?? suyo;
    articulo = null;
    // Una palabra corta sin liga, como «de», no separa a las que tiene a los lados.
    if (numeros.length || (suya === '-' && corta)) {
      if (!numeros.length && ARTICULOS.has(llana)) articulo = suyo;
      seguida = false;
      return;
    }
    const palabras = suya === '-' ? [] : [parseInt(suya)];
    const debil = suya.endsWith('~');
    const anterior = sueltas.at(-1);
    if (seguida && palabras.length && anterior!.palabras[0] === palabras[0]) {
      // «de la tierra» es una sola parte, y es segura si lo es alguna de sus palabras.
      anterior!.hasta = hasta;
      anterior!.debil &&= debil;
    } else sueltas.push({ desde, hasta, numeros, palabras, debil });
    seguida = true;
  });

  const conNumero = alinear(version, original, letra);
  const partes = [...conNumero.grupos.map((grupo, i): Ligado => ({ ...grupo, palabras: conNumero.palabras[i], debil: false })), ...sueltas]
    .sort((a, b) => a.desde - b.desde);
  alineaciones.get(version)!.set(original, {
    grupos: partes,
    palabras: partes.map(({ palabras }) => palabras),
    // Las cortas casi nunca alcanzan una liga segura, aunque esté bien: «su» sola no hace dudoso un resaltado.
    debiles: new Set(partes.flatMap(({ desde, hasta, debil, palabras }, i) => (debil && !(palabras.length && esCorta(version, desde, hasta)) ? [i] : []))),
  });
}

/** Esa parte solo tiene palabras de hasta tres letras. */
const esCorta = ({ texto }: Verso, desde: number, hasta: number): boolean => !new RegExp(`\\p{L}{${CORTA + 1}}`, 'u').test(texto.slice(desde, hasta));

const grupos = new WeakMap<Verso, Grupo[]>();

export function gruposDe(verso: Verso): Grupo[] {
  let lista = grupos.get(verso);
  if (lista) return lista;
  lista = [];
  let anteriores: string[] | null = null;
  for (const { desde, hasta, strong } of verso.tramos) {
    // Los tramos de una misma llave comparten la lista, no solo los números.
    if (strong.length && strong === anteriores) lista.at(-1)!.hasta = hasta;
    else if (strong.length) lista.push({ desde, hasta, numeros: strong });
    anteriores = strong;
  }
  grupos.set(verso, lista);
  return lista;
}

interface Aparicion {
  grupo: number;
  numero: string;
}

const alineaciones = new WeakMap<Verso, WeakMap<Verso, Alineacion>>();

function alinear(version: Verso, original: Verso, letra: 'G' | 'H'): Alineacion {
  let conEste = alineaciones.get(version);
  if (!conEste) alineaciones.set(version, (conEste = new WeakMap()));
  let hecha = conEste.get(original);
  if (!hecha) conEste.set(original, (hecha = emparejar(gruposDe(version), gruposDe(original), letra)));
  return hecha;
}

function emparejar(lista: Grupo[], original: Grupo[], letra: 'G' | 'H'): Alineacion {
  const palabras: number[][] = lista.map(() => []);
  const porPalabra = (todos: Grupo[]) => {
    const mapa = new Map<string, Aparicion[]>();
    todos.forEach(({ numeros }, grupo) => {
      for (const suelto of numeros) {
        const numero = letra + suelto;
        const palabra = FORMAS[numero] ?? numero;
        if (!mapa.has(palabra)) mapa.set(palabra, []);
        mapa.get(palabra)!.push({ grupo, numero });
      }
    });
    return mapa;
  };
  const [aqui, alla] = [porPalabra(lista), porPalabra(original)];

  /** Dónde se espera la traducción de un grupo, por los que ya tienen su pareja. */
  const esperado = (grupo: number): number => {
    if (palabras[grupo].length) return palabras[grupo][0] - 0.6;
    let [antes, despues] = [grupo - 1, grupo + 1];
    while (antes >= 0 && !palabras[antes].length) antes--;
    while (despues < lista.length && !palabras[despues].length) despues++;
    const izquierda = antes >= 0 ? Math.max(...palabras[antes]) : -1;
    const derecha = despues < lista.length ? Math.min(...palabras[despues]) : original.length;
    // Si las vecinas cambiaron de orden, se queda junto a la que está más cerca.
    if (derecha <= izquierda) return grupo - antes <= despues - grupo ? izquierda + 1 : derecha - 1;
    return izquierda + ((derecha - izquierda) * (grupo - antes)) / (despues - antes);
  };

  // Primero las palabras que solo pueden ser una, y al final las que más se repiten.
  const orden = [...aqui.keys()]
    .filter((palabra) => alla.has(palabra))
    .sort((a, b) => peso(a) - peso(b));
  function peso(palabra: string): number {
    const [x, y] = [aqui.get(palabra)!.length, alla.get(palabra)!.length];
    return (LIGERAS.has(palabra) ? 1000 : 0) + Math.max(x, y) + Math.abs(x - y) / 100;
  }

  for (const palabra of orden) {
    const [estas, esas] = [aqui.get(palabra)!, alla.get(palabra)!];
    const lugares = estas.map(({ grupo }) => esperado(grupo));
    const exactos = new Set(esas.map(({ numero }) => numero));
    const costo = (i: number, j: number) =>
      Math.abs(lugares[i] - esas[j].grupo) + (estas[i].numero !== esas[j].numero && exactos.has(estas[i].numero) ? 5 : 0);

    const parejas = estas.length <= esas.length
      ? enOrden(estas.length, esas.length, costo)
      : enOrden(esas.length, estas.length, (j, i) => costo(i, j)).map(([j, i]): [number, number] => [i, j]);
    const conPareja = new Map(parejas);
    // Una palabra del original que la versión traduce en dos partes, como «was … made»: la que se
    // quedó sin pareja va con la que tiene más cerca, de preferencia la de antes.
    if (!LIGERAS.has(palabra)) {
      estas.forEach(({ grupo }, i) => {
        if (conPareja.has(i)) return;
        const lejos = (k: number) => (k < i ? grupo - estas[k].grupo : (estas[k].grupo - grupo) * 1.6);
        const cercana = [...conPareja.keys()].reduce((a, b) => (lejos(b) < lejos(a) ? b : a));
        parejas.push([i, conPareja.get(cercana)!]);
      });
    }
    for (const [i, j] of parejas) palabras[estas[i].grupo].push(esas[j].grupo);
  }
  for (const lista of palabras) lista.sort((a, b) => a - b);
  return { grupos: lista, palabras, debiles: new Set() };
}

/** Empareja «pocos» con «muchos» sin cruzarlos y con el menor costo. */
export function enOrden(pocos: number, muchos: number, costo: (i: number, j: number) => number): [number, number][] {
  const mejor = Array.from({ length: pocos + 1 }, () => new Array<number>(muchos + 1).fill(Infinity));
  mejor[0].fill(0);
  for (let i = 1; i <= pocos; i++) {
    for (let j = i; j <= muchos; j++) mejor[i][j] = Math.min(mejor[i][j - 1], mejor[i - 1][j - 1] + costo(i - 1, j - 1));
  }
  const parejas: [number, number][] = [];
  for (let i = pocos, j = muchos; i > 0; j--) {
    if (mejor[i][j] === mejor[i][j - 1]) continue;
    parejas.push([--i, j - 1]);
  }
  return parejas.reverse();
}

/** Las palabras del original que traduce una parte de un versículo. */
export function haciaElOriginal(version: Verso, original: Verso, letra: 'G' | 'H', { desde, hasta }: Parte): EnElOriginal {
  const toca = (parte: Parte) => parte.desde < hasta && parte.hasta > desde;
  if (version === original) return { palabras: gruposDe(original).flatMap((grupo, i) => (toca(grupo) ? [i] : [])) };

  const { grupos, palabras, debiles } = alinear(version, original, letra);
  const seguras = new Set(grupos.flatMap((grupo, i) => (toca(grupo) && !debiles.has(i) ? palabras[i] : [])));
  const suyas = llanasDe(version);
  const dentro = new Set(suyas.filter(toca).map(({ llana }) => llana));
  const fuera = grupos
    .filter(toca)
    .flatMap((grupo) => suyas.filter((palabra) => palabra.desde >= grupo.desde && palabra.hasta <= grupo.hasta && !dentro.has(palabra.llana)))
    .map(({ llana }) => llana);
  const elegidas = new Set(grupos.flatMap((grupo, i) => (toca(grupo) ? palabras[i] : [])));
  // Entre dos elegidas, las que la versión no tradujo también son parte de lo mismo.
  const traducidas = new Set(palabras.flat());
  let ultima = -1;
  const debilmente = [...elegidas].filter((palabra) => !seguras.has(palabra));
  for (const palabra of [...elegidas].sort((a, b) => a - b)) {
    const enMedio = Array.from({ length: palabra - ultima - 1 }, (_, i) => ultima + 1 + i);
    if (ultima >= 0 && enMedio.every((otra) => !traducidas.has(otra))) enMedio.forEach((otra) => elegidas.add(otra));
    ultima = palabra;
  }
  return {
    palabras: [...elegidas].sort((a, b) => a - b),
    ...(debilmente.length && { debiles: debilmente }),
    ...(fuera.length && { fuera: [...new Set(fuera)], dentro: [...dentro] }),
  };
}

export interface ParteLigada extends Parte {
  /** No hay una relación directa y conocida con lo que se resaltó. */
  debil?: true;
}

/** Las partes de un versículo que traducen esas palabras del original. `mismoIdioma`: se resaltó en una versión del mismo idioma que esta. */
export function desdeElOriginal(version: Verso, original: Verso, letra: 'G' | 'H', { palabras: elegidas, debiles: dudosas, fuera, dentro }: EnElOriginal, mismoIdioma = false): ParteLigada[] {
  if (!elegidas.length) return [];
  const buscadas = new Set(elegidas);
  const { grupos, palabras, debiles } =
    version === original
      ? { grupos: gruposDe(original), palabras: gruposDe(original).map((_, i) => [i]), debiles: new Set<number>() }
      : alinear(version, original, letra);
  const originales = gruposDe(original);
  const ligera = (i: number) => originales[i].numeros.every((numero) => LIGERAS.has(letra + numero));

  const partes: ParteLigada[] = [];
  let seguida = false;
  let pendiente = false;
  grupos.forEach((grupo, i) => {
    // «el Verbo» se marca por «Verbo»; compartir solo el artículo no basta.
    const plenas = palabras[i].filter((palabra) => !ligera(palabra));
    const cuentan = plenas.length ? plenas : palabras[i];
    const suyas = cuentan.filter((palabra) => buscadas.has(palabra));
    if (suyas.length) {
      const debil = debiles.has(i) || suyas.every((palabra) => dudosas?.includes(palabra));
      // Lo que queda en medio sin pareja en el original no corta el resaltado.
      if (seguida && debil === !!partes.at(-1)!.debil) partes.at(-1)!.hasta = grupo.hasta;
      else partes.push({ desde: grupo.desde, hasta: grupo.hasta, ...(debil && { debil }) });
      seguida = true;
      pendiente = false;
    } else if (palabras[i].length || pendiente) seguida = false;
    else pendiente = true;
  });
  const limpias = sinEnlacesSueltos(version, partes);
  return mismoIdioma && fuera?.length ? sinLoDeFuera(version, limpias, new Set(fuera), new Set(dentro)) : limpias;
}

/**
 * Lo que se resaltó en esta misma versión. El resaltado es del original, así que en sus orillas es dudoso lo que
 * no traduce ninguna palabra de él, como lo que agregó la versión. En medio no lo corta. `empieza` y `termina`:
 * si el resaltado empieza o termina en este versículo.
 */
export function conOrillas(version: Verso, original: Verso, letra: 'G' | 'H', { desde, hasta }: Parte, empieza: boolean, termina: boolean): ParteLigada[] {
  const { grupos, palabras } = alinear(version, original, letra);
  const suyas = llanasDe(version).filter((palabra) => palabra.hasta > desde && palabra.desde < hasta);
  const traduce = (palabra: Parte) => grupos.some((grupo, i) => palabras[i].length && grupo.desde < palabra.hasta && grupo.hasta > palabra.desde);
  const agregada = (palabra: Parte) => version.tramos.some((tramo) => tramo.anadida && tramo.desde <= palabra.desde && tramo.hasta > palabra.desde);
  const une = (palabra: PalabraSuelta) => DE_UNION.has(palabra.llana) && !agregada(palabra);

  let primera = suyas.findIndex(traduce);
  let ultima = suyas.map(traduce).lastIndexOf(true);
  if (primera < 0) return [{ desde, hasta, debil: true }];
  // «la puerta» o «de tal manera»: las cortas que la unen son parte de ella.
  while (primera > 0 && une(suyas[primera - 1])) primera--;
  while (ultima < suyas.length - 1 && une(suyas[ultima + 1])) ultima++;
  const inicio = empieza && primera > 0 ? suyas[primera].desde : desde;
  const fin = termina && ultima < suyas.length - 1 ? suyas[ultima].hasta : hasta;
  return [
    ...(inicio > desde ? [{ desde, hasta: inicio, debil: true as const }] : []),
    { desde: inicio, hasta: fin },
    ...(fin < hasta ? [{ desde: fin, hasta, debil: true as const }] : []),
  ];
}

/** Palabras que solo unen a otras. */
const DE_UNION = new Set(
  'de del a al en y e o u que el la los las lo su sus se le les por con of the and to in on that a an for out his her their'.split(' '),
);

/** Una parte dudosa que solo tiene «de» o «y la» no dice nada por sí misma: se une a la que tiene al lado o se quita. */
function sinEnlacesSueltos(version: Verso, partes: ParteLigada[]): ParteLigada[] {
  const todas = llanasDe(version);
  const une = (parte: ParteLigada) =>
    !!parte.debil && todas.filter(({ desde, hasta }) => desde >= parte.desde && hasta <= parte.hasta).every(({ llana }) => DE_UNION.has(llana));
  const juntas = (una: Parte, otra: Parte) => !/[\p{L}\p{N}]/u.test(version.texto.slice(una.hasta, otra.desde));
  if (!partes.some(une) || partes.every(une)) return partes;

  const quedan: ParteLigada[] = [];
  partes.forEach((parte, i) => {
    const anterior = quedan.at(-1);
    const siguiente = partes[i + 1];
    if (!une(parte)) quedan.push({ ...parte });
    else if (siguiente && juntas(parte, siguiente)) siguiente.desde = parte.desde;
    else if (anterior && juntas(anterior, parte)) anterior.hasta = parte.hasta;
  });
  return quedan;
}

/** Quita de las orillas lo que no se resaltó: «de flor de harina» queda en «harina» si solo se resaltó esa palabra. */
function sinLoDeFuera(version: Verso, partes: ParteLigada[], fuera: Set<string>, dentro: Set<string>): ParteLigada[] {
  const todas = llanasDe(version);
  /** Cuántas sobran al principio: hasta la última que no se resaltó, con las cortas que lleva antes. */
  const sobran = (suyas: PalabraSuelta[]) => {
    const hasta = suyas.findIndex(({ llana }) => !fuera.has(llana) && (dentro.has(llana) || llana.length > CORTA));
    const orilla = hasta < 0 ? suyas : suyas.slice(0, hasta);
    return orilla.reduce((cuantas, { llana }, i) => (fuera.has(llana) ? i + 1 : cuantas), 0);
  };
  const quedan = partes.flatMap((parte) => {
    const suyas = todas.filter(({ desde, hasta }) => desde >= parte.desde && hasta <= parte.hasta);
    const primera = sobran(suyas);
    const ultima = suyas.length - sobran([...suyas].reverse());
    if (primera >= ultima) return [];
    return [{
      ...parte,
      desde: primera ? suyas[primera].desde : parte.desde,
      hasta: ultima < suyas.length ? suyas[ultima - 1].hasta : parte.hasta,
    }];
  });
  // Si esa versión solo lo dice con otras palabras, es mejor que sobre a que no se vea nada.
  return quedan.length ? quedan : partes;
}
