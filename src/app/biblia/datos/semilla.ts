/* Lo que ya tiene marcado y escrito la cuenta de muestra la primera vez que se abre la Biblia. */

import type { Datos } from '../estudio';

const haceDias = (dias: number) => new Date(Date.now() - dias * 864e5).toISOString();

const NOTAS = {
  es: {
    creacion: 'Si *todas* las cosas fueron hechas por él, entonces él no es una de las cosas hechas.',
    deidad: 'La deidad de Cristo',
    deidadTexto: 'Versículos para explicar que Jesús es Dios:\n\n- **Juan 1:1**, el Verbo era Dios.\n- **Juan 1:14**, el Verbo se hizo carne.\n- **Juan 20:28**, Tomás lo llama Dios y él no lo corrige.',
  },
  en: {
    creacion: 'If *all* things were made by him, then he is not one of the things that were made.',
    deidad: 'The deity of Christ',
    deidadTexto: 'Verses to explain that Jesus is God:\n\n- **John 1:1**, the Word was God.\n- **John 1:14**, the Word was made flesh.\n- **John 20:28**, Thomas calls him God and he does not correct him.',
  },
};

export function SEMILLA(): Pick<Datos, 'enteros' | 'parciales' | 'notas' | 'marcadores' | 'historial'> {
  const textos = NOTAS[window.UnidadDoctrinal.idioma()];
  const enJuan1 = { libro: 'jn', capitulo: 1 };
  return {
    enteros: { 'jn.1.14': 'amarillo' },
    parciales: [
      { ...enJuan1, id: 'm5', version: 'rv1602p', color: 'azul', desde: { versiculo: 1, letra: 61 }, hasta: { versiculo: 1, letra: 80 } },
      { ...enJuan1, id: 'm6', version: 'rv1602p', color: 'verde', desde: { versiculo: 4, letra: 21 }, hasta: { versiculo: 5, letra: 37 } },
      { ...enJuan1, id: 'm1', version: 'rv1909', color: 'azul', desde: { versiculo: 1, letra: 57 }, hasta: { versiculo: 1, letra: 74 } },
      { ...enJuan1, id: 'm2', version: 'rv1909', color: 'verde', desde: { versiculo: 4, letra: 24 }, hasta: { versiculo: 5, letra: 37 } },
      { ...enJuan1, id: 'm3', version: 'kjv', color: 'azul', desde: { versiculo: 1, letra: 62 }, hasta: { versiculo: 1, letra: 78 } },
      { ...enJuan1, id: 'm4', version: 'kjv', color: 'verde', desde: { versiculo: 4, letra: 21 }, hasta: { versiculo: 5, letra: 33 } },
    ],
    notas: [
      {
        id: 'n1', titulo: '', texto: textos.creacion, publica: true,
        pasajes: [{ ...enJuan1, versiculos: [3] }],
        creada: haceDias(9), cambiada: haceDias(9),
      },
      {
        id: 'n2', titulo: textos.deidad, texto: textos.deidadTexto, publica: true,
        pasajes: [{ ...enJuan1, versiculos: [1] }, { ...enJuan1, versiculos: [14] }, { libro: 'jn', capitulo: 20, versiculos: [28] }],
        creada: haceDias(21), cambiada: haceDias(4),
      },
    ],
    marcadores: [
      { clave: 'jn.3.16', creado: haceDias(50), abierto: haceDias(3) },
      { clave: 'sal.23.1', creado: haceDias(12), abierto: haceDias(12) },
      { clave: '2ti.3.16', creado: haceDias(80), abierto: haceDias(41) },
    ],
    historial: [
      { ...enJuan1, versiculos: [], version: window.UnidadDoctrinal.idioma() === 'es' ? 'rv1909' : 'kjv' },
      { libro: 'sal', capitulo: 23, versiculos: [], version: 'kjv' },
      { libro: 'gen', capitulo: 1, versiculos: [], version: 'kjv' },
    ],
  };
}
