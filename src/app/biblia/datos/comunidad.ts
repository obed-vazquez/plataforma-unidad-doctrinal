/* Notas públicas de ejemplo. Las personas son inventadas. */

import { Pasaje, claveDe, leerCita } from '../modelo/libros';
import CAPITULOS from './capitulos.json';

type EnCadaIdioma = Record<IdiomaPlataforma, string>;

export interface NotaAjena {
  id: string;
  /** Vacío: escribe como anónimo. */
  autor: string;
  /** El idioma en que se escribió; en el otro se muestra traducida. */
  idioma: IdiomaPlataforma;
  /** Hace cuántos días. */
  dias: number;
  votos: number;
  citas: string[];
  titulo?: EnCadaIdioma;
  texto: EnCadaIdioma;
}

export const COMUNIDAD: NotaAjena[] = [
  {
    id: 'c1', autor: 'Marta R.', idioma: 'es', dias: 64, votos: 48, citas: ['jn 1:1'],
    texto: {
      es: 'El versículo dice tres cosas del Verbo: **cuándo** (en el principio ya era), **con quién** (con Dios) y **quién es** (era Dios). Las tres hacen falta: si se quita una, se pierde lo que dicen las otras dos.',
      en: 'The verse says three things about the Word: **when** (in the beginning he already was), **with whom** (with God) and **who he is** (he was God). All three are needed: take one away and you lose what the other two say.',
    },
  },
  {
    id: 'c2', autor: 'Daniel O.', idioma: 'en', dias: 31, votos: 35, citas: ['jn 1:1,14'],
    titulo: { es: 'El Verbo hecho carne', en: 'The Word made flesh' },
    texto: {
      es: 'Conviene leer juntos los versículos 1 y 14. El que *era* desde el principio *fue hecho* carne: el primer verbo no tiene comienzo y el segundo sí.',
      en: 'Verses 1 and 14 are best read together. The one who *was* from the beginning *was made* flesh: the first verb has no starting point and the second one does.',
    },
  },
  {
    id: 'c3', autor: '', idioma: 'es', dias: 90, votos: 21, citas: ['jn 1:1'],
    texto: {
      es: 'Comienza con las mismas palabras que Génesis 1:1. Juan quiere que pensemos en la creación antes de hablarnos de Jesús.',
      en: 'It opens with the same words as Genesis 1:1. John wants us to think about creation before he tells us about Jesus.',
    },
  },
  {
    id: 'c4', autor: 'Samuel T.', idioma: 'es', dias: 120, votos: 13, citas: ['jn 1:1'],
    texto: {
      es: 'Para enseñarlo en clase me sirve preguntar:\n\n- ¿Qué existía antes del principio?\n- ¿Cómo puede alguien estar con Dios y ser Dios?\n- ¿Quién es el Verbo según el versículo 14?',
      en: 'When I teach it I like to ask:\n\n- What existed before the beginning?\n- How can someone be with God and be God?\n- Who is the Word according to verse 14?',
    },
  },
  {
    id: 'c5', autor: 'Ruth M.', idioma: 'en', dias: 12, votos: 9, citas: ['jn 1:1'],
    texto: {
      es: 'La palabra griega es *lógos*. Significa «palabra» o «mensaje»: Jesús es lo que Dios quiso decirnos.',
      en: 'The Greek word is *lógos*. It means “word” or “message”: Jesus is what God wanted to tell us.',
    },
  },
  {
    id: 'c6', autor: 'Elías P.', idioma: 'es', dias: 2, votos: 1, citas: ['jn 1:1'],
    texto: {
      es: 'Me ayudó compararlo con 1 Juan 1:1, donde el mismo autor dice que lo vieron y lo tocaron.',
      en: 'It helped me to compare it with 1 John 1:1, where the same author says they saw and touched him.',
    },
  },
  {
    id: 'c7', autor: '', idioma: 'es', dias: 200, votos: 4, citas: ['jn 1:1'],
    texto: {
      es: 'Lo aprendí de memoria de niño y hasta hoy lo entiendo mejor.',
      en: 'I learned it by heart as a child, and only now do I understand it better.',
    },
  },
  {
    id: 'c8', autor: 'Marta R.', idioma: 'es', dias: 58, votos: 17, citas: ['jn 1:12'],
    texto: {
      es: '«Recibieron» y «creen» explican lo mismo. No se nace hijo de Dios: se llega a serlo al creer.',
      en: '“Received” and “believe” explain the same thing. No one is born a child of God: we become one by believing.',
    },
  },
  {
    id: 'c9', autor: 'Noemí G.', idioma: 'en', dias: 44, votos: 26, citas: ['jn 1:14'],
    texto: {
      es: '«Habitó» es, literalmente, «puso su tienda». Recuerda al tabernáculo, donde la gloria de Dios estaba en medio del pueblo.',
      en: '“Dwelt” is literally “pitched his tent”. It recalls the tabernacle, where the glory of God was among the people.',
    },
  },
  {
    id: 'c10', autor: 'Daniel O.', idioma: 'es', dias: 75, votos: 11, citas: ['jn 1:29'],
    texto: {
      es: 'Juan el Bautista lo llama Cordero antes de que hiciera un solo milagro. Su muerte estaba en el plan desde el principio.',
      en: 'John the Baptist calls him the Lamb before he had done a single miracle. His death was in the plan from the start.',
    },
  },
  {
    id: 'c11', autor: 'Samuel T.', idioma: 'es', dias: 22, votos: 40, citas: ['jn 3:16'],
    texto: {
      es: 'Tiene la causa (*de tal manera amó*), el regalo (*dio a su Hijo*), la condición (*todo aquel que en él cree*) y el resultado (*vida eterna*).',
      en: 'It has the cause (*so loved*), the gift (*gave his only begotten Son*), the condition (*whosoever believeth*) and the result (*everlasting life*).',
    },
  },
  {
    id: 'c12', autor: 'Ruth M.', idioma: 'en', dias: 51, votos: 33, citas: ['ef 2:8-10'],
    titulo: { es: 'Fe y obras', en: 'Faith and works' },
    texto: {
      es: 'El orden importa: los versículos 8 y 9 dicen que no somos salvos **por** obras, y el 10 que somos salvos **para** buenas obras.',
      en: 'The order matters: verses 8 and 9 say we are not saved **by** works, and verse 10 that we are saved **unto** good works.',
    },
  },
  {
    id: 'c13', autor: '', idioma: 'es', dias: 6, votos: 2, citas: ['ef 2:8'],
    texto: {
      es: 'Un don no se paga ni se gana. Si costara algo de mi parte, ya no sería regalo.',
      en: 'A gift is neither paid for nor earned. If it cost me something, it would no longer be a gift.',
    },
  },
  {
    id: 'c14', autor: 'Noemí G.', idioma: 'es', dias: 140, votos: 19, citas: ['sal 23:1'],
    texto: {
      es: 'David sabía de qué hablaba: él mismo había sido pastor. Ahora se ve a sí mismo como la oveja.',
      en: 'David knew what he was talking about: he had been a shepherd himself. Now he sees himself as the sheep.',
    },
  },
  {
    id: 'c15', autor: 'Elías P.', idioma: 'es', dias: 37, votos: 24, citas: ['2ti 3:16'],
    texto: {
      es: 'Enseñar, redargüir, corregir e instituir: qué es lo correcto, en qué fallé, cómo lo arreglo y cómo sigo por buen camino.',
      en: 'Doctrine, reproof, correction and instruction: what is right, where I went wrong, how to make it right and how to stay right.',
    },
  },
  {
    id: 'c16', autor: '', idioma: 'es', dias: 3, votos: 0, citas: ['jn 1:12'],
    texto: {
      es: 'Gana dinero desde tu casa sin invertir nada. Escríbeme y te digo cómo.',
      en: 'Make money from home without investing anything. Write to me and I will tell you how.',
    },
  },
];

/** Los pasajes de cada nota, para no leer sus citas cada vez. */
export const PASAJES_DE = new Map(
  COMUNIDAD.map(({ id, citas }): [string, Pasaje[]] => [
    id,
    citas.flatMap((cita) => leerCita(cita, (libro) => (CAPITULOS as Record<string, number[]>)[libro]).pasaje ?? []),
  ]),
);

/** Los versículos que toca cada nota. */
export const CLAVES_DE = new Map(
  [...PASAJES_DE].map(([id, pasajes]): [string, string[]] => [
    id,
    pasajes.flatMap(({ libro, capitulo, versiculos }) => versiculos.map((n) => claveDe(libro, capitulo, n))),
  ]),
);
