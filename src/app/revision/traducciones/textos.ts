const es = {
  estados: {
    pendiente: { nombre: 'Pendientes', ayuda: 'Se muestran en su idioma original y se traducen solos.' },
    automatica: { nombre: 'Automáticas', ayuda: 'Las hizo un servicio de traducción al llegar la propuesta. Al aprobarla se hace la definitiva.' },
    ia: { nombre: 'Con IA', ayuda: 'Son definitivas. Si corriges una, queda como escrita por una persona.' },
    persona: { nombre: 'De una persona', ayuda: 'Las escribió o las revisó una persona. Nunca se reemplazan solas.' },
  },
  porHerramienta: 'Textos de cada herramienta',
  textosDe: (estado: string, herramienta: string) => `${herramienta}: ${estado[0].toLowerCase()}${estado.slice(1)}`,
  buscar: 'Buscar en los textos…',
  corregir: 'Corregir',
  estaBien: 'Está bien',
  guardar: 'Guardar',
  cancelar: 'Cancelar',
  traduccion: 'Traducción',
  verMas: (n: number) => `Ver más (${n})`,
  ninguno: 'No hay textos en este estado.',
  nada: 'Ningún texto coincide.',

  terminos: 'Términos',
  ayudaTerminos: 'Se traducen siempre igual en toda la plataforma. Al cambiar uno, los textos que lo usan se traducen de nuevo.',
  espanol: 'Español',
  ingles: 'Inglés',
  enTextos: (n: number) => (n === 1 ? '1 texto' : `${n} textos`),
  deNuevo: (n: number) => (n === 1 ? '1 texto por traducir de nuevo' : `${n} textos por traducir de nuevo`),
  quitar: (termino: string) => `Quitar «${termino}»`,
  agregar: 'Agregar un término',
};

const en: typeof es = {
  estados: {
    pendiente: { nombre: 'Pending', ayuda: 'Shown in their original language and translated on their own.' },
    automatica: { nombre: 'Automatic', ayuda: 'Made by a translation service when the proposal arrived. Approving it makes the final one.' },
    ia: { nombre: 'With AI', ayuda: 'These are final. If you correct one, it counts as written by a person.' },
    persona: { nombre: 'By a person', ayuda: 'Written or checked by a person. They are never replaced on their own.' },
  },
  porHerramienta: 'Texts of each tool',
  textosDe: (estado, herramienta) => `${herramienta}: ${estado[0].toLowerCase()}${estado.slice(1)}`,
  buscar: 'Search the texts…',
  corregir: 'Correct',
  estaBien: 'It is fine',
  guardar: 'Save',
  cancelar: 'Cancel',
  traduccion: 'Translation',
  verMas: (n) => `See more (${n})`,
  ninguno: 'No texts in this state.',
  nada: 'No text matches.',

  terminos: 'Terms',
  ayudaTerminos: 'Always translated the same way across the platform. When one changes, the texts that use it are translated again.',
  espanol: 'Spanish',
  ingles: 'English',
  enTextos: (n) => (n === 1 ? '1 text' : `${n} texts`),
  deNuevo: (n) => (n === 1 ? '1 text to translate again' : `${n} texts to translate again`),
  quitar: (termino) => `Remove “${termino}”`,
  agregar: 'Add a term',
};

export const TEXTOS = { es, en };
