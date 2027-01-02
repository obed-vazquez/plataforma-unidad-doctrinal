/* Calcula el número de Strong de cada palabra de las versiones sin números propios, o a las que les faltan
   algunos: dice cuál palabra del original traduce, y esa ya tiene el suyo. El original es el Texto
   Recibido en el Nuevo Testamento y el Masorético en el Antiguo.

     node --no-warnings scripts/liga-originales.mts [versión…]
     node --no-warnings scripts/liga-originales.mts --comprueba <versión con números>

   Cada palabra se compara con todas las del original en su versículo, con tres pruebas:
     1. La costumbre: qué tan seguido la traduce en toda la Biblia, en las versiones en español con números.
     2. El versículo: qué número le ponen esas versiones a la misma palabra, o a una de su raíz, ahí mismo.
     3. El diccionario: si el de Strong la da como traducción de ese número (public/strong/es).
   De ellas sale una confianza de 0 a 1, y con el orden de las palabras se elige la mejor.

   La NVI no se puede guardar, así que de ella no escribe nada: «ligarCapitulo» calcula un capítulo cuando
   alguien lo abre, y lo usa el servidor.

   Escribe public/versiones/<versión>/liga/<libro>.json: por versículo, el lugar que ocupa en el original
   lo que traduce cada palabra. «-» es ninguna, y «~» una sin la confianza suficiente para dar su número.
   Con «--comprueba» no escribe nada: calcula los de una versión que sí los tiene, sin usarla, y los compara. */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { LIBROS } from '../src/app/biblia/modelo/libros.ts';
import { type Verso, leerMarcado } from '../src/app/biblia/modelo/marcado.ts';
import { CORTA, LIGERAS, enOrden, gruposDe, llanasDe, numeroDePalabra } from '../src/app/biblia/modelo/originales.ts';

type Letra = 'G' | 'H';

/** Si se corre solo, y no desde el servidor, que solo usa «ligarCapitulo». */
const PROPIO = process.argv[1]?.endsWith('liga-originales.mts') ?? false;
const COMPROBAR = PROPIO && process.argv[2] === '--comprueba' ? process.argv[3] : null;
const VERSIONES = COMPROBAR || !PROPIO ? [] : process.argv.length > 2 ? process.argv.slice(2) : ['rvg', 'rv1865', 'rv1909', 'pddpt'];
const MAESTRAS = ['rv1602p', 'rv1909', 'rvr60'].filter((version) => version !== COMPROBAR);
/** Desde aquí la liga es segura, y su número se puede mostrar. */
const SEGURA = 0.8;
/** Lo más que llega a tener una liga que se queda en débil. */
const DEBIL = SEGURA - 0.01;
/** Por cuánto multiplica cada prueba lo que dice la costumbre. */
const PRUEBAS = { mismaPalabra: 5, otroNumero: 0.35, diccionario: 3, diccionarioDaOtro: 0.35 };
/** De lo más seguro a lo menos: lo que ya se ligó ayuda a colocar lo demás. */
const VUELTAS = [0.5, 0.3, 0.16, 0.08];

const carpeta = new URL('../public/versiones/', import.meta.url);
const letraDe = (i: number): Letra => (i < 39 ? 'H' : 'G');
const originalDe = (i: number): string => (i < 39 ? 'masoretico' : 'recibido');
const lee = (version: string, libro: string): string[][] => JSON.parse(readFileSync(new URL(`${version}/${libro}.json`, carpeta), 'utf8')).c;

// ------------------------------------------------ lo que se aprende ---

class Cuenta extends Map<string, number> {
  suma(llave: string): void {
    this.set(llave, this.de(llave) + 1);
  }
  de(llave: string): number {
    return this.get(llave) ?? 0;
  }
}

const palabras = new Cuenta();
const raices = new Cuenta();
const numeros = new Cuenta();
const palabraYNumero = new Cuenta();
const raizYNumero = new Cuenta();
const juntas = new Cuenta();
const mismaLlave = new Cuenta();
/** Lo que traduce una palabra según la que tiene al lado: «tal» no es lo mismo en «de tal manera» que sola. */
const conLaSiguiente = new Cuenta();
const conLaAnterior = new Cuenta();

const distintos = (letra: Letra, suyos: string[]): string[] => [...new Set(suyos.map((n) => numeroDePalabra(letra + n)))];
const raizDe = (palabra: string): string => (palabra.length > 6 ? palabra.slice(0, 5) : palabra.length > 4 ? palabra.slice(0, 4) : palabra);

/** Con qué palabras en español explica y traduce el diccionario de Strong cada número, completas y por su raíz. */
const enElDiccionario = new Map<string, Set<string>>();
for (const [archivo, letra] of [['hebreo', 'H'], ['griego', 'G']] as const) {
  const definiciones: Record<string, string> = JSON.parse(readFileSync(new URL(`../public/strong/es/${archivo}.json`, import.meta.url), 'utf8'));
  for (const [numero, definicion] of Object.entries(definiciones)) {
    const palabra = numeroDePalabra(letra + numero);
    const suyas = enElDiccionario.get(palabra) ?? new Set<string>();
    enElDiccionario.set(palabra, suyas);
    // En <strong> va cómo se escribe y se pronuncia, no lo que significa.
    for (const [una] of definicion.replace(/<strong>.*?<\/strong>|<[^>]*>/g, ' ').matchAll(/\p{L}+/gu)) {
      const llana = una.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
      if (llana.length > CORTA) suyas.add(llana);
      if (llana.length > CORTA + 1) suyas.add(`${raizDe(llana)}-`);
    }
  }
}
const estaEn = (llana: string, suyos: string[]): boolean =>
  suyos.some((numero) => !LIGERAS.has(numero) && (enElDiccionario.get(numero)?.has(llana) || enElDiccionario.get(numero)?.has(`${raizDe(llana)}-`)));
/** «Quemarlo» y «oiranlo» se buscan también como «quemar» y «oiran». */
const CON_PRONOMBRE = /^(\p{L}{3,}?[aeiouns])(?:me|te|se|nos|os)?(?:la|lo|le)s?$/u;
const loTraduce = (llana: string, suyos: string[]): boolean => {
  const verbo = llana.length > CORTA + 2 && CON_PRONOMBRE.exec(llana)?.[1];
  return estaEn(llana, suyos) || (!!verbo && estaEn(verbo, suyos));
};

for (const maestra of MAESTRAS) {
  LIBROS.forEach(({ id }, i) => {
    const letra = letraDe(i);
    for (const marcado of lee(maestra, id).flat()) {
      const lista = llanasDe(leerMarcado(marcado));
      lista.forEach(({ llana, numeros: suyos }, k) => {
        const [palabra, raiz] = [letra + llana, letra + raizDe(llana)];
        palabras.suma(palabra);
        raices.suma(raiz);
        const sigue = lista[k + 1];
        if (sigue) {
          juntas.suma(`${palabra} ${sigue.llana}`);
          if (suyos.length && suyos === sigue.numeros) mismaLlave.suma(`${palabra} ${sigue.llana}`);
          for (const numero of distintos(letra, suyos)) conLaSiguiente.suma(`${palabra} ${sigue.llana}|${numero}`);
          for (const numero of distintos(letra, sigue.numeros)) conLaAnterior.suma(`${palabra} ${sigue.llana}|${numero}`);
        }
        for (const numero of distintos(letra, suyos)) {
          palabraYNumero.suma(`${palabra}|${numero}`);
          raizYNumero.suma(`${raiz}|${numero}`);
          numeros.suma(numero);
        }
      });
    }
  });
}

/** Qué tan seguido esa palabra traduce alguno de esos números, de 0 a 1. */
function parecido(llana: string, letra: Letra, suyos: string[], antes?: string, despues?: string): number {
  const pares = [
    ...(despues ? [{ cuenta: conLaSiguiente, llave: `${letra}${llana} ${despues}` }] : []),
    ...(antes ? [{ cuenta: conLaAnterior, llave: `${letra}${antes} ${llana}` }] : []),
  ].filter(({ llave }) => juntas.de(llave) >= 2);
  const vistas = pares.reduce((suma, { llave }) => suma + juntas.de(llave), 0);
  // Entre más veces se vio junto a esas vecinas, más cuenta lo que traduce ahí.
  const peso = (0.6 * vistas) / (vistas + 4);
  let mejor = 0;
  for (const numero of suyos) {
    if (LIGERAS.has(numero)) continue;
    const veces = palabraYNumero.de(`${letra}${llana}|${numero}`);
    const deIda = veces / (palabras.de(letra + llana) + 2);
    const deRegreso = veces / (numeros.de(numero) + 2);
    const porRaiz = llana.length > CORTA ? (raizYNumero.de(`${letra}${raizDe(llana)}|${numero}`) / (raices.de(letra + raizDe(llana)) + 3)) * 0.75 : 0;
    const conVecinas = vistas ? pares.reduce((suma, { cuenta, llave }) => suma + cuenta.de(`${llave}|${numero}`), 0) / vistas : 0;
    const ida = Math.max(deIda, porRaiz) * (1 - peso) + conVecinas * peso;
    mejor = Math.max(mejor, ida * 0.75 + Math.min(ida, 0.3) * Math.sqrt(deRegreso));
  }
  return mejor;
}

interface Numerada {
  llana: string;
  numeros: string[];
  /** No comparte su número con otras palabras, así que es seguro que es suyo. */
  sola: boolean;
  /** Es la última de las que comparten su número, que es la que lo lleva: «su» en «a su», y no «a». */
  ultima: boolean;
}

/** Las palabras de un versículo que tienen número, sin las que solo unen. */
function numeradasDe(verso: Verso, letra: Letra): Numerada[] {
  const lista = llanasDe(verso);
  return lista
    .map(({ llana, numeros: suyos }, i) => {
      const propios = distintos(letra, suyos).filter((numero) => !LIGERAS.has(numero));
      const sola = propios.length === 1 && lista.filter((otra) => otra.numeros === suyos && !ACOMPANAN.has(otra.llana)).length === 1;
      return { llana, numeros: propios, sola, ultima: propios.length === 1 && lista[i + 1]?.numeros !== suyos };
    })
    .filter(({ numeros: propios }) => propios.length > 0);
}

/** Las que solo unen o acompañan: el original casi siempre las dice dentro de otra palabra, así que nunca llevan número seguro. */
const ACOMPANAN = new Set('a al con de del e el en la las le les lo los me mi mis ni o por que se si su sus te tu tus u un una y'.split(' '));

/** «Amó» y «luz» tienen tres letras, igual que «que» y «los»: solo cuenta el versículo, y si ahí esa palabra lleva siempre el mismo número. */
function confianzaDeCorta(costumbre: number, llana: string, grupo: string[], enElVersiculo: Numerada[][]): number {
  let aFavor = 0;
  for (const otra of ACOMPANAN.has(llana) ? [] : enElVersiculo) {
    const iguales = otra.filter((palabra) => palabra.llana === llana && palabra.ultima);
    if (!iguales.length || iguales.some(({ numeros: [numero] }) => numero !== iguales[0].numeros[0])) continue;
    if (grupo.includes(iguales[0].numeros[0])) aFavor++;
    else aFavor--;
  }
  if (aFavor <= 0) return Math.min(costumbre, DEBIL);
  const base = Math.min(0.97, Math.max(0.01, costumbre));
  const razon = (base / (1 - base)) * PRUEBAS.mismaPalabra ** aFavor;
  return razon / (1 + razon);
}

/** Las que acompañan a otra, o que en el original van dentro de ella. El diccionario las menciona al explicar muchos números:
    solo cuentan las versiones que ahí mismo le dan un número a ella sola. */
const DEPENDEN = new Set(
  `para como cual cuales cuyo cuya cuyos cuyas hasta desde este esta esto estos estas esos esas aquel aquella aquello aquellos aquellas
   mismo misma mismos mismas cuanto cuanta cuantos cuantas conforme cuando donde sobre entre porque alli aqui contra ellos ellas
   vosotros nosotros sino pues segun tras hacia ante tanto sere sera seran eres somos sois estan estaba estaban fuera fueron
   habia habian habeis hemos tiene tienen hecho`.split(/\s+/),
);
/** Las cantidades que el original dice con dos palabras: el número de una sola sería la mitad. */
const DE_DOS_PALABRAS = /^(?:(?:un|duo)decim[oa]|trece|catorce|quince|dieci.+|veinti.+|quinient[oa]s|(?:tres|cuatro|seis|sete|ocho|nove)cient[oa]s)$/;

/** La confianza en que una palabra traduce la del original que lleva esos números, de 0 a 1. */
function confianza(costumbre: number, llana: string, grupo: string[], enElVersiculo: Numerada[][], grupos: string[][]): number {
  if (llana.length <= CORTA) return confianzaDeCorta(costumbre, llana, grupo, enElVersiculo);
  let [aFavor, enContra, paraEllaSola] = [0, 0, false];
  for (const otra of enElVersiculo) {
    const iguales = otra.filter((palabra) => palabra.llana === llana);
    const suyas = iguales.length ? iguales : otra.filter((palabra) => raizDe(palabra.llana) === raizDe(llana));
    if (!suyas.length) continue;
    const conEse = suyas.filter((palabra) => palabra.numeros.some((numero) => grupo.includes(numero)));
    const sola = conEse.some((palabra) => palabra.sola);
    if (sola) paraEllaSola = true;
    if (conEse.length) aFavor += (iguales.length ? 1 : 0.85) * (sola ? 1 : 0.5);
    else enContra++;
  }
  const loDa = loTraduce(llana, grupo);
  if (costumbre < 0.01 && !aFavor && !loDa) return costumbre;
  const base = Math.min(0.97, Math.max(0.01, costumbre));
  const razon = (base / (1 - base)) * (loDa ? PRUEBAS.diccionario : 1) * PRUEBAS.mismaPalabra ** aFavor * PRUEBAS.otroNumero ** enContra;
  // La costumbre sola no basta para dar un número.
  const basta = !DE_DOS_PALABRAS.test(llana) && (DEPENDEN.has(llana) ? paraEllaSola : aFavor > 0 || loDa);
  const daOtro = !loDa && grupos.some((otro) => loTraduce(llana, otro));
  const total = basta ? razon * (daOtro ? PRUEBAS.diccionarioDaOtro : 1) : Math.min(razon, 1.5);
  return total / (1 + total);
}

// ----------------------------------------------------------- ligar ---

function ligar(version: Verso, original: Verso, letra: Letra, maestras: Verso[]): string {
  const suyas = llanasDe(version);
  const grupos = gruposDe(original).map(({ numeros }) => distintos(letra, numeros));
  const enElVersiculo = maestras.map((verso) => numeradasDe(verso, letra));
  const parecidos = suyas.map(({ llana }, i) =>
    grupos.map((grupo) => confianza(parecido(llana, letra, grupo, suyas[i - 1]?.llana, suyas[i + 1]?.llana), llana, grupo, enElVersiculo, grupos)),
  );
  const liga = suyas.map(() => -1);
  const seguridad = suyas.map(() => 0);

  /** Dónde se espera lo que traduce una palabra, por las que ya están ligadas. */
  const esperado = (i: number): number => {
    let [antes, despues] = [i - 1, i + 1];
    while (antes >= 0 && liga[antes] < 0) antes--;
    while (despues < suyas.length && liga[despues] < 0) despues++;
    const izquierda = antes >= 0 ? liga[antes] : -1;
    const derecha = despues < suyas.length ? liga[despues] : grupos.length;
    if (derecha < izquierda) return i - antes <= despues - i ? izquierda + 0.5 : derecha - 0.5;
    return izquierda + ((derecha - izquierda) * (i - antes)) / (despues - antes);
  };

  for (const minimo of VUELTAS) {
    for (const ultima of [false, true]) {
      suyas.forEach((_, i) => {
        if (liga[i] >= 0) return;
        const aqui = esperado(i);
        const valor = (j: number): number => {
          const ocupada = liga.includes(j) && liga[i - 1] !== j && liga[i + 1] !== j;
          return (parecidos[i][j] / (1 + Math.abs(j - aqui) * 0.25)) * (ocupada ? 0.55 : 1);
        };
        const [primera, segunda] = grupos.map((_, j) => j).filter((j) => parecidos[i][j] >= minimo).sort((a, b) => valor(b) - valor(a));
        if (primera === undefined) return;
        // Dos lugares igual de buenos: se espera a que las demás digan cuál es.
        if (!ultima && minimo > 0.1 && segunda !== undefined && valor(segunda) > valor(primera) * 0.85) return;
        if (parecidos[i][primera] < Math.max(...parecidos[i]) / 2) return;
        liga[i] = primera;
        seguridad[i] = parecidos[i][primera];
      });
    }
  }

  // Dos palabras distintas con la misma del original, como «Señor» y «Jehová»: la menos segura toma otra de al lado que
  // siga libre y que también pueda traducir. Si no hay, y las demás versiones no le dan ese número, es débil.
  suyas.forEach(({ llana }, i) => {
    const j = liga[i];
    if (j < 0 || llana.length <= CORTA) return;
    if (!suyas.some((otra, k) => liga[k] === j && otra.llana.length > CORTA && otra.llana !== llana && parecidos[k][j] > parecidos[i][j])) return;
    const [libre] = grupos.flatMap((_, l) => (!liga.includes(l) && parecidos[i][l] >= 0.3 && Math.abs(l - j) <= 3 ? [l] : [])).sort((a, b) => parecidos[i][b] - parecidos[i][a]);
    if (libre !== undefined) {
      liga[i] = libre;
      seguridad[i] = parecidos[i][libre];
    } else if (!enElVersiculo.some((otra) => otra.some((palabra) => palabra.llana === llana && palabra.numeros.some((numero) => grupos[j].includes(numero))))) {
      seguridad[i] = Math.min(seguridad[i], DEBIL);
    }
  });

  // Lo que se repite en el original va en el orden en que aparece, junto a sus vecinas.
  const repetidas = new Map<string, number[]>();
  grupos.forEach((grupo, j) => repetidas.set(grupo.join(), [...(repetidas.get(grupo.join()) ?? []), j]));
  for (let vuelta = 0; vuelta < 2; vuelta++) {
    for (const lugares of repetidas.values()) {
      if (lugares.length < 2) continue;
      const todas = suyas.map((_, i) => i).filter((i) => lugares.includes(liga[i]));
      if (!todas.length) continue;
      // «el uno» ocupa un solo lugar: la corta va con la que tiene después.
      const conLaQueSigue = todas.filter((i) => suyas[i].llana.length <= CORTA && todas.includes(i + 1));
      const estas = todas.filter((i) => !conLaQueSigue.includes(i));
      for (const i of conLaQueSigue) liga[i] = -1;
      for (const i of estas) liga[i] = -1;
      const esperados = estas.map(esperado);
      const costo = (a: number, b: number) => Math.abs(esperados[a] - lugares[b]);
      const parejas = new Map(
        estas.length <= lugares.length
          ? enOrden(estas.length, lugares.length, costo)
          : enOrden(lugares.length, estas.length, (b, a) => costo(a, b)).map(([b, a]): [number, number] => [a, b]),
      );
      const cercano = (a: number) => lugares.reduce((mejor, _, b) => (costo(a, b) < costo(a, mejor) ? b : mejor), 0);
      estas.forEach((i, a) => (liga[i] = lugares[parejas.get(a) ?? cercano(a)]));
      for (const i of conLaQueSigue.reverse()) liga[i] = liga[i + 1];
    }
  }

  // Las que casi siempre se traducen junto con la de al lado: «ha dado», «de plata». El número es de la otra: liga débil.
  const unidas = (i: number, k: number): number => {
    const llave = `${letra}${suyas[i].llana} ${suyas[k].llana}`;
    return mismaLlave.de(llave) / (juntas.de(llave) + 1);
  };
  for (let vuelta = 0; vuelta < 3; vuelta++) {
    for (let i = suyas.length - 1; i >= 0; i--) {
      if (liga[i] >= 0 && seguridad[i] >= 0.16) continue;
      const conLaQueSigue = i + 1 < suyas.length && liga[i + 1] >= 0 ? unidas(i, i + 1) : 0;
      const conLaDeAntes = i > 0 && liga[i - 1] >= 0 ? unidas(i - 1, i) : 0;
      const cuanto = Math.max(conLaQueSigue, conLaDeAntes);
      if (cuanto < 0.5) continue;
      const vecina = conLaQueSigue >= conLaDeAntes ? i + 1 : i - 1;
      liga[i] = liga[vecina];
      seguridad[i] = Math.min(cuanto, seguridad[vecina], DEBIL);
    }
  }

  // Una palabra que sigue suelta, con una del original sin traducir que el diccionario traduce así: liga débil, con la más cercana.
  suyas.forEach(({ llana }, i) => {
    if (liga[i] >= 0 || llana.length <= CORTA) return;
    const aqui = esperado(i);
    const [cercana] = grupos.flatMap((grupo, j) => (!liga.includes(j) && loTraduce(llana, grupo) ? [j] : [])).sort((a, b) => Math.abs(a - aqui) - Math.abs(b - aqui));
    if (cercana !== undefined) liga[i] = cercana;
  });

  // Una palabra sin relación conocida, y una sola del original sin traducir entre las mismas vecinas: liga débil.
  suyas.forEach(({ llana }, i) => {
    if (liga[i] >= 0 || llana.length <= CORTA) return;
    const [antes, despues] = [liga.slice(0, i).findLast((j) => j >= 0) ?? -1, liga.slice(i + 1).find((j) => j >= 0) ?? grupos.length];
    const libres = grupos.flatMap((grupo, j) => (j > antes && j < despues && !liga.includes(j) && !grupo.every((n) => LIGERAS.has(n)) ? [j] : []));
    if (libres.length === 1) liga[i] = libres[0];
  });

  // La misma palabra dos veces en la traducción y una en el original: solo es segura la que está donde le toca.
  const lejos = (i: number): number => Math.abs(i / suyas.length - liga[i] / grupos.length);
  const sobran = suyas.flatMap(({ llana }, i) =>
    llana.length > CORTA && liga[i] >= 0 && suyas.some((otra, k) => otra.llana === llana && liga[k] === liga[i] && Math.abs(k - i) > 2 && lejos(k) < lejos(i)) ? [i] : [],
  );
  for (const i of sobran) seguridad[i] = Math.min(seguridad[i], DEBIL);

  return liga.map((j, i) => (j < 0 ? '-' : seguridad[i] >= SEGURA ? `${j}` : `${j}~`)).join(' ');
}

/** El mismo versículo en las versiones con números, menos en la que se está ligando. */
const maestrasDe = (version: string, id: string): string[][][] => MAESTRAS.filter((maestra) => maestra !== version).map((maestra) => lee(maestra, id));
const suVersiculo = (maestras: string[][][], c: number, v: number): Verso[] => maestras.flatMap((libro) => (libro[c]?.[v] ? [leerMarcado(libro[c][v])] : []));

/** La liga de cada versículo de un capítulo que no está guardado en ningún archivo. */
export function ligarCapitulo(libro: string, capitulo: number, versiculos: string[]): string[] {
  const i = LIBROS.findIndex(({ id }) => id === libro);
  const original = lee(originalDe(i), libro)[capitulo - 1] ?? [];
  const maestras = MAESTRAS.map((maestra) => lee(maestra, libro));
  return versiculos.map((marcado, v) =>
    marcado && original[v] ? ligar(leerMarcado(marcado), leerMarcado(original[v]), letraDe(i), suVersiculo(maestras, capitulo - 1, v)) : '',
  );
}

if (COMPROBAR) {
  const cuenta = { iguales: 0, distintas: 0, sinConfianza: 0 };
  /** Las de hasta tres letras, aparte, y solo las que llevan el número. */
  const cortas = { iguales: 0, distintas: 0, sinConfianza: 0 };
  /** En las distintas, a cuál de los dos números le da el diccionario esa traducción. */
  const diccionario = { soloAlCalculado: 0, soloAlDelArchivo: 0, aLosDosONinguno: 0 };
  LIBROS.forEach(({ id }, i) => {
    const letra = letraDe(i);
    const original = lee(originalDe(i), id);
    const maestras = maestrasDe(COMPROBAR, id);
    lee(COMPROBAR, id).forEach((capitulo, c) =>
      capitulo.forEach((marcado, v) => {
        // Uno de cada ocho versículos, repartidos en toda la Biblia.
        if ((c * 7 + v) % 8 || !marcado || !original[c]?.[v]) return;
        const verso = leerMarcado(marcado);
        const suyo = leerMarcado(original[c][v]);
        const grupos = gruposDe(suyo).map(({ numeros: suyos }) => distintos(letra, suyos));
        const ligas = ligar(verso, suyo, letra, suVersiculo(maestras, c, v)).split(' ');
        llanasDe(verso).forEach(({ llana, numeros: suyos }, k, lista) => {
          const propios = distintos(letra, suyos).filter((numero) => !LIGERAS.has(numero));
          if (!grupos.some((grupo) => grupo.some((numero) => propios.includes(numero)))) return;
          const calculado = /^\d+$/.test(ligas[k]) ? grupos[+ligas[k]] : null;
          const igual = calculado?.some((numero) => propios.includes(numero));
          if (llana.length <= CORTA) {
            if (!ACOMPANAN.has(llana) && lista[k + 1]?.numeros !== suyos) cortas[!calculado ? 'sinConfianza' : igual ? 'iguales' : 'distintas']++;
            return;
          }
          if (!calculado) return void cuenta.sinConfianza++;
          if (igual) return void cuenta.iguales++;
          cuenta.distintas++;
          const [loDaElCalculado, loDaElDelArchivo] = [loTraduce(llana, calculado), loTraduce(llana, propios)];
          diccionario[loDaElCalculado === loDaElDelArchivo ? 'aLosDosONinguno' : loDaElCalculado ? 'soloAlCalculado' : 'soloAlDelArchivo']++;
        });
      }),
    );
  });
  console.log(COMPROBAR, cuenta, 'De hasta tres letras:', cortas, 'De las distintas, el diccionario traduce así:', diccionario);
}

for (const version of VERSIONES) {
  mkdirSync(new URL(`${version}/liga/`, carpeta), { recursive: true });
  const cuenta = { segura: 0, debil: 0, ninguna: 0 };
  LIBROS.forEach(({ id }, i) => {
    const original = lee(originalDe(i), id);
    const maestras = maestrasDe(version, id);
    const ligas = lee(version, id).map((capitulo, c) =>
      capitulo.map((marcado, v) => {
        const suyo = original[c]?.[v];
        if (!marcado || !suyo) return '';
        const verso = leerMarcado(marcado);
        const liga = ligar(verso, leerMarcado(suyo), letraDe(i), suVersiculo(maestras, c, v));
        llanasDe(verso).forEach(({ llana }, k) => {
          if (llana.length <= CORTA) return;
          const una = liga.split(' ')[k];
          cuenta[una === '-' ? 'ninguna' : una.endsWith('~') ? 'debil' : 'segura']++;
        });
        return liga;
      }),
    );
    writeFileSync(new URL(`${version}/liga/${id}.json`, carpeta), JSON.stringify(ligas));
  });
  const todas = cuenta.segura + cuenta.debil + cuenta.ninguna;
  const parte = (n: number) => `${((100 * n) / todas).toFixed(1)} %`;
  console.log(`${version}: de ${todas} palabras de más de ${CORTA} letras, ${parte(cuenta.segura)} con liga segura, ${parte(cuenta.debil)} débil y ${parte(cuenta.ninguna)} sin liga`);
}
