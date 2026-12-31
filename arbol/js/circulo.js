/* Geometría del círculo: el árbol completo con la raíz al centro y sus finales
   en la orilla. Sale de los mismos datos del árbol, así que cambia con ellos.
   La usan el cuestionario (en el navegador) y la página de inicio (al armar el
   sitio, con Node). */

(function (global, fabrica) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = fabrica();
  else (global.Arbol || (global.Arbol = {})).Circulo = fabrica();
})(this, function () {
  'use strict';

  var RADIO = 478;
  var GRUPOS_DE_COLOR = 13;
  var COLORES = ['#7FA8F0', '#8E8BEA', '#B58CEB', '#E08BC0', '#F09A8E', '#5FCDB8', '#62BEE6',
    '#8FCB8F', '#7FA8F0', '#B58CEB', '#5FCDB8', '#E08BC0', '#8E8BEA'];

  function punto(radio, angulo) {
    return (radio * Math.cos(angulo)).toFixed(1) + ' ' + (radio * Math.sin(angulo)).toFixed(1);
  }

  /* Convierte el grafo en un árbol: cada postura y cada pregunta aparece una
     sola vez. Si se llega a ella por varias ramas, va en la que siguieron las
     respuestas y, si no hay, en la primera donde se encuentra. */
  function armarArbol(datos, respuestas) {
    var posturasVistas = new Set();
    var preguntasVistas = new Set();
    var alcanzadas = new Set();
    Object.keys(respuestas).forEach(function (id) {
      (datos.questions[id] ? datos.questions[id].answers : []).forEach(function (respuesta) {
        if (respuesta.key === respuestas[id]) alcanzadas.add(respuesta.target_posture_id);
      });
    });

    function vaEnOtraRama(posturaId, preguntaId) {
      return !alcanzadas.has(posturaId) && datos.questions[preguntaId].origin_posture_ids
        .some(function (origen) { return alcanzadas.has(origen); });
    }

    function abrirPregunta(nodo, preguntaId) {
      preguntasVistas.add(preguntaId);
      nodo.pregunta = preguntaId;
      datos.questions[preguntaId].answers.forEach(function (respuesta) {
        var hijo = abrirPostura(respuesta.target_posture_id, nodo, preguntaId, respuesta.key);
        if (hijo) nodo.hijos.push(hijo);
      });
      return nodo;
    }

    function abrirPostura(posturaId, padre, preguntaId, clave) {
      var postura = datos.postures[posturaId];
      if (!postura || posturasVistas.has(posturaId)) return null;
      if (alcanzadas.has(posturaId) && respuestas[preguntaId] !== clave) return null;
      posturasVistas.add(posturaId);
      var nodo = { postura: posturaId, padre: padre, porPregunta: preguntaId, porRespuesta: clave, hijos: [] };
      var existentes = (postura.question_axes || []).filter(function (id) { return datos.questions[id]; });
      var ejes = existentes.filter(function (id) {
        return !preguntasVistas.has(id) && !vaEnOtraRama(posturaId, id);
      });
      var converge = existentes.some(function (id) {
        return ejes.indexOf(id) < 0 && datos.questions[id].origin_posture_ids.length > 1;
      });
      if (ejes.length === 1 && !converge) return abrirPregunta(nodo, ejes[0]);
      // Con varios ejes, cada pregunta es una rama aparte.
      ejes.forEach(function (id) { preguntasVistas.add(id); });
      ejes.forEach(function (id) { nodo.hijos.push(abrirPregunta({ padre: nodo, hijos: [] }, id)); });
      return nodo;
    }

    return abrirPostura(datos.root_postures[0], null, null, null);
  }

  /* Reparte los finales en la orilla y coloca a cada padre en medio de sus hijos. */
  function acomodar(raiz) {
    var todos = [];
    var finales = [];

    (function bajar(nodo, nivel) {
      nodo.nivel = nivel;
      todos.push(nodo);
      nodo.hijos.forEach(function (hijo) { bajar(hijo, nivel + 1); });
      if (!nodo.hijos.length) finales.push(nodo);
    })(raiz, 0);

    finales.forEach(function (nodo, i) {
      nodo.angulo = Math.PI * 0.5 + (i + 0.5) / finales.length * Math.PI * 2;
    });

    (function subir(nodo) {
      nodo.alto = 0;
      nodo.finales = nodo.hijos.length ? 0 : 1;
      if (!nodo.hijos.length) return;
      nodo.hijos.forEach(subir);
      nodo.angulo = (nodo.hijos[0].angulo + nodo.hijos[nodo.hijos.length - 1].angulo) / 2;
      nodo.alto = 1 + Math.max.apply(null, nodo.hijos.map(function (hijo) { return hijo.alto; }));
      nodo.finales = nodo.hijos.reduce(function (suma, hijo) { return suma + hijo.finales; }, 0);
    })(raiz);

    todos.forEach(function (nodo, i) {
      nodo.i = i;
      nodo.radio = nodo.nivel ? RADIO * Math.pow(nodo.nivel / (nodo.nivel + nodo.alto), 0.86) : 0;
    });
    return todos;
  }

  /* Parte el árbol en ramas grandes, cada una con su color. */
  function colorear(raiz) {
    var grupos = [raiz];
    while (grupos.length < GRUPOS_DE_COLOR) {
      grupos.sort(function (a, b) { return b.finales - a.finales; });
      if (!grupos[0].hijos.length) break;
      var mayor = grupos.shift();
      grupos = grupos.concat(mayor.hijos);
    }
    grupos = grupos.filter(function (nodo) { return nodo.finales > 1; })
      .sort(function (a, b) { return a.angulo - b.angulo; });
    (function pintar(nodo, heredado) {
      var propio = grupos.indexOf(nodo);
      nodo.grupo = propio >= 0 ? propio : heredado;
      nodo.hijos.forEach(function (hijo) { pintar(hijo, nodo.grupo); });
    })(raiz, -1);
  }

  /* Del padre al hijo: un arco a la altura del padre, un codo redondeado y la recta. */
  function trazar(nodo) {
    var padre = nodo.padre;
    var sentido = nodo.angulo > padre.angulo ? 1 : -1;
    var giro = Math.abs(nodo.angulo - padre.angulo);
    var d = 'M' + punto(padre.radio, padre.angulo);
    if (padre.radio < 1 || giro < 0.004) return d + 'L' + punto(nodo.radio, nodo.angulo);

    var arco = giro * padre.radio;
    var codo = Math.min(arco * 0.92, (nodo.radio - padre.radio) * 0.62, 54);
    if (arco - codo > 0.5) {
      var r = padre.radio.toFixed(1);
      d += 'A' + r + ' ' + r + ' 0 ' + (giro - codo / padre.radio > Math.PI ? 1 : 0) + ' '
        + (sentido > 0 ? 1 : 0) + ' ' + punto(padre.radio, nodo.angulo - sentido * codo / padre.radio);
    }
    return d + 'Q' + punto(padre.radio + codo * 0.06, nodo.angulo) + ' '
      + punto(padre.radio + codo, nodo.angulo) + 'L' + punto(nodo.radio, nodo.angulo);
  }

  /* Un segmento por cada nodo, menos la raíz:
       i, padre           su número y el del nodo del que sale
       pregunta, clave    la respuesta que lleva a él
       eje                en su lugar, la pregunta que abre una rama aparte
       d, x, y            su trazo y dónde termina
     `respuestas` ({ preguntaId: clave }) es opcional. */
  function segmentos(datos, respuestas) {
    var raiz = armarArbol(datos, respuestas || {});
    var todos = acomodar(raiz);
    colorear(raiz);
    return todos.slice(1).map(function (nodo) {
      var fin = punto(nodo.radio, nodo.angulo).split(' ').map(Number);
      var postura = nodo.postura && datos.postures[nodo.postura];
      return {
        i: nodo.i,
        padre: nodo.padre.i,
        pregunta: nodo.porPregunta || null,
        clave: nodo.porRespuesta || null,
        eje: nodo.porPregunta ? null : nodo.pregunta,
        nivel: nodo.nivel,
        x: fin[0],
        y: fin[1],
        d: trazar(nodo),
        final: !nodo.hijos.length,
        color: COLORES[(nodo.grupo + 1) % COLORES.length],
        nombre: postura && !postura.is_unnamed ? postura.label.replace(/[*~]/g, '') : ''
      };
    });
  }

  /* Los segmentos que se encienden con unas respuestas ({ preguntaId: clave }). */
  function encendidos(lista, respuestas) {
    var prendidos = { 0: true };
    return lista.filter(function (s) {
      var si = prendidos[s.padre] && (s.pregunta
        ? respuestas[s.pregunta] === s.clave
        : respuestas[s.eje] != null);
      if (si) prendidos[s.i] = true;
      return si;
    });
  }

  /* Cómo se llega a cada postura: { posturaId: [{ pregunta, clave }] }. */
  function llegadas(datos) {
    var mapa = {};
    Object.keys(datos.questions).forEach(function (id) {
      datos.questions[id].answers.forEach(function (respuesta) {
        (mapa[respuesta.target_posture_id] || (mapa[respuesta.target_posture_id] = []))
          .push({ pregunta: id, clave: respuesta.key });
      });
    });
    return mapa;
  }

  /* Las respuestas que llevan de la raíz a una postura, en orden. */
  function camino(datos, posturaId, mapa) {
    var pasos = [];
    var vistas = new Set();
    var actual = posturaId;
    while (mapa[actual] && !vistas.has(actual)) {
      vistas.add(actual);
      pasos.unshift(mapa[actual][0]);
      actual = datos.questions[mapa[actual][0].pregunta].origin_posture_ids[0];
    }
    return pasos;
  }

  /* Las respuestas de una tradición, según las posturas donde está anotada. */
  function respuestasDeTradicion(datos, nombre) {
    var mapa = llegadas(datos);
    var respuestas = {};
    Object.keys(datos.postures).forEach(function (posturaId) {
      (datos.postures[posturaId].traditions || []).forEach(function (tradicion) {
        if (tradicion.is_note || tradicion.name.replace(/\*/g, '') !== nombre) return;
        var via = (tradicion.via || []).map(function (v) {
          return { pregunta: v.question_id, clave: v.answer_key };
        });
        (via.length ? via : mapa[posturaId].slice(0, 1)).forEach(function (paso) {
          camino(datos, datos.questions[paso.pregunta].origin_posture_ids[0], mapa).forEach(function (previo) {
            if (respuestas[previo.pregunta] == null) respuestas[previo.pregunta] = previo.clave;
          });
          respuestas[paso.pregunta] = paso.clave;
        });
      });
    });
    return respuestas;
  }

  return {
    segmentos: segmentos,
    encendidos: encendidos,
    respuestasDeTradicion: respuestasDeTradicion
  };
});
