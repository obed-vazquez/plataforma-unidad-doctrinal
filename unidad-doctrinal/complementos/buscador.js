/* Buscador de documentos. Muestra dónde aparece lo escrito en el documento abierto y
   qué otros documentos lo tienen en su título o en las preguntas que responden, sin
   distinguir acentos ni mayúsculas. Se abre con su botón de la barra, con Ctrl + F,
   con «/» o con Ctrl + K. */
(function (global) {
  'use strict';

  var UD = global.UnidadDoctrinal;
  // Los documentos están en carpetas; este archivo, en la raíz de todas.
  var RAIZ = new URL('.', document.currentScript.src).href;
  var ACTUAL = decodeURI(location.href.split(/[?#]/)[0]).slice(decodeURI(RAIZ).length);
  var PRIMERAS = 5;

  var TEXTOS = {
    es: {
      buscar: 'Buscar', titulo: 'Buscar en los documentos (Ctrl+F)', campo: 'Una palabra, un tema o una pregunta…', cerrar: 'Cerrar',
      preguntas: 'Algunas preguntas', aqui: 'En este documento', otros: 'Otros documentos', mas: 'Ver los {n}',
      nadaAqui: 'No aparece en este documento.', nada: 'Ningún otro documento tiene esas palabras en su título ni en sus preguntas.',
      otroIdioma: 'En inglés', fallo: 'No se pudo cargar la lista de documentos.'
    },
    en: {
      buscar: 'Search', titulo: 'Search the documents (Ctrl+F)', campo: 'A word, a subject or a question…', cerrar: 'Close',
      preguntas: 'Some questions', aqui: 'In this document', otros: 'Other documents', mas: 'See all {n}',
      nadaAqui: 'It is not in this document.', nada: 'No other document has those words in its title or its questions. Most of them are in Spanish.',
      otroIdioma: 'In English', fallo: 'The list of documents could not be loaded.'
    }
  };

  var LUPA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0zM15.2 15.2 20.5 20.5"/></svg>';
  var EQUIS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';

  var cuadro, campo, resultados, documentos, muestra, fallo, bloques, lugares, todos;

  function t(clave, n) { return TEXTOS[UD.idioma()][clave].replace('{n}', n); }

  function escapar(texto) {
    return texto.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* Una letra por cada letra, para poder marcar en el original lo que se encontró. */
  function sinAcentos(texto) {
    return Array.from(texto.normalize('NFC'), function (letra) {
      return (letra.normalize('NFD').replace(/[\u0300-\u036f]/g, '') || letra).charAt(0).toLowerCase();
    }).join('');
  }

  function marcar(texto, palabras) {
    var letras = Array.from(texto.normalize('NFC'));
    var plano = sinAcentos(texto);
    var marcadas = [];
    palabras.forEach(function (palabra) {
      for (var i = plano.indexOf(palabra); i !== -1; i = plano.indexOf(palabra, i + 1)) {
        for (var j = i; j < i + palabra.length; j++) marcadas[j] = true;
      }
    });
    return letras.map(function (letra, i) {
      return (marcadas[i] && !marcadas[i - 1] ? '<mark>' : '') + escapar(letra) + (marcadas[i] && !marcadas[i + 1] ? '</mark>' : '');
    }).join('');
  }

  /* ------------------------------------------------ en este documento --- */

  var LETRAS = {};

  /* La letra sin acento ni mayúscula. Un acento escrito aparte no es una letra. */
  function letraSimple(letra) {
    if (LETRAS[letra] === undefined) {
      LETRAS[letra] = /\s/.test(letra) ? ' ' : letra.normalize('NFD').replace(/[\u0300-\u036f]/g, '').charAt(0).toLowerCase();
    }
    return LETRAS[letra];
  }

  /* Pasa por las letras de un párrafo, que pueden estar repartidas en varios formatos.
     Los espacios seguidos cuentan como uno. */
  function recorrer(nodos, cada) {
    var anterior = ' ';
    nodos.forEach(function (nodo) {
      for (var i = 0; i < nodo.data.length; i++) {
        var letra = letraSimple(nodo.data.charAt(i));
        if (!letra || (letra === ' ' && anterior === ' ')) continue;
        cada(letra, nodo, i);
        anterior = letra;
      }
    });
  }

  function leerDocumento() {
    var parrafos = new Map();
    var paseo = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, function (nodo) {
      return nodo.parentElement.closest('.ud-barra, .ud-sin-traducir, dialog, script, style') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
    });
    while (paseo.nextNode()) {
      var parrafo = paseo.currentNode.parentElement.closest('p, li, h1, h2, h3, h4, h5, h6, td, th, strong[style*="block"], div, body');
      if (!parrafos.has(parrafo)) parrafos.set(parrafo, []);
      parrafos.get(parrafo).push(paseo.currentNode);
    }
    return Array.from(parrafos.values(), function (nodos) {
      var plano = [];
      recorrer(nodos, function (letra) { plano.push(letra); });
      return { nodos: nodos, plano: plano.join('') };
    }).filter(function (bloque) { return bloque.plano.trim(); });
  }

  /* Los párrafos donde aparece la frase, en el orden del documento. */
  function buscarAqui(frase) {
    if (frase.length < 2) return [];
    bloques = bloques || leerDocumento();
    return bloques.map(function (bloque) { return { bloque: bloque, en: bloque.plano.indexOf(frase), largo: frase.length }; })
      .filter(function (lugar) { return lugar.en !== -1; });
  }

  /* Un renglón del párrafo, desde un poco antes de lo encontrado. */
  function fragmento(lugar, frase) {
    var letras = [];
    recorrer(lugar.bloque.nodos, function (letra, nodo, i) { letras.push(letra === ' ' ? ' ' : nodo.data.charAt(i)); });
    var desde = lugar.en < 50 ? 0 : lugar.bloque.plano.lastIndexOf(' ', lugar.en - 36) + 1;
    var hasta = desde + 170;
    return (desde ? '…' : '') + marcar(letras.slice(desde, hasta).join(''), [frase]) + (hasta < letras.length ? '…' : '');
  }

  function rangoDe(lugar) {
    var rango = document.createRange();
    var n = 0;
    recorrer(lugar.bloque.nodos, function (letra, nodo, i) {
      if (n === lugar.en) rango.setStart(nodo, i);
      if (n === lugar.en + lugar.largo - 1) rango.setEnd(nodo, i + 1);
      n++;
    });
    return rango;
  }

  function resaltar(rango) {
    if (global.CSS && CSS.highlights) {
      if (rango) CSS.highlights.set('ud-encontrado', new Highlight(rango));
      else CSS.highlights.delete('ud-encontrado');
    } else {
      getSelection().removeAllRanges();
      if (rango) getSelection().addRange(rango);
    }
  }

  function irA(lugar) {
    var rango = rangoDe(lugar);
    cuadro.close();
    resaltar(rango);
    var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    scrollTo({ top: scrollY + rango.getBoundingClientRect().top - innerHeight / 3, behavior: quieto ? 'auto' : 'smooth' });
  }

  /* ------------------------------------------------- otros documentos --- */

  function cargar() {
    return fetch('/datos/documentos.json').then(function (respuesta) {
      if (!respuesta.ok) throw new Error('HTTP ' + respuesta.status);
      return respuesta.json();
    }).then(function (lista) {
      documentos = lista.filter(function (d) { return d.ruta !== ACTUAL; }).map(function (d) {
        var preguntas = d.preguntas || [];
        return {
          titulo: d.titulo, ruta: d.ruta, ingles: d.idioma === 'en', preguntas: preguntas,
          seccion: d.ruta.split('/').slice(0, -1).join(' › '),
          plano: sinAcentos(d.titulo), planas: preguntas.map(sinAcentos)
        };
      });
    });
  }

  function buscar(palabras) {
    function tiene(texto) { return palabras.every(function (p) { return texto.indexOf(p) !== -1; }); }
    return documentos.map(function (d) {
      var enTitulo = tiene(d.plano);
      return { d: d, enTitulo: enTitulo, pregunta: enTitulo ? undefined : d.preguntas[d.planas.findIndex(tiene)] };
    }).filter(function (r) { return r.enTitulo || r.pregunta; })
      .sort(function (a, b) {
        return b.enTitulo - a.enTitulo
          || (b.d.plano.indexOf(palabras[0]) === 0) - (a.d.plano.indexOf(palabras[0]) === 0)
          || a.d.titulo.localeCompare(b.d.titulo, 'es');
      });
  }

  function enlace(d, pregunta, palabras) {
    var detalle = (d.ingles ? [t('otroIdioma')] : []).concat(d.seccion || []).join(' · ');
    return '<li><a href="' + escapar(RAIZ + d.ruta.split('/').map(encodeURIComponent).join('/')) + '">'
      + (pregunta ? '<b>' + marcar(pregunta, palabras) + '</b><span>' + escapar(d.titulo) + '</span>'
        : '<b>' + marcar(d.titulo, palabras) + '</b>')
      + (detalle ? '<small>' + escapar(detalle) + '</small>' : '') + '</a></li>';
  }

  /* Antes de escribir: la pregunta principal de unos cuantos documentos. */
  function preguntasDeMuestra() {
    if (!documentos) return '';
    if (!muestra) {
      muestra = documentos.filter(function (d) { return d.preguntas.length; })
        .map(function (d) { return { d: d, orden: Math.random() }; })
        .sort(function (a, b) { return a.orden - b.orden; }).slice(0, 6);
    }
    return '<h3>' + t('preguntas') + '</h3><ul>' + muestra.map(function (m) {
      return enlace(m.d, m.d.preguntas[0], []);
    }).join('') + '</ul>';
  }

  // Al escribir una pregunta, las palabras de enlace no cuentan.
  var DE_ENLACE = / (a|al|con|de|del|el|en|es|la|las|lo|los|o|para|por|que|se|si|su|un|una|y) /;

  function palabrasDe(texto) {
    var todas = sinAcentos(texto).split(/[^a-z0-9]+/).filter(Boolean);
    var propias = todas.filter(function (palabra) { return !DE_ENLACE.test(' ' + palabra + ' '); });
    return propias.length ? propias : todas;
  }

  /* ------------------------------------------------------------ cuadro --- */

  function titulo(clave, cuantos) {
    return '<h3>' + t(clave) + (cuantos ? ' <i>' + cuantos + '</i>' : '') + '</h3>';
  }

  function deEsteDocumento(frase) {
    lugares = buscarAqui(frase);
    if (!lugares.length) return frase.length < 2 ? '' : titulo('aqui') + '<p>' + t('nadaAqui') + '</p>';
    var visibles = todos ? lugares : lugares.slice(0, PRIMERAS);
    return titulo('aqui', lugares.length) + '<ul>' + visibles.map(function (lugar, i) {
      return '<li><button type="button" data-lugar="' + i + '"><span>' + fragmento(lugar, frase) + '</span></button></li>';
    }).join('') + '</ul>' + (visibles.length < lugares.length
      ? '<button type="button" class="ud-buscador-mas">' + t('mas', lugares.length) + '</button>' : '');
  }

  function deLosOtros(palabras) {
    if (!documentos) return '';
    var encontrados = palabras.length ? buscar(palabras) : [];
    return titulo('otros', encontrados.length) + (encontrados.length
      ? '<ul>' + encontrados.map(function (r) { return enlace(r.d, r.pregunta, palabras); }).join('') + '</ul>'
      : '<p>' + t('nada') + '</p>');
  }

  function pintar() {
    var frase = sinAcentos(campo.value).trim().replace(/\s+/g, ' ');
    resultados.innerHTML = (frase ? deEsteDocumento(frase) + deLosOtros(palabrasDe(frase)) : preguntasDeMuestra())
      + (fallo ? '<p>' + t('fallo') + '</p>' : '');
  }

  function mostrar() {
    pintar();
    if (documentos || fallo) return;
    cargar().catch(function () { fallo = true; }).then(pintar);
  }

  /* Con las flechas se pasa del campo a los resultados y de regreso. */
  function alTeclear(evento) {
    var paso = { ArrowDown: 1, ArrowUp: -1 }[evento.key];
    var opciones = Array.from(resultados.querySelectorAll('a, button'));
    if (paso && opciones.length) {
      evento.preventDefault();
      (opciones[opciones.indexOf(document.activeElement) + paso] || campo).focus();
    } else if (evento.key === 'Enter' && document.activeElement === campo && campo.value.trim() && opciones[0]) {
      evento.preventDefault();
      opciones[0].click();
    }
  }

  function alElegir(evento) {
    var boton = evento.target.closest('button');
    if (!boton) return;
    if (boton.dataset.lugar) { irA(lugares[boton.dataset.lugar]); return; }
    todos = true;
    pintar();
    resultados.querySelectorAll('button')[PRIMERAS].focus();
  }

  function armar() {
    cuadro = document.createElement('dialog');
    cuadro.className = 'ud-buscador';
    cuadro.innerHTML = '<div class="ud-buscador-campo">' + LUPA + '<input type="search" autocomplete="off" spellcheck="false">'
      + '<button type="button" class="ud-boton">' + EQUIS + '</button></div><div class="ud-buscador-lista"></div>';
    campo = cuadro.querySelector('input');
    resultados = cuadro.querySelector('.ud-buscador-lista');
    campo.addEventListener('input', function () {
      todos = false;
      mostrar();
      resultados.scrollTop = 0;
    });
    resultados.addEventListener('click', alElegir);
    cuadro.addEventListener('keydown', alTeclear);
    cuadro.querySelector('button').addEventListener('click', function () { cuadro.close(); });
    // Tocar fuera del cuadro lo cierra.
    cuadro.addEventListener('pointerdown', function (evento) { if (evento.target === cuadro) cuadro.close(); });
    document.body.appendChild(cuadro);
  }

  function rotular() {
    var boton = document.querySelector('.ud-buscar');
    boton.title = t('titulo');
    boton.innerHTML = LUPA + '<span class="ud-rotulo">' + t('buscar') + '</span>';
    boton.setAttribute('aria-label', t('titulo'));
    if (!cuadro) return;
    cuadro.setAttribute('aria-label', t('titulo'));
    campo.placeholder = t('campo');
    cuadro.querySelector('button').title = t('cerrar');
    cuadro.querySelector('button').setAttribute('aria-label', t('cerrar'));
    if (cuadro.open) mostrar();
  }

  function abrir() {
    if (!cuadro) { armar(); rotular(); }
    if (!cuadro.open) {
      resaltar(null);
      fallo = false;
      mostrar();
      cuadro.showModal();
    }
    campo.focus();
    campo.select();
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelector('.ud-buscar').addEventListener('click', abrir);
    rotular();
    UD.alCambiarIdioma(rotular);
  });
  document.addEventListener('keydown', function (evento) {
    var conControl = (evento.ctrlKey || evento.metaKey) && !evento.altKey && !evento.shiftKey;
    var enCampo = /^(INPUT|TEXTAREA|SELECT)$/.test(evento.target.tagName);
    if (conControl ? !/^[fk]$/i.test(evento.key) : evento.key !== '/' || enCampo) return;
    evento.preventDefault();
    abrir();
  });
})(window);
