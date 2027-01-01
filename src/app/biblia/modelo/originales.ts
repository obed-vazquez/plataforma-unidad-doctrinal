/* Qué palabras del texto original traduce cada parte de una versión, según los números de Strong.
   Con eso, lo que se resalta en una versión se guarda sobre el original y se ve en las demás. */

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
const LIGERAS = new Set(['G3588', 'G2532', 'G1161', 'H853', 'H854', 'H0']);

const grupos = new WeakMap<Verso, Grupo[]>();

function gruposDe(verso: Verso): Grupo[] {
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
  return { grupos: lista, palabras };
}

/** Empareja «pocos» con «muchos» sin cruzarlos y con el menor costo. */
function enOrden(pocos: number, muchos: number, costo: (i: number, j: number) => number): [number, number][] {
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
export function haciaElOriginal(version: Verso, original: Verso, letra: 'G' | 'H', { desde, hasta }: Parte): number[] {
  const toca = (parte: Parte) => parte.desde < hasta && parte.hasta > desde;
  if (version === original) return gruposDe(original).flatMap((grupo, i) => (toca(grupo) ? [i] : []));

  const { grupos, palabras } = alinear(version, original, letra);
  const elegidas = new Set(grupos.flatMap((grupo, i) => (toca(grupo) ? palabras[i] : [])));
  // Entre dos elegidas, las que la versión no tradujo también son parte de lo mismo.
  const traducidas = new Set(palabras.flat());
  let ultima = -1;
  for (const palabra of [...elegidas].sort((a, b) => a - b)) {
    const enMedio = Array.from({ length: palabra - ultima - 1 }, (_, i) => ultima + 1 + i);
    if (ultima >= 0 && enMedio.every((otra) => !traducidas.has(otra))) enMedio.forEach((otra) => elegidas.add(otra));
    ultima = palabra;
  }
  return [...elegidas].sort((a, b) => a - b);
}

/** Las partes de un versículo que traducen esas palabras del original. */
export function desdeElOriginal(version: Verso, original: Verso, letra: 'G' | 'H', elegidas: number[]): Parte[] {
  if (!elegidas.length) return [];
  const buscadas = new Set(elegidas);
  const { grupos, palabras } =
    version === original
      ? { grupos: gruposDe(original), palabras: gruposDe(original).map((_, i) => [i]) }
      : alinear(version, original, letra);
  const originales = gruposDe(original);
  const ligera = (i: number) => originales[i].numeros.every((numero) => LIGERAS.has(letra + numero));

  const partes: Parte[] = [];
  let seguida = false;
  let pendiente = false;
  grupos.forEach((grupo, i) => {
    // «el Verbo» se marca por «Verbo»; compartir solo el artículo no basta.
    const plenas = palabras[i].filter((palabra) => !ligera(palabra));
    const cuentan = plenas.length ? plenas : palabras[i];
    if (cuentan.some((palabra) => buscadas.has(palabra))) {
      // Lo que queda en medio sin pareja en el original no corta el resaltado.
      if (seguida) partes.at(-1)!.hasta = grupo.hasta;
      else partes.push({ desde: grupo.desde, hasta: grupo.hasta });
      seguida = true;
      pendiente = false;
    } else if (palabras[i].length || pendiente) seguida = false;
    else pendiente = true;
  });
  return partes;
}
