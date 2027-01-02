/* Las notas se guardan en Markdown y se escriben viéndolas ya con su formato.
   Admite negritas, cursivas, títulos, listas, citas y enlaces. Lo demás queda
   como texto, así que una nota nunca puede ejecutar nada. */

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
const escapar = (texto: string) => texto.replace(/[&<>"]/g, (c) => ESCAPES[c]);

/** La dirección, si es de una página web. */
export function direccionWeb(texto: string): string | null {
  const limpia = texto.trim();
  if (/\s/.test(limpia) || !/^https?:\/\/[^/.]+\.[^/]|^https?:\/\/localhost/i.test(limpia)) return null;
  try {
    return new URL(limpia).href;
  } catch {
    return null;
  }
}

function enLinea(texto: string): string {
  const enlaces: string[] = [];
  const conMarcas = texto.replace(/\[([^\]]+)\]\((\S+?)\)|<(https?:\/\/[^\s<>]+)>/g, (todo, nombre: string, direccion: string, sola?: string) => {
    if (sola) [nombre, direccion] = [sola, sola];
    const web = direccionWeb(direccion);
    if (!web) return todo;
    enlaces.push(`<a href="${escapar(web)}" target="_blank" rel="noopener nofollow">${formato(nombre)}</a>`);
    return `\u0001${enlaces.length - 1}\u0001`;
  });
  return formato(conMarcas).replace(/\u0001(\d+)\u0001/g, (_, i) => enlaces[+i]);
}

const formato = (texto: string) =>
  escapar(texto)
    .replace(/\\([*_\\[\]#>-])/g, (_, c: string) => `&#${c.charCodeAt(0)};`)
    .replace(/\*\*(\S(?:.*?\S)?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(\S(?:.*?\S)?)\*/g, '<em>$1</em>');

/** Unos renglones para ponerlos en medio de lo que ya está escrito, sin abrir un párrafo. */
export const aRenglones = (markdown: string): string => markdown.split(/\n+/).map(enLinea).join('<br>');

export function aHtml(markdown: string): string {
  const salida: string[] = [];
  let lista: 'ul' | 'ol' | null = null;
  const cierraLista = () => {
    if (lista) salida.push(`</${lista}>`);
    lista = null;
  };
  for (const renglon of markdown.replace(/\r/g, '').split('\n')) {
    const vineta = /^\s*[-*] (.*)$/.exec(renglon);
    const numero = /^\s*\d+\. (.*)$/.exec(renglon);
    const clase = vineta ? 'ul' : numero ? 'ol' : null;
    if (clase !== lista) {
      cierraLista();
      if (clase) salida.push(`<${clase}>`);
      lista = clase;
    }
    const titulo = /^#{1,6} (.*)$/.exec(renglon);
    const cita = /^> ?(.*)$/.exec(renglon);
    if (vineta || numero) salida.push(`<li>${enLinea((vineta ?? numero)![1])}</li>`);
    else if (titulo) salida.push(`<h3>${enLinea(titulo[1])}</h3>`);
    else if (cita) salida.push(`<blockquote>${enLinea(cita[1])}</blockquote>`);
    else if (renglon.trim()) salida.push(`<p>${enLinea(renglon)}</p>`);
  }
  cierraLista();
  return salida.join('').replaceAll('</blockquote><blockquote>', '<br>');
}

/** Lo mínimo de un nodo del navegador que se necesita para leerlo. */
interface Nodo {
  nodeType: number;
  nodeName: string;
  textContent: string | null;
  childNodes: ArrayLike<Nodo>;
  getAttribute?(nombre: string): string | null;
}

const BLOQUES = new Set(['P', 'DIV', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'BLOCKQUOTE', 'UL', 'OL', 'LI']);

/** Convierte a Markdown lo que se escribió en el editor. */
export function aMarkdown(raiz: Nodo): string {
  const renglones: string[] = [];
  let actual = '';
  const termina = (prefijo = '') => {
    const texto = actual.replace(/\u00a0/g, ' ').trim();
    if (texto) renglones.push(prefijo + texto);
    actual = '';
  };

  const rodea = (nodo: Nodo, marca: string) => {
    const antes = actual;
    actual = '';
    hijos(nodo);
    const [, izquierda, texto, derecha] = /^(\s*)([\s\S]*?)(\s*)$/.exec(actual)!;
    actual = antes + (texto ? `${izquierda}${marca}${texto}${marca}${derecha}` : actual);
  };

  const hijos = (nodo: Nodo) => Array.from(nodo.childNodes).forEach(lee);

  function lee(nodo: Nodo): void {
    if (nodo.nodeType === 3) {
      actual += (nodo.textContent ?? '').replace(/\n/g, ' ').replace(/([*\\])/g, '\\$1');
      return;
    }
    if (nodo.nodeType !== 1) return;
    const nombre = nodo.nodeName;
    if (nombre === 'BR') return termina();
    if (nombre === 'STRONG' || nombre === 'B') return rodea(nodo, '**');
    if (nombre === 'EM' || nombre === 'I') return rodea(nodo, '*');
    if (nombre === 'A') {
      const direccion = direccionWeb(nodo.getAttribute?.('href') ?? '');
      const antes = actual;
      actual = '';
      hijos(nodo);
      actual = antes + (direccion && actual.trim() ? `[${actual}](${direccion})` : actual);
      return;
    }
    if (!BLOQUES.has(nombre)) return hijos(nodo);
    termina();
    if (nombre === 'UL' || nombre === 'OL') {
      Array.from(nodo.childNodes)
        .filter((hijo) => hijo.nodeName === 'LI')
        .forEach((hijo, i) => {
          hijos(hijo);
          termina(nombre === 'UL' ? '- ' : `${i + 1}. `);
        });
      return;
    }
    const desde = renglones.length;
    hijos(nodo);
    const prefijo = /^H\d$/.test(nombre) ? '## ' : nombre === 'BLOCKQUOTE' ? '> ' : '';
    termina();
    if (prefijo) for (let i = desde; i < renglones.length; i++) renglones[i] = prefijo + renglones[i];
  }

  hijos(raiz);
  termina();

  // Un renglón vacío entre párrafos; los de una misma lista o cita van juntos.
  const clase = (renglon: string) => (/^(- |\d+\. |> )/.exec(renglon)?.[1] ?? '').replace(/\d+/, '1');
  return renglones.map((renglon, i) => (i && (!clase(renglon) || clase(renglon) !== clase(renglones[i - 1])) ? '\n' : '') + renglon).join('\n');
}

/** Las palabras de una nota sin su formato, para la lista y para buscar. */
export const sinFormato = (markdown: string): string =>
  markdown
    .replace(/\[([^\]]+)\]\(\S+?\)/g, '$1')
    .replace(/^\s*(#{1,6} |> ?|- |\d+\. )/gm, '')
    .replace(/\\?\*+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
