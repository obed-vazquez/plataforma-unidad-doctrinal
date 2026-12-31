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
}

export interface Trozo extends Tramo {
  capas: Capa[];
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
    if (texto.length > desde) {
      tramos.push({ desde, hasta: texto.length, texto: texto.slice(desde), anadida, cristo, strong: [] });
    }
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

/** Parte los tramos donde empieza o termina cada capa, para que cada trozo se pinte de una forma. */
export function partir({ tramos }: Verso, capas: Capa[]): Trozo[] {
  if (!capas.length) return tramos.map((tramo) => ({ ...tramo, capas: [] }));
  const cortes = [...new Set(capas.flatMap(({ desde, hasta }) => [desde, hasta]))].sort((a, b) => a - b);
  return tramos.flatMap((tramo) => {
    const puntos = [tramo.desde, ...cortes.filter((c) => c > tramo.desde && c < tramo.hasta), tramo.hasta];
    return puntos.slice(1).map((hasta, i) => {
      const desde = puntos[i];
      return {
        ...tramo,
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
