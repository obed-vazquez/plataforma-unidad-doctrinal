import { Fragmento } from '../estudio';

export interface Seleccion {
  version: string;
  desde: Fragmento['desde'];
  hasta: Fragmento['hasta'];
  texto: string;
  rango: Range;
}

/** Selecciona en la página una parte del texto, como si se hubiera hecho con el puntero. */
export function seleccionar(raiz: HTMLElement, { version, desde, hasta }: Fragmento): void {
  /** El trozo que tiene esa letra. Con «final», una letra en la orilla es del trozo que termina ahí. */
  const orilla = ({ versiculo, letra }: Fragmento['desde'], final: boolean) => {
    const trozos = [...raiz.querySelectorAll<HTMLElement>(`[data-v="${versiculo}"] [data-version="${version}"] .t`)];
    const dentro = trozos.filter((trozo) => (final ? Number(trozo.dataset['i']) < letra : Number(trozo.dataset['i']) <= letra)).at(-1);
    const nodo = dentro?.firstChild;
    return nodo && { nodo, letra: Math.min(letra - Number(dentro.dataset['i']), nodo.textContent!.length) };
  };
  const [inicio, fin] = [orilla(desde, false), orilla(hasta, true)];
  if (inicio && fin) getSelection()?.setBaseAndExtent(inicio.nodo, inicio.letra, fin.nodo, fin.letra);
}

/** Lo que se seleccionó del texto, letra por letra, o «null» si no toca ningún versículo. */
export function leerSeleccion(raiz: HTMLElement): Seleccion | null {
  const seleccion = getSelection();
  if (!seleccion?.rangeCount || seleccion.isCollapsed) return null;
  const rango = seleccion.getRangeAt(0);
  if (!rango.intersectsNode(raiz)) return null;

  const partes: { version: string; versiculo: number; desde: number; texto: string }[] = [];
  for (const trozo of raiz.querySelectorAll<HTMLElement>('.t')) {
    if (!rango.intersectsNode(trozo)) continue;
    const letras = trozo.textContent ?? '';
    const dentro = (nodo: Node) => nodo.nodeType === Node.TEXT_NODE && trozo.contains(nodo);
    const desde = dentro(rango.startContainer) ? rango.startOffset : 0;
    const hasta = dentro(rango.endContainer) ? rango.endOffset : letras.length;
    // Tocar solo la orilla de un trozo no lo elige.
    if (desde >= hasta) continue;
    const { version } = trozo.closest<HTMLElement>('[data-version]')!.dataset as { version: string };
    if (partes.length && partes[0].version !== version) continue;
    partes.push({
      version,
      versiculo: Number(trozo.closest<HTMLElement>('[data-v]')!.dataset['v']),
      desde: Number(trozo.dataset['i']) + desde,
      texto: letras.slice(desde, hasta),
    });
  }

  // Los espacios de las orillas no se marcan.
  while (partes.length && !partes[0].texto.trim()) partes.shift();
  while (partes.length && !partes.at(-1)!.texto.trim()) partes.pop();
  if (!partes.length) return null;

  const [primera, ultima] = [partes[0], partes.at(-1)!];
  const sobra = primera.texto.length - primera.texto.trimStart().length;
  return {
    version: primera.version,
    desde: { versiculo: primera.versiculo, letra: primera.desde + sobra },
    hasta: { versiculo: ultima.versiculo, letra: ultima.desde + ultima.texto.trimEnd().length },
    texto: partes
      .map((parte, i) => (i && partes[i - 1].versiculo !== parte.versiculo ? ' ' : '') + parte.texto)
      .join('')
      .trim(),
    rango: rango.cloneRange(),
  };
}
