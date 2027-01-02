/* Prepara en dist/ lo que se obtiene de otras partes del proyecto:
     dist/datos/circulo.json   el círculo de la página de inicio, a partir de los datos del árbol
     dist/documentos/          los documentos con el menú y el tema de la plataforma
     dist/datos/documentos.json   sus títulos y preguntas, para buscarlos y vincularlos
     dist/datos/eventos.js     los eventos de la línea del tiempo, para vincularlos desde el árbol
     dist/datos/revision.json  los textos con su traducción y los eventos que se sugiere vincular
     dist/datos/versiones.json    las versiones de la Biblia que tienen su texto
     dist/datos/voces.json     las que tienen audio para leerse en voz alta
     dist/datos/citas/         dónde se cita cada versículo en los documentos y en la línea del tiempo
     dist/datos/temas.json     los temas de los documentos que pueden sugerirse como tópicos
   Lo ejecutan «npm start» y «npm run build». */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { prepararDocumentos } from '../unidad-doctrinal/scripts/prepara-documentos.mjs';
import { prepararCitas } from './prepara-citas.mjs';
import { prepararEventos } from './prepara-eventos.mjs';
import { prepararRevision } from './prepara-revision.mjs';

const RAIZ = fileURLToPath(new URL('../', import.meta.url));
const Circulo = createRequire(import.meta.url)('../arbol/js/circulo.js');

// id: como está en los datos del árbol; corto y frase: como se muestran en la página.
const TRADICIONES = [
  { id: 'Bautistas', corto: { es: 'Bautistas', en: 'Baptists' }, frase: { es: 'los bautistas', en: 'Baptists' } },
  { id: 'Catolicismo', corto: { es: 'Catolicismo', en: 'Catholicism' }, frase: { es: 'el catolicismo', en: 'Catholicism' } },
  { id: 'Luteranismo', corto: { es: 'Luteranismo', en: 'Lutheranism' }, frase: { es: 'el luteranismo', en: 'Lutheranism' } },
  { id: 'Reformados/Presbiterianos', corto: { es: 'Reformados', en: 'Reformed' }, frase: { es: 'los reformados', en: 'the Reformed' } },
  { id: 'Metodismo/Arminianismo', corto: { es: 'Metodismo', en: 'Methodism' }, frase: { es: 'el metodismo', en: 'Methodism' } },
  { id: 'Pentecostalismo', corto: { es: 'Pentecostalismo', en: 'Pentecostalism' }, frase: { es: 'el pentecostalismo', en: 'Pentecostalism' } },
  { id: 'Anabaptismo', corto: { es: 'Anabaptismo', en: 'Anabaptism' }, frase: { es: 'el anabaptismo', en: 'Anabaptism' } },
  { id: 'Adventismo', corto: { es: 'Adventismo', en: 'Adventism' }, frase: { es: 'el adventismo', en: 'Adventism' } },
];

const comoPunto = (segmento) => `M${segmento.x} ${segmento.y}h.01`;

/** Las ramas de un mismo color van en un solo trazo, para dibujar menos elementos. */
function ramasPorColor(segmentos) {
  const ramas = new Map();
  for (const segmento of segmentos) {
    const rama = ramas.get(segmento.color) ?? { color: segmento.color, trazo: '', finales: '' };
    rama.trazo += segmento.d;
    if (segmento.final) rama.finales += comoPunto(segmento);
    ramas.set(segmento.color, rama);
  }
  return [...ramas.values()];
}

function caminoDeTradicion(datos, segmentos, { id, corto, frase }) {
  const encendidos = Circulo.encendidos(segmentos, Circulo.respuestasDeTradicion(datos, id));
  if (!encendidos.length) throw new Error(`El árbol no tiene posturas de «${id}».`);
  const conHijos = new Set(encendidos.map((segmento) => segmento.padre));
  const pasos = encendidos.map((segmento) => ({
    d: segmento.d,
    x: segmento.x,
    y: segmento.y,
    nivel: segmento.nivel,
    final: !conHijos.has(segmento.i),
  }));
  return {
    id,
    corto,
    frase,
    trazo: pasos.map((paso) => paso.d).join(''),
    finales: pasos.filter((paso) => paso.final).map(comoPunto).join(''),
    pasos,
  };
}

function prepararCirculo(datos) {
  const segmentos = Circulo.segmentos(datos);
  const circulo = {
    ramas: ramasPorColor(segmentos),
    tradiciones: TRADICIONES.map((tradicion) => caminoDeTradicion(datos, segmentos, tradicion)),
  };
  writeFileSync(join(RAIZ, 'dist/datos/circulo.json'), JSON.stringify(circulo));
}

/** El texto de los documentos vinculados, que el árbol guarda como «window.… = {…};». */
function notasDelArbol() {
  const fuente = readFileSync(join(RAIZ, 'arbol/datos/notas.cache.js'), 'utf8');
  return JSON.parse(fuente.slice(fuente.indexOf('{'), fuente.lastIndexOf('}') + 1));
}

const arbol = JSON.parse(readFileSync(join(RAIZ, 'arbol/datos/posturas-creencias.json'), 'utf8'));
mkdirSync(join(RAIZ, 'dist/datos'), { recursive: true });
prepararCirculo(arbol);
const eventos = prepararEventos(arbol, notasDelArbol());
writeFileSync(join(RAIZ, 'dist/datos/eventos.js'), `window.UnidadDoctrinalEventos = ${JSON.stringify(eventos)};\n`);
const versiones = readdirSync(join(RAIZ, 'public/versiones'));
writeFileSync(join(RAIZ, 'dist/datos/versiones.json'), JSON.stringify(versiones));
const conVoz = versiones.filter((version) => existsSync(join(RAIZ, 'public/versiones', version, 'voz.json')));
writeFileSync(join(RAIZ, 'dist/datos/voces.json'), JSON.stringify(conVoz));
if (!versiones.includes('rv1602p')) {
  console.warn('Falta el texto de la RV1602P en public/versiones/rv1602p, que no se guarda en el repositorio. '
    + 'Sin él, la Biblia no tiene ninguna versión en español y se abre con la KJV.');
}
const documentos = prepararDocumentos(join(RAIZ, 'dist/documentos'));
writeFileSync(join(RAIZ, 'dist/datos/documentos.json'), JSON.stringify(documentos));
writeFileSync(join(RAIZ, 'dist/datos/revision.json'), JSON.stringify(prepararRevision(arbol, eventos, documentos)));
const { cuantas: citas, temas } = prepararCitas(join(RAIZ, 'dist/datos/citas'), arbol, documentos, join(RAIZ, 'unidad-doctrinal/documentos'));
writeFileSync(join(RAIZ, 'dist/datos/temas.json'), JSON.stringify(temas));
console.log(`Listo: el círculo de la página de inicio, ${documentos.length} documentos y ${citas} citas de la Biblia.`);
