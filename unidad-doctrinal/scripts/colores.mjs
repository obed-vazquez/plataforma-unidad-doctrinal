/* Los documentos conservan el formato de Google Docs, pensado para papel blanco.
   Aquí cada color escrito en ellos se cambia por una variable con dos valores,
   uno para el tema oscuro y otro para el claro, que se siguen leyendo bien. */

const FONDO_OSCURO = [0x0e, 0x14, 0x21];
const TEXTO = [0xee, 0xf1, 0xf8];
const TEXTO_MEDIO = [0xbb, 0xc5, 0xd8];
const TEXTO_TENUE = [0x97, 0xa4, 0xbc];
const BLANCO = [255, 255, 255];
const CONTRASTE_MINIMO = 4.5;

// Un fondo claro (un resaltado, una celda) queda apenas más claro que la página.
const PARTE_DE_BLANCO = 0.15;
const FONDO_CLARO_EN_OSCURO = mezclar(FONDO_OSCURO, BLANCO, PARTE_DE_BLANCO);

function aRgb(hex) {
  const largo = hex.length === 3 ? hex.replace(/./g, '$&$&') : hex;
  return [0, 2, 4].map((i) => parseInt(largo.slice(i, i + 2), 16));
}

function aHex(color) {
  return '#' + color
    .map((canal) => Math.max(0, Math.min(255, Math.round(canal))).toString(16).padStart(2, '0'))
    .join('');
}

function mezclar(a, b, parte) {
  return a.map((canal, i) => canal + (b[i] - canal) * parte);
}

function luminancia(color) {
  const [r, g, b] = color.map((canal) => {
    const v = canal / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contraste(a, b) {
  const [la, lb] = [luminancia(a), luminancia(b)];
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Tono, luz y saturación, de 0 a 1. */
function aTls(color) {
  const [r, g, b] = color.map((canal) => canal / 255);
  const mayor = Math.max(r, g, b);
  const menor = Math.min(r, g, b);
  const luz = (mayor + menor) / 2;
  const rango = mayor - menor;
  if (!rango) return [0, luz, 0];
  const saturacion = luz <= 0.5 ? rango / (mayor + menor) : rango / (2 - mayor - menor);
  const tono = mayor === r ? ((g - b) / rango + 6) % 6 : mayor === g ? (b - r) / rango + 2 : (r - g) / rango + 4;
  return [tono / 6, luz, saturacion];
}

function deTls(tono, luz, saturacion) {
  if (!saturacion) return [luz * 255, luz * 255, luz * 255];
  const q = luz <= 0.5 ? luz * (1 + saturacion) : luz + saturacion - luz * saturacion;
  const p = 2 * luz - q;
  const canal = (t) => {
    const u = ((t % 1) + 1) % 1;
    if (u < 1 / 6) return 255 * (p + (q - p) * 6 * u);
    if (u < 1 / 2) return 255 * q;
    if (u < 2 / 3) return 255 * (p + (q - p) * (2 / 3 - u) * 6);
    return 255 * p;
  };
  return [canal(tono + 1 / 3), canal(tono), canal(tono - 1 / 3)];
}

/** Aclara u oscurece un color, sin cambiarle el tono, hasta que se lea sobre el fondo. */
function legible(color, fondo, paso) {
  const [tono, luzInicial, saturacion] = aTls(color);
  let luz = luzInicial;
  let resultado = color;
  while (contraste(resultado, fondo) < CONTRASTE_MINIMO && luz > 0.05 && luz < 0.97) {
    luz = Math.min(0.97, luz + paso);
    resultado = deTls(tono, luz, saturacion);
  }
  return resultado;
}

const EN_OSCURO = {
  texto(hex) {
    const color = aRgb(hex);
    const [, luz, saturacion] = aTls(color);
    const esGris = saturacion < 0.12 || luz < 0.06;
    if (!esGris) return aHex(legible(color, FONDO_CLARO_EN_OSCURO, 0.02));
    if (luz >= 0.85) return '#' + hex;
    const parte = luz / 0.85;
    const gris = parte <= 0.47
      ? mezclar(TEXTO, TEXTO_MEDIO, parte / 0.47)
      : mezclar(TEXTO_MEDIO, TEXTO_TENUE, (parte - 0.47) / 0.53);
    return aHex(legible(gris, FONDO_CLARO_EN_OSCURO, 0.02));
  },
  fondo(hex) {
    const color = aRgb(hex);
    if (Math.min(...color) >= 250) return 'transparent';
    const [tono, luz, saturacion] = aTls(color);
    if (luz > 0.7) return aHex(mezclar(FONDO_OSCURO, color, PARTE_DE_BLANCO));
    if (luz > 0.3) return aHex(deTls(tono, 0.24, saturacion));
    return aHex(color);
  },
  borde(hex) {
    return aTls(aRgb(hex))[1] < 0.3 ? '#53638a' : '#34415f';
  },
};

const EN_CLARO = {
  texto(hex) {
    const color = aRgb(hex);
    return aTls(color)[1] >= 0.93 ? '#' + hex : aHex(legible(color, BLANCO, -0.02));
  },
  fondo: (hex) => (Math.min(...aRgb(hex)) >= 250 ? 'transparent' : '#' + hex),
  borde: (hex) => '#' + hex,
};

const DECLARACION = /(^|[^\w-])(color|background-color|background|border(?:-(?:top|right|bottom|left))?-color)(\s*:\s*)([^;"}]*)/gi;
const HEXADECIMAL = /#([0-9a-f]{6}|[0-9a-f]{3})\b/gi;

function usoDe(propiedad) {
  const nombre = propiedad.toLowerCase();
  if (nombre === 'color') return 'texto';
  return nombre.startsWith('background') ? 'fondo' : 'borde';
}

/** Cambia los colores de un documento por variables y agrega sus valores en cada tema. */
export function colorearDocumento(html) {
  const usados = new Map();

  const cambiar = (css) => css.replace(DECLARACION, (_, antes, propiedad, separador, valor) => {
    const uso = usoDe(propiedad);
    return antes + propiedad + separador + valor.replace(HEXADECIMAL, (__, hex) => {
      const variable = `--${uso}-${hex.toLowerCase()}`;
      usados.set(variable, [EN_OSCURO[uso](hex.toLowerCase()), EN_CLARO[uso](hex.toLowerCase())]);
      return `var(${variable})`;
    });
  });

  const cambiado = html
    .replace(/(<style[^>]*>)([\s\S]*?)(<\/style>)/gi, (_, abre, css, cierra) => abre + cambiar(css) + cierra)
    .replace(/(\sstyle=")([^"]*)(")/gi, (_, abre, css, cierra) => abre + cambiar(css) + cierra);

  const valores = (tema) => [...usados].map(([variable, par]) => `${variable}:${par[tema]}`).join(';');
  const estilos = `<style>:root{${valores(0)}}:root[data-tema="claro"]{${valores(1)}}</style>`;
  return { html: cambiado, estilos };
}
