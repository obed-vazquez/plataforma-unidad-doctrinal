import { Ajustes } from '../estudio';

type Fuente = Ajustes['fuente'];

/** Los tipos de letra que se pueden elegir. Los que traen «pide» no los usa el resto de la plataforma. */
export const FUENTES: Record<Fuente, { nombre: string; familia: string; pide?: string }> = {
  literata: { nombre: 'Literata', familia: 'Literata, Georgia, serif' },
  figtree: { nombre: 'Figtree', familia: 'Figtree, "Segoe UI", sans-serif' },
  lora: { nombre: 'Lora', familia: 'Lora, Georgia, serif', pide: 'Lora:ital,wght@0,400..700;1,400..700' },
  merriweather: { nombre: 'Merriweather', familia: 'Merriweather, Georgia, serif', pide: 'Merriweather:ital,wght@0,400..700;1,400..700' },
  garamond: { nombre: 'EB Garamond', familia: '"EB Garamond", Garamond, serif', pide: 'EB+Garamond:ital,wght@0,400..700;1,400..700' },
  source: { nombre: 'Source Serif', familia: '"Source Serif 4", Georgia, serif', pide: 'Source+Serif+4:ital,wght@0,400..700;1,400..700' },
  noto: { nombre: 'Noto Sans', familia: '"Noto Sans", "Segoe UI", sans-serif', pide: 'Noto+Sans:ital,wght@0,400..700;1,400..700' },
  atkinson: {
    nombre: 'Atkinson',
    familia: '"Atkinson Hyperlegible Next", Verdana, sans-serif',
    pide: 'Atkinson+Hyperlegible+Next:ital,wght@0,400..700;1,400..700',
  },
};

const traidas = new Set<Fuente>();

/** Trae los tipos de letra cuando hacen falta, para que abrir la Biblia no espere por los que no se usan. */
export function traerFuentes(fuentes: Fuente[]): void {
  const faltan = fuentes.filter((id) => FUENTES[id]?.pide && !traidas.has(id));
  if (!faltan.length) return;
  for (const id of faltan) traidas.add(id);
  const familias = faltan.map((id) => `family=${FUENTES[id].pide}`).join('&');
  document.head.append(
    Object.assign(document.createElement('link'), { rel: 'stylesheet', href: `https://fonts.googleapis.com/css2?${familias}&display=swap` }),
  );
}
