/* Calcula los números de Strong de un capítulo de la NVI, aparte del servidor: aprender de las demás
   versiones tarda unos segundos, y mientras tanto el servidor sigue respondiendo.

   Recibe «{ libro, capitulo, versiculos }» y responde la liga de cada versículo. No guarda nada. */
import { parentPort } from 'node:worker_threads';
import { ligarCapitulo } from './liga-originales.mts';

parentPort!.on('message', ({ llave, libro, capitulo, versiculos }: { llave: string; libro: string; capitulo: number; versiculos: string[] }) => {
  let ligas: string[] | null = null;
  try {
    ligas = ligarCapitulo(libro, capitulo, versiculos);
  } catch (error) {
    console.error(error);
  }
  parentPort!.postMessage({ llave, ligas });
});
