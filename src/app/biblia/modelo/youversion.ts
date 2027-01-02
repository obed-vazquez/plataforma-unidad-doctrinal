/* Lee un capítulo tal como lo entrega YouVersion Platform, en HTML, y lo deja con el marcado de las demás
   versiones. Su HTML solo tiene «div», que es un párrafo, un renglón o un título, y «span». */

/** Cómo llama YouVersion a cada libro, en el orden de la Biblia. */
export const EN_YOUVERSION = (
  'GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL ' +
  'MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV'
).split(' ');

export interface CapituloAjeno {
  versiculos: string[];
  /** Los encabezados que son parte del texto, como los de los salmos, por versículo. */
  titulos: Record<string, string>;
  /** Los títulos de sección, que pusieron quienes editaron la versión. */
  secciones: Record<string, string>;
  /** Las notas del traductor, por versículo, una por renglón. */
  notas: Record<string, string>;
}

interface Pieza {
  texto: string;
  cristo: boolean;
}

const ENTIDADES: Record<string, string> = { amp: '&', lt: '', gt: '', quot: '"', apos: '’', nbsp: ' ' };
const sinEntidades = (texto: string) =>
  texto
    .replace(/&#(x?)([\da-f]+);/gi, (_, hexadecimal, numero) => String.fromCodePoint(parseInt(numero, hexadecimal ? 16 : 10)))
    .replace(/&(\w+);/g, (entidad, nombre) => ENTIDADES[nombre] ?? entidad);
const enUnRenglon = (texto: string) => texto.replace(/\s+/g, ' ').trim();

/** Junta lo que va seguido y dice la misma persona: «<Yo soy> el que habla». */
function marcar(piezas: Pieza[], parrafo: boolean): string {
  const juntas: Pieza[] = [];
  for (const { texto, cristo } of piezas) {
    const ultima = juntas.at(-1);
    if (ultima && (ultima.cristo === cristo || !texto.trim())) ultima.texto += texto;
    else juntas.push({ texto, cristo });
  }
  const marcado = juntas
    .map(({ texto, cristo }) => (cristo && texto.trim() ? texto.replace(/^(\s*)([^]*?)(\s*)$/, '$1<$2>$3') : texto))
    .join('');
  const limpio = enUnRenglon(marcado);
  return limpio && parrafo ? `¶${limpio}` : limpio;
}

export function leerYouVersion(html: string): CapituloAjeno {
  const versiculos: string[] = [];
  const [titulos, secciones, notas]: Record<string, string>[] = [{}, {}, {}];
  // De una nota, lo que dice y el lugar que trae: «3:3».
  let nota = { dice: '', lugar: '' };
  const clases: string[] = [];
  let piezas: Pieza[] = [];
  let numero = 0;
  let encabezado = '';
  let pendientes = { titulo: '', secciones: [] as string[], paralelos: [] as string[] };
  // Un versículo empieza párrafo si es lo primero de él; en la poesía, solo después de un título.
  let alEmpezar = false;
  let parrafo = false;
  let trasTitulo = true;
  // Un encabezado puede ser el primer versículo, como en Habacuc 3.
  let conNumero = false;

  const cerrarVersiculo = () => {
    if (numero) versiculos[numero - 1] = marcar(piezas, parrafo);
    piezas = [];
  };
  const esta = (clase: string) => clases.some((clases) => clases.split(' ').includes(clase));

  for (const [parte, cierra, , atributos = ''] of html.matchAll(/<(\/?)(\w+)([^>]*)>|[^<]+/g)) {
    if (parte[0] !== '<') {
      const texto = sinEntidades(parte);
      if (esta('yv-n')) {
        nota[esta('fr') ? 'lugar' : 'dice'] += texto;
        continue;
      }
      if (esta('yv-vlbl') || esta('cl')) continue;
      if (esta('yv-h') || (esta('d') && !conNumero)) encabezado += texto;
      else {
        if (texto.trim()) alEmpezar = false;
        piezas.push({ texto, cristo: esta('wj') });
      }
      continue;
    }
    if (!cierra) {
      const clase = /class="([^"]*)"/.exec(atributos)?.[1] ?? '';
      clases.push(clase);
      const versiculo = parseInt(/\bv="(\d+)/.exec(atributos)?.[1] ?? '');
      if (parte.startsWith('<div')) {
        conNumero = false;
        if (/^(p|m|li1?)/.test(clase) || trasTitulo) alEmpezar = true;
      } else if (versiculo) {
        cerrarVersiculo();
        numero = versiculo;
        conNumero = true;
        parrafo = alEmpezar;
        trasTitulo = alEmpezar = false;
        if (pendientes.titulo) titulos[numero] = pendientes.titulo;
        const [primera, ...demas] = pendientes.secciones;
        const paralelos = pendientes.paralelos.length ? ` (${pendientes.paralelos.join('; ')})` : '';
        if (primera) secciones[numero] = [primera, ...demas].join('\n') + paralelos;
        pendientes = { titulo: '', secciones: [], paralelos: [] };
      }
      continue;
    }
    const clase = clases.pop() ?? '';
    if (clase.split(' ').includes('yv-n')) {
      // Su HTML separa las partes con un espacio, también antes de un punto: «de nuevo . Alt.».
      const dice = enUnRenglon(nota.dice).replace(/ (?=[.,;:])/g, '');
      const suyo = parseInt(/:(\d+)/.exec(nota.lugar)?.[1] ?? '') || numero || 1;
      if (dice) notas[suyo] = notas[suyo] ? `${notas[suyo]}\n${dice}` : dice;
      nota = { dice: '', lugar: '' };
    }
    if (parte !== '</div>') continue;
    // Entre un renglón y otro va un espacio.
    piezas.push({ texto: ' ', cristo: false });
    const dice = enUnRenglon(encabezado);
    encabezado = '';
    if (!dice) continue;
    trasTitulo = true;
    if (clase === 'd') pendientes.titulo = dice;
    else if (/^(sr|r)\b/.test(clase)) pendientes.paralelos.push(dice);
    else pendientes.secciones.push(dice);
  }
  cerrarVersiculo();
  return { versiculos: Array.from(versiculos, (versiculo) => versiculo ?? ''), titulos, secciones, notas };
}
