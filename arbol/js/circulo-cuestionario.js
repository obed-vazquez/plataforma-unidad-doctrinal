/* El círculo del cuestionario: el árbol completo se va encendiendo con cada
   respuesta y se apagan las ramas que quedaron descartadas. */

(function (global) {
  'use strict';

  var Arbol = global.Arbol;
  var PAUSA = 260; // ms entre un tramo nuevo y el siguiente
  var DESCARTADO = 0;
  var ABIERTO = 1;
  var ENCENDIDO = 2;

  var previos = {}; // tramos que ya estaban encendidos: no se vuelven a trazar

  function t(clave, vars) { return Arbol.I18n.t(clave, vars); }

  function escapar(texto) {
    return String(texto).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  }

  /* El número de un tramo cambia si su rama se mueve; su pregunta y respuesta, no. */
  function tramoDe(s) {
    return s.pregunta ? s.pregunta + ':' + s.clave : s.eje;
  }

  /* Un tramo sigue abierto mientras ninguna respuesta lo descarte. */
  function estadosDe(lista, respuestas) {
    var estados = { 0: ENCENDIDO };
    lista.forEach(function (s) {
      var padre = estados[s.padre];
      if (!padre) {
        estados[s.i] = DESCARTADO;
      } else if (s.pregunta) {
        var respuesta = respuestas[s.pregunta];
        estados[s.i] = respuesta === s.clave ? padre : respuesta != null ? DESCARTADO : ABIERTO;
      } else {
        estados[s.i] = padre === ENCENDIDO && respuestas[s.eje] != null ? ENCENDIDO : ABIERTO;
      }
    });
    return estados;
  }

  function dibujar(lista, respuestas) {
    var estados = estadosDe(lista, respuestas);
    var camino = lista.filter(function (s) { return estados[s.i] === ENCENDIDO; });
    var finales = lista.filter(function (s) { return s.final; });
    var esPunta = function (s) { return !camino.some(function (otro) { return otro.padre === s.i; }); };

    var turno = 0;
    var turnos = {};
    camino.forEach(function (s) { if (!previos[tramoDe(s)]) turnos[s.i] = turno++; });

    var svg = '<svg viewBox="-520 -520 1040 1040" role="img" aria-label="' + t('circuloImagen') + '">'
      + '<defs><radialGradient id="circulo-nucleo"><stop offset="0" stop-color="#EDBE5B" stop-opacity=".5"/>'
      + '<stop offset=".4" stop-color="#EDBE5B" stop-opacity=".1"/><stop offset="1" stop-color="#EDBE5B" stop-opacity="0"/></radialGradient></defs>'
      + '<circle class="aro" r="506"/><circle r="270" fill="url(#circulo-nucleo)"/>';

    lista.forEach(function (s) {
      var clase = estados[s.i] === DESCARTADO ? ' descartada' : '';
      svg += '<path class="rama' + clase + '" stroke="' + s.color + '" d="' + s.d + '"/>';
      if (s.final) {
        svg += '<circle class="final' + clase + '" fill="' + s.color + '" cx="' + s.x + '" cy="' + s.y + '" r="6"/>';
      }
    });

    svg += '<g class="halo">' + camino.map(function (s) { return '<path d="' + s.d + '"/>'; }).join('') + '</g>';

    camino.forEach(function (s) {
      var nuevo = s.i in turnos;
      svg += '<path class="camino' + (nuevo ? ' nuevo' : '') + '" pathLength="1" d="' + s.d + '" style="animation-delay:'
        + (nuevo ? turnos[s.i] * PAUSA : 0) + 'ms"/>';
    });

    camino.forEach(function (s) {
      var nuevo = s.i in turnos;
      var punta = esPunta(s);
      svg += '<g class="nodo' + (nuevo ? ' nuevo' : '') + '" style="animation-delay:'
        + (nuevo ? (turnos[s.i] + 1) * PAUSA - 60 : 0) + 'ms">'
        + (punta ? '<circle class="brillo" cx="' + s.x + '" cy="' + s.y + '" r="24"/>' : '')
        + '<circle class="' + (punta ? 'punta' : 'paso') + '" cx="' + s.x + '" cy="' + s.y + '" r="' + (punta ? 12 : 7) + '"/>'
        + (s.nombre ? '<title>' + escapar(s.nombre) + '</title>' : '') + '</g>';
    });

    previos = {};
    camino.forEach(function (s) { previos[tramoDe(s)] = true; });

    return {
      svg: svg + '<circle r="30" class="brillo"/><circle r="16" class="centro"/></svg>',
      abiertos: finales.filter(function (s) { return estados[s.i] !== DESCARTADO; }).length,
      finales: finales.length
    };
  }

  function textosDe(circulo, respondidas, enReporte) {
    var cual = enReporte ? 'circuloReporte' : respondidas ? 'circuloCamino' : 'circuloVacio';
    return {
      titulo: t(cual),
      detalle: t(respondidas ? cual + 'Texto' : 'circuloVacioTexto', {
        respuestas: t(respondidas === 1 ? 'nRespuesta' : 'nRespuestas', { n: respondidas }),
        abiertos: circulo.abiertos,
        finales: circulo.finales
      })
    };
  }

  function pintar() {
    var cuestionario = document.getElementById('modo-cuestionario');
    if (!cuestionario || cuestionario.hidden || !Arbol.Estado || !Arbol.Estado.datos) return;
    var escena = cuestionario.querySelector('.quiz-escena');
    if (!escena || escena.querySelector('.quiz-circulo')) return;
    var reporte = escena.querySelector('.quiz-reporte-lateral');
    var lateral = reporte || escena.querySelector('.quiz-lateral');
    if (!lateral) return;

    var respuestas = Arbol.Estado.respuestas || {};
    var circulo = dibujar(Arbol.Circulo.segmentos(Arbol.Estado.datos, respuestas), respuestas);
    var textos = textosDe(circulo, Object.keys(respuestas).length, !!reporte);
    var tarjeta = document.createElement('section');
    tarjeta.className = 'quiz-tarjeta quiz-circulo' + (reporte ? ' grande' : '');
    tarjeta.innerHTML = '<div class="circulo">' + circulo.svg + '</div>'
      + '<div><h3>' + textos.titulo + '</h3><p>' + textos.detalle + '</p></div>';
    lateral.insertBefore(tarjeta, lateral.firstChild);
  }

  // El cuestionario se vuelve a pintar completo con cada respuesta.
  var pedido = false;
  function pedirPintura() {
    if (pedido) return;
    pedido = true;
    requestAnimationFrame(function () { pedido = false; pintar(); });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var cuestionario = document.getElementById('modo-cuestionario');
    if (!cuestionario) return;
    new MutationObserver(pedirPintura).observe(cuestionario, {
      childList: true, subtree: true, attributes: true, attributeFilter: ['hidden']
    });
  });
})(window);
