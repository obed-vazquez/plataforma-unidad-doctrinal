/* Lo que comparten todas las páginas: direcciones, tema, idioma, tipografía y
   enlaces. Se carga en el <head>, antes de pintar, para que no destelle el otro
   tema ni el otro idioma. */
(function (global) {
  'use strict';

  var CLAVE_TEMA = 'unidad-doctrinal.tema';
  var CLAVE_IDIOMA = 'unidad-doctrinal.idioma';
  var raiz = document.documentElement;
  var avisosDeTema = [];
  var avisosDeIdioma = [];

  // Al volver con el botón Atrás manda lo que la persona eligió, no el enlace.
  var llegada = performance.getEntriesByType('navigation')[0];
  var alVolver = !!llegada && llegada.type === 'back_forward';

  /* ------------------------------------------------------ direcciones --- */

  /* Publicada, la plataforma usa dos dominios: uno para todo y otro para los
     documentos. En una computadora todo se abre desde la misma dirección. */
  var publicada = /(^|\.)whiteweb\.mx$/.test(location.hostname);
  var base = publicada ? 'https://unidad.whiteweb.mx' : '';

  var DIRECCIONES = {
    inicio: base + '/',
    docs: publicada ? 'https://doctrinal.whiteweb.mx/' : '/doctrinal/',
    arbol: base + '/tree/',
    tiempo: base + '/timeline/',
    biblia: base + '/bible',
    libros: base + '/bible-books/',
    recursos: base + '/resources',
    inspiracion: base + '/inspiration/',
    revision: base + '/review'
  };

  /* El contenido enlaza con las direcciones anteriores de cada herramienta.
     Cada una lleva a la que le corresponde, con lo que traiga después. En el
     dominio de la plataforma estaban antes los documentos, que terminan en
     «.html»: lo demás ya es una dirección de ahora. */
  var ANTERIORES = [
    [/^https?:\/\/unidad\.whiteweb\.mx\/([^?#]+\.html(?:[?#].*)?)$/, 'docs'],
    [/^https?:\/\/unidad\.whiteweb\.mx\/?(.*)$/, 'inicio'],
    [/^https?:\/\/timeline\.whiteweb\.mx\/?(.*)$/, 'tiempo'],
    [/^https?:\/\/doctrinal\.whiteweb\.mx\/recursos\/diagramas\/arbol-web\/(?:index\.html)?(.*)$/, 'arbol'],
    [/^https?:\/\/doctrinal\.whiteweb\.mx\/recursos\/diagramas\/libros-biblia\/(?:index\.html)?(.*)$/, 'libros'],
    [/^https?:\/\/doctrinal\.whiteweb\.mx\/recursos\/diagramas\/tabla-inspiracion\/(?:index\.html)?(.*)$/, 'inspiracion'],
    [/^https?:\/\/doctrinal\.whiteweb\.mx\/?(?:index\.html)?$/, 'inicio']
  ];

  function direccionNueva(href) {
    for (var i = 0; i < ANTERIORES.length; i++) {
      var partes = ANTERIORES[i][0].exec(href);
      if (partes) return DIRECCIONES[ANTERIORES[i][1]] + (partes[1] || '');
    }
    return null;
  }

  function enlaceDe(evento) {
    return evento.composedPath().find(function (nodo) {
      return nodo.tagName && nodo.tagName.toLowerCase() === 'a';
    });
  }

  function alPulsarEnlace(evento) {
    var enlace = enlaceDe(evento);
    if (!enlace || enlace.hasAttribute('data-plataforma')) return;
    var atributo = enlace.hasAttribute('href') ? 'href' : 'xlink:href';
    var href = enlace.getAttribute(atributo) || '';
    var nueva = direccionNueva(href);
    if (nueva) {
      enlace.setAttribute(atributo, nueva);
      enlace.removeAttribute('target');
    } else if (/^(https?:|mailto:)/i.test(href) && href.indexOf(location.origin) !== 0) {
      enlace.setAttribute('target', '_blank');
      enlace.setAttribute('rel', 'noopener');
    }
  }

  document.addEventListener('click', alPulsarEnlace, true);
  document.addEventListener('auxclick', alPulsarEnlace, true);

  /* ------------------------------------------------------------- tema --- */

  function temaGuardado() {
    try {
      return localStorage.getItem(CLAVE_TEMA) === 'claro' ? 'claro' : 'oscuro';
    } catch (error) {
      return 'oscuro';
    }
  }

  // Un enlace compartido puede pedir su tema, sin cambiar el que la persona eligió.
  function temaDelEnlace() {
    if (alVolver) return null;
    var pedido = new URLSearchParams(location.search).get('tema');
    return pedido === 'claro' || pedido === 'oscuro' ? pedido : null;
  }

  var tema = temaDelEnlace() || temaGuardado();

  function pintarTema() {
    raiz.setAttribute('data-tema', tema);
    // El color de la barra del teléfono, donde la página lo lleva.
    var barra = document.querySelector('meta[name="theme-color"]');
    if (barra) barra.content = tema === 'claro' ? '#FAF3E5' : '#0E1421';
  }

  function ponTema(nuevo) {
    tema = nuevo === 'claro' ? 'claro' : 'oscuro';
    try { localStorage.setItem(CLAVE_TEMA, tema); } catch (error) { /* sin almacenamiento */ }
    function cambiar() {
      pintarTema();
      avisosDeTema.forEach(function (aviso) { aviso(tema); });
    }
    if (!document.startViewTransition) return cambiar();
    /* Un tema se disuelve en el otro, y hacia el claro tarda más: los ojos ya
       están hechos a lo oscuro. Cuánto tarda lo dice barra.css. */
    var este = {};
    cambioDeTema = este;
    raiz.setAttribute('data-cambia-a', tema);
    var paso = document.startViewTransition(function () {
      cambiar();
      // Lo que cada herramienta vuelve a dibujar por su cuenta también entra en el cambio.
      return new Promise(function (listo) { setTimeout(listo, 60); });
    });
    paso.ready.catch(function () { /* se volvió a cambiar antes de terminar */ });
    paso.finished.then(function () {
      if (cambioDeTema === este) raiz.removeAttribute('data-cambia-a');
    });
  }
  var cambioDeTema = null;

  function alternarTema() { ponTema(tema === 'claro' ? 'oscuro' : 'claro'); }

  /* El tema puede cambiar en otra pestaña, o en otra herramienta antes de
     volver con el botón Atrás. */
  function sincronizarTema() {
    var guardado = temaGuardado();
    if (guardado === tema) return;
    tema = guardado;
    pintarTema();
    avisosDeTema.forEach(function (aviso) { aviso(tema); });
  }

  /* ----------------------------------------------------------- idioma --- */

  function idiomaValido(texto) {
    var idioma = String(texto || '').toLowerCase();
    return idioma === 'es' || idioma === 'en' ? idioma : null;
  }

  function idiomaGuardado() {
    try { return idiomaValido(localStorage.getItem(CLAVE_IDIOMA)); } catch (error) { return null; }
  }

  /* Un enlace puede pedir su idioma, sin cambiar el que la persona eligió. Cada
     herramienta lo escribe a su manera: ?lang=en, ?idioma=en, ?l=en, #en o
     #/…?lang=en. */
  function idiomaDelEnlace() {
    var consulta = new URLSearchParams(location.search);
    var enElHash = new URLSearchParams(location.hash.split('?')[1] || '');
    return idiomaValido(consulta.get('lang') || consulta.get('idioma') || consulta.get('l')
      || enElHash.get('lang') || location.hash.slice(1));
  }

  // La primera vez: inglés si el navegador está en inglés, y si no, español.
  function idiomaDelNavegador() {
    return /^en\b/i.test(navigator.language || '') ? 'en' : 'es';
  }

  var idioma = (alVolver && idiomaGuardado()) || idiomaDelEnlace() || idiomaGuardado() || idiomaDelNavegador();

  /* El «lang» de la página lo pone cada herramienta, según lo que tenga traducido. */
  function pintarIdioma() {
    raiz.setAttribute('data-idioma', idioma);
    pintarCabecera();
  }

  /* Lo que leen los buscadores y se ve al compartir la página: cada <meta> del
     <head> trae su texto en español y, en «data-en», en inglés. */
  function pintarCabecera() {
    document.head.querySelectorAll('meta[data-en]').forEach(function (dato) {
      if (!dato.hasAttribute('data-es')) dato.setAttribute('data-es', dato.content);
      dato.content = dato.getAttribute('data-' + idioma);
    });
  }

  function ponIdioma(nuevo) {
    idioma = nuevo === 'en' ? 'en' : 'es';
    try { localStorage.setItem(CLAVE_IDIOMA, idioma); } catch (error) { /* sin almacenamiento */ }
    pintarIdioma();
    avisosDeIdioma.forEach(function (aviso) { aviso(idioma); });
  }

  function alternarIdioma() { ponIdioma(idioma === 'en' ? 'es' : 'en'); }

  // Igual que el tema, puede cambiar en otra pestaña o en otra herramienta.
  function sincronizarIdioma() {
    var guardado = idiomaGuardado();
    if (!guardado || guardado === idioma) return;
    idioma = guardado;
    pintarIdioma();
    avisosDeIdioma.forEach(function (aviso) { aviso(idioma); });
  }

  pintarTema();
  pintarIdioma();
  addEventListener('storage', function (evento) {
    if (evento.key === CLAVE_TEMA) sincronizarTema();
    if (evento.key === CLAVE_IDIOMA) sincronizarIdioma();
  });
  addEventListener('pageshow', function (evento) {
    if (!evento.persisted) return;
    sincronizarTema();
    sincronizarIdioma();
  });

  /* ------------------------------------------------------- tipografía --- */

  /* Las herramientas miden el texto para acomodarlo, así que esperan a que la
     tipografía esté lista. Sin red siguen con la del sistema. */
  function fuentesListas() {
    var estilos = ['400 14px', '500 14px', '600 15px', '700 15px', 'italic 400 14px'];
    var cargadas = Promise.all(estilos.map(function (estilo) {
      return document.fonts.load(estilo + ' Figtree');
    })).catch(function () { /* sin red */ });
    var limite = new Promise(function (resolver) { setTimeout(resolver, 2500); });
    return Promise.race([cargadas, limite]);
  }

  /* Al poner el puntero sobre un enlace, el navegador va pidiendo esa página:
     cambiar de herramienta se siente inmediato. */
  if (global.HTMLScriptElement && HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules')) {
    var reglas = document.createElement('script');
    reglas.type = 'speculationrules';
    reglas.textContent = JSON.stringify({
      prefetch: [{ where: { href_matches: '/*' }, eagerness: 'moderate' }]
    });
    document.head.appendChild(reglas);
  }

  global.UnidadDoctrinal = {
    publicada: publicada,
    direcciones: DIRECCIONES,
    tema: function () { return tema; },
    ponTema: ponTema,
    alternarTema: alternarTema,
    alCambiarTema: function (aviso) { avisosDeTema.push(aviso); },
    idioma: function () { return idioma; },
    ponIdioma: ponIdioma,
    alternarIdioma: alternarIdioma,
    alCambiarIdioma: function (aviso) { avisosDeIdioma.push(aviso); },
    fuentesListas: fuentesListas
  };
})(window);
