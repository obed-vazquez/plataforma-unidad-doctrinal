/* Los cambios al árbol como propuestas: lo que se envía desde Edición, lo que ya
   es oficial y lo que se revisa. Enviar, los límites y los estados son de toda la
   plataforma (compartido/propuestas.js); aquí se dice cómo se aplica un cambio
   al árbol, cómo se lee y cómo se marca.

   Una propuesta del árbol lleva operaciones de js/edits.js. En su resumen, el
   «nodo» de cada cambio es «p:P6» (una postura), «q:Q8» (una pregunta),
   «a:Q8.A» (una respuesta) o «u:P3>Q8» (la unión de una postura y una pregunta). */
(function (global) {
  'use strict';

  var Arbol = global.Arbol || (global.Arbol = {});
  var Edits = Arbol.Edits;
  var tienda = global.UnidadDoctrinal && global.UnidadDoctrinal.propuestas;

  var app = null;            // lo que presta js/app.js
  var original = null;       // el árbol sin ningún cambio
  var capas = null;          // { oficial, base }, hasta que algo cambie
  var revisada = null;       // { propuesta, vista } mientras se revisa
  var corrigiendo = null;    // id de la propuesta que se corrige
  var interrumpido = null;   // el borrador que esa corrección interrumpió
  var barra = null;

  function t(clave, vars) { return Arbol.I18n.t(clave, vars); }

  /* ----------------------------------------------------- textos del árbol --- */

  function pregunta(datos, id) { return datos.questions[id]; }
  function postura(datos, id) { return datos.postures[id]; }

  function respuesta(datos, qid, clave) {
    var q = pregunta(datos, qid);
    return (q && (q.answers || []).filter(function (r) { return r.key === clave; })[0]) || null;
  }

  // Un texto del contenido en los dos idiomas, según esos datos.
  function dos(datos, clave, texto) {
    texto = texto || '';
    return { es: texto, en: Arbol.I18n.enIngles(clave, texto, datos) };
  }

  function igual(valor) { return { es: valor || '', en: valor || '' }; }

  function nombreDe(datos, pid) {
    var p = postura(datos, pid);
    if (!p) return igual('');
    if (p.is_unnamed) return sinNombre(datos, pid);
    return dos(datos, 'p.' + pid + '.label', p.label);
  }

  // Una postura sin nombre se reconoce por la respuesta que lleva a ella.
  function sinNombre(datos, pid) {
    var r = null;
    var de = Object.keys(datos.questions).filter(function (qid) {
      return (datos.questions[qid].answers || []).some(function (una) {
        if (una.target_posture_id === pid) r = r || una;
        return una.target_posture_id === pid;
      });
    })[0];
    if (!r || !r.label) return { es: '(sin nombre)', en: '(unnamed)' };
    var texto = dos(datos, 'a.' + de + '.' + r.key + '.label', r.label);
    return { es: 'Sin nombre, respuesta «' + texto.es + '»', en: 'Unnamed, answer “' + texto.en + '”' };
  }

  function preguntaCorta(datos, qid) {
    var q = pregunta(datos, qid);
    if (!q) return igual('');
    if (q.colloquial_hint) return dos(datos, 'q.' + qid + '.coloquial', q.colloquial_hint);
    if (q.formal_text) return dos(datos, 'q.' + qid + '.formal', q.formal_text);
    return { es: '(sin texto)', en: '(no text)' };
  }

  function unir(a, medio, b) { return { es: a.es + medio + b.es, en: a.en + medio + b.en }; }

  function titulosDe(enlaces) {
    return igual((enlaces || []).map(function (e) { return e.label || e.target; }).filter(Boolean).join(' · '));
  }

  function eventosDe(ids) {
    function en(idioma) {
      return (ids || []).map(function (id) { return Arbol.Analisis.tituloDeEvento(id, idioma); }).join(' · ');
    }
    return { es: en('es'), en: en('en') };
  }

  function visible(entidad) {
    return entidad && (entidad.hidden ? { es: 'Oculta', en: 'Hidden' } : { es: 'Visible', en: 'Visible' });
  }

  /* La postura, la pregunta o la respuesta que nombra un nodo. */
  function entidadDe(datos, nodo) {
    var id = nodo.slice(2);
    if (nodo.charAt(0) === 'p') return postura(datos, id) || null;
    if (nodo.charAt(0) === 'q') return pregunta(datos, id) || null;
    return respuesta(datos, id.split('.')[0], id.split('.')[1]);
  }

  /* Lo que dice un campo de un nodo, o null si ese nodo ya no existe. */
  function leer(datos, nodo, campo) {
    if (campo === 'visible') return visible(entidadDe(datos, nodo));
    var id = nodo.slice(2);
    if (nodo.charAt(0) === 'p') {
      var p = postura(datos, id);
      if (!p) return null;
      if (campo === 'nombre') return p.is_unnamed ? igual('') : dos(datos, 'p.' + id + '.label', p.label);
      if (campo === 'religiones') return igual(Edits.valorTradiciones(p));
      if (campo === 'documentos') return titulosDe(p.wikilinks);
      if (campo === 'eventos') return eventosDe(p.timeline_events);
    }
    if (nodo.charAt(0) === 'q') {
      var q = pregunta(datos, id);
      if (!q) return null;
      if (campo === 'formal') return dos(datos, 'q.' + id + '.formal', q.formal_text);
      if (campo === 'coloquial') return dos(datos, 'q.' + id + '.coloquial', q.colloquial_hint);
      if (campo === 'documentos') return titulosDe(q.wikilinks);
      if (campo === 'eventos') return eventosDe(q.timeline_events);
    }
    if (nodo.charAt(0) === 'a') {
      var partes = id.split('.');
      var r = respuesta(datos, partes[0], partes[1]);
      if (!r) return null;
      if (campo === 'respuesta') return dos(datos, 'q.' + id + '.label', r.label);
      if (campo === 'aclaracion') return dos(datos, 'q.' + id + '.gloss', r.gloss);
      if (campo === 'lleva') return nombreDe(datos, r.target_posture_id);
    }
    return undefined;
  }

  /* ------------------------------------------------- comparar dos árboles --- */

  /* Un texto que solo cambió en un idioma se muestra en ese idioma. */
  function campoDe(campo, antes, despues) {
    if (antes.es === despues.es && antes.en === despues.en) return null;
    if (antes.es !== despues.es && antes.en === antes.es && despues.en === despues.es) {
      return { campo: campo, antes: antes.es, despues: despues.es };
    }
    // En inglés queda el texto nuevo tal como se escribió, sin traducir.
    if (antes.es !== despues.es && despues.en === despues.es) {
      return { campo: campo, antes: antes.es, despues: despues.es };
    }
    if (antes.es === despues.es) return { campo: campo, antes: antes.en, despues: despues.en };
    return { campo: campo, antes: antes, despues: despues };
  }

  function camposDe(antes, despues, nodo, campos) {
    var salida = campos.map(function (campo) {
      var a = antes ? leer(antes, nodo, campo) : igual('');
      return campoDe(campo, a || igual(''), leer(despues, nodo, campo));
    });
    // Lo nuevo nace visible: solo se dice si se oculta.
    salida.push(campoDe('visible', (antes && leer(antes, nodo, 'visible')) || visible({}), leer(despues, nodo, 'visible')));
    return salida.filter(Boolean);
  }

  var DE_POSTURA = ['nombre', 'religiones', 'documentos', 'eventos'];
  var DE_PREGUNTA = ['formal', 'coloquial', 'documentos', 'eventos'];
  var DE_RESPUESTA = ['respuesta', 'aclaracion', 'lleva'];

  function comparar(antes, despues) {
    var salida = [];
    function agregar(tipo, que, titulo, nodo, campos) {
      salida.push({ tipo: tipo, que: que, titulo: titulo, nodo: nodo, campos: campos || [] });
    }
    function dato(campo, valor) { return { campo: campo, antes: '', despues: valor }; }

    Object.keys(despues.questions).forEach(function (qid) {
      var nueva = !antes.questions[qid];
      var q = despues.questions[qid];
      if (nueva) {
        agregar('agregado', 'pregunta', preguntaCorta(despues, qid), 'q:' + qid,
          (q.origin_posture_ids || []).map(function (pid) { return dato('desde', nombreDe(despues, pid)); })
            .concat(camposDe(null, despues, 'q:' + qid, DE_PREGUNTA)));
      } else {
        var campos = camposDe(antes, despues, 'q:' + qid, DE_PREGUNTA);
        if (campos.length) agregar('cambiado', 'pregunta', preguntaCorta(antes, qid), 'q:' + qid, campos);
        var de = antes.questions[qid].origin_posture_ids || [];
        var a = q.origin_posture_ids || [];
        a.forEach(function (pid) {
          if (de.indexOf(pid) !== -1) return;
          agregar('agregado', 'union', unir(nombreDe(despues, pid), ' → ', preguntaCorta(despues, qid)), 'u:' + pid + '>' + qid);
        });
        de.forEach(function (pid) {
          if (a.indexOf(pid) !== -1 || !despues.postures[pid]) return;
          agregar('quitado', 'union', unir(nombreDe(antes, pid), ' → ', preguntaCorta(antes, qid)), 'u:' + pid + '>' + qid);
        });
      }

      (q.answers || []).forEach(function (r) {
        var nodo = 'a:' + qid + '.' + r.key;
        var pid = r.target_posture_id;
        if (!antes.postures[pid] && despues.postures[pid]) {
          agregar('agregado', 'postura', nombreDe(despues, pid), 'p:' + pid,
            [dato('pregunta', preguntaCorta(despues, qid))]
              .concat(camposDe(null, despues, nodo, ['respuesta', 'aclaracion']))
              .concat(camposDe(null, despues, 'p:' + pid, ['religiones', 'documentos', 'eventos'])));
          return;
        }
        if (nueva || !respuesta(antes, qid, r.key)) {
          agregar('agregado', 'respuesta', preguntaCorta(despues, qid), nodo, camposDe(null, despues, nodo, DE_RESPUESTA));
          return;
        }
        // Si solo cambió el nombre de la postura a la que lleva, ya se dice en la postura.
        var mismaPostura = respuesta(antes, qid, r.key).target_posture_id === pid;
        var cambios = camposDe(antes, despues, nodo, mismaPostura ? ['respuesta', 'aclaracion'] : DE_RESPUESTA);
        if (cambios.length) agregar('cambiado', 'respuesta', preguntaCorta(antes, qid), nodo, cambios);
      });
      if (nueva) return;
      (antes.questions[qid].answers || []).forEach(function (r) {
        if (respuesta(despues, qid, r.key) || !despues.postures[r.target_posture_id]) return;
        var nodo = 'a:' + qid + '.' + r.key;
        agregar('quitado', 'respuesta', preguntaCorta(antes, qid), nodo, DE_RESPUESTA.map(function (campo) {
          return { campo: campo, antes: leer(antes, nodo, campo), despues: '' };
        }).filter(function (campo) { return campo.antes.es; }));
      });
    });

    Object.keys(despues.postures).forEach(function (pid) {
      if (!antes.postures[pid]) return;
      var campos = camposDe(antes, despues, 'p:' + pid, DE_POSTURA);
      if (campos.length) agregar('cambiado', 'postura', nombreDe(antes, pid), 'p:' + pid, campos);
    });
    Object.keys(antes.questions).forEach(function (qid) {
      if (!despues.questions[qid]) agregar('quitado', 'pregunta', preguntaCorta(antes, qid), 'q:' + qid);
    });
    Object.keys(antes.postures).forEach(function (pid) {
      if (!despues.postures[pid]) agregar('quitado', 'postura', nombreDe(antes, pid), 'p:' + pid);
    });

    // Una postura con varias entradas nuevas se anuncia una sola vez.
    var vistos = {};
    return salida.filter(function (cambio) {
      if (vistos[cambio.nodo]) return false;
      vistos[cambio.nodo] = true;
      return true;
    });
  }

  /* --------------------------------------------------- las capas del árbol --- */

  function conOperaciones(datos, operaciones) {
    var salida = Edits.aplicar(datos, { ops: operaciones });
    salida.has_local_edits = false;
    return salida;
  }

  function marcar(datos, cambios, marca) {
    datos.marcas = datos.marcas || {};
    cambios.forEach(function (cambio) {
      // De lo que cambia se guarda cómo dice la otra versión, para señalar las palabras.
      var otra = {};
      if (cambio.tipo === 'cambiado') {
        cambio.campos.forEach(function (campo) {
          otra[campo.campo] = marca.tipo === 'hoy' ? campo.despues : campo.antes;
        });
      }
      datos.marcas[cambio.nodo] = {
        tipo: marca.tipo, autor: marca.autor, propuesta: marca.id, cambio: cambio.tipo, otra: otra
      };
    });
  }

  function esQuitado(cambio) { return cambio.tipo === 'quitado'; }
  function quita(op) { return /^remove/.test(op.op); }

  function calcularCapas() {
    if (capas) return capas;
    var guardadas = tienda.capas('arbol');
    var oficial = original;
    guardadas.oficiales.forEach(function (p) { oficial = conOperaciones(oficial, p.cambios); });
    var base = oficial;
    guardadas.marcadas.forEach(function (p) {
      if (p.id === corrigiendo) return;
      var antes = base;
      var publicada = p.estado === 'publicada';
      base = conOperaciones(antes, p.cambios);
      var cambios = comparar(antes, base);
      // Lo que una publicada quiere borrar se queda en su lugar, marcado: si no
      // se viera, nadie sabría que se está proponiendo.
      if (publicada && cambios.some(esQuitado)) {
        base = conOperaciones(antes, p.cambios.filter(function (op) { return !quita(op); }));
        cambios = comparar(antes, base).concat(cambios.filter(esQuitado));
      }
      marcar(base, cambios, { tipo: publicada ? 'publicada' : 'enviada', autor: p.nombre, id: p.id });
    });
    capas = { oficial: oficial, base: base };
    return capas;
  }

  /* ------------------------------------------------------------ lo oculto --- */

  function hayOcultos(datos) {
    return Object.keys(datos.postures).some(function (pid) { return datos.postures[pid].hidden; })
      || Object.keys(datos.questions).some(function (qid) {
        return datos.questions[qid].hidden || (datos.questions[qid].answers || []).some(function (r) { return r.hidden; });
      });
  }

  /* Lo oculto y lo que solo cuelga de ello, con los nombres de una propuesta. */
  function ocultosDe(datos) {
    var ocultos = {};
    if (!hayOcultos(datos)) return ocultos;
    function recorrer(todo) {
      var vistos = {};
      function visitar(pid) {
        var p = datos.postures[pid];
        if (!p || vistos['p:' + pid] || (p.hidden && !todo)) return;
        vistos['p:' + pid] = true;
        (p.question_axes || []).forEach(function (qid) {
          var q = datos.questions[qid];
          if (!q || vistos['q:' + qid] || (q.hidden && !todo)) return;
          vistos['q:' + qid] = true;
          (q.answers || []).forEach(function (r) {
            if (r.hidden && !todo) return;
            vistos['a:' + qid + '.' + r.key] = true;
            visitar(r.target_posture_id);
          });
        });
      }
      (datos.root_postures || []).forEach(visitar);
      return vistos;
    }
    var publico = recorrer(false);
    Object.keys(recorrer(true)).forEach(function (nodo) { if (!publico[nodo]) ocultos[nodo] = true; });
    return ocultos;
  }

  /* Quien administra ve lo oculto solo en Edición y al revisar una propuesta. En
     las demás vistas, y para los demás, es como si no existiera. */
  function alPublico(datos) {
    var ocultos = ocultosDe(datos);
    var claves = Object.keys(ocultos);
    if (!claves.length) return datos;
    if (tienda.revisando() && (revisada || Arbol.Estado.divulgacion === 'edicion')) {
      datos.ocultos = ocultos;
      return datos;
    }
    return sinOcultos(datos, claves);
  }

  function sinOcultos(datos, ocultos) {
    function de(clase) {
      return ocultos.filter(function (n) { return n.charAt(0) === clase; }).map(function (n) { return n.slice(2); });
    }
    var salida = conOperaciones(datos, de('a').map(function (id) {
      return { op: 'removeAnswer', questionId: id.split('.')[0], key: id.split('.')[1] };
    }).concat({ op: 'removeSubtree', postureIds: de('p'), questionIds: de('q') }));
    salida.has_local_edits = datos.has_local_edits;
    return salida;
  }

  /* El árbol como lo ve esta persona, con su borrador encima. */
  function datos(edits) {
    return tienda ? alPublico(conTodo(edits)) : Edits.aplicar(original, edits);
  }

  function conTodo(edits) {
    var actuales = calcularCapas();
    if (!revisada) return Edits.aplicar(actuales.base, edits);
    // Lo propio que aún no se envía también se ve al revisar: quien edita y luego
    // compara espera encontrar sus cambios junto a los demás.
    var antes = actuales.oficial;
    var despues = conOperaciones(antes, revisada.propuesta.cambios);
    var cambios = comparar(antes, despues);
    var conLoPropio = edits.ops.length ? conOperaciones(despues, edits.ops) : despues;
    var propios = edits.ops.length ? comparar(despues, conLoPropio) : [];
    if (revisada.vista === 'hoy') {
      antes = JSON.parse(JSON.stringify(antes));
      marcar(antes, cambios.concat(propios).filter(function (c) { return c.tipo !== 'agregado'; }), { tipo: 'hoy' });
      return antes;
    }
    marcar(conLoPropio, cambios, { tipo: 'revision' });
    marcar(conLoPropio, propios, { tipo: 'borrador' });
    return conLoPropio;
  }

  function borrador() {
    if (!app.edits().ops.length) return [];
    return comparar(calcularCapas().base, Edits.aplicar(calcularCapas().base, app.edits()));
  }

  /* Mientras se escribe el árbol no se vuelve a dibujar, pero la barra ya cuenta
     el cambio, también al pasar de un campo a otro sin salir de la edición. */
  var esperaBarra = null;
  function alEscribir() {
    if (!barra) return;
    global.clearTimeout(esperaBarra);
    esperaBarra = global.setTimeout(function () { barra.refrescar(); }, 250);
  }

  /* Pone al día las marcas del borrador y la barra. */
  function alPintar(datosVistos) {
    if (!tienda || !barra) return;
    if (!revisada) {
      var base = calcularCapas().base.marcas || {};
      datosVistos.marcas = {};
      Object.keys(base).forEach(function (nodo) { datosVistos.marcas[nodo] = base[nodo]; });
      marcar(datosVistos, borrador(), { tipo: 'borrador' });
    }
    barra.refrescar();
  }

  // El dibujo del sello, en 24 × 24: un más, un lápiz y un menos.
  var TRAZO_DE_SELLO = {
    agregado: 'M12 6v12M6 12h12',
    cambiado: 'M5.5 18.5h3.2L18 9.2a2.1 2.1 0 0 0-3-3L5.5 15.4z',
    quitado: 'M7 12h10'
  };

  var TEXTO_DE_MARCA = {
    revision: { agregado: 'marcaNueva', cambiado: 'marcaConCambio', quitado: 'marcaConCambio' },
    hoy: { cambiado: 'marcaHoy', quitado: 'marcaBorraria' },
    publicada: { quitado: 'marcaProponeBorrar' }
  };

  /* La marca de una tarjeta del lienzo, o null: la de su postura o su pregunta y,
     si no tienen, la de una respuesta o unión que cambió en ella. */
  function marcaDe(nodo, datosVistos) {
    var marcas = datosVistos && datosVistos.marcas;
    if (!marcas) return null;
    var suClave = nodo.posturaId && marcas['p:' + nodo.posturaId] ? 'p:' + nodo.posturaId : 'q:' + nodo.preguntaId;
    var marca = marcas[suClave];
    if (!marca && nodo.preguntaId) {
      Object.keys(marcas).some(function (clave) {
        var suya = clave.indexOf('a:' + nodo.preguntaId + '.') === 0
          || (clave.charAt(0) === 'u' && clave.split('>')[1] === nodo.preguntaId);
        if (suya) { marca = Object.assign({}, marcas[clave], { cambio: 'cambiado' }); suClave = clave; }
        return suya;
      });
    }
    return marca ? dicha(marca, suClave) : null;
  }

  // Lo que se dice de una marca: su leyenda, su detalle y de qué propuesta es.
  function dicha(marca, suClave) {
    var publicada = marca.tipo === 'publicada';
    var seBorraria = publicada && marca.cambio === 'quitado';
    var clave = (TEXTO_DE_MARCA[marca.tipo] || {})[marca.cambio]
      || (marca.tipo === 'borrador' ? (tienda.revisando() ? 'marcaSinGuardar' : 'marcaSinEnviar')
        : marca.tipo === 'enviada' ? 'marcaEnviada' : 'marcaPublicada');
    return {
      tipo: marca.tipo,
      cambio: marca.cambio,
      // Al tocar el sello se abre la lista donde está ese cambio: la de su propuesta
      // o la del borrador.
      propuesta: publicada || marca.tipo === 'enviada' ? marca.propuesta : marca.tipo === 'borrador' ? 'borrador' : null,
      de: suClave,
      // Lo propio que aún no se envía se reconoce por el borde y el sello.
      texto: marca.tipo === 'borrador' ? '' : t(clave),
      detalle: publicada ? t(seBorraria ? 'marcaProponeBorrarPor' : 'marcaPublicadaPor', { nombre: marca.autor || t('anonimo') })
        : marca.tipo === 'enviada' ? t('marcaEnviadaEspera') : t(clave)
    };
  }

  /* Fuera del lienzo (el Cuestionario, su reporte, Creencias y Comparar), lo que no
     es oficial lleva el mismo sello junto a su texto. `que` es { posturaId },
     { preguntaId } o { preguntaId, clave } si es una respuesta. */
  function marcaFuera(que) {
    var datosVistos = Arbol.Estado && Arbol.Estado.datos;
    if (!que.clave) return marcaDe(que, datosVistos);
    var marcas = (datosVistos && datosVistos.marcas) || {};
    var suya = 'a:' + que.preguntaId + '.' + que.clave;
    if (!marcas[suya]) {
      // Una respuesta que llega o se va con su postura se anuncia en la postura.
      var respuestaVista = respuesta(datosVistos, que.preguntaId, que.clave);
      suya = 'p:' + (respuestaVista || {}).target_posture_id;
      if (!marcas[suya] || marcas[suya].cambio === 'cambiado') return null;
    }
    return dicha(marcas[suya], suya);
  }

  function sello(que) {
    var marca = marcaFuera(que);
    if (!marca) return '';
    var detalle = marca.detalle.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    return ' <span class="sello-junto" title="' + detalle + '">'
      + (marca.texto ? '<span class="ud-sello-texto ' + marca.cambio + '">' + marca.texto + '</span>' : '')
      + '<span class="ud-sello ' + marca.cambio + (marca.tipo === 'enviada' ? ' enviado' : '') + '" role="img" aria-label="' + detalle + '">'
      + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + TRAZO_DE_SELLO[marca.cambio] + '"/></svg></span></span>';
  }

  // Lo mismo, donde solo cabe texto: lo que se copia o se descarga de Comparar.
  function leyenda(que) {
    var marca = marcaFuera(que);
    return marca ? marca.texto || marca.detalle : '';
  }

  /* Lo nuevo de una propuesta en espera o publicada no se edita ni recibe nada
     dentro hasta que se decida: así ninguna propuesta depende de otra que quizá
     no se apruebe. */
  function fijo(nodo) {
    // Lo que se revisa no se edita: para cambiarlo está «Corregir».
    if (revisada) return true;
    var marca = tienda && (calcularCapas().base.marcas || {})[nodo];
    return !!marca && marca.cambio === 'agregado' && (marca.tipo === 'enviada' || marca.tipo === 'publicada');
  }

  function tarjetaFija(nodo) {
    return fijo(nodo.posturaId ? 'p:' + nodo.posturaId : 'q:' + nodo.preguntaId);
  }

  function lineaFija(arista, grafo) {
    if (arista.tipo === 'control') return false;
    var desde = grafo.nodos.get(arista.desde) || {};
    var hasta = grafo.nodos.get(arista.hasta) || {};
    return arista.tipo === 'respuesta'
      ? fijo('a:' + arista.preguntaId + '.' + arista.clave) || fijo('p:' + hasta.posturaId)
      : fijo('u:' + desde.posturaId + '>' + hasta.preguntaId) || fijo('q:' + hasta.preguntaId);
  }

  function ocultoAntes(nodo) {
    var entidad = entidadDe(calcularCapas().base, nodo);
    return !!(entidad && entidad.hidden);
  }

  /* Cómo dice ese campo en la otra versión, o null si no cambió. Los nodos se
     nombran como en el resumen de una propuesta. */
  function otraVersion(nodo, campo, datosVistos) {
    var marca = datosVistos && datosVistos.marcas && datosVistos.marcas[nodo];
    if (!marca || !marca.otra || !(campo in marca.otra)) return null;
    var valor = marca.otra[campo];
    return (valor && typeof valor === 'object' ? valor[Arbol.I18n.idioma] || valor.es : valor) || '';
  }

  /* Los campos que cambiaron en una tarjeta, para saber si hay que repintarla. */
  function camposMarcados(nodo, datosVistos) {
    var marcas = (datosVistos && datosVistos.marcas) || {};
    return Object.keys(marcas).filter(function (clave) {
      return clave === 'p:' + nodo.posturaId || clave === 'q:' + nodo.preguntaId
        || clave.indexOf('a:' + nodo.preguntaId + '.') === 0;
    }).map(function (clave) { return clave + JSON.stringify(marcas[clave]); }).join();
  }

  /* Lo que cambió en una línea: «agregado», «cambiado», «quitado» o null. */
  function cambioDeLinea(arista, datosVistos, grafo) {
    var marcas = datosVistos && datosVistos.marcas;
    if (!marcas || arista.tipo === 'control') return null;
    var desde = grafo.nodos.get(arista.desde) || {};
    var hasta = grafo.nodos.get(arista.hasta) || {};
    var marca = arista.tipo === 'respuesta'
      ? marcas['a:' + arista.preguntaId + '.' + arista.clave]
      : marcas['u:' + desde.posturaId + '>' + hasta.preguntaId];
    if (marca) return marca.cambio;
    marca = marcas['p:' + hasta.posturaId] || marcas['q:' + hasta.preguntaId];
    return marca && marca.cambio !== 'cambiado' ? marca.cambio : null;
  }

  /* ----------------------------------------- partes de un borrador o propuesta --- */

  function nodoDeTexto(clave) {
    var partes = clave.split('.');
    return partes.length > 3 ? 'a:' + partes[1] + '.' + partes[2] : partes[0] + ':' + partes[1];
  }

  /* Lo que crea una operación, y lo que nombra sin crearlo. */
  function crea(op) {
    if (op.op === 'addQuestion') return op.id;
    if (op.op === 'addAnswer') return op.postureId;
    return null;
  }

  function nombra(op, id) {
    var texto = JSON.stringify(op.op === 'setText' ? op.clave.split('.')
      : op.op === 'setHidden' ? op.nodo.slice(2).split('.') : op);
    return texto.indexOf('"' + id + '"') !== -1;
  }

  /* Las operaciones que producen un cambio. Al quitar una postura o una pregunta
     nueva se va también lo que se colgó de ella. */
  function sinCambio(ops, cambio) {
    var id = cambio.nodo.slice(2);
    var clase = cambio.nodo.charAt(0);
    var partes = id.split(clase === 'u' ? '>' : '.');
    var fuera = ops.filter(function (op) {
      if (op.op === 'setHidden') return op.nodo === cambio.nodo;
      if (clase === 'p' || clase === 'q') {
        if (cambio.tipo === 'agregado') return crea(op) === id;
        if (cambio.tipo === 'quitado') {
          return op.op === 'removeSubtree'
            && (op.postureIds.indexOf(id) !== -1 || op.questionIds.indexOf(id) !== -1);
        }
        if (op.op === 'setText') return nodoDeTexto(op.clave) === cambio.nodo;
        return clase === 'p'
          ? (op.op === 'rename' || op.op === 'setPostureMeta') && op.postureId === id
          : op.op === 'setQuestion' && op.id === id;
      }
      if (clase === 'a') {
        if (op.op === 'setText') return nodoDeTexto(op.clave) === cambio.nodo;
        return op.questionId === partes[0] && op.key === partes[1] && op.op !== 'addAnswer';
      }
      return op.questionId === partes[1]
        && [op.postureId, op.fromPostureId, op.toPostureId].indexOf(partes[0]) !== -1
        && ['attachAxis', 'removeAxis', 'rewireAxis'].indexOf(op.op) !== -1;
    });
    var hubo = true;
    while (hubo) {
      hubo = false;
      var creados = fuera.map(crea).filter(Boolean);
      ops.forEach(function (op) {
        if (fuera.indexOf(op) !== -1 || op.op === 'removeSubtree') return;
        if (creados.some(function (uno) { return nombra(op, uno); })) { fuera.push(op); hubo = true; }
      });
    }
    return ops.filter(function (op) { return fuera.indexOf(op) === -1; });
  }

  var PROPIEDADES = {
    formal: ['setQuestion', 'formal'], coloquial: ['setQuestion', 'colloquial'],
    nombre: ['rename', 'label'], religiones: ['setPostureMeta', 'traditions'],
    respuesta: ['setAnswer', 'label'], aclaracion: ['setAnswer', 'gloss']
  };

  /* La propuesta sin algunos campos: los que quien revisa decidió dejar como están. */
  function sinCampos(p, quitados) {
    var ops = JSON.parse(JSON.stringify(p.cambios));
    quitados.forEach(function (q) {
      var nodo = q.cambio.nodo;
      var id = nodo.slice(2);
      ops = ops.filter(function (op) {
        if (op.op === 'setHidden') return q.campo !== 'visible' || op.nodo !== nodo;
        if (q.campo === 'visible') return true;
        if (op.op === 'setText') {
          return nodoDeTexto(op.clave) !== nodo
            || { formal: 'formal', coloquial: 'coloquial', nombre: 'label', respuesta: 'label', aclaracion: 'gloss' }[q.campo]
              !== op.clave.split('.').pop();
        }
        var suya = nodo.charAt(0) === 'p' ? op.postureId === id
          : nodo.charAt(0) === 'q' ? op.id === id : op.questionId + '.' + op.key === id;
        if (!suya) return true;
        if (q.campo === 'lleva') return op.op !== 'rewireAnswer';
        var vinculo = { documentos: 'wikilinks', eventos: 'timeline_events' }[q.campo];
        var propiedad = vinculo
          ? [nodo.charAt(0) === 'p' ? 'setPostureMeta' : 'setQuestion', vinculo] : PROPIEDADES[q.campo];
        if (op.op !== propiedad[0]) return true;
        delete op[propiedad[1]];
        return Object.keys(op).some(function (k) {
          return ['op', 'id', 'postureId', 'questionId', 'key'].indexOf(k) === -1;
        });
      });
    });
    var resumen = p.resumen.map(function (cambio) {
      return Object.assign({}, cambio, {
        campos: cambio.campos.filter(function (campo) {
          return !quitados.some(function (q) { return q.cambio.nodo === cambio.nodo && q.campo === campo.campo; });
        })
      });
    }).filter(function (cambio) { return cambio.tipo !== 'cambiado' || cambio.campos.length; });
    return { cambios: ops, resumen: resumen };
  }

  /* ----------------------------------------------------------- el montaje --- */

  function operacionesUsadas() {
    return tienda.lista('arbol').map(function (p) { return p.cambios; });
  }

  // El borrador vacío, con números que no se repiten en ninguna propuesta.
  function vacio() {
    return Edits.conCambios([], tienda ? operacionesUsadas() : []);
  }

  function recalcular() {
    capas = null;
    app.rehacer();
  }

  function tarjetaDe(nodo) {
    var grafo = app.grafo();
    var id = nodo.slice(2);
    if (nodo.charAt(0) === 'p') return grafo.idDePostura(id);
    if (nodo.charAt(0) === 'q') return grafo.anfitrionDePregunta(id);
    return grafo.anfitrionDePregunta(nodo.charAt(0) === 'a' ? id.split('.')[0] : id.split('>')[1]);
  }

  function hoyDice(cambio, campo, idioma) {
    if (cambio.nodo.charAt(0) === 'u') return undefined;
    var valor = leer(calcularCapas().oficial, cambio.nodo, campo);
    if (!valor) return valor;
    var antes = cambio.campos.filter(function (c) { return c.campo === campo; })[0].antes;
    // Pudo escribirse con la página en el otro idioma.
    if (typeof antes === 'string' && (valor.es === antes || valor.en === antes)) return antes;
    return valor[idioma];
  }

  function iniciar(prestado) {
    app = prestado;
    if (!tienda) return;
    barra = tienda.montar({
      herramienta: 'arbol',
      borrador: function () {
        var resumen = borrador();
        return resumen.length ? { cambios: app.edits().ops, resumen: resumen } : null;
      },
      vaciar: function () {
        var vuelve = interrumpido;
        interrumpido = null;
        corrigiendo = null;
        capas = null;
        Edits.pausarGuardado(false);
        app.ponEdits(vuelve || vacio());
      },
      ponBorrador: function (p) {
        if (tienda.revisando()) {
          interrumpido = app.edits();
          corrigiendo = p.id;
          capas = null;
          // Mientras se corrige, lo guardado sigue siendo el borrador propio.
          Edits.flushGuardar();
          Edits.pausarGuardado(true);
          app.ponEdits(Edits.conCambios(p.cambios, operacionesUsadas()));
        } else {
          app.ponEdits(Edits.conCambios(app.edits().ops.concat(p.cambios), operacionesUsadas()));
        }
        app.editar();
      },
      quitar: function (cambio) {
        app.ponEdits(Edits.conCambios(sinCambio(app.edits().ops, cambio), operacionesUsadas()));
      },
      editando: function () { return app.enEdicion() && !revisada; },
      pista: function () { return t(tienda.revisando() ? 'edicionPistaDirecta' : 'edicionPista'); },
      criterios: Arbol.Criterios,
      reservado: function (cambio) {
        return cambio.campos.some(function (campo) { return campo.campo === 'visible'; });
      },
      mostrar: function (p, vista) {
        revisada = p ? { propuesta: p, vista: vista } : null;
        // Quien estaba editando compara sin salir de Edición.
        if (p && !app.enEdicion()) app.explorar();
        app.rehacer();
      },
      irA: function (cambio) {
        var tarjeta = tarjetaDe(cambio.nodo);
        if (tarjeta) app.irA(tarjeta);
      },
      actual: hoyDice,
      sinCampos: sinCampos,
      alAbrirPanel: function (abierto) { app.panelAbierto(abierto); }
    });
    tienda.alCambiar(recalcular);
    // Otra ventana con el árbol guardó su borrador: aquí se sigue con ese mismo,
    // para que ninguna borre lo que hizo la otra.
    global.addEventListener('storage', function (evento) {
      if (evento.key !== Edits.CLAVE && evento.key !== null) return;
      if (corrigiendo) interrumpido = Edits.cargar();
      else app.traerEdits();
    });
    // Lo primero que se dibuja aún no sabe del borrador guardado: se marca aquí.
    if (app.edits().ops.length || (app.enEdicion() && Arbol.Propuestas.cambiaConEdicion())) app.rehacer();
  }

  Arbol.Propuestas = {
    ponOriginal: function (datosOriginales) { original = datosOriginales; capas = null; },
    iniciar: iniciar,
    datos: datos,
    alPintar: alPintar,
    alEscribir: alEscribir,
    marcaDe: marcaDe,
    TRAZO_DE_SELLO: TRAZO_DE_SELLO,
    sello: sello,
    leyenda: leyenda,
    otraVersion: otraVersion,
    camposMarcados: camposMarcados,
    cambioDeLinea: cambioDeLinea,
    vacio: vacio,
    comparar: comparar,
    /* El texto en español que tenía esa clave antes del borrador, o vacío. */
    textoBase: function (clave) {
      var partes = clave.split('.');
      var base = tienda ? calcularCapas().base : original;
      if (partes[0] === 'p') return (base.postures[partes[1]] || {}).label || '';
      var q = base.questions[partes[1]] || {};
      return (partes[2] === 'formal' ? q.formal_text : q.colloquial_hint) || '';
    },
    revisando: function () { return !!revisada; },
    /* El árbol oficial, sin lo oculto: lo único que se descarga en Markdown. */
    oficial: function () {
      var oficial = tienda ? calcularCapas().oficial : original;
      var ocultos = Object.keys(ocultosDe(oficial));
      return ocultos.length ? sinOcultos(oficial, ocultos) : oficial;
    },
    fijo: fijo,
    tarjetaFija: tarjetaFija,
    lineaFija: lineaFija,
    /* Ocultar es solo de quien administra. */
    puedeOcultar: function () { return !!tienda && tienda.revisando(); },
    estaOculto: function (nodo, datosVistos) { return !!(datosVistos.ocultos && datosVistos.ocultos[nodo]); },
    lineaOculta: function (arista, datosVistos, grafo) {
      var ocultos = datosVistos.ocultos;
      if (!ocultos || arista.tipo === 'control') return false;
      var desde = grafo.nodos.get(arista.desde) || {};
      return !!(arista.tipo === 'respuesta'
        ? ocultos['a:' + arista.preguntaId + '.' + arista.clave] || ocultos['p:' + (grafo.nodos.get(arista.hasta) || {}).posturaId]
        : ocultos['p:' + desde.posturaId] || ocultos['q:' + arista.preguntaId]);
    },
    /* Si se ocultó ella misma, y no por lo que cuelga. */
    ocultaEnSi: function (nodo, datosVistos) { return !!(entidadDe(datosVistos, nodo) || {}).hidden; },
    alternarOculto: function (edits, nodo, datosVistos) {
      var entidad = entidadDe(datosVistos, nodo);
      if (entidad) Edits.fijarOculto(edits, nodo, !entidad.hidden, ocultoAntes(nodo));
    },
    // El árbol cambia al entrar a Edición o salir de ella.
    cambiaConEdicion: function () { return !!tienda && tienda.revisando() && hayOcultos(conTodo(app.edits())); },
    abrirDeSello: function (id, nodo) {
      if (!barra) return;
      if (id === 'borrador') barra.abrirEnvio(nodo);
      else barra.abrirPublicada(id, nodo);
    },
    abrirEnvio: function () { if (barra) barra.abrirEnvio(); },
    cerrarRevision: function () { if (barra && revisada) barra.cerrar(); }
  };
})(window);
