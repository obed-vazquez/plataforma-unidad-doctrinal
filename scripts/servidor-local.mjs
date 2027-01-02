/* Lo que «npm start» pide a otros servicios en lugar de la página, para que sus claves nunca lleguen
   al navegador. La de YouVersion se lee de «.env.local», que no se guarda en el repositorio:

     YOUVERSION_APP_KEY=…

   De la NVI solo se puede pedir un capítulo, «/nvi/JHN.3»; un versículo, «/nvi/JHN.3.16»; y buscar en
   ella, «/nvi/buscar?texto=…&sigue=…», que solo responde las citas. «/nvi/liga/JHN.3» da con qué palabra
   del original va cada una de un capítulo que ya se abrió: se calcula aquí, sin pedirle nada a YouVersion.

   Cada respuesta se queda en la memoria, nunca en el disco, el tiempo que YouVersion permite, y sirve
   para todos los que la pidan. Solo entra lo que alguien pidió: no se descarga la Biblia completa.
   Al llegar a un límite, las búsquedas siguen en lo que ya está ahí, y la respuesta dice que es parcial. */
import { existsSync, readFileSync } from 'node:fs';
import { buscarEn, consultar, literal, sinAcentos } from '../src/app/biblia/modelo/busqueda.ts';
import { Worker } from 'node:worker_threads';
import { LIBROS } from '../src/app/biblia/modelo/libros.ts';
import { soloTexto } from '../src/app/biblia/modelo/marcado.ts';
import { EN_YOUVERSION, leerYouVersion } from '../src/app/biblia/modelo/youversion.ts';

const archivo = new URL('../.env.local', import.meta.url);
const clave = existsSync(archivo) ? /^YOUVERSION_APP_KEY=["']?([^"'\r\n]+)/m.exec(readFileSync(archivo, 'utf8'))?.[1].trim() : '';
if (!clave) console.warn('Falta YOUVERSION_APP_KEY en .env.local: la NVI no se podrá leer.');

const YOUVERSION = 'https://api.youversion.com';
const NVI = 128;

/** Lo que se sabe de cada petición: `{ vence, respuesta }`, con la respuesta todavía en camino o ya recibida. */
const memoria = new Map();
/** Hasta cuándo pidió esperar YouVersion. Mientras tanto no se le pide nada. */
let espera = 0;

/** Cuánto permite conservar una respuesta, en milisegundos. Sin una cifra, nada. */
function permitido(cabeceras) {
  const reglas = cabeceras.get('cache-control') ?? '';
  if (/no-store|no-cache|private/.test(reglas)) return 0;
  const segundos = Number(/max-age=(\d+)/.exec(reglas)?.[1] ?? 0) - Number(cabeceras.get('age') ?? 0);
  return Math.max(0, segundos) * 1000;
}

async function pedir(ruta) {
  const llego = await fetch(YOUVERSION + ruta, { headers: { 'X-YVP-App-Key': clave }, signal: AbortSignal.timeout(20_000) });
  if (llego.status === 429) espera = Date.now() + (Number(llego.headers.get('retry-after')) || 60) * 1000;
  return {
    estado: llego.status,
    tipo: llego.headers.get('content-type') ?? 'text/plain',
    cuerpo: Buffer.from(await llego.arrayBuffer()),
    dura: llego.ok ? permitido(llego.headers) : 0,
  };
}

function recordar(ruta) {
  const ahora = Date.now();
  for (const [otra, { vence }] of memoria) if (vence <= ahora) memoria.delete(otra);
  const sabida = memoria.get(ruta);
  if (sabida) return sabida;
  if (espera > ahora) return { vence: 0, respuesta: Promise.resolve({ estado: 429, tipo: 'text/plain', cuerpo: Buffer.from('') }) };

  // Mientras llega también está en la memoria, para que dos personas a la vez no la pidan dos veces.
  const nueva = { vence: Infinity, respuesta: pedir(ruta) };
  memoria.set(ruta, nueva);
  nueva.respuesta.then(
    ({ dura }) => (nueva.vence = Date.now() + dura),
    () => memoria.delete(ruta),
  );
  return nueva;
}

/** Cuántas búsquedas nuevas puede hacer cada persona en una hora, para que nadie deje sin leer a los demás. */
const BUSQUEDAS = 10;
const UNA_HORA = 3_600_000;
/** Cuándo hizo cada persona las suyas de la última hora. */
const hechas = new Map();

/** Cuánto le falta para poder buscar otra vez, en milisegundos. Lo que ya está en la memoria no cuenta. */
function leFalta(persona, ruta) {
  const ahora = Date.now();
  for (const [otra, suyas] of hechas) if (suyas.at(-1) <= ahora - UNA_HORA) hechas.delete(otra);
  if (memoria.get(ruta)?.vence > ahora || espera > ahora) return 0;
  const suyas = (hechas.get(persona) ?? []).filter((cuando) => cuando > ahora - UNA_HORA);
  if (suyas.length >= BUSQUEDAS) return suyas[0] + UNA_HORA - ahora;
  hechas.set(persona, [...suyas, ahora]);
  return 0;
}

/** Cuántos versículos da una búsqueda parcial: los mismos que se ven de una completa. */
const PARCIALES = 20;

/** Los capítulos y versículos que alguien pidió en la última hora, con su texto sin marcas. */
async function enMemoria() {
  const ahora = Date.now();
  const textos = new Map();
  for (const [ruta, { vence, respuesta }] of memoria) {
    const [, capitulo] = /\/passages\/(\w{3}\.\d+)/.exec(ruta) ?? [];
    if (!capitulo || vence <= ahora || vence === Infinity) continue;
    const { estado, cuerpo } = await respuesta;
    if (estado !== 200) continue;
    leerYouVersion(JSON.parse(cuerpo.toString('utf8')).content).versiculos.forEach((versiculo, i) => {
      if (versiculo) textos.set(`${capitulo}.${i + 1}`, soloTexto(versiculo));
    });
  }
  return textos;
}

/** Cuando ya no se le puede pedir a YouVersion, se busca aquí, solo en lo que está en la memoria. */
async function buscarAqui(direccion) {
  const pedido = new URL(direccion, 'http://local').searchParams;
  const texto = (pedido.get('texto') ?? '').slice(0, 100);
  const exacta = !!pedido.get('frase');
  // Sin la frase exacta cada palabra es una expresión regular, y aquí se busca tal como se escribió.
  const consulta = consultar(exacta ? texto : literal(texto), { exacta, mayusculas: false });
  const verses = [];
  for (const [reference, suyo] of await enMemoria()) {
    if (verses.length === PARCIALES) break;
    if (buscarEn([sinAcentos(suyo)], consulta).length) verses.push({ reference, texto: suyo });
  }
  return JSON.stringify({ verses, next_page_token: null, search_instead_for: null, parcial: true });
}

const enSegundos = (falta) => Math.max(1, Math.ceil(falta / 1000));

const aYouVersion = (traducir, esBusqueda = false) => ({
  target: YOUVERSION,
  // Responde aquí mismo, así que la petición de la página nunca sigue hasta YouVersion.
  bypass: async (peticion, respuesta) => {
    // Nada de esto se queda en el disco del navegador: «X-Vence» dice cuánto puede recordarlo la página.
    const responder = (estado, cuerpo, cabeceras = {}) =>
      respuesta.writeHead(estado, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...cabeceras }).end(cuerpo);
    try {
      const ruta = traducir(peticion.url);
      const falta = esBusqueda ? leFalta(peticion.socket.remoteAddress, ruta) : 0;
      if (falta) {
        responder(200, await buscarAqui(peticion.url), { 'Retry-After': enSegundos(falta), 'X-Limite': BUSQUEDAS });
        return peticion.url;
      }
      const guardada = recordar(ruta);
      const { estado, tipo, cuerpo } = await guardada.respuesta;
      const pausa = { 'Retry-After': enSegundos(espera - Date.now()) };
      if (estado === 429 && esBusqueda) responder(200, await buscarAqui(peticion.url), pausa);
      else if (estado === 429) responder(429, '', pausa);
      else responder(estado, cuerpo, { 'Content-Type': tipo, 'X-Vence': estado === 200 ? Math.max(0, Math.floor((guardada.vence - Date.now()) / 1000)) : 0 });
    } catch {
      responder(502, '');
    }
    return peticion.url;
  },
});

/** Las ligas ya calculadas, por capítulo. No llevan nada del texto, así que no vencen con él. */
const ligas = new Map();
let calculo;

/** Con qué palabra del original va cada una del capítulo. Se calcula aparte, y solo la primera vez. */
function ligaDe(pasaje, versiculos) {
  const [suyo, capitulo] = pasaje.split('.');
  const libro = LIBROS[EN_YOUVERSION.indexOf(suyo)]?.id;
  if (!libro) return null;
  if (!calculo) {
    const pendientes = new Map();
    const aparte = new Worker(new URL('./liga-nvi.mts', import.meta.url));
    const terminar = (error) => {
      calculo = undefined;
      for (const { falla } of pendientes.values()) falla(error);
    };
    aparte.on('message', ({ llave, ligas: suyas }) => {
      const { listo, falla } = pendientes.get(llave);
      pendientes.delete(llave);
      if (suyas) listo(suyas);
      else falla(new Error(`No se pudo calcular ${llave}`));
    });
    aparte.on('error', terminar);
    aparte.on('exit', () => terminar(new Error('El cálculo se cerró')));
    aparte.unref();
    calculo = (datos) =>
      new Promise((listo, falla) => {
        pendientes.set(datos.llave, { listo, falla });
        aparte.postMessage(datos);
      });
  }
  return calculo({ llave: pasaje, libro, capitulo: +capitulo, versiculos });
}

const deCapitulo = (pasaje) => `/v1/bibles/${NVI}/passages/${pasaje}?format=html&include_headings=true&include_notes=true`;

/** Nunca le pide nada a YouVersion: el capítulo tiene que estar ya en la memoria, porque alguien lo abrió. */
const aLaLiga = {
  target: YOUVERSION,
  bypass: async (peticion, respuesta) => {
    const pasaje = peticion.url.split('/').pop();
    const responder = (estado, cuerpo = '') => respuesta.writeHead(estado, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(cuerpo);
    try {
      if (!ligas.has(pasaje)) {
        const guardada = memoria.get(deCapitulo(pasaje));
        const capitulo = guardada?.vence > Date.now() ? await guardada.respuesta : null;
        if (capitulo?.estado !== 200) {
          responder(404);
          return peticion.url;
        }
        // Mientras se calcula también está en la lista, para no calcular dos veces la misma.
        if (!ligas.has(pasaje)) ligas.set(pasaje, ligaDe(pasaje, leerYouVersion(JSON.parse(capitulo.cuerpo.toString('utf8')).content).versiculos));
      }
      responder(200, JSON.stringify(await ligas.get(pasaje)));
    } catch {
      ligas.delete(pasaje);
      responder(502);
    }
    return peticion.url;
  },
};

/**
 * De lo que se pide solo pasan el texto, hasta 100 letras, y con qué siguen los resultados. Van de 10
 * en 10: cada uno necesita otra petición para su texto, y YouVersion limita cuántas se le hacen.
 */
function busqueda(ruta) {
  const pedido = new URL(ruta, 'http://local').searchParams;
  const sigue = pedido.get('sigue');
  const consulta = new URLSearchParams({ bible_id: NVI, user_intent: 'text', page_size: 10, query: (pedido.get('texto') ?? '').slice(0, 100) });
  if (sigue) consulta.set('page_token', sigue);
  return `/v1/search-verses?${consulta}`;
}

export default clave
  ? {
      '^/nvi/[0-9A-Z]{3}(\\.[0-9]{1,3}){1,2}$': aYouVersion((ruta) => deCapitulo(ruta.split('/').pop())),
      '^/nvi/buscar\\?': aYouVersion(busqueda, true),
      '^/nvi/liga/[0-9A-Z]{3}\\.[0-9]{1,3}$': aLaLiga,
    }
  : {};
