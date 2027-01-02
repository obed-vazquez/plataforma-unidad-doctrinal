/* Los libros, cómo se escribe una cita y cómo se entiende la que alguien escribe. */

type EnCadaIdioma = Record<'es' | 'en', string>;

/** Las secciones de la lista de libros. Hechos va con los evangelios y Apocalipsis con las cartas, para que ninguna caja sea de un solo libro. */
export type Parte = 'ley' | 'historia' | 'poesia' | 'profetas' | 'menores' | 'evangelios' | 'pablo' | 'cartas';

export interface Libro {
  /** El mismo de Libros de la Biblia. */
  id: string;
  testamento: 'AT' | 'NT';
  parte: Parte;
  nombre: EnCadaIdioma;
  /** El nombre, o uno más breve si es muy largo para la lista de libros. */
  enLista: EnCadaIdioma;
  abreviatura: EnCadaIdioma;
  /** Como va en la dirección: /bible/john/3/16. */
  ruta: string;
}

export interface Lugar {
  libro: string;
  capitulo: number;
}

export interface Pasaje extends Lugar {
  versiculos: number[];
}

// id | español | abreviatura | inglés | abreviatura | otras formas de escribirlo
const LISTA = `
gen|Génesis|Gn|Genesis|Gen|gn gén ge
exo|Éxodo|Éx|Exodus|Ex|ex exod
lev|Levítico|Lv|Leviticus|Lev|lv
num|Números|Nm|Numbers|Num|nm nu
deu|Deuteronomio|Dt|Deuteronomy|Deut|dt
jos|Josué|Jos|Joshua|Josh|
jue|Jueces|Jue|Judges|Judg|jc jdg
rut|Rut|Rt|Ruth|Ruth|ru
1sa|1 Samuel|1 S|1 Samuel|1 Sam|1sm 1sa
2sa|2 Samuel|2 S|2 Samuel|2 Sam|2sm 2sa
1re|1 Reyes|1 R|1 Kings|1 Kgs|1re 1ki 1ry
2re|2 Reyes|2 R|2 Kings|2 Kgs|2re 2ki 2ry
1cr|1 Crónicas|1 Cr|1 Chronicles|1 Chr|1cro 1ch
2cr|2 Crónicas|2 Cr|2 Chronicles|2 Chr|2cro 2ch
esd|Esdras|Esd|Ezra|Ezra|ezr
neh|Nehemías|Neh|Nehemiah|Neh|ne
est|Ester|Est|Esther|Esth|
job|Job|Job|Job|Job|jb
sal|Salmos|Sal|Psalms|Ps|salmo psalm sl psa pss
pro|Proverbios|Pr|Proverbs|Prov|prv
ecl|Eclesiastés|Ec|Ecclesiastes|Eccl|qo
can|Cantares|Cnt|Song of Solomon|Song|cant ct cantar songofsongs sos
isa|Isaías|Is|Isaiah|Isa|
jer|Jeremías|Jer|Jeremiah|Jer|jr
lam|Lamentaciones|Lm|Lamentations|Lam|
eze|Ezequiel|Ez|Ezekiel|Ezek|ezq
dan|Daniel|Dn|Daniel|Dan|da
os|Oseas|Os|Hosea|Hos|
joel|Joel|Jl|Joel|Joel|joe
am|Amós|Am|Amos|Amos|
abd|Abdías|Abd|Obadiah|Obad|ob
jon|Jonás|Jon|Jonah|Jonah|
miq|Miqueas|Mi|Micah|Mic|mq
nah|Nahúm|Nah|Nahum|Nah|na
hab|Habacuc|Hab|Habakkuk|Hab|
sof|Sofonías|Sof|Zephaniah|Zeph|zep
hag|Hageo|Hag|Haggai|Hag|ag
zac|Zacarías|Zac|Zechariah|Zech|za zec
mal|Malaquías|Mal|Malachi|Mal|ml
mt|Mateo|Mt|Matthew|Matt|mat
mc|Marcos|Mr|Mark|Mark|mc mar mk mrk
lc|Lucas|Lc|Luke|Luke|luc lk
jn|Juan|Jn|John|John|jua joh
hch|Hechos|Hch|Acts|Acts|hec act
rom|Romanos|Ro|Romans|Rom|rm
1co|1 Corintios|1 Co|1 Corinthians|1 Cor|
2co|2 Corintios|2 Co|2 Corinthians|2 Cor|
gal|Gálatas|Gá|Galatians|Gal|gl
ef|Efesios|Ef|Ephesians|Eph|efe
fil|Filipenses|Fil|Philippians|Phil|flp php
col|Colosenses|Col|Colossians|Col|
1ts|1 Tesalonicenses|1 Ts|1 Thessalonians|1 Thess|1tes 1th
2ts|2 Tesalonicenses|2 Ts|2 Thessalonians|2 Thess|2tes 2th
1ti|1 Timoteo|1 Ti|1 Timothy|1 Tim|1tm
2ti|2 Timoteo|2 Ti|2 Timothy|2 Tim|2tm
tit|Tito|Tit|Titus|Titus|tt
flm|Filemón|Flm|Philemon|Phlm|filem phm
heb|Hebreos|He|Hebrews|Heb|hb
stg|Santiago|Stg|James|Jas|sant jac jm
1pe|1 Pedro|1 P|1 Peter|1 Pet|1pt
2pe|2 Pedro|2 P|2 Peter|2 Pet|2pt
1jn|1 Juan|1 Jn|1 John|1 John|
2jn|2 Juan|2 Jn|2 John|2 John|
3jn|3 Juan|3 Jn|3 John|3 John|
jud|Judas|Jud|Jude|Jude|jd
ap|Apocalipsis|Ap|Revelation|Rev|apo rv`;

/** Con qué libro empieza cada parte, en el orden de la Biblia. */
const PARTES: Record<string, Parte> = {
  gen: 'ley', jos: 'historia', job: 'poesia', isa: 'profetas', os: 'menores',
  mt: 'evangelios', rom: 'pablo', heb: 'cartas',
};

const MAS_BREVE: Record<string, string> = { Tesalonicenses: 'Tesal.', Thessalonians: 'Thess.', 'Song of Solomon': 'Song of Sol.' };
const enLista = (nombre: string) => nombre.replace(/Tesalonicenses|Thessalonians|Song of Solomon/, (largo) => MAS_BREVE[largo]);

let parte: Parte = 'ley';

export const LIBROS: Libro[] = LISTA.trim().split('\n').map((renglon, i) => {
  const [id, es, corta, en, short] = renglon.split('|');
  parte = PARTES[id] ?? parte;
  return {
    id,
    testamento: i < 39 ? 'AT' : 'NT',
    parte,
    nombre: { es, en },
    enLista: { es: enLista(es), en: enLista(en) },
    abreviatura: { es: corta, en: short },
    ruta: en.toLowerCase().replaceAll(' ', '-'),
  };
});

const POR_ID = new Map(LIBROS.map((libro) => [libro.id, libro]));

export const libroDe = (id: string): Libro => POR_ID.get(id)!;
export const existeLibro = (id: string): boolean => POR_ID.has(id);

/** Sin acentos, espacios ni puntos, para comparar lo que se escribe. */
const llano = (texto: string) =>
  texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[\s.ªº-]/g, '');

const FORMAS = new Map<string, Libro>();
LISTA.trim().split('\n').forEach((renglon, i) => {
  const [id, es, corta, en, short, otras] = renglon.split('|');
  for (const forma of [id, es, en, corta, short, ...otras.split(' ')]) {
    const clave = llano(forma);
    if (clave && !FORMAS.has(clave)) FORMAS.set(clave, LIBROS[i]);
  }
});

/** El libro que se quiso escribir: una de sus formas o el principio de su nombre. */
export function buscarLibro(texto: string): Libro | null {
  const escrito = llano(texto.replace(/^\s*(i{1,3})\s+/i, (_, romano: string) => `${romano.length} `));
  if (!escrito) return null;
  return (
    FORMAS.get(escrito) ??
    (escrito.length > 1
      ? LIBROS.find((libro) => llano(libro.nombre.es).startsWith(escrito) || llano(libro.nombre.en).startsWith(escrito))
      : undefined) ??
    null
  );
}

/** «16-18, 20» → [16, 17, 18, 20] */
export function leerVersiculos(texto: string): number[] {
  const numeros = new Set<number>();
  for (const parte of texto.split(',')) {
    const [desde, hasta = desde] = parte.split(/[-–]/).map((n) => parseInt(n, 10));
    if (!desde || !hasta || hasta - desde > 200) continue;
    for (let n = Math.min(desde, hasta); n <= Math.max(desde, hasta); n++) numeros.add(n);
  }
  return [...numeros].sort((a, b) => a - b);
}

/** [16, 17, 18, 20] → «16-18,20» */
export function rangos(versiculos: number[], separador = ', ', guion = '-'): string {
  const partes: string[] = [];
  for (let i = 0; i < versiculos.length; i++) {
    const desde = versiculos[i];
    while (versiculos[i + 1] === versiculos[i] + 1) i++;
    partes.push(versiculos[i] === desde ? `${desde}` : `${desde}${guion}${versiculos[i]}`);
  }
  return partes.join(separador);
}

export type Lectura =
  | { pasaje: Pasaje; problema?: undefined }
  /** El libro existe, pero no ese capítulo o ese versículo: `cerca` es lo que sí hay. */
  | { pasaje?: undefined; problema: 'capitulo' | 'versiculo'; libro: Libro; hay: number; cerca: Pasaje }
  | { pasaje?: undefined; problema: 'libro' | 'vacio' };

/**
 * Entiende una cita: «Jn 3:16», «juan 3.16-18», «1 co 13», «Judas 3».
 * `capitulos` dice cuántos versículos tiene cada capítulo de un libro en la versión que se lee.
 */
export function leerCita(texto: string, capitulos: (libro: string) => number[]): Lectura {
  const partes = /^\s*((?:[1-3]|i{1,3}(?=\s))?\s*[ªº]?\s*[a-záéíóúñü.\s]+?)[\s.]*(?:(\d+)\s*(?:[:.,\s]\s*(\d[\d\s,–-]*))?)?\s*$/i.exec(texto);
  if (!texto.trim()) return { problema: 'vacio' };
  const libro = partes && buscarLibro(partes[1]);
  if (!libro) return { problema: 'libro' };
  const hay = capitulos(libro.id);
  let capitulo = Number(partes[2] ?? 1);
  let versiculos = leerVersiculos(partes[3] ?? '');
  // En los libros de un solo capítulo se acostumbra citar solo el versículo.
  if (hay.length === 1 && capitulo > 1 && !versiculos.length) [capitulo, versiculos] = [1, [capitulo]];
  if (!capitulo || capitulo > hay.length) {
    const ultimo = { libro: libro.id, capitulo: hay.length, versiculos: [] };
    return { problema: 'capitulo', libro, hay: hay.length, cerca: ultimo };
  }
  const maximo = hay[capitulo - 1];
  if (versiculos.some((n) => n > maximo)) {
    return { problema: 'versiculo', libro, hay: maximo, cerca: { libro: libro.id, capitulo, versiculos: [] } };
  }
  return { pasaje: { libro: libro.id, capitulo, versiculos } };
}

/** El nombre de un capítulo: «Juan 3», «Salmo 23». */
export function tituloDe({ libro, capitulo }: Lugar, idioma: 'es' | 'en', corto = false): string {
  const { nombre, abreviatura } = libroDe(libro);
  const singular = libro === 'sal' && !corto ? { es: 'Salmo', en: 'Psalm' }[idioma] : null;
  return `${singular ?? (corto ? abreviatura : nombre)[idioma]} ${capitulo}`;
}

/** «Juan 3:16-18, 20» */
export function citaDe(pasaje: Pasaje, idioma: 'es' | 'en', corto = false): string {
  const titulo = tituloDe(pasaje, idioma, corto);
  return pasaje.versiculos.length ? `${titulo}:${rangos(pasaje.versiculos)}` : titulo;
}

/** La dirección de un pasaje dentro de la plataforma. */
export function direccionDe({ libro, capitulo, versiculos }: Pasaje): string {
  const base = `/bible/${libroDe(libro).ruta}/${capitulo}`;
  return versiculos.length ? `${base}/${rangos(versiculos, ',')}` : base;
}

/** Al revés: el pasaje de una dirección de la plataforma, o «null» si es de otra cosa. */
export function pasajeDeDireccion(ruta: string): Pasaje | null {
  const [, libro = '', capitulo = '1', versiculos = ''] = /^\/bible\/([^/]+)(?:\/(\d+))?(?:\/([\d,-]+))?\/?$/.exec(decodeURIComponent(ruta)) ?? [];
  const suyo = buscarLibro(libro)?.id;
  return suyo ? { libro: suyo, capitulo: +capitulo, versiculos: leerVersiculos(versiculos) } : null;
}

export const claveDe = (libro: string, capitulo: number, versiculo: number): string => `${libro}.${capitulo}.${versiculo}`;

/** Los versículos de un pasaje que todavía no están entre otros, o «null» si ya están todos. */
export function faltanEn(pasajes: Pasaje[], { libro, capitulo, versiculos }: Pasaje): Pasaje | null {
  const nuevos = versiculos.filter((n) => !pasajes.some((p) => p.libro === libro && p.capitulo === capitulo && p.versiculos.includes(n)));
  return nuevos.length ? { libro, capitulo, versiculos: nuevos } : null;
}

/** Agrega un pasaje a otros sin repetir versículos. */
export function agregarPasaje(pasajes: Pasaje[], pasaje: Pasaje): Pasaje[] {
  const nuevo = faltanEn(pasajes, pasaje);
  return nuevo ? [...pasajes, nuevo] : pasajes;
}

/** Agrega un versículo, junto al que tenga al lado, o lo quita. Siempre queda alguno. */
export function conVersiculo(pasajes: Pasaje[], { libro, capitulo }: Lugar, numero: number, va: boolean): Pasaje[] {
  const esDeAhi = (pasaje: Pasaje) => pasaje.libro === libro && pasaje.capitulo === capitulo;
  if (pasajes.some((pasaje) => esDeAhi(pasaje) && pasaje.versiculos.includes(numero)) === va) return pasajes;
  if (!va) {
    const quedan = pasajes
      .map((pasaje) => (esDeAhi(pasaje) ? { ...pasaje, versiculos: pasaje.versiculos.filter((n) => n !== numero) } : pasaje))
      .filter(({ versiculos }, i) => versiculos.length || !pasajes[i].versiculos.length);
    return quedan.length ? quedan : pasajes;
  }
  const vecino = pasajes.findIndex((pasaje) => esDeAhi(pasaje) && pasaje.versiculos.some((n) => Math.abs(n - numero) === 1));
  if (vecino < 0) return [...pasajes, { libro, capitulo, versiculos: [numero] }];
  return pasajes.map((pasaje, i) => (i === vecino ? { ...pasaje, versiculos: [...pasaje.versiculos, numero].sort((a, b) => a - b) } : pasaje));
}

export function deClave(clave: string): Pasaje {
  const [libro, capitulo, versiculo] = clave.split('.');
  return { libro, capitulo: +capitulo, versiculos: [+versiculo] };
}

// ------------------------------------- de un capítulo a otro ---

export const mismoLugar = (a: Lugar, b: Lugar): boolean => a.libro === b.libro && a.capitulo === b.capitulo;

const ORDEN = new Map(LIBROS.map(({ id }, i) => [id, i]));

/** Cuál va primero en la Biblia: negativo si es el primero, como lo pide «sort». */
export function compararClaves(a: string, b: string): number {
  const [x, y] = [deClave(a), deClave(b)];
  return ORDEN.get(x.libro)! - ORDEN.get(y.libro)! || x.capitulo - y.capitulo || x.versiculos[0] - y.versiculos[0];
}

/** El capítulo de antes y el que sigue, aunque sean de otro libro. `capitulos` dice cuántos versículos tiene cada uno. */
export function vecinosDe({ libro, capitulo }: Lugar, capitulos: (libro: string) => number[]): { anterior: Lugar | null; siguiente: Lugar | null } {
  const i = ORDEN.get(libro)!;
  const [antes, despues] = [LIBROS[i - 1]?.id, LIBROS[i + 1]?.id];
  return {
    anterior: capitulo > 1 ? { libro, capitulo: capitulo - 1 } : antes ? { libro: antes, capitulo: capitulos(antes).length } : null,
    siguiente: capitulo < capitulos(libro).length ? { libro, capitulo: capitulo + 1 } : despues ? { libro: despues, capitulo: 1 } : null,
  };
}

/** Todos los versículos entre dos, con ellos, aunque estén en capítulos o en libros distintos. */
export function tramoEntre(desde: string, hasta: string, capitulos: (libro: string) => number[]): string[] {
  const [inicio, fin] = [deClave(desde), deClave(hasta)];
  const claves: string[] = [];
  for (let lugar: Lugar | null = inicio; lugar; lugar = vecinosDe(lugar, capitulos).siguiente) {
    const ultimo = mismoLugar(lugar, fin);
    const primero = mismoLugar(lugar, inicio) ? inicio.versiculos[0] : 1;
    const hastaAqui = ultimo ? fin.versiculos[0] : capitulos(lugar.libro)[lugar.capitulo - 1];
    for (let n = primero; n <= hastaAqui; n++) claves.push(claveDe(lugar.libro, lugar.capitulo, n));
    if (ultimo) break;
  }
  return claves;
}

export const clavesDe = ({ libro, capitulo, versiculos }: Pasaje): string[] => versiculos.map((n) => claveDe(libro, capitulo, n));

/** Los versículos, juntos por capítulo y en el orden de la Biblia. */
export function pasajesDe(claves: string[]): Pasaje[] {
  const pasajes: Pasaje[] = [];
  for (const clave of [...claves].sort(compararClaves)) {
    const este = deClave(clave);
    const ultimo = pasajes.at(-1);
    if (ultimo && mismoLugar(ultimo, este)) ultimo.versiculos.push(...este.versiculos);
    else pasajes.push(este);
  }
  return pasajes;
}

/** «Lucas 1:78-80; 2:1-3». El libro se dice una vez. */
export function citaDeVarios(pasajes: Pasaje[], idioma: 'es' | 'en', corto = false): string {
  return pasajes
    .map((pasaje, i) => {
      const seguido = pasajes[i - 1]?.libro === pasaje.libro;
      return seguido ? `${pasaje.capitulo}${pasaje.versiculos.length ? `:${rangos(pasaje.versiculos)}` : ''}` : citaDe(pasaje, idioma, corto);
    })
    .join('; ');
}

/** Lo que un enlace agrega a su primer pasaje: «luke.2.1-3~john.1.1». */
export const masPasajes = (pasajes: Pasaje[]): string =>
  pasajes.map(({ libro, capitulo, versiculos }) => `${libroDe(libro).ruta}.${capitulo}.${rangos(versiculos, ',')}`).join('~');

/** Al revés. Lo que no exista se deja fuera. */
export function leerMasPasajes(texto: string, capitulos: (libro: string) => number[]): Pasaje[] {
  return texto.split('~').flatMap((parte) => {
    const [ruta = '', capitulo = '', versiculos = ''] = parte.split('.');
    const libro = buscarLibro(ruta)?.id;
    const cuantos = libro && capitulos(libro)[+capitulo - 1];
    const hay = cuantos ? leerVersiculos(versiculos).filter((n) => n <= cuantos) : [];
    return hay.length ? [{ libro: libro!, capitulo: +capitulo, versiculos: hay }] : [];
  });
}
