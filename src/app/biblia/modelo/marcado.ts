/* Cómo viene escrito cada versículo en public/versiones, y cómo se parte para dibujarlo.

     ¶              empieza un párrafo
     [palabras]     añadidas por el traductor
     <palabras>     dichas por Cristo
     {palabras|25}  traducen la palabra 25 de Strong */

export interface Tramo {
  /** Dónde empieza y dónde termina dentro del texto del versículo. */
  desde: number;
  hasta: number;
  texto: string;
  anadida: boolean;
  cristo: boolean;
  strong: string[];
}

export interface Verso {
  texto: string;
  parrafo: boolean;
  tramos: Tramo[];
}

/** Una parte del versículo que se pinta: un resaltado o una palabra encontrada. */
export interface Capa {
  desde: number;
  hasta: number;
  id: string;
  color?: string;
  /** No se conoce una relación directa entre estas palabras y las del original que se resaltaron. */
  debil?: true;
}

export interface Trozo extends Tramo {
  capas: Capa[];
  /** El tramo completo del que es parte, con sus números de Strong. */
  tramo: Tramo;
}

const leidos = new Map<string, Verso>();

export function leerMarcado(marcado: string): Verso {
  const anterior = leidos.get(marcado);
  if (anterior) return anterior;

  const tramos: Tramo[] = [];
  let texto = '';
  let anadida = false;
  let cristo = false;
  let desde = 0;
  // Los tramos que esperan el número que cierra su llave.
  let abierta = -1;

  const cierra = () => {
    if (texto.length > desde) tramos.push({ desde, hasta: texto.length, texto: texto.slice(desde), anadida, cristo, strong: [] });
    desde = texto.length;
  };

  const parrafo = marcado.startsWith('¶');
  for (let i = parrafo ? 1 : 0; i < marcado.length; i++) {
    const letra = marcado[i];
    if (letra === '[' || letra === ']') {
      cierra();
      anadida = letra === '[';
    } else if (letra === '<' || letra === '>') {
      cierra();
      cristo = letra === '<';
    } else if (letra === '{') {
      cierra();
      abierta = tramos.length;
    } else if (letra === '|') {
      cierra();
      const fin = marcado.indexOf('}', i);
      const numeros = marcado.slice(i + 1, fin).split(' ');
      for (const tramo of tramos.slice(abierta)) tramo.strong = numeros;
      i = fin;
    } else {
      texto += letra;
    }
  }
  cierra();

  const verso = { texto, parrafo, tramos };
  leidos.set(marcado, verso);
  return verso;
}

/** Solo las palabras, sin leer lo demás: para buscar en toda la Biblia. */
export const soloTexto = (marcado: string): string => marcado.replace(/\|[\d ]*\}|[¶[\]<>{]/g, '');

const PALABRA_U_NUMERO = /<[^>]*>|[\p{Script=Greek}\p{Script=Hebrew}][\p{Script=Greek}\p{Script=Hebrew}\p{M}]*|(?<![\p{L}\d])[GH]\d{1,4}(?!\d)/gu;
/* El Strong breve escribe los números del hebreo sin la H: «de 2616». Los de un pasaje van con punto: «7.31». */
const NUMERO_SUELTO = /<[^>]*>|(?<![\p{L}\d.:])\d{1,4}(?![\d.:]\d|\d)/gu;

/** Cuántos números tiene el diccionario de cada idioma. */
const NUMEROS = { G: 5624, H: 8674 };

/**
 * Distingue, en una definición de Strong, las palabras en griego y hebreo y los números de otras palabras,
 * que son enlaces a su definición. `sueltos` es la letra de los números que vienen sin ella.
 */
export function distinguir(definicion: string, sueltos: 'G' | 'H' | null): string {
  const numero = (letra: string, n: string, dice: string) => {
    const existe = Number(n) > 0 && Number(n) <= NUMEROS[letra as 'G' | 'H'];
    return existe ? `<a class="numero-strong" href="#${letra}${Number(n)}">${dice}</a>` : dice;
  };
  const con = sueltos ? definicion.replace(NUMERO_SUELTO, (n) => (n[0] === '<' ? n : numero(sueltos, n, n))) : definicion;
  return con.replace(PALABRA_U_NUMERO, (p) => (p[0] === '<' ? p : /^[GH]\d/.test(p) ? numero(p[0], p.slice(1), p) : `<span class="otro-idioma">${p}</span>`));
}

/** El detalle de una palabra empieza por su definición: se omite si es la misma que ya se dio. */
export function sinRepetir(detalle: string, definicion: string): string {
  const letras = (html: string) => html.replace(/<h4>.*?<\/h4>|<[^>]*>|[GH]?\d+|[^\p{L}<>]/gu, '');
  const secciones = detalle.indexOf('<details');
  return secciones > 0 && letras(definicion).endsWith(letras(detalle.slice(0, secciones))) ? detalle.slice(secciones) : detalle;
}

/**
 * Junta los trozos seguidos que se ven igual. Donde no se usan los números de Strong, no hace falta
 * separar cada palabra: la página queda con muchas menos piezas y se prepara más rápido.
 */
export function juntar(trozos: Trozo[]): Trozo[] {
  const juntos: Trozo[] = [];
  for (const trozo of trozos) {
    const ultimo = juntos.at(-1);
    const igual =
      ultimo?.hasta === trozo.desde && ultimo.anadida === trozo.anadida && ultimo.cristo === trozo.cristo &&
      ultimo.capas.length === trozo.capas.length && ultimo.capas.every((capa, i) => capa === trozo.capas[i]);
    if (igual) juntos[juntos.length - 1] = { ...ultimo, hasta: trozo.hasta, texto: ultimo.texto + trozo.texto };
    else juntos.push({ ...trozo, strong: [] });
  }
  return juntos;
}

/** Parte los tramos donde empieza o termina cada capa, para que cada trozo se pinte de una forma. */
export function partir({ tramos }: Verso, capas: Capa[]): Trozo[] {
  if (!capas.length) return tramos.map((tramo) => ({ ...tramo, tramo, capas: [] }));
  const cortes = [...new Set(capas.flatMap(({ desde, hasta }) => [desde, hasta]))].sort((a, b) => a - b);
  return tramos.flatMap((tramo) => {
    const puntos = [tramo.desde, ...cortes.filter((c) => c > tramo.desde && c < tramo.hasta), tramo.hasta];
    return puntos.slice(1).map((hasta, i) => {
      const desde = puntos[i];
      return {
        ...tramo,
        tramo,
        desde,
        hasta,
        texto: tramo.texto.slice(desde - tramo.desde, hasta - tramo.desde),
        // El número de Strong va una sola vez, donde terminan sus palabras.
        strong: hasta === tramo.hasta ? tramo.strong : [],
        capas: capas.filter((capa) => capa.desde <= desde && capa.hasta >= hasta),
      };
    });
  });
}
