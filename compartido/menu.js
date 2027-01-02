/* Menú único de la plataforma. Va arriba a la izquierda en todas las páginas:
     <ud-menu actual="arbol"></ud-menu>
   La marca lleva a la página de inicio y el nombre de la herramienta abre las
   demás, encima de la página y sin moverla.

   Atributos:
     actual         herramienta en la que está la persona, «inicio» o «revision»
     subir          dirección del documento superior (solo en los documentos)
     subir-titulo   nombre de ese documento

   Los colores son los de barra.css. Antes de ir a otra página emite «ud-ir» con
   { id, href }. Una página que puede abrirla por su cuenta cancela el evento. */
(function (global) {
  'use strict';

  var UD = global.UnidadDoctrinal;

  // La página de inicio usa estos mismos nombres, en este orden.
  var HERRAMIENTAS = UD.herramientas = [
    {
      id: 'docs',
      nombre: { es: 'Documentos de Unidad Doctrinal', en: 'Unidad Doctrinal Documents' },
      corto: { es: 'Documentos', en: 'Documents' }
    },
    {
      id: 'arbol',
      nombre: { es: 'Árbol de posturas y creencias', en: 'Tree of postures and beliefs' },
      corto: { es: 'Árbol de posturas', en: 'Tree of postures' }
    },
    {
      id: 'tiempo',
      nombre: { es: 'Línea del tiempo de las Escrituras', en: 'Scripture Timeline' },
      corto: { es: 'Línea del tiempo', en: 'Timeline' }
    },
    // La aplicación de la Biblia tiene su propio nombre, que es el que se ve al estar en ella.
    { id: 'biblia', nombre: { es: 'Biblia', en: 'Bible' }, corto: { es: 'Truth and Bible', en: 'Truth and Bible' } },
    {
      id: 'libros',
      nombre: { es: 'Libros de la Biblia', en: 'Books of the Bible' },
      corto: { es: 'Libros de la Biblia', en: 'Books of the Bible' }
    },
    { id: 'recursos', nombre: { es: 'Recursos', en: 'Resources' }, corto: { es: 'Recursos', en: 'Resources' } }
  ];

  var TEXTOS = {
    es: {
      inicio: 'Página de inicio',
      irAlInicio: 'Unidad Doctrinal, ir a la página de inicio',
      herramientas: 'Herramientas',
      cambiar: 'Cambiar de herramienta',
      revision: 'Revisión de propuestas',
      subir: 'Subir',
      subirA: function (titulo) { return titulo ? 'Subir a «' + titulo + '»' : 'Subir al documento superior'; }
    },
    en: {
      inicio: 'Home page',
      irAlInicio: 'Unidad Doctrinal, go to the home page',
      herramientas: 'Tools',
      cambiar: 'Switch tools',
      revision: 'Review of proposals',
      subir: 'Up',
      subirA: function (titulo) { return titulo ? 'Up to “' + titulo + '”' : 'Up to the parent document'; }
    }
  };

  // Las herramientas pequeñas están dentro de «Recursos».
  var DENTRO_DE = { inspiracion: 'recursos' };

  var FLECHA_ABAJO = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  var FLECHA_ARRIBA = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/></svg>';
  var REJILLA = '<svg class="rejilla" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="6.2" height="6.2" rx="1.8"/><rect x="13.8" y="4" width="6.2" height="6.2" rx="1.8"/><rect x="4" y="13.8" width="6.2" height="6.2" rx="1.8"/><rect x="13.8" y="13.8" width="6.2" height="6.2" rx="1.8"/></svg>';

  var ESTILOS = `
    :host {
      display: inline-flex; position: relative; flex: 0 0 auto; z-index: 1;
      font: 600 16px/1.2 Figtree, "Segoe UI", system-ui, sans-serif; letter-spacing: -.01em; color: var(--ud-texto);
    }
    * { box-sizing: border-box; }
    svg { display: block; flex: none; }
    a, button { margin: 0; padding: 0; border: 0; background: none; font: inherit; letter-spacing: inherit; color: inherit; text-align: left; text-decoration: none; cursor: pointer; }
    :focus-visible { outline: 2px solid var(--ud-oro); outline-offset: 2px; }

    .grupo {
      position: relative; display: flex; align-items: center; height: 44px;
      border-radius: 14px;
      background: var(--ud-vidrio); box-shadow: 0 0 0 1px var(--ud-borde), var(--ud-sombra);
      -webkit-backdrop-filter: blur(16px); backdrop-filter: blur(16px);
    }

    .marca { display: flex; align-items: center; gap: 10px; height: 44px; min-width: 44px; padding: 0 6px; border-radius: 12px; white-space: nowrap; font-size: 18px; font-weight: 700; letter-spacing: -.015em; }
    .marca ud-marca { transition: transform .35s cubic-bezier(.2, .8, .3, 1); }
    .marca:hover ud-marca { transform: scale(1.1); }
    .marca:hover .camino { animation: traza .7s cubic-bezier(.4, 0, .2, 1); }
    @keyframes traza { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }

    .divisor { width: 1.5px; height: 20px; margin: 0 5px 0 4px; border-radius: 1px; background: var(--ud-texto-3); opacity: .5; transform: rotate(16deg); }

    .abrir { display: flex; align-items: center; gap: 9px; height: 44px; padding: 0 9px 0 8px; border-radius: 12px; white-space: nowrap; }
    .abrir > svg { color: var(--ud-texto-3); transition: transform .2s; }
    .abrir[aria-expanded="true"] > svg:last-child { transform: rotate(180deg); }
    .abrir:hover, .abrir[aria-expanded="true"], .subir:hover { background: var(--ud-encima); }
    /* Una herramienta con poco espacio puede dejar solo el ícono. */
    .abrir .nombre { display: var(--menu-nombre, block); }

    .subir { display: flex; align-items: center; gap: 8px; height: 44px; padding: 0 13px 0 11px; border-radius: 12px; white-space: nowrap; }

    .lista { position: absolute; z-index: 4; top: 52px; left: 0; width: min(408px, 100vw - 24px); padding: 10px; border-radius: 22px; background: var(--ud-panel); box-shadow: 0 0 0 1px var(--ud-borde), var(--ud-sombra-panel); transform-origin: 24px 0; animation: abre .16s cubic-bezier(.2, .8, .3, 1); }
    .lista[hidden] { display: none; }
    @keyframes abre { from { opacity: 0; transform: translateY(-6px) scale(.985); } to { opacity: 1; transform: none; } }
    .lista a:hover { background: var(--ud-encima); }
    .lista a[aria-current] { background: var(--ud-oro-suave); box-shadow: inset 0 0 0 1.5px var(--ud-oro); }

    .inicio { display: flex; align-items: center; gap: 13px; width: 100%; min-height: 56px; padding: 6px 12px; border-radius: 14px; }
    .inicio small { display: block; margin-top: 3px; font-size: 14px; font-weight: 500; letter-spacing: 0; color: var(--ud-texto-3); }

    .herramientas { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 4px; margin-top: 8px; padding-top: 9px; border-top: 1px solid var(--ud-borde); }
    .herramientas a { display: flex; flex-direction: column; align-items: center; gap: 10px; min-height: 118px; padding: 14px 4px 10px; border-radius: 16px; text-align: center; font-size: 13.5px; line-height: 1.25; letter-spacing: 0; }
    .herramientas a > span { display: grid; place-items: center; flex: 1; text-wrap: balance; }
    .herramientas ud-icono { transition: transform .2s cubic-bezier(.2, .8, .3, 1); }
    .herramientas a:hover ud-icono { transform: scale(1.07); }

    .revision { display: flex; align-items: center; justify-content: center; min-height: 44px; margin-top: 4px; border-radius: 12px; font-size: 14px; font-weight: 500; letter-spacing: 0; color: var(--ud-texto-3); }
    .revision[hidden] { display: none; }
    .revision:hover, .revision[aria-current] { color: var(--ud-texto); }

    @media (max-width: 760px) { .en-inicio .abrir .nombre { display: none; } }
    @media (max-width: 640px) {
      .divisor { margin: 0 2px 0 1px; }
      .abrir { gap: 7px; padding: 0 7px; }
      .subir { padding: 0 11px; }
      .subir span { display: none; }
    }
    @media (max-width: 389px) {
      .en-inicio .marca { gap: 8px; font-size: 16px; }
      .en-inicio .rejilla { display: none; }
    }
    @media (max-width: 350px) {
      .en-inicio .marca { gap: 6px; padding-right: 4px; font-size: 14px; }
      .en-inicio .abrir { padding: 0 5px; }
    }
    @media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }
  `;

  function escapar(texto) {
    return String(texto).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  }

  /* Con las flechas: el inicio (0) está arriba; las seis herramientas (1 a 6), en
     filas de tres; y la revisión (7), si se ve, abajo. Del último se pasa al
     primero y al revés. */
  function siguiente(i, tecla, ultimo) {
    if (tecla === 'ArrowRight') return i === ultimo ? 0 : i + 1;
    if (tecla === 'ArrowLeft') return i <= 0 ? ultimo : i - 1;
    if (tecla === 'ArrowDown') return i <= 0 ? 1 : i === 7 ? 0 : i + 3 <= 6 ? i + 3 : ultimo === 7 ? 7 : 0;
    return i <= 0 ? (ultimo === 7 ? 7 : 4) : i === 7 ? 4 : i <= 3 ? 0 : i - 3;
  }

  class Menu extends HTMLElement {
    static observedAttributes = ['actual', 'subir', 'subir-titulo'];

    connectedCallback() {
      if (!this.shadowRoot) {
        this.attachShadow({ mode: 'open' });
        this.escuchar();
      }
      this.dibujar();
      this.sincronizarTema();
    }

    attributeChangedCallback() { if (this.shadowRoot) this.dibujar(); }

    dibujar() {
      var pagina = this.getAttribute('actual') || 'inicio';
      var marcada = DENTRO_DE[pagina] || pagina;
      var herramienta = HERRAMIENTAS.find(function (h) { return h.id === marcada; });
      var enInicio = !herramienta;
      var idioma = UD.idioma();
      var t = TEXTOS[idioma];
      var subir = this.getAttribute('subir');
      var tituloSubir = escapar(t.subirA(this.getAttribute('subir-titulo')));
      var actual = function (id) { return id === marcada ? ' aria-current="page"' : ''; };
      var enlace = function (id) { return 'href="' + UD.direcciones[id] + '" data-id="' + id + '" data-plataforma'; };

      this.lang = idioma;
      this.shadowRoot.innerHTML = `<style>${UD.estilosDeIconos}${ESTILOS}</style>
        <div class="grupo${enInicio ? ' en-inicio' : ''}">
          <a class="marca" ${enlace('inicio')} title="${t.inicio}" aria-label="${t.irAlInicio}">
            <ud-marca style="--tam: 32px"></ud-marca>${enInicio ? '<span>Unidad Doctrinal</span>' : ''}
          </a>
          <span class="divisor" aria-hidden="true"></span>
          <button type="button" class="abrir" aria-haspopup="menu" aria-expanded="false" title="${t.cambiar}"
                  aria-label="${enInicio ? t.herramientas : herramienta.nombre[idioma]}. ${t.cambiar}">
            ${enInicio ? REJILLA : `<ud-icono nombre="${marcada}" style="--tam: 26px"></ud-icono>`}
            <span class="nombre">${enInicio ? t.herramientas : herramienta.corto[idioma]}</span>${FLECHA_ABAJO}
          </button>
          ${subir ? `<span class="divisor" aria-hidden="true"></span>
          <a class="subir" href="${escapar(subir)}" data-plataforma title="${tituloSubir}" aria-label="${tituloSubir}">${FLECHA_ARRIBA}<span>${t.subir}</span></a>` : ''}
        </div>
        <div class="lista" role="menu" aria-label="${t.herramientas}" hidden>
          <a class="inicio" role="menuitem" ${enlace('inicio')}${actual('inicio')}>
            <ud-marca style="--tam: 38px"></ud-marca><span>Unidad Doctrinal<small>${t.inicio}</small></span>
          </a>
          <div class="herramientas">
            ${HERRAMIENTAS.map(function (h) {
              return `<a role="menuitem" ${enlace(h.id)}${actual(h.id)}><ud-icono nombre="${h.id}" style="--tam: 50px"></ud-icono><span>${h.nombre[idioma]}</span></a>`;
            }).join('')}
          </div>
          <a class="revision" role="menuitem" ${enlace('revision')}${actual('revision')} hidden>${t.revision}</a>
        </div>`;

      this.lista = this.shadowRoot.querySelector('.lista');
      this.boton = this.shadowRoot.querySelector('.abrir');
    }

    get abierta() { return !!this.lista && !this.lista.hidden; }

    /** Con «sale» se cierra porque se va a otra página: no se avisa, para que nada se mueva en el historial. */
    abrir(si, sale) {
      this.lista.hidden = !si;
      this.boton.setAttribute('aria-expanded', String(si));
      UD.atras.salir(!!sale);
      if (!sale) this.dispatchEvent(new CustomEvent('ud-lista', { bubbles: true, detail: { abierta: si } }));
      if (!si) return;
      // Quien lee no la necesita: solo aparece dentro de la revisión.
      this.lista.querySelector('.revision').hidden = this.getAttribute('actual') !== 'revision';
      this.opciones = Array.from(this.lista.querySelectorAll('a:not([hidden])'));
      var actual = this.opciones.find(function (opcion) { return opcion.hasAttribute('aria-current'); });
      (actual || this.opciones[0]).focus({ preventScroll: true });
    }

    escuchar() {
      var sombra = this.shadowRoot;
      sombra.addEventListener('click', (evento) => this.alPulsar(evento));
      sombra.addEventListener('keydown', (evento) => {
        // Cerrado, solo se queda con las teclas que lo abren; las demás son de la página.
        if (this.abierta || evento.key === 'Enter' || evento.key === ' ') evento.stopPropagation();
        if (!this.abierta) return;
        if (evento.key === 'Escape') {
          this.abrir(false);
          this.boton.focus();
        } else if (/^Arrow/.test(evento.key)) {
          evento.preventDefault();
          var actual = this.opciones.indexOf(sombra.activeElement);
          this.opciones[siguiente(actual, evento.key, this.opciones.length - 1)].focus();
        }
      });

      // Con la lista abierta no funcionan los atajos de la página.
      addEventListener('keydown', (evento) => {
        if (!this.abierta || evento.composedPath().includes(this)) return;
        evento.stopImmediatePropagation();
        if (evento.key === 'Escape') this.abrir(false);
      }, true);

      // El clic que cierra la lista no activa lo que hay debajo.
      document.addEventListener('pointerdown', (evento) => {
        if (!this.abierta || evento.composedPath().includes(this)) return;
        this.abrir(false);
        var absorber = function (clic) { clic.preventDefault(); clic.stopPropagation(); };
        addEventListener('click', absorber, { capture: true, once: true });
        setTimeout(function () { removeEventListener('click', absorber, true); }, 600);
      }, true);
      addEventListener('blur', () => { if (this.abierta) this.abrir(false); });

      new MutationObserver(() => this.sincronizarTema())
        .observe(document.documentElement, { attributes: true, attributeFilter: ['data-tema'] });
      UD.alCambiarIdioma(() => this.dibujar());
    }

    alPulsar(evento) {
      var enlace = evento.target.closest('a');
      if (!enlace) {
        if (evento.target.closest('.abrir')) this.abrir(!this.abierta);
        return;
      }
      var enLista = this.lista.contains(enlace);
      // En un documento o en una herramienta pequeña, la marcada lleva a su portada.
      var pagina = this.getAttribute('actual');
      var yaEsta = enLista && enlace.hasAttribute('aria-current') && pagina !== 'docs' && !DENTRO_DE[pagina];
      var aparte = evento.button || evento.ctrlKey || evento.metaKey || evento.shiftKey;
      if (enLista) this.abrir(false, !yaEsta && !aparte);
      if (yaEsta) {
        evento.preventDefault();
        return;
      }
      if (aparte || !enlace.dataset.id) return;
      var sigue = this.dispatchEvent(new CustomEvent('ud-ir', {
        cancelable: true,
        detail: { id: enlace.dataset.id, href: enlace.href }
      }));
      if (!sigue) evento.preventDefault();
    }

    sincronizarTema() {
      this.setAttribute('tema', document.documentElement.getAttribute('data-tema') === 'claro' ? 'claro' : 'oscuro');
    }
  }

  customElements.define('ud-menu', Menu);
})(window);
