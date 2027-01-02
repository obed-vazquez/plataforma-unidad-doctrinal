/* Toma los documentos como los entrega la sincronización con Google Docs y les
   pone el menú, el tema y las direcciones de la plataforma. No los modifica: el
   resultado se escribe en otra carpeta. */
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { colorearDocumento } from './colores.mjs';

const ORIGEN = fileURLToPath(new URL('../documentos/', import.meta.url));
const COMPLEMENTOS = fileURLToPath(new URL('../complementos/', import.meta.url));
// El original en Google Docs de los documentos que no lo enlazan en su título.
const ORIGINALES = JSON.parse(readFileSync(new URL('../datos/originales.json', import.meta.url), 'utf8'));
const SITIO = 'https://doctrinal.whiteweb.mx/';
// Solo los documentos cambiaron de dirección; el resto de ese sitio es la plataforma.
const DOCUMENTO_ANTERIOR = /https:\/\/unidad\.whiteweb\.mx\/([^"'<>\s]*\.html)/g;
const DIRECCION_PROPIA = /((?:canonical" href|og:url" content)=")https:\/\/unidad\.whiteweb\.mx\//g;
const IMAGEN = 'https://unidad.whiteweb.mx/imagenes/compartir/docs';

const FUENTES = 'https://fonts.googleapis.com/css2?family=Figtree:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap';

/** Lo que se agrega al <head>: los datos para compartirlo, la tipografía, la barra de la plataforma y los
    estilos. */
function cabecera(estilos, raiz, idioma) {
  return `<meta property="og:locale" content="${idioma === 'en' ? 'en_US' : 'es_MX'}">
<meta property="og:image" content="${IMAGEN}-${idioma}.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/svg+xml" href="/compartido/favicon.svg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FUENTES}">
<script src="/compartido/plataforma.js"></script>
<script src="/compartido/iconos.js"></script>
<script src="/compartido/menu.js"></script>
<script src="/compartido/atras.js"></script>
<script src="/compartido/ajustes.js"></script>
<script defer src="/compartido/rotulos.js"></script>
<link rel="manifest" href="/aplicacion.webmanifest">
${estilos}
<link rel="stylesheet" href="/compartido/barra.css">
<link rel="stylesheet" href="${raiz}documento.css">
<script src="${raiz}buscador.js"></script>
</head>`;
}

const BARRA_ANTERIOR =
  /<div class="ud-nav-vault" style="[^"]*"><nav-vault([^>]*)><\/nav-vault><\/div>/g;

/** A quien tiene la plataforma en el otro idioma se le avisa que el documento no está en el suyo. */
const SIN_TRADUCIR = {
  es: '<p class="ud-sin-traducir" lang="en">This document is only available in Spanish for now.</p>',
  en: '<p class="ud-sin-traducir" lang="es">Este documento solo está en inglés por ahora.</p>',
};

/** El menú, con el documento superior si lo hay, el buscador y los ajustes. */
function barra(atributos, idioma) {
  const subir = /\ssubir="[^"]*"/.exec(atributos)?.[0] ?? '';
  const titulo = /\ssubir-titulo="[^"]*"/.exec(atributos)?.[0] ?? '';
  return `<div class="ud-barra flota difumina"><ud-menu actual="docs"${subir}${titulo}></ud-menu><div class="ud-derecha"><div class="ud-grupo ud-propios"><button type="button" class="ud-boton ud-buscar"></button></div><ud-ajustes></ud-ajustes></div></div>
${SIN_TRADUCIR[idioma]}`;
}

/** Google Docs envuelve cada enlace externo; aquí queda la dirección directa. */
function enlacesDirectos(html) {
  return html.replace(/https:\/\/www\.google\.com\/url\?q=(.*?)&amp;sa=D&amp;[^"]*/g, (_, direccion) =>
    decodeURIComponent(direccion).replace(/&(?!amp;)/g, '&amp;').replace(/"/g, '%22'));
}

const LETRAS = {
  lt: '<', gt: '>', quot: '"', amp: '&', nbsp: ' ', ldquo: '“', rdquo: '”', lsquo: '‘', rsquo: '’', laquo: '«', raquo: '»',
  mdash: '—', ndash: '–', hellip: '…', iexcl: '¡', iquest: '¿', middot: '·', bull: '•', ordf: 'ª', ordm: 'º', deg: '°',
  rarr: '→', larr: '←', shy: '',
};
const ACENTOS = { acute: '\u0301', grave: '\u0300', uml: '\u0308', tilde: '\u0303', circ: '\u0302', cedil: '\u0327' };

function textoPlano(html) {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&([a-z])(acute|grave|uml|tilde|circ|cedil);/gi, (_, letra, acento) => (letra + ACENTOS[acento]).normalize('NFC'))
    .replace(/&(#x?[\da-f]+|\w+);/gi, (entidad, clave) => {
      if (clave[0] !== '#') return LETRAS[clave] ?? entidad;
      return String.fromCodePoint(/^#x/i.test(clave) ? parseInt(clave.slice(2), 16) : Number(clave.slice(1)));
    })
    .replace(/\s+/g, ' ')
    .trim();
}

const PREGUNTAS = /<section class="ud-preguntas"[\s\S]*?<\/section>/;

/** Lo que se lee del documento, sin su cuadro de preguntas. */
function cuerpoDe(original) {
  return textoPlano(original.replace(/^[\s\S]*?<\/head>/, '').replace(PREGUNTAS, '').replace(/<(script|style)[\s\S]*?<\/\1>/g, ''));
}

/** Cada párrafo, título o celda de lo que se lee, en su orden. Las letras de una palabra pueden venir en varias etiquetas. */
export function enBloques(original) {
  const cuerpo = original
    .replace(/^[\s\S]*?<\/head>/, '')
    .replace(PREGUNTAS, '')
    .replace(/<(script|style)[\s\S]*?<\/\1>/g, '');
  return cuerpo
    .split(/(?=<(?:p|li|h[1-6]|td|th|div|tr|ul|ol|table)\b)|<\/(?:p|li|h[1-6]|td|th|div|tr|ul|ol|table)>|<br\s*\/?>/i)
    .map((parte) => ({ titulo: /^<h[1-6]\b/i.test(parte), texto: textoPlano(parte.replace(/<[^>]+>/g, '')) }))
    .filter(({ texto }) => texto);
}

const DE_ESPANOL =/(?<!\p{L})(de|la|el|que|en|los|las|del|por|con|una|para|es|se|no)(?!\p{L})/giu;
const DE_INGLES = /(?<!\p{L})(the|of|and|to|in|that|is|for|with|was|it|as|this|are)(?!\p{L})/giu;

/** El idioma en que está escrito, por las palabras más comunes de cada uno. */
function idiomaDe(cuerpo) {
  const cuantas = (palabras) => (cuerpo.match(palabras) ?? []).length;
  return cuantas(DE_INGLES) > cuantas(DE_ESPANOL) ? 'en' : 'es';
}

const simple = (texto) =>
  textoPlano(texto).normalize('NFD').replace(/\p{Mn}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/** Los enlaces a otra parte del mismo documento que se quedaron sin destino. Si el título al que se refieren
    se reconoce, vuelven a llevar a él; si no, queda su texto sin enlace. Devuelve cuántos se quitaron. */
function repararEnlaces(html) {
  const destinos = new Set([...html.matchAll(/\s(?:id|name)="([^"]+)"/g)].map(([, id]) => id));
  const titulos = [...html.matchAll(/<h[1-6]\b[^>]*>([\s\S]*?)<\/h[1-6]>/g)]
    .map((encontrado) => ({ en: encontrado.index, etiqueta: encontrado[0].slice(0, encontrado[0].indexOf('>') + 1), texto: simple(encontrado[1]) }));
  const cambios = [];
  let quitados = 0;
  for (const enlace of html.matchAll(/<a\b[^>]*href="#([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)) {
    const [todo, destino, contenido] = enlace;
    if (destinos.has(destino) || destino.startsWith(':~:')) continue;
    const buscado = simple(contenido);
    const parecidos = titulos.filter(({ texto }) => texto === simple(destino) || (buscado && texto === buscado));
    if (parecidos.length === 1) {
      const [titulo] = parecidos;
      titulo.id ??= /\sid="([^"]+)"/.exec(titulo.etiqueta)?.[1];
      if (!titulo.id) {
        titulo.id = `ud-parte-${titulos.indexOf(titulo) + 1}`;
        cambios.push({ en: titulo.en + 3, largo: 0, por: ` id="${titulo.id}"` });
      }
      cambios.push({ en: enlace.index, largo: todo.length, por: todo.replace(`href="#${destino}"`, () => `href="#${titulo.id}"`) });
    } else {
      cambios.push({ en: enlace.index, largo: todo.length, por: `<span class="ud-sin-enlace">${contenido}</span>` });
      quitados++;
    }
  }
  const reparado = cambios.sort((a, b) => b.en - a.en)
    .reduce((texto, { en, largo, por }) => texto.slice(0, en) + por + texto.slice(en + largo), html);
  return { html: reparado, quitados };
}

const MARGEN = 15;

/** Algunos documentos no tienen margen izquierdo y su texto quedaría pegado a la orilla. */
function conMargen(etiqueta) {
  return etiqueta.replace(/(padding:(?:[\d.]+pt ){3})([\d.]+)pt/, (_, otros, izquierdo) => `${otros}${Math.max(MARGEN, izquierdo)}pt`);
}

/** El enlace al original, después del título, en los documentos que no lo traen. */
function enlaceAlOriginal(ruta) {
  const id = ORIGINALES[ruta];
  if (!id) return '';
  const nombre = 'Abrir el original en Google Docs';
  return `<a class="ud-docs" href="https://docs.google.com/document/d/${id}/edit" title="${nombre}" aria-label="${nombre}">↗ Docs</a>`;
}

function prepararDocumento(original, { ruta, idioma }) {
  const raiz = '../'.repeat(ruta.split('/').length - 1);
  const { html, estilos } = colorearDocumento(enlacesDirectos(original));
  return html
    .replace(/<html\b[^>]*>/, (etiqueta) => etiqueta.replace(/lang="[^"]*"/, `lang="${idioma}"`))
    .replace(/<body\b[^>]*>/, conMargen)
    .replace(/<script src="[^"]*nav-vault\.js"[^>]*><\/script>/g, '')
    .replace(BARRA_ANTERIOR, (_, atributos) => barra(atributos, idioma))
    .replace(PREGUNTAS, (seccion) => (idioma === 'en' ? seccion.replace('Preguntas que responde este documento', 'Questions this document answers') : seccion))
    .replace(/(<h1 class="ud-titulo"[\s\S]*?)(<\/h1>)/, (_, titulo, cierre) => titulo + enlaceAlOriginal(ruta) + cierre)
    .replace(DOCUMENTO_ANTERIOR, (_, documento) => SITIO + documento)
    .replace(DIRECCION_PROPIA, (_, atributo) => atributo + SITIO)
    .replace('</head>', () => cabecera(estilos, raiz, idioma));
}

// Los índices, las plantillas y los procesos internos no llevan preguntas.
const SIN_PREGUNTAS = /[ií]ndice|plantilla|template|proces|gu[ií]a de uso|\btips\b/i;
const PALABRAS_PARA_PREGUNTAS = 150;
const PALABRAS_DE_UN_VACIO = 20;

/** Lo que se sabe de un documento: el título, la ruta, el idioma si no es español, las preguntas que
    responde, si queda fuera de los buscadores y qué necesita atención. */
function fichaDe(original, ruta, sinDestino) {
  const preguntas = [...(PREGUNTAS.exec(original)?.[0] ?? '').matchAll(/<li>([\s\S]*?)<\/li>/g)]
    .map(([, pregunta]) => textoPlano(pregunta));
  const cuerpo = cuerpoDe(original);
  const palabras = cuerpo.split(' ').length;
  const titulo = textoPlano(/<title>([^<]*)/.exec(original)?.[1] ?? '') || basename(ruta, '.html');
  const idioma = idiomaDe(cuerpo);
  const atencion = [];
  if (/^(untitled|sin t[ií]tulo|documento sin)/i.test(titulo)) atencion.push('titulo');
  if (palabras < PALABRAS_DE_UN_VACIO) atencion.push('vacio');
  if (!preguntas.length && palabras >= PALABRAS_PARA_PREGUNTAS && !SIN_PREGUNTAS.test(ruta)) atencion.push('preguntas');
  if (sinDestino) atencion.push('enlaces');
  return {
    titulo,
    ruta,
    ...(idioma !== 'es' && { idioma }),
    ...(preguntas.length && { preguntas }),
    ...(/<meta name="robots" content="[^"]*noindex/.test(original) && { fuera: true }),
    ...(atencion.length && { atencion }),
  };
}

/** Dos documentos que se llaman igual quizá son el mismo. */
function marcarIguales(lista) {
  const propios = lista.filter(({ ruta }) => !SIN_PREGUNTAS.test(ruta));
  const porTitulo = Map.groupBy(propios, ({ titulo }) => titulo.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, ''));
  for (const iguales of porTitulo.values()) {
    if (iguales.length < 2) continue;
    for (const ficha of iguales) (ficha.atencion ??= []).push('repetido');
  }
}

/** Devuelve la ficha de cada documento. El índice de entrada no es un documento: es el mismo
    «Compilado Unidad Doctrinal». */
export function prepararDocumentos(destino) {
  rmSync(destino, { recursive: true, force: true });
  mkdirSync(destino, { recursive: true });

  const documentos = readdirSync(ORIGEN, { recursive: true })
    .filter((ruta) => ruta.endsWith('.html')).map((ruta) => ruta.split(sep).join('/'));
  const perdido = Object.keys(ORIGINALES).find((ruta) => !documentos.includes(ruta));
  if (perdido) throw new Error(`originales.json tiene un documento que no existe: «${perdido}».`);
  const fichas = documentos.map((ruta) => {
    const salida = join(destino, ruta);
    const { html, quitados } = repararEnlaces(readFileSync(join(ORIGEN, ruta), 'utf8'));
    const ficha = fichaDe(html, ruta, quitados);
    mkdirSync(dirname(salida), { recursive: true });
    writeFileSync(salida, prepararDocumento(html, { ruta, idioma: ficha.idioma ?? 'es' }));
    return ficha;
  }).filter(({ ruta }) => ruta !== 'index.html');
  marcarIguales(fichas);
  for (const archivo of readdirSync(COMPLEMENTOS)) {
    copyFileSync(join(COMPLEMENTOS, archivo), join(destino, archivo));
  }
  return fichas;
}
