/* Los criterios con que se cambia el árbol, para consultarlos desde Edición y al
   revisar una propuesta sin salir de la página. Son los del README del árbol y
   los de su análisis (RF-A32); orientan a la persona, no comprueban nada. */
(function (global) {
  'use strict';

  var Arbol = global.Arbol || (global.Arbol = {});

  var TEXTOS = {
    es: {
      boton: 'Criterios',
      titulo: 'Criterios para cambiar el árbol',
      cerrar: 'Cerrar',
      partes: [
        ['Preguntas y respuestas', [
          'Se prefiere que una pregunta tenga dos respuestas, pero puede tener más. Cada una puede ser el nombre de una postura en lugar de «Sí» o «No».',
          'Una respuesta puede llevar una aclaración, como «No, solo apariencia», para que no se malinterprete.',
          'Ninguna pregunta se repite en dos lugares con respuestas que lleven a posturas distintas. Se comparte, salvo que solo tenga sentido por la respuesta anterior.'
        ]],
        ['Posturas', [
          'Hay una postura por afirmación, no por pieza de evidencia. La evidencia se reúne al desarrollarla.',
          'Se escribe con terminología formal, genérica y neutral, que abarque muchas posturas y defina solo el punto central en disputa.',
          'Si no existe un nombre oficial, se usa uno sugerido y se marca como tal. Una postura sin nombre no está incompleta: puede no existir un término para ella.',
          'Se usa <em>Fundamento Último</em> para todo lo que no fue creado y es eterno, sea una cosa o un conjunto. Las tradiciones se acomodan a ese término, y no al revés.'
        ]],
        ['Dónde va cada cosa', [
          'Primero se decide a qué eje pertenece una pregunta. Colgarla de un eje ajeno puede romper la coherencia del recorrido.',
          'Varias posturas pueden llevar a la misma pregunta, y varias respuestas a la misma postura. No se copian.',
          'Ninguna postura depende de combinar las respuestas de dos preguntas hermanas. En ese caso, una debe colgar de la otra.',
          'Un camino nunca regresa sobre sí mismo.'
        ]],
        ['Tradiciones', [
          'Las posturas se juzgan con las definiciones del árbol. Que la etiqueta «no le quede» a la tradición no es motivo para moverla: si el recorrido coincide, la ubicación es correcta.',
          'Si una tradición encaja en un nodo, encaja en todos los de arriba. Antes de ubicarla se comprueba que responde igual todas las preguntas del camino hasta la raíz.',
          'Cada tradición debe poder contestar sin ambigüedad cada pregunta de su camino.',
          'Se anota al final de su rama, o en una postura intermedia si ahí se detiene. Si ya aparece más abajo, no se repite arriba.',
          'Si no tiene una posición oficial sobre una pregunta, no se anota en ninguna de sus respuestas.',
          'Si está dividida, se anota en la última postura en que todos sus grupos coinciden, y cada grupo, con su propio nombre, en la que sostiene más abajo.'
        ]]
      ]
    },
    en: {
      boton: 'Criteria',
      titulo: 'Criteria for changing the tree',
      cerrar: 'Close',
      partes: [
        ['Questions and answers', [
          'A question should preferably have two answers, but it can have more. Each one can be the name of a posture instead of “Yes” or “No”.',
          'An answer can carry a clarification, such as “No, appearance only”, so that it is not misread.',
          'No question is repeated in two places with answers that lead to different postures. It is shared, unless it only makes sense because of the previous answer.'
        ]],
        ['Postures', [
          'There is one posture per claim, not per piece of evidence. The evidence is gathered when the posture is developed.',
          'It is written in formal, generic and neutral terms that cover many postures and define only the central point in dispute.',
          'If there is no official name, a suggested one is used and marked as such. A posture without a name is not incomplete: there may be no term for it.',
          '<em>Ultimate Ground</em> is used for everything that was not created and is eternal, be it one thing or a set. Traditions adapt to that term, and not the other way around.'
        ]],
        ['Where each thing goes', [
          'First decide which axis a question belongs to. Hanging it from another axis can break the coherence of the path.',
          'Several postures can lead to the same question, and several answers to the same posture. They are not copied.',
          'No posture depends on combining the answers of two sibling questions. In that case, one must hang from the other.',
          'A path never goes back on itself.'
        ]],
        ['Traditions', [
          'Postures are judged by the definitions of the tree. That a label “does not suit” a tradition is no reason to move it: if the path matches, the place is correct.',
          'If a tradition fits a node, it fits every node above it. Before placing it, check that it gives the same answer to every question on the way to the root.',
          'Each tradition must be able to answer every question on its path without ambiguity.',
          'It is noted at the end of its branch, or in an intermediate posture if it stops there. If it already appears further down, it is not repeated above.',
          'If it has no official position on a question, it is not noted in any of its answers.',
          'If it is divided, it is noted in the last posture all its groups share, and each group, under its own name, in the one it holds further down.'
        ]]
      ]
    }
  };

  var ventana = null;

  function t() { return TEXTOS[Arbol.I18n.idioma] || TEXTOS.es; }

  function pintar() {
    ventana.setAttribute('aria-label', t().titulo);
    ventana.innerHTML = '<header class="udp-encabezado"><h2>' + t().titulo + '</h2>'
      + '<button type="button" class="ud-boton udp-cerrar" title="' + t().cerrar + '" aria-label="' + t().cerrar + '">'
      + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg></button></header>'
      + '<div class="udp-cuerpo" tabindex="0">' + t().partes.map(function (parte) {
        return '<section><h3>' + parte[0] + '</h3><ul>'
          + parte[1].map(function (texto) { return '<li>' + texto + '</li>'; }).join('') + '</ul></section>';
      }).join('') + '</div>';
  }

  function abrir() {
    if (!ventana) {
      ventana = document.createElement('dialog');
      ventana.className = 'criterios udp-panel-base';
      ventana.addEventListener('click', function (evento) {
        if (evento.target === ventana || evento.target.closest('.udp-cerrar')) ventana.close();
      });
      // Los atajos del árbol no funcionan mientras está abierta.
      ventana.addEventListener('keydown', function (evento) { evento.stopPropagation(); });
      document.body.appendChild(ventana);
    }
    pintar();
    ventana.showModal();
  }

  Arbol.Criterios = { texto: function () { return t().boton; }, abrir: abrir };
})(window);
