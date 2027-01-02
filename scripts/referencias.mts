/* Escribe public/referencias a partir de las referencias de OpenBible.info (CC BY), que se descargan de
   https://www.openbible.info/labs/cross-references/

     node --no-warnings scripts/referencias.mts <cross_references.txt>

   Cada referencia trae los votos de quienes la consideran útil. Con pocos votos hay muchas que solo
   comparten una palabra, como las «muchas aguas» de Juan 3:23 con las de Ezequiel: esas no se ofrecen. */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { LIBROS } from '../src/app/biblia/modelo/libros.ts';

const VOTOS = 5;
const MAXIMO = 8;
/** Los nombres que usa ese archivo, en el orden de los libros. */
const SUYOS = (
  'Gen Exod Lev Num Deut Josh Judg Ruth 1Sam 2Sam 1Kgs 2Kgs 1Chr 2Chr Ezra Neh Esth Job Ps Prov Eccl Song Isa Jer Lam Ezek Dan ' +
  'Hos Joel Amos Obad Jonah Mic Nah Hab Zeph Hag Zech Mal Matt Mark Luke John Acts Rom 1Cor 2Cor Gal Eph Phil Col 1Thess 2Thess ' +
  '1Tim 2Tim Titus Phlm Heb Jas 1Pet 2Pet 1John 2John 3John Jude Rev'
).split(' ');

interface Referencia {
  votos: number;
  a: string;
}

/** «1John.4.9-1John.4.10» → «1jn 4:9-10». Lo que pasa de un capítulo a otro empieza en su primer versículo. */
function cita(suya: string): string {
  const [desde, hasta] = suya.split('-').map((punta) => punta.split('.'));
  const fin = hasta && hasta[0] === desde[0] && hasta[1] === desde[1] ? `-${hasta[2]}` : '';
  return `${idDe(desde[0])} ${desde[1]}:${desde[2]}${fin}`;
}

function idDe(suyo: string): string {
  const i = SUYOS.indexOf(suyo);
  if (i < 0) throw new Error(`No se conoce el libro «${suyo}».`);
  return LIBROS[i].id;
}

const [archivo] = process.argv.slice(2);
if (!archivo) throw new Error('Falta el archivo de OpenBible.info.');
const porLibro = new Map<string, Map<string, Referencia[]>>(LIBROS.map(({ id }) => [id, new Map()]));
for (const renglon of readFileSync(archivo, 'utf8').split('\n').slice(1)) {
  const [de, a, votos] = renglon.trim().split('\t');
  if (!a || Number(votos) < VOTOS) continue;
  const [libro, capitulo, versiculo] = de.split('.');
  const suyas = porLibro.get(idDe(libro))!;
  const clave = `${capitulo}:${versiculo}`;
  if (!suyas.has(clave)) suyas.set(clave, []);
  suyas.get(clave)!.push({ votos: Number(votos), a: cita(a) });
}

const carpeta = new URL('../public/referencias/', import.meta.url);
mkdirSync(carpeta, { recursive: true });
let [conAlguna, todas] = [0, 0];
for (const [libro, suyas] of porLibro) {
  const salida = Object.fromEntries(
    [...suyas].map(([clave, lista]) => {
      const mejores = [...new Set(lista.sort((a, b) => b.votos - a.votos).map(({ a }) => a))].slice(0, MAXIMO);
      conAlguna++;
      todas += mejores.length;
      return [clave, mejores.join('; ')];
    }),
  );
  writeFileSync(new URL(`${libro}.json`, carpeta), JSON.stringify(salida));
}
console.log(`${conAlguna} versículos con referencias, ${todas} en total`);
