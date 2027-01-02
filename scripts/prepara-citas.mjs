/* Busca cada versículo que se cita en los documentos de Unidad Doctrinal y en los eventos de la línea del
   tiempo, para mostrarlo al leer la Biblia. Escribe un archivo por libro:

     lugares      dónde se cita: de qué documento o evento es, bajo qué título está y el texto que lo rodea
     versiculos   «3:16» → los lugares que lo citan
     documentos, eventos, posturas   solo los que salen en ese libro */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { comoTema } from '../src/app/biblia/enlaces.ts';
import { LIBROS, buscarLibro } from '../src/app/biblia/modelo/libros.ts';
import { TIMELINE_ITEMS } from '../linea-del-tiempo/src/app/data/timeline.data.ts';
import { EN_TRANSLATIONS } from '../linea-del-tiempo/src/app/data/timeline.en.ts';
import { enBloques } from '../unidad-doctrinal/scripts/prepara-documentos.mjs';

const CAPITULOS = JSON.parse(readFileSync(new URL('../src/app/biblia/datos/capitulos.json', import.meta.url), 'utf8'));

// ------------------------------------------------ encontrar citas ---

const sinNumero = (nombre) => nombre.replace(/^\d\s*/, '');
const NOMBRES = [...new Set(
  LIBROS.flatMap(({ nombre, abreviatura }) => [nombre.es, nombre.en, abreviatura.es, abreviatura.en].map(sinNumero))
    .concat('Salmo', 'Psalm', 'Cantar', 'Mc', 'Rom', 'Gén', 'Gen', 'Éx', 'Ex', 'Exo', 'Éxo', 'Lev', 'Num', 'Núm', 'Deut', 'Isa', 'Eze', 'Heb', 'Apoc', 'Mat', 'Luc', 'Mar', 'Sant', 'Prov', 'Tes', 'Cor', 'Tim', 'Ped'),
)].flatMap((nombre) => [nombre, nombre.normalize('NFD').replace(/\p{M}/gu, '')])
  .filter((nombre, i, todos) => nombre.length > 1 && todos.indexOf(nombre) === i)
  .sort((a, b) => b.length - a.length);

const NUMERO = '(?<![\\p{L}\\d:.])(?:([123]|I{1,3})(?:ra|da|a|ª|º)?\\.?\\s*)?';
const LIBRO = `(${NOMBRES.join('|')})\\.?`;
// Lo que sigue a la coma puede ser otro capítulo, «Ro 3:23, 5:8», u otro libro, «Jn 3:16, 1 Jn 4:9».
const NO_ES_OTRA = `(?!\\d|\\s*[:.]\\s*\\d|(?:ra|da|a|ª|º)?\\s*(?:${NOMBRES.join('|')})(?!\\p{L}))`;
const VERSICULOS = `(\\d{1,3}(?:\\s*(?:-|–|—|al)\\s*\\d{1,3}${NO_ES_OTRA}|\\s*,\\s*\\d{1,3}${NO_ES_OTRA}|\\s+y\\s+\\d{1,3}(?=\\s*[).,;:]|$))*)(?!\\d)`;
const CITA = new RegExp(`${NUMERO}${LIBRO}\\s*(\\d{1,3})\\s*[:.]\\s*${VERSICULOS}`, 'gu');
const SIGUE = new RegExp(`\\s*(?:;|,|y)\\s*(\\d{1,3})\\s*:\\s*${VERSICULOS}`, 'uy');

/** «16-18, 20 y 22» → [16, 17, 18, 20, 22] */
function numeros(texto) {
  return texto.split(/,|y/).flatMap((parte) => {
    const [desde, hasta = desde] = parte.split(/-|–|—|al/).map(Number);
    // «Juan 3:16-8» es un error de quien escribió: se toma el primero.
    return hasta < desde ? [desde] : Array.from({ length: hasta - desde + 1 }, (_, i) => desde + i);
  });
}

/** Las citas de un texto: dónde está cada una y qué versículos dice. Lo que no existe en la Biblia no cuenta. */
export function citasEn(texto) {
  const halladas = [];
  const agregar = (desde, hasta, libro, capitulo, versiculos) => {
    const hay = CAPITULOS[libro.id][capitulo - 1];
    const suyos = numeros(versiculos).filter((n) => n && n <= hay);
    if (hay && suyos.length) halladas.push({ desde, hasta, libro: libro.id, capitulo, versiculos: suyos });
  };
  for (const hallada of texto.matchAll(CITA)) {
    const [todo, numero = '', nombre, capitulo, versiculos] = hallada;
    const libro = buscarLibro(`${/^I/.test(numero) ? numero.length : numero} ${nombre}`);
    // «Corintios 3:4» no dice cuál de las dos cartas es.
    if (!libro || /^\d/.test(libro.nombre.es) !== !!numero) continue;
    let fin = hallada.index + todo.length;
    agregar(hallada.index, fin, libro, Number(capitulo), versiculos);
    for (;;) {
      SIGUE.lastIndex = fin;
      const otra = SIGUE.exec(texto);
      if (!otra) break;
      const desde = fin + otra[0].search(/\d/);
      fin = SIGUE.lastIndex;
      agregar(desde, fin, libro, Number(otra[1]), otra[2]);
    }
  }
  return halladas;
}

// --------------------------------------------- el texto que la rodea ---

const ALREDEDOR = 90;

/** Las palabras de antes, la cita y las de después, sin cortar ninguna. */
function rodeada(texto, { desde, hasta }) {
  let antes = texto.slice(0, desde);
  let despues = texto.slice(hasta);
  if (antes.length > ALREDEDOR) antes = antes.slice(-ALREDEDOR).replace(/^\S*\s/, '');
  if (despues.length > ALREDEDOR) despues = despues.slice(0, ALREDEDOR).replace(/\s\S*$/, '');
  return [antes, texto.slice(desde, hasta), despues];
}

// ------------------------------------------------------ las posturas ---

/** Las respuestas que llevan a una postura, desde el principio del árbol. */
function caminoA(arbol, postura) {
  const porPostura = new Map();
  for (const pregunta of Object.values(arbol.questions)) {
    for (const { key, target_posture_id: destino } of pregunta.answers) {
      if (!porPostura.has(destino)) porPostura.set(destino, []);
      porPostura.get(destino).push({ pregunta, paso: `${pregunta.id}:${key}` });
    }
  }
  const raices = new Set(arbol.root_postures);
  const cola = [{ id: postura, pasos: [] }];
  const vistas = new Set([postura]);
  while (cola.length) {
    const { id, pasos } = cola.shift();
    if (raices.has(id)) return pasos.join(',');
    for (const { pregunta, paso } of porPostura.get(id) ?? []) {
      for (const origen of pregunta.origin_posture_ids) {
        if (vistas.has(origen)) continue;
        vistas.add(origen);
        cola.push({ id: origen, pasos: [paso, ...pasos] });
      }
    }
  }
  return null;
}

// ------------------------------------------------------------ todo ---

const COMPILADO = /^Compilado Unidad Doctrinal\.html$/;
/** Las plantillas citan versículos solo como ejemplo. */
const SIN_CITAS = /plantilla|template/i;

/** Los temas que pueden sugerirse como tópicos y de qué documentos salen, para que quien revisa decida cuáles. */
function temasDeDocumentos(libros, documentos) {
  const temas = new Map();
  const agregar = (titulo, documento) => {
    const tema = comoTema(titulo);
    if (!tema) return;
    const llave = tema.toLowerCase();
    if (!temas.has(llave)) temas.set(llave, { titulo: tema, documentos: new Set() });
    temas.get(llave).documentos.add(documento);
  };
  for (const { titulo } of documentos) agregar(titulo, titulo);
  for (const { lugares, documentos: suyos } of libros) {
    for (const { documento, seccion = '' } of lugares) if (documento) agregar(seccion, suyos[documento].titulo);
  }
  return [...temas.values()]
    .map(({ titulo, documentos: suyos }) => ({ titulo, documentos: [...suyos] }))
    .sort((a, b) => a.titulo.localeCompare(b.titulo, 'es'));
}

export function prepararCitas(destino, arbol, documentos, carpetaDeDocumentos) {
  const libros = new Map(LIBROS.map(({ id }) => [id, { lugares: [], versiculos: {}, documentos: {}, eventos: {}, posturas: {} }]));
  let cuantas = 0;

  /** `de`: el documento o el evento, y en qué idioma está lo que se lee. */
  const buscarEn = (bloques, de, alHallar) => {
    let seccion = '';
    for (const { titulo, texto } of bloques) {
      if (titulo) seccion = texto;
      for (const cita of citasEn(texto)) {
        const libro = libros.get(cita.libro);
        const lugar = libro.lugares.push({ ...de, ...(seccion && !titulo && { seccion }), texto: rodeada(texto, cita) }) - 1;
        for (const n of cita.versiculos) (libro.versiculos[`${cita.capitulo}:${n}`] ??= []).push(lugar);
        alHallar(libro);
        cuantas++;
      }
    }
  };

  // El compilado repite lo de otros documentos: va al final y solo cuenta lo que nada más está en él.
  const vistos = new Set();
  const esCompilado = ({ ruta }) => COMPILADO.test(ruta);
  const leer = (ruta) => enBloques(readFileSync(join(carpetaDeDocumentos, ruta), 'utf8'));
  // Hay estudios que todavía conservan los ejemplos de la plantilla con que se empezaron.
  const ejemplos = new Set(documentos.filter(({ ruta }) => SIN_CITAS.test(ruta)).flatMap(({ ruta }) => leer(ruta).map(({ texto }) => texto)));
  for (const documento of [...documentos.filter((uno) => !esCompilado(uno)), ...documentos.filter(esCompilado)]) {
    const { titulo, ruta, idioma } = documento;
    if (SIN_CITAS.test(ruta)) continue;
    const bloques = leer(ruta)
      .filter(({ titulo: esTitulo, texto }) => esTitulo || (!ejemplos.has(texto) && !(esCompilado(documento) && vistos.has(texto))));
    for (const { texto } of bloques) vistos.add(texto);
    buscarEn(bloques, { documento: ruta }, (libro) => (libro.documentos[ruta] = { titulo, ...(idioma && { idioma }) }));
  }

  const posturasDe = Map.groupBy(
    Object.values(arbol.postures).filter(({ is_unnamed: sinNombre }) => !sinNombre)
      .flatMap((postura) => (postura.timeline_events ?? []).map((evento) => ({ evento, postura }))),
    ({ evento }) => evento,
  );
  for (const item of TIMELINE_ITEMS) {
    if (item.era) continue;
    const en = (campo) => EN_TRANSLATIONS[`${item.id}.${campo}`]?.text || '';
    const ficha = { titulo: { es: item.title, en: en('title') || item.title }, anio: String(item.yearText || item.year) };
    const alHallar = (libro) => {
      libro.eventos[item.id] = ficha;
      for (const { postura } of posturasDe.get(item.id) ?? []) {
        const camino = caminoA(arbol, postura.id);
        if (camino) libro.posturas[postura.id] = { nombre: postura.label, camino, eventos: [...new Set([...(libro.posturas[postura.id]?.eventos ?? []), item.id])] };
      }
    };
    for (const [idioma, suyo] of [['es', `${item.shortDesc ?? ''}<p>${item.fullDesc ?? ''}</p>`], ['en', `${en('shortDesc')}<p>${en('fullDesc')}</p>`]]) {
      buscarEn(enBloques(suyo), { evento: item.id, idioma }, alHallar);
    }
  }

  rmSync(destino, { recursive: true, force: true });
  mkdirSync(destino, { recursive: true });
  for (const [id, libro] of libros) writeFileSync(join(destino, `${id}.json`), JSON.stringify(libro));
  return { cuantas, temas: temasDeDocumentos(libros.values(), documentos) };
}
