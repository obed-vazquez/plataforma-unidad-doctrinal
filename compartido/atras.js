/* El botón de regresar cierra primero lo que está abierto, y solo sin nada abierto
   va a la página anterior.

   Cada cosa que se abre agrega un paso al historial del navegador, con la misma
   dirección. Regresar lo gasta, y aquí se convierte en cerrar. Si se cierra de
   otra forma, su paso se quita.

     var soltar = UD.atras.usar();   la página empieza a decir qué tiene abierto
     UD.atras.hay([cerrar, …])       cómo se cierra cada cosa, de la de abajo a la de encima
     UD.atras.poner(direccion)       cambia la dirección sin agregar un paso
     UD.atras.alAbrir(abrir)         abre otra dirección sin dejar en medio esos pasos
     UD.atras.limpiar()              al volver de otra página a uno de esos pasos
     UD.atras.salir(si)              se va a otra página: los pasos se quedan como están
     soltar();                       la página se va

   En las páginas que no lo usan, cierra la lista de herramientas (menu.js).
   Se carga antes que las aplicaciones de Angular, para atender antes que su
   enrutador. */
(function (global) {
  'use strict';

  var UD = global.UnidadDoctrinal;
  var historial = global.history;
  // Si el navegador no avisa que ya se movió, no se espera más que esto. En milisegundos.
  var SIN_AVISO = 500;

  var pila = nueva();       // de qué visita a la página es un paso, para no confundirlo con los de otra
  var usada = false;        // una página dice qué tiene abierto
  var abiertas = [];
  var puestos = 0;          // cuántos pasos se han agregado por ellas
  var moviendo = null;      // se está regresando por cuenta de la página: ese aviso no es de la persona
  var abriendo = false;
  var saliendo = false;     // se va a otra página: moverse en el historial lo cancelaría
  var ultima = '';          // la dirección de ahora; al regresar, el navegador ya muestra la del otro paso

  function nueva() { return Math.random().toString(36).slice(2); }

  function marcado(capa) { return Object.assign({}, historial.state, { pila: pila, capa: capa }); }

  function poner(direccion) {
    historial.replaceState(historial.state, '', direccion);
    ultima = global.location.href;
  }

  function hay(cierran) {
    abiertas = cierran;
    ajustar();
  }

  function ajustar() {
    if (moviendo || abriendo || saliendo) return;
    var sobran = puestos - abiertas.length;
    if (sobran > 0) { retroceder(sobran).then(ajustar); return; }
    if (!sobran) return;
    ultima = global.location.href;
    if (!puestos) historial.replaceState(marcado(0), '');
    while (puestos < abiertas.length) historial.pushState(marcado(++puestos), '', ultima);
  }

  function retroceder(pasos) {
    return new Promise(function (resolver) {
      ultima = global.location.href;
      var espera = setTimeout(function () { moviendo(); }, SIN_AVISO);
      moviendo = function () {
        clearTimeout(espera);
        moviendo = null;
        puestos = Math.max(0, puestos - pasos);
        // El paso al que se llegó tiene la dirección de cuando se abrió la cosa.
        poner(ultima);
        resolver();
      };
      historial.go(-pasos);
    });
  }

  function alAbrir(abrir) {
    abriendo = true;
    var seguir = function () {
      if (moviendo) return new Promise(function (r) { setTimeout(r, 20); }).then(seguir);
      return puestos ? retroceder(puestos) : null;
    };
    var terminar = function () { abriendo = false; ajustar(); };
    return Promise.resolve(seguir()).then(abrir).then(terminar, function (error) { terminar(); throw error; });
  }

  function salir(si) { saliendo = si; }

  // Se llegó al paso de algo que ya no está abierto: se sigue hasta el de la página.
  function limpiar() {
    var paso = historial.state || {};
    if (paso.capa && paso.pila !== pila && !moviendo) retroceder(paso.capa).then(ajustar);
  }

  global.addEventListener('popstate', function (evento) {
    if (moviendo) {
      evento.stopImmediatePropagation();
      moviendo();
      return;
    }
    var paso = evento.state || {};
    var capa = paso.capa || 0;
    if (paso.pila !== pila) {
      // Otra página, u otro lugar de esta.
      puestos = 0;
      if (capa && !usada) setTimeout(limpiar, 300);
      return;
    }
    if (capa === puestos) return;
    evento.stopImmediatePropagation();
    // Hacia adelante no se vuelve a abrir lo que se cerró.
    if (capa > puestos) { puestos = capa; ajustar(); return; }
    var cierran = abiertas.slice(capa, puestos).reverse();
    puestos = capa;
    poner(ultima);
    cierran.forEach(function (cerrar) { cerrar(); });
  }, true);

  function usar() {
    var mia = pila = nueva();
    usada = true;
    saliendo = false;
    abiertas = [];
    puestos = 0;
    return function () {
      if (pila !== mia) return;
      pila = nueva();
      usada = false;
      abiertas = [];
      puestos = 0;
    };
  }

  document.addEventListener('ud-lista', function (evento) {
    if (usada) return;
    var menu = evento.target;
    hay(evento.detail.abierta ? [function () { menu.abrir(false); }] : []);
  });
  global.addEventListener('pageshow', function () {
    saliendo = false;
    if (usada) ajustar();
    else limpiar();
  });

  UD.atras = { usar: usar, hay: hay, poner: poner, alAbrir: alAbrir, limpiar: limpiar, salir: salir };
})(window);
