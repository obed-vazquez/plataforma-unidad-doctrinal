/* Escribe la entrada de cada página de la aplicación con su propio título, descripción e imagen, porque
   quien arma la vista previa de un enlace lee el HTML sin ejecutar la página.
   Lo ejecuta «npm run build», después de compilar. */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PAGINAS, SITIO, datosDe } from '../src/app/plataforma/paginas.ts';

const SALIDA = fileURLToPath(new URL('../dist/plataforma/browser/', import.meta.url));
const CARPETAS = { biblia: 'bible', recursos: 'resources', revision: 'review' };

const escapar = (texto) => texto.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

/** Cambia una sola parte y falla si no está, para no publicar una página con los datos de otra. */
function cambiar(html, buscado, por) {
  if (!buscado.test(html)) throw new Error(`Falta ${buscado} en index.html.`);
  return html.replace(buscado, (_, antes, despues) => antes + por + despues);
}

const inicio = readFileSync(`${SALIDA}index.html`, 'utf8');
for (const [clave, carpeta] of Object.entries(CARPETAS)) {
  const pagina = PAGINAS[clave];
  let html = cambiar(inicio, /(<title>)[^<]*(<\/title>)/, escapar(pagina.es.titulo));
  for (const [nombre, contenido] of Object.entries(datosDe(pagina, 'es'))) {
    html = cambiar(html, new RegExp(`(<meta (?:name|property)="${nombre}" content=")[^"]*(")`), escapar(contenido));
  }
  html = html.replace(/(hreflang="[^"]*" href=")[^"?]*/g, `$1${SITIO}${pagina.direccion ?? '/'}`);
  mkdirSync(SALIDA + carpeta, { recursive: true });
  writeFileSync(`${SALIDA}${carpeta}/index.html`, html);
}
