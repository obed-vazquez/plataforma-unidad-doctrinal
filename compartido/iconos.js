/* Marca e íconos de la plataforma.
     <ud-marca style="--tam: 32px"></ud-marca>
     <ud-icono nombre="arbol" style="--tam: 48px"></ud-icono>
   Cada ícono es una figura a dos tonos sobre una pieza de color. */
(function (global) {
  'use strict';

  // a y b son los colores de la pieza; la figura se dibuja en 24 × 24.
  var ICONOS = {
    docs: {
      a: '#78B0FF', b: '#3B6FE0',
      figura: '<path opacity=".5" d="M10 2h6.2L21 6.8V15a2.2 2.2 0 0 1-2.2 2.2H10A2.2 2.2 0 0 1 7.8 15V4.2A2.2 2.2 0 0 1 10 2z"/><rect x="3" y="6.5" width="12.6" height="15.5" rx="2.4"/><path stroke="var(--b)" stroke-width="1.7" stroke-linecap="round" d="M6.3 11h6M6.3 14.3h6M6.3 17.6h3.4"/>'
    },
    arbol: {
      a: '#F7CF72', b: '#D88F2A',
      figura: '<path opacity=".55" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M12 6v12M12 9c0 4.5-6.5 3-6.5 8M12 9c0 4.5 6.5 3 6.5 8"/><circle cx="12" cy="5" r="3.2"/><circle cx="5.2" cy="18.6" r="2.7"/><circle cx="18.8" cy="18.6" r="2.7"/><circle cx="12" cy="18.6" r="2.7"/>'
    },
    tiempo: {
      a: '#5FDCC0', b: '#17917F',
      figura: '<path opacity=".55" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M2.5 13h19"/><rect opacity=".55" x="2.6" y="3" width="8" height="5" rx="1.6"/><rect opacity=".55" x="13.4" y="18" width="8" height="4" rx="1.6"/><path d="m6.6 9.6 3.4 3.4-3.4 3.4L3.2 13zM17.4 9.6l3.4 3.4-3.4 3.4L14 13z"/>'
    },
    biblia: {
      a: '#F58C9B', b: '#BE3A58',
      figura: '<path opacity=".5" d="M4 16h16v3.5a2.5 2.5 0 0 1-2.5 2.5H7a3 3 0 0 1-3-3z"/><path d="M6.6 2H18a2 2 0 0 1 2 2v13.2H7c-1.2 0-2.2.5-3 1.2V4.6A2.6 2.6 0 0 1 6.6 2z"/><path stroke="var(--b)" stroke-width="1.9" stroke-linecap="round" d="M12.2 5.5v8.2M9.4 8.3h5.6"/>'
    },
    libros: {
      a: '#BBA2FF', b: '#6D4BDB',
      figura: '<rect x="2.5" y="3.5" width="5.6" height="17.5" rx="1.6"/><rect opacity=".55" x="9.2" y="6.5" width="4.8" height="14.5" rx="1.5"/><rect x="15.3" y="5" width="4.9" height="16" rx="1.5" transform="rotate(-11 17.7 13)"/><path stroke="var(--b)" stroke-width="1.5" stroke-linecap="round" d="M4.5 7.5h1.6M4.5 17h1.6"/>'
    },
    recursos: {
      a: '#74D3F2', b: '#2B7FB8',
      figura: '<rect x="3" y="3" width="8" height="8" rx="2.3"/><circle opacity=".55" cx="17" cy="7" r="4"/><rect opacity=".55" x="3" y="13" width="8" height="8" rx="2.3"/><rect x="13" y="13" width="8" height="8" rx="2.3"/>'
    },
    inspiracion: {
      a: '#74D3F2', b: '#2B7FB8',
      figura: '<rect x="2.5" y="3.5" width="19" height="5" rx="1.8"/><rect opacity=".55" x="2.5" y="10" width="5.5" height="11" rx="1.8"/><rect x="9.5" y="10" width="12" height="4.7" rx="1.6"/><rect opacity=".55" x="9.5" y="16.3" width="12" height="4.7" rx="1.6"/>'
    }
  };

  // El árbol de posturas en pequeño, con un camino iluminado.
  var MARCA = '<svg viewBox="0 0 32 32" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
    + '<circle cx="16" cy="16" r="14.8" stroke="currentColor" stroke-opacity=".28" stroke-width="1.2"/>'
    + '<path d="M16 16 8.8 20.2M8.8 20.2l-4.6-.6M8.8 20.2l-1.6 4.6M16 16l1.8 7.6M17.8 23.6l-3.4 4M17.8 23.6l4.6 2.8M16 16 9 10.6M9 10.6 4.6 11M9 10.6l.4-4.8" stroke="currentColor" stroke-opacity=".62" stroke-width="1.7"/>'
    + '<path class="camino" pathLength="1" d="M16 16l3.6-6.6M19.6 9.4l-2-5.6M19.6 9.4l6 1.2M25.6 10.6l1.6-3.2M25.6 10.6l3 4.4" stroke-width="2.2"/>'
    + '<circle class="punto" cx="16" cy="16" r="2.6"/><circle class="punto" cx="28.4" cy="15" r="1.9"/></svg>';

  var ESTILOS = [
    'ud-icono { position: relative; display: inline-grid; place-items: center; flex: none;',
    '  width: var(--tam, 40px); height: var(--tam, 40px); border-radius: calc(var(--tam, 40px) * .29); color: #fff;',
    '  background: linear-gradient(155deg, var(--a), var(--b));',
    '  box-shadow: inset 0 1px 0 rgba(255,255,255,.38), inset 0 -1px 0 rgba(0,0,0,.18),',
    '    0 calc(var(--tam, 40px) * .12) calc(var(--tam, 40px) * .4) calc(var(--tam, 40px) * -.14) var(--b); }',
    'ud-icono svg { display: block; width: 62%; height: 62%; }',
    'ud-marca { display: block; flex: none; width: var(--tam, 32px); height: var(--tam, 32px); }',
    'ud-marca svg { display: block; width: 100%; height: 100%; }',
    'ud-marca .camino { stroke: #EDBE5B; stroke-dasharray: 1; }',
    'ud-marca .punto { fill: #EDBE5B; }',
    ':root[data-tema="claro"] ud-marca .camino, :host([tema="claro"]) ud-marca .camino { stroke: #C58A12; }',
    ':root[data-tema="claro"] ud-marca .punto, :host([tema="claro"]) ud-marca .punto { fill: #C58A12; }'
  ].join('\n');

  class Icono extends HTMLElement {
    static observedAttributes = ['nombre'];

    connectedCallback() { this.dibujar(); }

    attributeChangedCallback() { if (this.isConnected) this.dibujar(); }

    dibujar() {
      var icono = ICONOS[this.getAttribute('nombre')];
      if (!icono) return;
      this.style.setProperty('--a', icono.a);
      this.style.setProperty('--b', icono.b);
      this.setAttribute('aria-hidden', 'true');
      this.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor">' + icono.figura + '</svg>';
    }
  }

  class Marca extends HTMLElement {
    connectedCallback() { this.innerHTML = MARCA; }
  }

  var hoja = document.createElement('style');
  hoja.textContent = ESTILOS;
  document.head.appendChild(hoja);

  customElements.define('ud-icono', Icono);
  customElements.define('ud-marca', Marca);

  // El menú vive en su propio árbol y necesita estos mismos estilos.
  global.UnidadDoctrinal.estilosDeIconos = ESTILOS;
})(window);
