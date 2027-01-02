/* Lo que ya se abrió se puede volver a abrir sin conexión. Con conexión siempre se pide lo más
   nuevo, así que nadie se queda con una versión anterior de la página. */
'use strict';

const GUARDADO = 'unidad-doctrinal';
const LETRAS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (evento) => evento.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (evento) => {
  const { request } = evento;
  const direccion = new URL(request.url);
  if (request.method !== 'GET' || request.headers.has('range')) return;
  if (direccion.origin !== location.origin && !LETRAS.includes(direccion.hostname)) return;
  // El audio pesa mucho, y el navegador lo pide por partes.
  if (direccion.pathname.endsWith('.mp3')) return;
  // El permiso de la NVI no deja guardar su texto.
  if (direccion.pathname.startsWith('/nvi/')) return;
  evento.respondWith(responder(evento));
});

async function responder(evento) {
  const { request } = evento;
  const guardado = await caches.open(GUARDADO);
  try {
    const respuesta = await fetch(request);
    // De otro sitio llega «opaque»: se puede usar, pero no dice si salió bien.
    if (respuesta.ok || respuesta.type === 'opaque') evento.waitUntil(guardado.put(request, respuesta.clone()).catch(() => undefined));
    return respuesta;
  } catch (error) {
    const anterior = await guardado.match(request);
    if (anterior) return anterior;
    // Un capítulo que no se había abierto usa la misma página que los demás.
    const pagina = request.mode === 'navigate' && (await paginaDe(guardado, new URL(request.url).pathname));
    if (pagina) return pagina;
    throw error;
  }
}

async function paginaDe(guardado, ruta) {
  if (!ruta.startsWith('/bible/') && ruta !== '/bible' && ruta !== '/') return null;
  for (const pedido of await guardado.keys()) {
    const { origin, pathname } = new URL(pedido.url);
    const esPagina = pathname === '/' || pathname === '/bible' || pathname.startsWith('/bible/');
    if (origin === location.origin && esPagina) return guardado.match(pedido);
  }
  return null;
}
