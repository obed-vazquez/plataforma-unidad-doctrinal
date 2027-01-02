const es = {
  titulo: 'Tópicos que se sugieren',
  ayuda:
    'Al agregar un versículo a un tópico, la Biblia sugiere temas que salen de los títulos de los documentos. Apaga los que no deben sugerirse. Cuando un documento trae un tema nuevo, aparece aquí encendido.',
  buscar: 'Buscar un tema o un documento…',
  filtros: { todos: 'Todos', si: 'Se sugieren', no: 'Bloqueados' },
  sugerir: (tema: string) => `Sugerir «${tema}»`,
  nada: 'Ningún tema coincide.',
};

const en: typeof es = {
  titulo: 'Suggested topics',
  ayuda:
    'When a verse is added to a topic, the Bible suggests themes taken from the titles of the documents. Turn off the ones that should not be suggested. When a document brings a new theme, it appears here turned on.',
  buscar: 'Search a theme or a document…',
  filtros: { todos: 'All', si: 'Suggested', no: 'Blocked' },
  sugerir: (tema) => `Suggest “${tema}”`,
  nada: 'No theme matches.',
};

export const TEXTOS = { es, en };
