const es = {
  titulo: 'Revisión',
  paraQue:
    'Aquí se decide qué propuestas pasan a ser contenido oficial, qué documentos se publican, cómo se traduce cada texto, qué se hace con las notas que alguien reportó y qué tópicos se sugieren en la Biblia.',
  conGoogle: 'Continuar con Google',
  salir: 'Salir',
  alDia: 'Lo publicado está al día',
  respaldo: (cuando: string) => `Último respaldo: ${cuando}`,

  secciones: 'Secciones de la revisión',
  propuestas: 'Propuestas',
  documentos: 'Documentos',
  traducciones: 'Traducciones',
  notas: 'Notas',
  topicos: 'Tópicos',
};

const en: typeof es = {
  titulo: 'Review',
  paraQue:
    'This is where proposals become official content, documents get published, translations are checked, reported notes are dealt with and the topics suggested in the Bible are chosen.',
  conGoogle: 'Continue with Google',
  salir: 'Sign out',
  alDia: 'Published and up to date',
  respaldo: (cuando) => `Last backup: ${cuando}`,

  secciones: 'Review sections',
  propuestas: 'Proposals',
  documentos: 'Documents',
  traducciones: 'Translations',
  notas: 'Notes',
  topicos: 'Topics',
};

export const TEXTOS = { es, en };
