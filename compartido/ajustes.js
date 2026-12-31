/* Idioma, música y tema. Van siempre en la esquina superior derecha:
     <ud-ajustes musica="apagada" volumen="10"></ud-ajustes>

   Atributos:
     musica    «encendida» o «apagada»; sin él, ese botón no aparece
     volumen   de 0 a 100

   El idioma y el tema son de toda la plataforma y los cambia por su cuenta: cada
   herramienta se entera con alCambiarIdioma y alCambiarTema. Para la música
   emite «ud-musica» y «ud-volumen» con { volumen }. */
(function (global) {
  'use strict';

  var UD = global.UnidadDoctrinal;

  var TEXTOS = {
    es: { grupo: 'Ajustes', idioma: 'View in English', poner: 'Poner música', quitar: 'Quitar música', volumen: 'Volumen', claro: 'Usar el tema claro', oscuro: 'Usar el tema oscuro' },
    en: { grupo: 'Settings', idioma: 'Ver en español', poner: 'Play music', quitar: 'Stop music', volumen: 'Volume', claro: 'Use the light theme', oscuro: 'Use the dark theme' }
  };

  function trazo(d) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>';
  }

  var NOTA = trazo('M9 18.5V5.8l11-2.3v12.2M9 18.5a2.6 2.6 0 1 1-5.2 0 2.6 2.6 0 0 1 5.2 0zM20 15.7a2.6 2.6 0 1 1-5.2 0 2.6 2.6 0 0 1 5.2 0z');
  var NOTA_TACHADA = trazo('M9 18.5V9M9 5.8l11-2.3v10M9 18.5a2.6 2.6 0 1 1-5.2 0 2.6 2.6 0 0 1 5.2 0zM3 3l18 18');
  var SOL = trazo('M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3 7 7M17 17l1.7 1.7M5.3 18.7 7 17M17 7l1.7-1.7M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0z');
  var LUNA = trazo('M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z');

  function rotular(boton, texto) {
    boton.title = texto;
    boton.setAttribute('aria-label', texto);
  }

  class Ajustes extends HTMLElement {
    static observedAttributes = ['musica', 'volumen'];

    connectedCallback() {
      if (!this.tema) this.armar();
      this.pintar();
    }

    attributeChangedCallback() { if (this.tema) this.pintar(); }

    armar() {
      this.setAttribute('role', 'group');
      this.innerHTML = '<button type="button" class="ud-boton ud-idioma"></button>'
        + '<span class="ud-musica"><button type="button" class="ud-boton"></button>'
        + '<span class="ud-volumen"><input type="range" min="0" max="100"></span></span>'
        + '<button type="button" class="ud-boton ud-tema"></button>';
      this.idioma = this.querySelector('.ud-idioma');
      this.musica = this.querySelector('.ud-musica');
      this.volumen = this.querySelector('input');
      this.tema = this.querySelector('.ud-tema');

      this.idioma.addEventListener('click', UD.alternarIdioma);
      this.musica.querySelector('button').addEventListener('click', () => this.avisar('ud-musica'));
      this.volumen.addEventListener('input', () => {
        this.setAttribute('volumen', this.volumen.value);
        this.avisar('ud-volumen', { volumen: Number(this.volumen.value) });
      });
      this.tema.addEventListener('click', UD.alternarTema);
      UD.alCambiarTema(() => this.pintar());
      UD.alCambiarIdioma(() => this.pintar());
    }

    avisar(nombre, detalle) {
      this.dispatchEvent(new CustomEvent(nombre, { detail: detalle || {} }));
    }

    pintar() {
      var idioma = UD.idioma();
      var textos = TEXTOS[idioma];
      this.lang = idioma;
      this.setAttribute('aria-label', textos.grupo);

      this.idioma.innerHTML = idioma === 'en' ? 'ES<i>/</i><b>EN</b>' : '<b>ES</b><i>/</i>EN';
      rotular(this.idioma, textos.idioma);

      var suena = this.getAttribute('musica') === 'encendida';
      var boton = this.musica.querySelector('button');
      this.musica.hidden = !this.hasAttribute('musica');
      boton.innerHTML = suena ? NOTA : NOTA_TACHADA;
      boton.setAttribute('aria-pressed', String(suena));
      rotular(boton, suena ? textos.quitar : textos.poner);
      this.volumen.parentElement.hidden = !this.hasAttribute('volumen');
      this.volumen.value = this.getAttribute('volumen') || 0;
      this.volumen.setAttribute('aria-label', textos.volumen);

      var claro = UD.tema() === 'claro';
      this.tema.innerHTML = claro ? LUNA : SOL;
      rotular(this.tema, claro ? textos.oscuro : textos.claro);
    }
  }

  customElements.define('ud-ajustes', Ajustes);
})(window);
