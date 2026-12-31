/* Lo que muestra la página de revisión y se obtiene de las herramientas: sus textos con su
   traducción y los eventos que se sugiere vincular al árbol. */
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { EN_TRANSLATIONS } from '../linea-del-tiempo/src/app/data/timeline.en.ts';
import { sources } from '../linea-del-tiempo/scripts/i18n.mts';

const leer = (ruta) => readFileSync(fileURLToPath(new URL(`../${ruta}`, import.meta.url)), 'utf8');

/** Los datos de un archivo «window.… = …;». */
function datosDe(ruta) {
  const ventana = {};
  new Function('window', leer(ruta))(ventana);
  return Object.values(ventana)[0];
}

const LETRAS = { lt: '<', gt: '>', quot: '"', amp: '&', nbsp: ' ' };
const sinEtiquetas = (texto) =>
  texto
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(\w+);/g, (entidad, clave) => LETRAS[clave] ?? entidad)
    .replace(/\s+/g, ' ')
    .trim();

/** Los pares de textos que hay en un dato, esté como { es, en } o como [es, en]. */
function* paresDe(dato) {
  if (!dato || typeof dato !== 'object') return;
  if (Array.isArray(dato) && dato.length === 2 && dato.every((parte) => typeof parte === 'string')) {
    if (!/^https?:/.test(dato[0])) yield dato;
    return;
  }
  if (typeof dato.es === 'string' && typeof dato.en === 'string') yield [dato.es, dato.en];
  for (const parte of Object.values(dato)) yield* paresDe(parte);
}

/** Los textos de una herramienta, sin repetir ni los que se escriben igual en los dos idiomas. */
function textosDe(herramienta, estado, pares) {
  const vistos = new Map();
  for (const [es, en] of pares) if (es && es !== en) vistos.set(sinEtiquetas(es), sinEtiquetas(en));
  return [...vistos].map(([es, en]) => ({ herramienta, estado, es, en }));
}

function* paresDeLaLinea() {
  for (const [clave, texto] of sources()) {
    const traduccion = EN_TRANSLATIONS[clave];
    if (traduccion) yield [texto, traduccion.text];
  }
}

/** Un documento es un solo texto: ya está traducido completo o no lo está. */
function textosDeDocumentos(documentos) {
  const clave = (nombre) => nombre.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, '');
  const traducidos = new Set(Object.keys(datosDe('arbol/datos/notas-en.cache.js')).map((ruta) => clave(basename(ruta, '.md'))));
  return documentos.filter(({ fuera }) => !fuera).map(({ titulo, ruta }) => ({
    herramienta: 'docs',
    estado: traducidos.has(clave(basename(ruta, '.html'))) ? 'ia' : 'pendiente',
    es: titulo,
    ruta,
  }));
}

function sugerenciasDe(arbol, { eventos, sugeridos }) {
  const ingles = JSON.parse(leer('arbol/datos/traducciones-en.cache.json'));
  return Object.entries(sugeridos).flatMap(([nodo, ids]) => {
    const id = nodo.slice(2);
    const dato = (nodo[0] === 'q' ? arbol.questions : arbol.postures)[id];
    const titulo = dato.colloquial_hint || dato.formal_text || dato.label;
    return ids.map((evento) => ({
      nodo,
      evento,
      titulo: { es: titulo, en: ingles[titulo] ?? titulo },
      deEvento: { es: eventos[evento].es.title, en: eventos[evento].en.title },
      vinculados: dato.timeline_events ?? [],
    }));
  });
}

export function prepararRevision(arbol, eventos, documentos) {
  return {
    textos: [
      ...textosDe('arbol', 'ia', Object.entries(JSON.parse(leer('arbol/datos/traducciones-en.cache.json')))),
      ...textosDe('tiempo', 'ia', paresDeLaLinea()),
      ...textosDeDocumentos(documentos),
      ...textosDe('libros', 'persona', paresDe(datosDe('libros-de-la-biblia/js/datos-libros.js'))),
      ...textosDe('inspiracion', 'persona', paresDe(datosDe('recursos/tabla-inspiracion/datos/tabla-inspiracion.js'))),
    ],
    eventos: sugerenciasDe(arbol, eventos),
  };
}
