/* Los eventos de la línea del tiempo que se pueden vincular desde el árbol, y los que se sugieren
   para cada pregunta o postura: aquellos cuyo título aparece en su texto o en su documento. Solo
   son sugerencias; no cambian nada. */
import { TIMELINE_ITEMS } from '../linea-del-tiempo/src/app/data/timeline.data.ts';
import { EN_TRANSLATIONS } from '../linea-del-tiempo/src/app/data/timeline.en.ts';

const PALABRAS_VACIAS = new Set('de del la el los las y en a the of and un una'.split(' '));

function eventos() {
  const salida = {};
  for (const item of TIMELINE_ITEMS) {
    if (item.era) continue;
    const en = (campo) => EN_TRANSLATIONS[`${item.id}.${campo}`]?.text || item[campo];
    salida[item.id] = {
      year: item.yearText || item.year,
      es: { title: item.title, short: item.shortDesc },
      en: { title: en('title'), short: en('shortDesc') },
    };
  }
  return salida;
}

function normalizar(texto) {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Mn}/gu, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** El título completo, el título sin paréntesis y lo que va entre paréntesis. */
function frasesDe(titulo) {
  const frases = [titulo, titulo.replace(/\s*\([^)]*\)/g, ''), ...[...titulo.matchAll(/\(([^)]+)\)/g)].map((m) => m[1])];
  return [...new Set(frases.map(normalizar))].filter((frase) => {
    const palabras = frase.split(' ').filter((palabra) => !PALABRAS_VACIAS.has(palabra));
    // Una sola palabra corta («LXX») aparece en demasiados textos.
    return frase.length >= 6 && (palabras.length >= 2 || frase.length >= 8);
  });
}

/** Un título que está en más nodos que estos («Jesucristo») no señala a ninguno en particular. */
const MAXIMO_POR_EVENTO = 10;

function sugeridos(datos, notas, lista) {
  const nodos = [
    ...Object.entries(datos.questions).map(([id, nodo]) => [`q:${id}`, nodo]),
    ...Object.entries(datos.postures).map(([id, nodo]) => [`p:${id}`, nodo]),
  ].map(([clave, nodo]) => {
    const textos = [nodo.formal_text, nodo.colloquial_hint, nodo.label];
    for (const enlace of nodo.wikilinks ?? []) textos.push(notas[enlace.vault_path]);
    return { clave, nodo, texto: ` ${textos.filter(Boolean).map(normalizar).join(' | ')} ` };
  });
  const salida = {};
  for (const [id, evento] of Object.entries(lista)) {
    const frases = frasesDe(evento.es.title);
    const hablan = nodos.filter(({ texto }) => frases.some((frase) => texto.includes(` ${frase} `)));
    if (hablan.length > MAXIMO_POR_EVENTO) continue;
    for (const { clave, nodo } of hablan) {
      if (!nodo.timeline_events?.includes(id)) (salida[clave] ??= []).push(id);
    }
  }
  return salida;
}

/** `datos`: los del árbol; `notas`: el texto de los documentos vinculados, por su ruta. */
export function prepararEventos(datos, notas) {
  const lista = eventos();
  const vinculados = [...Object.values(datos.questions), ...Object.values(datos.postures)]
    .flatMap((nodo) => nodo.timeline_events ?? []);
  const perdidos = vinculados.filter((id) => !lista[id]);
  if (perdidos.length) throw new Error(`La línea del tiempo no tiene: ${perdidos.join(', ')}.`);
  return { eventos: lista, sugeridos: sugeridos(datos, notas, lista) };
}
