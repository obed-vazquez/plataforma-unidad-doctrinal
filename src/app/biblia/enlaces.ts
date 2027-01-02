/* Dónde se cita cada versículo en los documentos de Unidad Doctrinal y en la línea del tiempo.
   Lo escribe scripts/prepara-citas.mjs, un archivo por libro. */

interface LugarDeCita {
  /** La dirección del documento. */
  documento?: string;
  evento?: string;
  /** El idioma de lo que se lee del evento. */
  idioma?: IdiomaPlataforma;
  /** El título bajo el que está. */
  seccion?: string;
  /** Lo de antes, la cita y lo de después. */
  texto: [string, string, string];
}

export interface CitasDeLibro {
  lugares: LugarDeCita[];
  /** «3:16» → los lugares que lo citan. */
  versiculos: Record<string, number[]>;
  documentos: Record<string, { titulo: string; idioma?: IdiomaPlataforma }>;
  eventos: Record<string, { titulo: Record<IdiomaPlataforma, string>; anio: string }>;
  posturas: Record<string, { nombre: string; camino: string; eventos: string[] }>;
}

export interface Cita {
  seccion: string;
  texto: [string, string, string];
  /** La dirección dentro de la herramienta; en un documento, hasta el renglón. */
  dentro: string;
}

export interface EnUnLugar {
  titulo: string;
  dentro: string;
  citas: Cita[];
}

export interface EnlacesDeVersiculos {
  eventos: (EnUnLugar & { anio: string })[];
  posturas: { titulo: string; dentro: string }[];
  documentos: EnUnLugar[];
}

const PALABRAS = 4;

/** Con esto el navegador baja hasta la cita y la señala. */
function hastaElRenglon([antes, cita, despues]: [string, string, string]): string {
  const parte = (texto: string) => encodeURIComponent(texto.trim()).replaceAll('-', '%2D');
  const palabras = (texto: string) => texto.trim().split(/\s+/).filter(Boolean);
  const [previo, sigue] = [palabras(antes).slice(-PALABRAS).join(' '), palabras(despues).slice(0, PALABRAS).join(' ')];
  return `#:~:text=${previo ? `${parte(previo)}-,` : ''}${parte(cita)}${sigue ? `,-${parte(sigue)}` : ''}`;
}

/** Todo lo que cita alguno de esos versículos, que son del mismo libro. Lo que cita varios sale una vez. */
export function enlacesDe({ lugares, versiculos, documentos, eventos, posturas }: CitasDeLibro, cuales: string[], idioma: IdiomaPlataforma): EnlacesDeVersiculos {
  const suyos = [...new Set(cuales.flatMap((cual) => versiculos[cual] ?? []))].sort((a, b) => a - b).map((i) => lugares[i]);

  const enDocumentos = new Map<string, EnUnLugar>();
  for (const { documento, seccion = '', texto } of suyos) {
    if (!documento) continue;
    const pagina = encodeURI(documento);
    if (!enDocumentos.has(documento)) enDocumentos.set(documento, { titulo: documentos[documento].titulo, dentro: pagina, citas: [] });
    enDocumentos.get(documento)!.citas.push({ seccion, texto, dentro: pagina + hastaElRenglon(texto) });
  }

  const enEventos = new Map<string, EnUnLugar & { anio: string }>();
  for (const lugar of suyos) {
    if (!lugar.evento) continue;
    const dentro = `#/timeline?event=${lugar.evento}`;
    const { titulo, anio } = eventos[lugar.evento];
    if (!enEventos.has(lugar.evento)) enEventos.set(lugar.evento, { titulo: titulo[idioma], anio, dentro, citas: [] });
    if (lugar.idioma === idioma) enEventos.get(lugar.evento)!.citas.push({ seccion: '', texto: lugar.texto, dentro });
  }

  return {
    eventos: [...enEventos.values()],
    posturas: Object.entries(posturas)
      .filter(([, suya]) => suya.eventos.some((evento) => enEventos.has(evento)))
      .map(([id, { nombre, camino }]) => ({ titulo: nombre, dentro: `?rec=completo&path=${camino}&hl=T:${id}` })),
    documentos: [...enDocumentos.values()].sort((a, b) => b.citas.length - a.citas.length),
  };
}

/** En cuántos análisis está; uno que lo cita varias veces cuenta una. */
export function cuantosEnlaces(citas: CitasDeLibro, versiculo: string): number {
  return new Set((citas.versiculos[versiculo] ?? []).map((i) => citas.lugares[i].documento ?? citas.lugares[i].evento)).size;
}

/** De qué hablan los documentos donde citan esos versículos: el título bajo el que está cada cita y el del documento. */
export function temasDe({ lugares, versiculos, documentos }: CitasDeLibro, cuales: string[]): { titulo: string; documento: string }[] {
  const cuenta = new Map<string, { titulo: string; documento: string; veces: number }>();
  for (const i of new Set(cuales.flatMap((cual) => versiculos[cual] ?? []))) {
    const { documento, seccion = '' } = lugares[i];
    if (!documento) continue;
    const { titulo } = documentos[documento];
    for (const tema of new Set([comoTema(seccion), comoTema(titulo)])) {
      if (!tema) continue;
      const llave = tema.toLowerCase();
      const anterior = cuenta.get(llave);
      if (anterior) anterior.veces++;
      else cuenta.set(llave, { titulo: tema, documento: titulo, veces: 1 });
    }
  }
  return [...cuenta.values()].sort((a, b) => b.veces - a.veces);
}

/** Títulos que organizan un documento y no dicen de qué habla. */
const NO_ES_TEMA =
  /^(definici[oó]n|vers[ií]culos?|conclusi[oó]n|introducci[oó]n|notas?|referencias?|fuentes?|bibliograf[ií]a|resumen|[ií]ndice.*|anexos?|preguntas?|respuestas?|ejemplos?|definition|verses?|conclusion|introduction|notes?|references?|summary|untitled.*|compilado.*|estudio|(la )?unidad doctrinal)$/i;

/** «1. Doctrina del Evangelio [Folder]:» → «Evangelio» */
export function comoTema(titulo: string): string {
  const limpio = titulo
    .replace(/\[[^\]]*\]/g, '')
    .replace(/^[\s\d.)(?_*•-]+/, '')
    .replace(/^(?:la |el )?(?:doctrina|estudio) (de la |del |de los |de las |de |sobre )/i, '')
    .replace(/[\s:.;,]+$/, '');
  if (limpio.length < 4 || limpio.split(' ').length > 6 || NO_ES_TEMA.test(limpio)) return '';
  return limpio[0].toUpperCase() + limpio.slice(1);
}
