/* Lo que es cada control, al señalarlo con el puntero o llegar a él con el teclado.
   Toma el «title» de cada uno y lo muestra enseguida, en lugar del aviso del navegador,
   que tarda y no sigue el tema. Con el dedo no aparece. */
(function () {
  'use strict';

  var ESPERA = 130;
  var SEPARACION = 8;
  /* Algo más alto que esto, como la orilla de un panel, lo lleva junto al puntero. */
  var ALTO = 90;

  var rotulo = null;
  var actual = null;
  var texto = '';
  var espera = 0;

  function soltar() {
    clearTimeout(espera);
    if (rotulo && rotulo.matches(':popover-open')) rotulo.hidePopover();
    // Si mientras tanto la página le puso otro, ese es el que vale.
    if (actual && !actual.getAttribute('title')) actual.setAttribute('title', texto);
    actual = null;
  }

  function mostrar(y) {
    if (!actual || !actual.isConnected) return;
    if (!rotulo) {
      rotulo = document.createElement('div');
      rotulo.className = 'ud-rotulo-flotante';
      rotulo.setAttribute('aria-hidden', 'true');
      rotulo.popover = 'manual';
      document.body.append(rotulo);
    }
    rotulo.textContent = texto;
    rotulo.showPopover();
    var junto = actual.getBoundingClientRect();
    var caja = rotulo.getBoundingClientRect();
    var esAlto = junto.height > ALTO && y !== null;
    var abajo = esAlto ? y + 18 : junto.bottom + SEPARACION;
    var arriba = (esAlto ? y : junto.top) - caja.height - SEPARACION;
    var x = junto.left + junto.width / 2 - caja.width / 2;
    rotulo.style.left = Math.max(8, Math.min(x, innerWidth - caja.width - 8)) + 'px';
    rotulo.style.top = (abajo + caja.height < innerHeight - 8 ? abajo : Math.max(8, arriba)) + 'px';
  }

  function tomar(elemento, y) {
    if (elemento === actual) return;
    soltar();
    if (!elemento || !elemento.getAttribute('title')) return;
    actual = elemento;
    texto = elemento.getAttribute('title');
    elemento.removeAttribute('title');
    espera = setTimeout(function () { mostrar(y); }, ESPERA);
  }

  /* El que ya se tomó no tiene «title» mientras se señala. */
  function quien(elemento) {
    if (!(elemento instanceof Element)) return null;
    if (actual && actual.contains(elemento)) {
      var dentro = elemento.closest('[title]');
      return dentro && actual.contains(dentro) && dentro !== actual ? dentro : actual;
    }
    return elemento.closest('[title]');
  }

  if (!('popover' in HTMLElement.prototype)) return;
  document.addEventListener('pointerover', function (evento) {
    if (evento.pointerType === 'mouse') tomar(quien(evento.target), evento.clientY);
  });
  document.documentElement.addEventListener('pointerleave', soltar);
  document.addEventListener('focusin', function (evento) {
    if (evento.target.matches(':focus-visible')) tomar(quien(evento.target), null);
  });
  document.addEventListener('focusout', soltar);
  document.addEventListener('pointerdown', soltar, true);
  document.addEventListener('scroll', soltar, true);
})();
